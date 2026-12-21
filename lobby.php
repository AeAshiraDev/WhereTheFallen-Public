<?php
// WebRTC signaling and temporary room avatars. World and chat stay peer-to-peer.
declare(strict_types=1);
require_once __DIR__.'/turn-config.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply(array $data, int $status=200): void {
    http_response_code($status);
    echo json_encode($data, JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
    exit;
}
function fail(string $message, int $status): void { reply(['error'=>$message],$status); }
const ROOM_DEFAULT_CAPACITY=4;
const ROOM_NORMAL_CAPACITY=10;
const ROOM_MAX_CAPACITY=12;
function sql(PDO $db,string $query,array $params=[]): PDOStatement {
    $s=$db->prepare($query); $s->execute($params); return $s;
}
function label($value,int $bytes,string $fallback): string {
    if(!is_string($value) || strlen($value)>$bytes || preg_match('/[\x00-\x1f\x7f]/',$value)) fail('Invalid name.',422);
    return trim($value) ?: $fallback;
}
function valid_id($s): bool {return is_string($s)&&preg_match('/^[a-f0-9]{12}$/D',$s)===1;}
function stun_servers(): array {
    // STUN-only mode: leave existing private configuration untouched, ignore every relay URL and all credentials.
    $fallback=[['urls'=>['stun:stun.l.google.com:19302']]];
    $file=getenv('WILDGRID_ICE_FILE');
    $loopback=in_array($_SERVER['REMOTE_ADDR']??'',['127.0.0.1','::1'],true);
    $https=strtolower((string)($_SERVER['HTTPS']??''))==='on'||(string)($_SERVER['SERVER_PORT']??'')==='443';
    if(!$loopback&&!$https)return $fallback;
    $web=realpath($_SERVER['DOCUMENT_ROOT']??__DIR__);
    if(!$file){
        // Local developer default only. Public hosts must opt in via server configuration.
        if(!$loopback||!$web||!preg_match('/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]{1,5})?$/iD',$_SERVER['HTTP_HOST']??''))return $fallback;
        $file=dirname($web).DIRECTORY_SEPARATOR.'wildgrid-private'.DIRECTORY_SEPARATOR.'ice.json';
    }
    $f=realpath($file);
    if(!$f||!$web||strcasecmp($f,$web)===0||stripos($f,$web.DIRECTORY_SEPARATOR)===0||!is_readable($f)||!is_file($f)||filesize($f)>8192)return $fallback;
    $list=json_decode(file_get_contents($f),true);
    if(!is_array($list))return $fallback;
    $out=[];
    foreach(array_slice($list,0,8) as $row){
        if(!is_array($row))continue;
        $urls=array_filter((array)($row['urls']??[]),static function($u){return is_string($u)&&strlen($u)<256&&preg_match('/^stuns?:[^\s]+$/iD',$u);});
        if(!$urls)continue;
        $out[]=['urls'=>array_values($urls)];
    }
    return $out?:$fallback;
}
try {
    $method=$_SERVER['REQUEST_METHOD']??'';
    $action='list';$b=[];
    if($method==='POST'){
        if(($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')==='cross-site'||!preg_match('~^application/json(?:;|$)~i',$_SERVER['CONTENT_TYPE']??''))fail('JSON from the game origin required.',415);
        $raw=file_get_contents('php://input',false,null,0,48000);
        if(strlen($raw)>=48000)fail('Request too large.',413);
        $b=json_decode($raw,true,8);
        if(!is_array($b)||!is_string($b['action']??null))fail('Bad request.',400);
        $action=$b['action'];
    }elseif($method!=='GET')fail('Method not allowed.',405);
    $web=realpath($_SERVER['DOCUMENT_ROOT']??__DIR__);
    $root=getenv('WILDGRID_ROOM_DIR')?:sys_get_temp_dir().DIRECTORY_SEPARATOR.'wildgrid-'.substr(hash('sha256',__DIR__),0,24);
    if(!is_dir($root) && !@mkdir($root,0700,true) && !is_dir($root))throw new RuntimeException('Room directory unavailable');
    $root=realpath($root);
    if(!$root||!$web||strcasecmp($root,$web)===0||stripos($root,$web.DIRECTORY_SEPARATOR)===0)throw new RuntimeException('Room storage must be outside the web root');
    $db=new PDO('sqlite:'.$root.DIRECTORY_SEPARATOR.'lobby.sqlite',null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_TIMEOUT=>3]);
    $db->exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,title TEXT NOT NULL, secret TEXT NOT NULL, listed INTEGER NOT NULL, seed TEXT NOT NULL, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS room_opened(room TEXT PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE, opened_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS room_modes(room TEXT PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE, mode TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS room_capacity(room TEXT PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE, capacity INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY, room TEXT REFERENCES rooms(id) ON DELETE CASCADE, token TEXT NOT NULL, name TEXT NOT NULL, host INTEGER NOT NULL, seen INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS signals(id INTEGER PRIMARY KEY, target TEXT REFERENCES members(id) ON DELETE CASCADE, sender TEXT REFERENCES members(id) ON DELETE CASCADE, content TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS rates(id TEXT PRIMARY KEY,count INTEGER NOT NULL, expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS room_members ON members(room); CREATE INDEX IF NOT EXISTS incoming_signals ON signals(target);');
    $now=time();$ttl=90;
    if($action==='list'){
        if($method!=='GET')fail('Method not allowed.',405);
        $rows=sql($db,'SELECT id,title,COALESCE((SELECT mode FROM room_modes WHERE room=rooms.id),\'creative\') AS mode,COALESCE((SELECT capacity FROM room_capacity WHERE room=rooms.id),4) AS capacity,(secret<>\'\') AS locked,(SELECT COUNT(*) FROM members WHERE room=rooms.id AND seen>?) AS players,(SELECT opened_at FROM room_opened WHERE room=rooms.id) AS opened_at
            FROM rooms WHERE listed=1 AND expires>? AND EXISTS(SELECT 1 FROM members WHERE room=rooms.id AND host=1 AND seen>?) ORDER BY expires DESC LIMIT 40',[$now-$ttl,$now,$now-$ttl])->fetchAll();
        reply(['rooms'=>$rows]);
    }
    if($action==='create'||$action==='join'){
        $rate=hash('sha256',($_SERVER['REMOTE_ADDR']??'local').':'.intdiv($now,60));
        sql($db,'INSERT INTO rates VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1',[$rate,$now+90]);
        if((int)sql($db,'SELECT count FROM rates WHERE id=?',[$rate])->fetchColumn()>24)fail('Too many attempts. Try again in a minute.',429);
        $name=label($b['name']??'',48,'Explorer');
        $password=$b['password']??'';
        if(!is_string($password)||strlen($password)>72||str_contains($password,"\0"))fail('Password must fit 72 bytes.',422);
        $host=$action==='create';
        $id=$host?bin2hex(random_bytes(6)):($b['room']??null);
        if(!valid_id($id))fail('Invalid room code.',422);
        // Verify before opening a database write transaction.
        if($host){
            $title=label($b['title']??'',64,$name.' room');
            $mode=($b['mode']??'')==='survival'?'survival':'creative';
            $seed=label($b['seed']??'',96,bin2hex(random_bytes(12)));
            $capacity=$b['capacity']??ROOM_DEFAULT_CAPACITY;
            if(!is_int($capacity)||$capacity<2||$capacity>ROOM_MAX_CAPACITY)fail('Choose a room size from 2 to 12.',422);
            if($capacity>ROOM_DEFAULT_CAPACITY&&($b['capacityProtocol']??null)!==1)fail('Update Wildgrid before opening a larger room.',409);
            if($capacity>ROOM_NORMAL_CAPACITY&&($b['experimental']??null)!==true)fail('Experimental rooms require confirmation.',422);
            $secret=$password===''?'':password_hash($password,PASSWORD_DEFAULT);
        }else{
            $r=sql($db,'SELECT secret FROM rooms WHERE id=? AND expires>?',[$id,$now])->fetch();
            if(!$r)fail('Room not found or expired.',404);
            if($r['secret']!==''&&!password_verify($password,$r['secret']))fail('Incorrect room password.',403);
        }
        $db->exec('BEGIN IMMEDIATE');
        sql($db,'DELETE FROM rooms WHERE expires<=?',[$now]);
        sql($db,'DELETE FROM members WHERE host=0 AND seen<=?',[$now-$ttl]);
        sql($db,'DELETE FROM rates WHERE expires<=?',[$now]);
        $member=bin2hex(random_bytes(6));$token=bin2hex(random_bytes(24));
        if($host){
            if((int)$db->query('SELECT COUNT(*) FROM rooms')->fetchColumn()>=150)fail('The room service is full.',429);
            sql($db,'INSERT INTO rooms VALUES (?,?,?,?,?,?)',[$id,$title,$secret,empty($b['private'])?1:0,$seed,$now+$ttl]);
            sql($db,'INSERT INTO room_capacity VALUES (?,?)',[$id,$capacity]);
            sql($db,'INSERT INTO room_opened VALUES (?,?)',[$id,$now]);
            if($mode==='survival')sql($db,'INSERT INTO room_modes VALUES (?,?)',[$id,$mode]);
        }else{
            $room=sql($db,'SELECT title,seed FROM rooms WHERE id=?',[$id])->fetch();
            if(!$room)fail('Room not found or expired.',404);
            ['title'=>$title,'seed'=>$seed]=$room;
            $mode=sql($db,'SELECT mode FROM room_modes WHERE room=?',[$id])->fetchColumn()?:'creative';
            if($mode==='survival'&&($b['protocol']??null)!==2)fail('Update Wildgrid before joining a Survival room.',409);
            $capacity=(int)(sql($db,'SELECT capacity FROM room_capacity WHERE room=?',[$id])->fetchColumn()?:ROOM_DEFAULT_CAPACITY);
            if($capacity>ROOM_DEFAULT_CAPACITY&&($b['capacityProtocol']??null)!==1)fail('Update Wildgrid before joining this larger room.',409);
            if($capacity>ROOM_NORMAL_CAPACITY&&($b['experimental']??null)!==true)reply(['error'=>'This room is experimental. Confirm to join.','code'=>'experimental_room'],409);
            if((int)sql($db,'SELECT COUNT(*) FROM members WHERE room=?',[$id])->fetchColumn()>=$capacity)fail('This room is full ('.$capacity.' players including the host).',409);
        }
        sql($db,'INSERT INTO members VALUES (?,?,?,?,?,?)',[$member,$id,hash('sha256',$token),$name,$host?1:0,$now]);
        $boss=sql($db,'SELECT id FROM members WHERE room=? AND host=1',[$id])->fetchColumn();
        $db->exec('COMMIT');
        reply(['room'=>$id,'title'=>$title,'seed'=>$seed,'mode'=>$mode,'capacity'=>$capacity,'name'=>$name,'member'=>$member,'token'=>$token,'host'=>$boss,'ice'=>stun_servers(),'turnAvailable'=>wg_turn_config()!==null,'recoveryProtocol'=>1]);
    }
    $id=$b['member']??null;$token=$b['token']??null;
    if(!valid_id($id)||!is_string($token)||!preg_match('/^[a-f0-9]{48}$/D',$token))fail('Room session expired.',401);
    $me=sql($db,'SELECT members.*,expires FROM members JOIN rooms ON rooms.id=members.room WHERE members.id=?',[$id])->fetch();
    if(!$me||!hash_equals($me['token'],hash('sha256',$token)))fail('Room session expired.',401);
    if($me['expires']<=$now||$me['seen']<=$now-$ttl)fail('Room closed or expired.',410);
    $room=$me['room'];
    if($action==='turn'){
        $cfg=wg_turn_config();
        if(!$cfg)fail('TURN is disabled.',404);
        if(($cfg['password_rooms_only']??'1')!=='0'&&!sql($db,"SELECT 1 FROM rooms WHERE id=? AND secret<>''",[$room])->fetchColumn())fail('TURN requires a password-protected room.',403);
        $rate=hash('sha256','turn:'.($_SERVER['REMOTE_ADDR']??'local').':'.intdiv($now,60));
        $memberRate='turn-member:'.$id.':'.intdiv($now,60);
        foreach([$rate=>24,$memberRate=>3] as $k=>$limit){
            sql($db,'INSERT INTO rates VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1',[$k,$now+120]);
            if((int)sql($db,'SELECT count FROM rates WHERE id=?',[$k])->fetchColumn()>$limit)fail('TURN request limit reached.',429);
        }
        $out=wg_turn_issue($cfg,$id,$now);
        if(!$out)fail('TURN credentials are unavailable.',503);
        reply($out);
    }
    if($action==='leave'){
        if($me['host'])sql($db,'DELETE FROM rooms WHERE id=?',[$room]);
        else sql($db,'DELETE FROM members WHERE id=?',[$id]);
        reply(['ok'=>true]);
    }
    if($action==='signal'){
        $target=$b['to']??null;$description=$b['description']??null;
        if(!valid_id($target)||!is_array($description)||!is_string($description['sdp']??null)||strlen($description['sdp'])>16000||!in_array($description['type']??'',[$me['host']?'answer':'offer'],true))fail('Invalid connection message.',422);
        $attempt=$description['attempt']??1;
        if(!is_int($attempt)||$attempt<1||$attempt>100000)fail('Invalid connection attempt.',422);
        $restart=($description['restart']??false)===true;
        if($restart&&$attempt<2)fail('Invalid ICE restart.',422);
        $db->exec('BEGIN IMMEDIATE');
        $other=sql($db,'SELECT host FROM members WHERE id=? AND room=? AND seen>?',[$target,$room,$now-$ttl])->fetch();
        if(!$other||(bool)$other['host']===(bool)$me['host'])fail('Recipient is not available.',404);
        if((int)sql($db,'SELECT COUNT(*) FROM signals WHERE target=?',[$target])->fetchColumn()>=24)fail('Too many connection messages.',429);
        sql($db,'INSERT INTO signals(target,sender,content) VALUES (?,?,?)',[$target,$id,json_encode(['type'=>$description['type'],'sdp'=>$description['sdp'],'attempt'=>$attempt,'restart'=>$restart,'turn'=>$attempt>=2&&($description['turn']??false)===true])]);
        $db->exec('COMMIT');
        reply(['ok'=>true]);
    }
    if($action==='poll'){
        $db->exec('BEGIN IMMEDIATE');
        sql($db,'UPDATE members SET seen=? WHERE id=?',[$now,$id]);
        if($me['host'])sql($db,'UPDATE rooms SET expires=? WHERE id=? AND expires>?',[$now+$ttl,$room,$now]);
        $signals=sql($db,'SELECT s.id,s.sender,s.content,m.name FROM signals s JOIN members m ON m.id=s.sender WHERE s.target=? ORDER BY s.id',[$id])->fetchAll();
        sql($db,'DELETE FROM signals WHERE target=?',[$id]);
        $players=sql($db,'SELECT id,name,host FROM members WHERE room=? AND seen>?',[$room,$now-$ttl])->fetchAll();
        $db->exec('COMMIT');
        reply(['signals'=>$signals,'players'=>$players]);
    }
    fail('Unknown action.',400);
}catch(Throwable $e){
    error_log('Wildgrid lobby: '.$e->getMessage());
    fail('Lobby unavailable. Check PHP SQLite and server storage.',503);
}
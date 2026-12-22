<?php
declare(strict_types=1);
// Fixed, read-only integrations. No user-controlled URLs, arbitrary proxy or uploads.
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cross-Origin-Resource-Policy: same-origin');
header('Cache-Control: no-store');
$warm=PHP_SAPI==='cli'&&($argv[1]??'')==='--warm-cache';
if(PHP_SAPI==='cli'&&!$warm){fwrite(STDERR,"Usage: php skin-gallery-api.php --warm-cache [source]\n");exit(1);}
if($warm){$_SERVER['REQUEST_METHOD']='GET';$_SERVER['DOCUMENT_ROOT']=__DIR__;$_SERVER['REMOTE_ADDR']='cli-warm';}
function fail(int $code,string $message): never {
    if(PHP_SAPI==='cli'){fwrite(STDERR,$message.PHP_EOL);exit(1);}
    http_response_code($code); header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error'=>$message], JSON_INVALID_UTF8_SUBSTITUTE); exit;
}
if (($_SERVER['REQUEST_METHOD']??'')!=='GET') fail(405,'GET only.');
if (($_SERVER['HTTP_SEC_FETCH_SITE']??'')==='cross-site') fail(403,'Open the gallery on this site.');
if (!function_exists('curl_init')) fail(503,'This server needs PHP cURL.');
$provider=$_GET['source']??'mcskinsfree';
$action=$_GET['action']??'list';
$page=filter_var($_GET['page']??1,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>1000000]]);
if (!is_string($provider)||!in_array($provider,['mcskinsfree','skinsdb','mosaicary','craftdex'],true)||!is_string($action)) fail(400,'Unknown gallery source.');
if ($page===false) fail(400,'Invalid page.');
// Shared private server cache. Set the same absolute directory for web PHP and daily CLI cron when needed.
$configured=getenv('WTF_SKIN_CACHE_DIR');
$dir=is_string($configured)&&$configured!==''?$configured:sys_get_temp_dir().DIRECTORY_SEPARATOR.'wtf-skin-gallery-'.substr(hash('sha256',__DIR__),0,20);
if (!is_dir($dir)&&!@mkdir($dir,0700,true)&&!is_dir($dir)) fail(503,'Gallery cache unavailable.');
$dir=realpath($dir);
$web=realpath($_SERVER['DOCUMENT_ROOT']??__DIR__);
if (!$dir||!$web||strcasecmp($dir,$web)===0||stripos($dir,$web.DIRECTORY_SEPARATOR)===0) fail(503,'Cache must be outside the web root.');
function limit(string $dir,bool $preview=false): void {
    $fp=@fopen($dir.($preview?'/rate-preview':'/rate'),'c+'); if(!$fp||!flock($fp,LOCK_EX)) fail(503,'Gallery busy.');
    $now=intdiv(time(),60); $s=json_decode(stream_get_contents($fp,32768),true);
    if(!is_array($s)||($s['minute']??null)!==$now) $s=['minute'=>$now,'total'=>0,'clients'=>[]];
    $ip=substr(hash('sha256',$_SERVER['REMOTE_ADDR']??'local'),0,20);
    $n=$s['clients'][$ip]??0;
    if($n>=($preview?60:20)||$s['total']>=($preview?180:80)){flock($fp,LOCK_UN);fclose($fp);header('Retry-After: '.(60-time()%60));fail(429,'Please wait before requesting more skins.');}
    $s['clients'][$ip]=$n+1;$s['total']++;rewind($fp);ftruncate($fp,0);fwrite($fp,json_encode($s));flock($fp,LOCK_UN);fclose($fp);
}
function pull(string $url,int $max,string $accept): string {
    $buf=''; $c=curl_init($url);
    curl_setopt_array($c,[CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,CURLOPT_FOLLOWLOCATION=>false,CURLOPT_CONNECTTIMEOUT=>4,CURLOPT_TIMEOUT=>12,
        CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_HTTPHEADER=>['Accept: '.$accept],
        CURLOPT_USERAGENT=>'WhereTheFallen Skin Gallery/1.0',CURLOPT_WRITEFUNCTION=>function($ch,$part)use(&$buf,$max){
            if(strlen($buf)+strlen($part)>$max)return 0;$buf.=$part;return strlen($part);
        }]);
    $ok=curl_exec($c);$code=curl_getinfo($c,CURLINFO_HTTP_CODE);unset($c);
    if($code===429)fail(429,'The source is temporarily limiting requests.');
    if(!$ok||$code!==200)fail($code===404?404:502,'This source is temporarily unavailable.');
    return $buf;
}
function jsonpull(string $url,int $max=2000000): array {
    $data=json_decode(pull($url,$max,'application/json'),true); if(!is_array($data))fail(502,'Invalid source response.');return $data;
}
function txt($x,int $max=180): string {return is_string($x)?substr($x,0,$max):'';}
function safeurl($u,string $host): string {
    if(!is_string($u)||strlen($u)>512)return '';
    $p=parse_url($u);return is_array($p)&&($p['scheme']??'')==='https'&&($p['host']??'')===$host&&!isset($p['user'])&&!isset($p['pass'])&&!isset($p['port'])?$u:'';
}
function cc($l): bool {return in_array($l,['cc0','cc-by','cc-by-3.0','cc-by-sa','cc-by-sa-3.0','cc-by-nc','cc-by-nc-sa'],true);}
function dbLicense($l): bool {return is_string($l)&&preg_match('/^(CC BY(?:-SA|-NC|-NC-SA)? [34]\.0|CC 0 \(1\.0\)|CC0(?: 1\.0)?)$/D',$l)===1;}
function validpng(string $png): bool {
    if(strlen($png)>131072||strlen($png)<24)return false;
    $s=@getimagesizefromstring($png);
    return $s&&$s[2]===IMAGETYPE_PNG&&$s[0]===64&&in_array($s[1],[32,64],true);
}
function out(array $value): never {header('Content-Type: application/json; charset=utf-8');echo json_encode($value,JSON_INVALID_UTF8_SUBSTITUTE|JSON_UNESCAPED_SLASHES);exit;}
// Hard shared budget: 80 + 80 + 80 + 60 = 300 catalogue skins, including
// Craftdex previews (only cached for IDs in the cached catalogue).
function cachePages(string $source): int {return ['mcskinsfree'=>2,'skinsdb'=>8,'mosaicary'=>4,'craftdex'=>2][$source];}
function cacheFile(string $dir,string $source,int $page): string {return $dir.'/'.$source.'-gallery4-'.$page.'.json';}
function cached(string $dir,string $source,int $page,int $maxAge=86400): ?array {
    if($page<1||$page>cachePages($source))return null;
    $f=cacheFile($dir,$source,$page);
    if(!is_file($f)||time()-filemtime($f)>$maxAge||filesize($f)>3000000)return null;
    $a=json_decode((string)file_get_contents($f),true);return is_array($a)?$a:null;
}
function migrateCache(string $dir): void {
    $marker=$dir.'/gallery4-migrated';if(is_file($marker))return;
    $lock=@fopen($dir.'/gallery4-migration.lock','c+');if(!$lock||!flock($lock,LOCK_EX))fail(503,'Gallery cache busy.');
    if(!is_file($marker)){
        foreach(glob($dir.'/*')?:[] as $f){
            $n=basename($f);
            if(preg_match('/^(mcskinsfree|skinsdb|mosaicary|craftdex)-gallery[23]-[0-9]+\.json(?:\.lock)?$/D',$n)||preg_match('/^craftdex-preview(?:3)?-[a-f0-9-]{36}\.png(?:\.model|\.lock)?$/D',$n))@unlink($f);
        }
        @file_put_contents($marker,'4');
    }
    flock($lock,LOCK_UN);fclose($lock);
}
function cursorOk($c): bool {return is_string($c)&&preg_match('/^[A-Za-z0-9_-]{1,600}$/D',$c)===1;}
function craftdexMembers(string $dir): array {
    $ids=[];foreach([1,2] as $n){foreach(cached($dir,'craftdex',$n,PHP_INT_MAX)['items']??[] as $r)$ids[$r['id']]=true;}return $ids;
}
function pruneCraftdexPreviews(string $dir): void {
    $active=craftdexMembers($dir);
    foreach(glob($dir.'/craftdex-preview4-*.png')?:[] as $old){
        if(preg_match('/^craftdex-preview4-([a-f0-9-]{36})\.png$/D',basename($old),$m)&&!isset($active[$m[1]])){
            $lock=@fopen($old.'.lock','c+');if($lock&&flock($lock,LOCK_EX|LOCK_NB)){@unlink($old);@unlink($old.'.model');flock($lock,LOCK_UN);}if($lock)fclose($lock);
        }
    }
}
function previewKey(string $dir): string {
    $f=@fopen($dir.'/preview-ticket.key','c+');if(!$f||!flock($f,LOCK_EX))fail(503,'Gallery busy.');
    $key=stream_get_contents($f,64);
    if(!is_string($key)||!preg_match('/^[a-f0-9]{64}$/D',$key)){$key=bin2hex(random_bytes(32));rewind($f);ftruncate($f,0);fwrite($f,$key);fflush($f);@chmod($dir.'/preview-ticket.key',0600);}
    flock($f,LOCK_UN);fclose($f);return $key;
}
function previewTicket(string $dir,string $id): string {
    $expiry=time()+86400;return $expiry.'.'.hash_hmac('sha256',$id.':'.$expiry,previewKey($dir));
}
function validPreviewTicket(string $dir,string $id,$ticket): bool {
    if(!is_string($ticket)||!preg_match('/^(\d{10})\.([a-f0-9]{64})$/D',$ticket,$m)||(int)$m[1]<time()||(int)$m[1]>time()+86400)return false;
    return hash_equals(hash_hmac('sha256',$id.':'.$m[1],previewKey($dir)),$m[2]);
}
function catalogue(string $dir,string $source,int $page,string $query='',?string $inputCursor=null): array {
    $lock=null;$f=cacheFile($dir,$source,$page);
    $eligible=$query===''&&$page<=cachePages($source);
    if($source==='mcskinsfree'&&$page>1){
        $previous=$query===''?cached($dir,$source,$page-1):null;
        if($inputCursor===null)$inputCursor=$previous['cursor']??null;
        if(!cursorOk($inputCursor))fail(400,'Load the previous page first.');
        // Only the canonical cached cursor is allowed to populate a shared page.
        $eligible=$eligible&&cursorOk($previous['cursor']??null)&&hash_equals($previous['cursor'],$inputCursor);
    }
    if($eligible){
        $old=cached($dir,$source,$page);
        if($old&&($source!=='mcskinsfree'||($old['requestCursor']??null)===$inputCursor))return $old;
        $lock=@fopen($f.'.lock','c+');if(!$lock||!flock($lock,LOCK_EX))fail(503,'Gallery cache busy.');
        $old=cached($dir,$source,$page);
        if($old&&($source!=='mcskinsfree'||($old['requestCursor']??null)===$inputCursor)){flock($lock,LOCK_UN);fclose($lock);return $old;}
    }
    $items=[];$next=null;$cursor=null;$total=null;$label='';
    if($source==='mcskinsfree'){
        $url='https://mcskinsfree.com/api/skins?sort=top&sd=1&limit=40';if($query!=='')$url.='&q='.rawurlencode($query);
        if($page>1)$url.='&cursor='.rawurlencode($inputCursor);
        limit($dir);$d=jsonpull($url);$total=(int)($d['total']??0);$label='Top rated';
        foreach(array_slice($d['items']??[],0,40) as $r){
            $id=$r['slug']??'';if(!is_string($id)||!preg_match('/^[A-Za-z0-9_-]{1,80}$/D',$id)||($r['status']??'')!=='public'||($r['size']??0)!==64||!in_array($r['licence']??'',['remix','play','download','play-only'],true))continue;
            $items[]=['id'=>$id,'name'=>txt($r['name']??''),'author'=>txt($r['author']['handle']??''),'license'=>$r['licence']==='remix'?'Free to remix, with credit':'Download and play only','model'=>($r['model']??'')==='slim'?'slim':'classic','preview'=>safeurl($r['previewUrl']??'','static.mcskinsfree.com')?:safeurl($r['textureUrl']??'','static.mcskinsfree.com'),'tags'=>array_slice(array_values(array_filter($r['tags']??[],'is_string')),0,12),'link'=>'https://mcskinsfree.com/en/skin/'.$id,'download'=>true,'downloads'=>(int)($r['counts']['downloads']??0)];
        }
        $cursor=$d['nextCursor']??null;$next=cursorOk($cursor)&&$cursor!==$inputCursor&&count($d['items']??[])>0?$page+1:null;
    }elseif($source==='skinsdb'){
        limit($dir);$d=jsonpull('https://skinsdb.terraqueststudios.net/api/v1/content?client=mod&page='.$page);
        $total=null;$label='Browse · source order';
        foreach(array_slice($d['skins']??[],0,10) as $r){
            $id=(string)($r['id']??'');$license=$r['license']??null;$b64=$r['img']??'';
            if(!ctype_digit($id)||!dbLicense($license)||!is_string($b64)||strlen($b64)>174768)continue;
            $png=base64_decode($b64,true);if($png===false||!validpng($png))continue;
            $items[]=['id'=>$id,'name'=>txt($r['name']??''),'author'=>txt($r['author']??''),'license'=>$license,'model'=>'classic','preview'=>'','png'=>$b64,'tags'=>[],'link'=>'https://skinsdb.terraqueststudios.net/','download'=>true];
        }
        $next=$page<(int)($d['pages']??1)&&count($d['skins']??[])>0?$page+1:null;
    }elseif($source==='mosaicary'){
        limit($dir);$d=jsonpull('https://mosaicary.com/api/skins?source=all&sort=popular&size=64&per=20&page='.$page.($query===''?'':'&q='.rawurlencode($query)));
        $label='Popular · preview & licensed downloads';$total=(int)($d['total']??0);
        foreach(array_slice($d['skins']??[],0,20) as $r){
            $id=$r['id']??'';$lic=$r['license']??null;if(!is_string($id)||!preg_match('/^[A-Za-z0-9]{12}$/D',$id))continue;
            $found=($r['found']??true)===true;$author=$found?'':txt($r['author']['name']??$r['by']??'');
            $download=!$found&&cc($lic)&&($lic==='cc0'||($author!==''&&!($r['authorUnknown']??false)));
            $items[]=['id'=>$id,'name'=>txt($r['name']??''),'author'=>$author,'wearer'=>$found?txt($r['by']??''):'','license'=>$download?$lic:($lic==='arr'?'All rights reserved · preview only':'Creator rights unverified · preview only'),'model'=>($r['arms']??'')==='slim'?'slim':'classic','preview'=>safeurl($r['picture']??'','mosaicary.com'),'tags'=>array_slice(array_values(array_filter($r['tags']??[],'is_string')),0,12),'link'=>'https://mosaicary.com/models/'.$id,'download'=>$download,'downloads'=>(int)($r['downloads']??0)];
        }
        $next=$page<(int)($d['pages']??1)&&count($d['skins']??[])>0?$page+1:null;
    }else{
        if($page>2)fail(400,'Only trending and featured lists are supported.');
        limit($dir);
        $itemsById=[];
        $add=function(array $r,string $wearer='',?int $rank=null)use(&$itemsById){
            $id=$r['id']??'';$hash=$r['hash']??'';
            if(!is_string($id)||!preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/D',$id)||!is_string($hash)||!preg_match('/^[a-f0-9]{64}$/D',$hash)||($r['banned']??false)||!empty($r['deleted_at'])||($r['hidden']??false)||isset($itemsById[$id]))return;
            $item=['id'=>$id,'name'=>'Skin '.substr($hash,0,8),'author'=>'','wearer'=>$wearer,'license'=>'Creator rights unverified','model'=>is_bool($r['slim']??null)?($r['slim']?'slim':'classic'):'unknown','preview'=>'','tags'=>[],'link'=>'https://craftdex.net/skins/'.$id,'download'=>false];
            if(isset($r['players_count']))$item['players']=(int)$r['players_count'];if($rank!==null)$item['rank']=$rank;
            $itemsById[$id]=$item;
        };
        if($page===1){
            $d=jsonpull('https://craftdex.net/skins/trending.json',3000000);
            $label='Trending · preview only';$next=2;
            foreach(array_slice($d,0,100) as $i=>$r)if(is_array($r))$add($r,'',$i+1);
        }else{
            // Public documented top.json includes featured skins and skins of featured players.
            // This is a distinct source list, not a fabricated top-100 ranking.
            $d=jsonpull('https://craftdex.net/top.json',3000000)['top']??[];
            $label='Trending + featured skins';
            foreach(array_slice($d['skins']??[],0,100) as $r)if(is_array($r))$add($r);
            foreach(array_slice($d['players']??[],0,10) as $player){
                $name=txt($player['username']??'',16);
                if(!preg_match('/^[A-Za-z0-9_]{1,16}$/D',$name))continue;
                foreach(array_slice($player['skins']??[],0,10) as $r)if(is_array($r))$add($r,$name);
            }
            // Trending already has the real rank; never overwrite it with featured data.
            $prior=cached($dir,'craftdex',1);
            foreach($prior['items']??[] as $r)unset($itemsById[$r['id']]);
        }
        $items=array_values($itemsById);
        $total=count($items);
    }
    $ret=['source'=>$source,'label'=>$label,'page'=>$page,'items'=>$items,'next'=>$next,'total'=>$total,'cursor'=>$cursor,'requestCursor'=>$inputCursor,'checked'=>time(),'sharedCache'=>$eligible];
    // Craftdex's public endpoints are finite today. Do not exceed its 60 slots if a future response grows.
    if($source==='craftdex'&&count($items)>($page===1?10:50)){$eligible=false;$ret['sharedCache']=false;}
    if($lock&&$eligible){$tmp=tempnam($dir,'tmp-');if($tmp!==false){if(file_put_contents($tmp,json_encode($ret,JSON_INVALID_UTF8_SUBSTITUTE|JSON_UNESCAPED_SLASHES))!==false)@rename($tmp,$f);if(is_file($tmp))@unlink($tmp);}
    flock($lock,LOCK_UN);fclose($lock);}elseif($lock){flock($lock,LOCK_UN);fclose($lock);}if($source==='craftdex')pruneCraftdexPreviews($dir);return $ret;
}
migrateCache($dir);
if($warm){
    $sources=isset($argv[2])?[$argv[2]]:['mcskinsfree','skinsdb','mosaicary','craftdex'];
    foreach($sources as $source){
        if(!in_array($source,['mcskinsfree','skinsdb','mosaicary','craftdex'],true))fail(400,'Unknown warm-cache source.');
        $n=1;$count=0;$c=null;
        do{$list=catalogue($dir,$source,$n,'',$c);if($list['sharedCache']??false)$count+=count($list['items']);$c=$list['cursor']??null;$n=$list['next']??null;}while(is_int($n)&&$n>=2&&$n<=cachePages($source));
        echo $source.': '.$count.' cached catalogue entries'.PHP_EOL;
    }
    exit(0);
}
if($action==='list'){
    $q=$_GET['q']??'';$c=$_GET['cursor']??null;
    if(!is_string($q)||strlen($q)>180||preg_match('/[\x00-\x1f]/',$q))fail(400,'Invalid search.');
    $q=trim($q);if($q!==''&&!in_array($provider,['mcskinsfree','mosaicary'],true))fail(400,'Search not supported on this source.');
    if($c!==null&&($provider!=='mcskinsfree'||!cursorOk($c)||$page===1))fail(400,'Invalid page cursor.');
    $list=catalogue($dir,$provider,$page,$q,$c);
    if($provider==='craftdex'&&!($list['sharedCache']??false)){foreach($list['items'] as &$item)$item['previewTicket']=previewTicket($dir,$item['id']);unset($item);}
    out($list);
}
if($action==='preview'&&$provider==='craftdex'){
    $id=$_GET['id']??'';
    if(!is_string($id)||!preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/D',$id))fail(400,'Invalid preview ID.');
    // Cached members or a short-lived ticket issued by a verified public catalogue.
    $found=isset(craftdexMembers($dir)[$id]);
    if(!$found&&!validPreviewTicket($dir,$id,$_GET['ticket']??null))fail(404,'Skin is no longer listed.');
    pruneCraftdexPreviews($dir);
    if(!$found){
        limit($dir,true);$r=jsonpull('https://craftdex.net/skins/'.$id.'.json',1000000);
        if(($r['id']??'')!==$id||($r['banned']??true)||!empty($r['deleted_at']))fail(404,'Preview is not available.');
        $b64=$r['texture']??null;if(!is_string($b64)||strlen($b64)>174768)fail(502,'Invalid preview data.');
        $png=base64_decode($b64,true);if($png===false||!validpng($png))fail(502,'Invalid preview PNG.');
        header('X-Skin-Model: '.(($r['slim']??false)?'slim':'classic'));header('Content-Type: image/png');echo $png;exit;
    }
    $file=$dir.'/craftdex-preview4-'.$id.'.png';$meta=$file.'.model';
    $lock=@fopen($file.'.lock','c+');if(!$lock||!flock($lock,LOCK_EX))fail(503,'Preview cache busy.');
    $png=is_file($file)&&time()-filemtime($file)<86400?@file_get_contents($file):false;
    $model=is_file($meta)?@file_get_contents($meta):false;
    if(!is_string($png)||!validpng($png)||!in_array($model,['classic','slim'],true)){
        limit($dir,true);
        $r=jsonpull('https://craftdex.net/skins/'.$id.'.json',1000000);
        if(($r['id']??'')!==$id||($r['banned']??true)||!empty($r['deleted_at']))fail(404,'Preview is not available.');
        $b64=$r['texture']??null;if(!is_string($b64)||strlen($b64)>174768)fail(502,'Invalid preview data.');
        $png=base64_decode($b64,true);if($png===false||!validpng($png))fail(502,'Invalid preview PNG.');
        $model=($r['slim']??false)?'slim':'classic';if(isset(craftdexMembers($dir)[$id])){@file_put_contents($file,$png,LOCK_EX);@file_put_contents($meta,$model,LOCK_EX);}
    }
    flock($lock,LOCK_UN);fclose($lock);
    header('X-Skin-Model: '.$model);header('Content-Type: image/png');header('Cache-Control: private, max-age=3600');header('Content-Length: '.strlen($png));echo $png;exit;
}
if($action!=='png'||!in_array($provider,['mcskinsfree','mosaicary'],true))fail(400,'Unknown request.');
$id=$_GET['id']??'';
if(!is_string($id)||!preg_match($provider==='mosaicary'?'/^[A-Za-z0-9]{12}$/D':'/^[A-Za-z0-9_-]{1,80}$/D',$id))fail(400,'Invalid skin ID.');
limit($dir);
if($provider==='mcskinsfree'){
    $r=jsonpull('https://mcskinsfree.com/api/skins/'.rawurlencode($id))['skin']??[];
    if(($r['status']??'')!=='public'||($r['size']??0)!==64||!in_array($r['licence']??'',['remix','play','download','play-only'],true))fail(403,'The skin is no longer available for download.');
    $png=pull('https://mcskinsfree.com/api/skins/'.rawurlencode($id).'/png?dl=1',131072,'image/png');
}else{
    $r=jsonpull('https://mosaicary.com/api/skins/'.$id);
    if(!cc($r['license']??null)||($r['found']??true))fail(403,'The skin is no longer available for download.');
    $png=pull('https://mosaicary.com/api/skins/'.$id.'.png',131072,'image/png');
}
if(!validpng($png))fail(502,'Unsupported skin image.');
header('Content-Type: image/png');header('Content-Length: '.strlen($png));echo $png;

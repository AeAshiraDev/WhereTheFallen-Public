<?php
declare(strict_types=1);
// Fixed, read-only integrations. No user-controlled URLs, arbitrary proxy or uploads.
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cross-Origin-Resource-Policy: same-origin');
header('Cache-Control: no-store');
function fail(int $code,string $message): never {
    http_response_code($code); header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error'=>$message], JSON_INVALID_UTF8_SUBSTITUTE); exit;
}
if (($_SERVER['REQUEST_METHOD']??'')!=='GET') fail(405,'GET only.');
if (($_SERVER['HTTP_SEC_FETCH_SITE']??'')==='cross-site') fail(403,'Open the gallery on this site.');
if (!function_exists('curl_init')) fail(503,'This server needs PHP cURL.');
$provider=$_GET['source']??'mcskinsfree';
$action=$_GET['action']??'list';
$page=filter_var($_GET['page']??1,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>10]]);
if (!is_string($provider)||!in_array($provider,['mcskinsfree','skinsdb','mosaicary','craftdex'],true)||!is_string($action)) fail(400,'Unknown gallery source.');
if ($page===false) fail(400,'Invalid page.');
$dir=sys_get_temp_dir().DIRECTORY_SEPARATOR.'wtf-skin-gallery-'.substr(hash('sha256',__DIR__),0,20);
if (!is_dir($dir)&&!@mkdir($dir,0700,true)&&!is_dir($dir)) fail(503,'Gallery cache unavailable.');
$dir=realpath($dir);
$web=realpath($_SERVER['DOCUMENT_ROOT']??__DIR__);
if (!$dir||!$web||strcasecmp($dir,$web)===0||stripos($dir,$web.DIRECTORY_SEPARATOR)===0) fail(503,'Cache must be outside the web root.');
function limit(string $dir): void {
    $fp=@fopen($dir.'/rate','c+'); if(!$fp||!flock($fp,LOCK_EX)) fail(503,'Gallery busy.');
    $now=intdiv(time(),60); $s=json_decode(stream_get_contents($fp,32768),true);
    if(!is_array($s)||($s['minute']??null)!==$now) $s=['minute'=>$now,'total'=>0,'clients'=>[]];
    $ip=substr(hash('sha256',$_SERVER['REMOTE_ADDR']??'local'),0,20);
    $n=$s['clients'][$ip]??0;
    if($n>=20||$s['total']>=80){flock($fp,LOCK_UN);fclose($fp);header('Retry-After: '.(60-time()%60));fail(429,'Please wait before requesting more skins.');}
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
function cached(string $dir,string $source,int $page): ?array {
    $f=$dir.'/'.$source.'-gallery2-'.$page.'.json';
    if(!is_file($f)||time()-filemtime($f)>86400||filesize($f)>3000000)return null;
    $a=json_decode((string)file_get_contents($f),true);return is_array($a)?$a:null;
}
function catalogue(string $dir,string $source,int $page,string $query=''): array {
    $lock=null;$f=$dir.'/'.$source.'-gallery2-'.$page.'.json';
    if($query===''){
        $old=cached($dir,$source,$page);if($old)return $old;
        $lock=@fopen($f.'.lock','c+');if(!$lock||!flock($lock,LOCK_EX))fail(503,'Gallery cache busy.');
        $old=cached($dir,$source,$page);if($old){flock($lock,LOCK_UN);fclose($lock);return $old;}
    }
    $items=[];$next=null;$cursor=null;$total=null;$label='';
    if($source==='mcskinsfree'){
        if($page>2)fail(400,'Only the first 100 ranked skins are shown.');
        $url='https://mcskinsfree.com/api/skins?sort=top&sd=1&limit='.($page===1?'60':'40');if($query!=='')$url.='&q='.rawurlencode($query);
        if($page===2){$prior=cached($dir,$source,1);$cursor=$prior['cursor']??null;if(!is_string($cursor)||!preg_match('/^[A-Za-z0-9_-]{1,600}$/D',$cursor))fail(400,'Load the first page first.');$url.='&cursor='.rawurlencode($cursor);}
        limit($dir);$d=jsonpull($url);$total=min(100,(int)($d['total']??0));$label='Top rated';
        foreach(array_slice($d['items']??[],0,$page===1?60:40) as $r){
            $id=$r['slug']??'';if(!is_string($id)||!preg_match('/^[A-Za-z0-9_-]{1,80}$/D',$id)||($r['status']??'')!=='public'||($r['size']??0)!==64||!in_array($r['licence']??'',['remix','play','download','play-only'],true))continue;
            $items[]=['id'=>$id,'name'=>txt($r['name']??''),'author'=>txt($r['author']['handle']??''),'license'=>$r['licence']==='remix'?'Free to remix, with credit':'Download and play only','model'=>($r['model']??'')==='slim'?'slim':'classic','preview'=>safeurl($r['previewUrl']??'','static.mcskinsfree.com')?:safeurl($r['textureUrl']??'','static.mcskinsfree.com'),'tags'=>array_slice(array_values(array_filter($r['tags']??[],'is_string')),0,12),'link'=>'https://mcskinsfree.com/en/skin/'.$id,'download'=>true,'downloads'=>(int)($r['counts']['downloads']??0)];
        }
        $cursor=$d['nextCursor']??null;$next=$page===1&&is_string($cursor)?2:null;
    }elseif($source==='skinsdb'){
        limit($dir);$d=jsonpull('https://skinsdb.terraqueststudios.net/api/v1/content?client=mod&page='.$page);
        $total=null;$label='Browse · source order';
        foreach(array_slice($d['skins']??[],0,10) as $r){
            $id=(string)($r['id']??'');$license=$r['license']??null;$b64=$r['img']??'';
            if(!ctype_digit($id)||!dbLicense($license)||!is_string($b64)||strlen($b64)>174768)continue;
            $png=base64_decode($b64,true);if($png===false||!validpng($png))continue;
            $items[]=['id'=>$id,'name'=>txt($r['name']??''),'author'=>txt($r['author']??''),'license'=>$license,'model'=>'classic','preview'=>'','png'=>$b64,'tags'=>[],'link'=>'https://skinsdb.terraqueststudios.net/','download'=>true];
        }
        $next=$page<min(10,(int)($d['pages']??1))?$page+1:null;
    }elseif($source==='mosaicary'){
        if($page>5)fail(400,'Only the first 100 are shown.');
        limit($dir);$d=jsonpull('https://mosaicary.com/api/skins?source=all&sort=popular&size=64&per=20&page='.$page.($query===''?'':'&q='.rawurlencode($query)));
        $label='Popular · preview & licensed downloads';$total=min(100,(int)($d['total']??0));
        foreach(array_slice($d['skins']??[],0,20) as $r){
            $id=$r['id']??'';$lic=$r['license']??null;if(!is_string($id)||!preg_match('/^[A-Za-z0-9]{12}$/D',$id))continue;
            $found=($r['found']??true)===true;$author=$found?'':txt($r['author']['name']??$r['by']??'');
            $download=!$found&&cc($lic)&&($lic==='cc0'||($author!==''&&!($r['authorUnknown']??false)));
            $items[]=['id'=>$id,'name'=>txt($r['name']??''),'author'=>$author,'wearer'=>$found?txt($r['by']??''):'','license'=>$download?$lic:($lic==='arr'?'All rights reserved · preview only':'Creator rights unverified · preview only'),'model'=>($r['arms']??'')==='slim'?'slim':'classic','preview'=>safeurl($r['picture']??'','mosaicary.com'),'tags'=>array_slice(array_values(array_filter($r['tags']??[],'is_string')),0,12),'link'=>'https://mosaicary.com/models/'.$id,'download'=>$download,'downloads'=>(int)($r['downloads']??0)];
        }
        $next=$page<min(5,(int)($d['pages']??1))?$page+1:null;
    }else{
        if($page!==1)fail(400,'Only trending list supported.');
        limit($dir);$d=jsonpull('https://craftdex.net/skins/trending.json',3000000);
        $label='Trending · links only';
        foreach(array_slice($d,0,100) as $r){
            $id=$r['id']??'';if(!is_string($id)||!preg_match('/^[a-f0-9-]{36}$/D',$id)||($r['banned']??true)||!empty($r['deleted_at']))continue;
            $items[]=['id'=>$id,'name'=>'Skin '.substr($r['hash']??$id,0,8),'author'=>'','license'=>'Creator rights unverified','model'=>($r['slim']??false)?'slim':'classic','preview'=>'','tags'=>[],'link'=>'https://craftdex.net/skins/'.$id,'download'=>false,'players'=>(int)($r['players_count']??0)];
        }
        $total=count($items);
    }
    if($query!=='')$next=null;
    $ret=['source'=>$source,'label'=>$label,'page'=>$page,'items'=>$items,'next'=>$next,'total'=>$total,'cursor'=>$cursor,'checked'=>time()];
    if($lock){$tmp=tempnam($dir,'tmp-');if($tmp!==false){if(file_put_contents($tmp,json_encode($ret,JSON_INVALID_UTF8_SUBSTITUTE|JSON_UNESCAPED_SLASHES))!==false)@rename($tmp,$f);if(is_file($tmp))@unlink($tmp);}
    flock($lock,LOCK_UN);fclose($lock);}return $ret;
}
if($action==='list'){$q=$_GET['q']??'';if(!is_string($q)||strlen($q)>180||preg_match('/[\x00-\x1f]/',$q))fail(400,'Invalid search.');$q=trim($q);if($q!==''&&($page!==1||!in_array($provider,['mcskinsfree','mosaicary'],true)))fail(400,'Search not supported on this page.');out(catalogue($dir,$provider,$page,$q));}
if($action==='preview'&&$provider==='craftdex'){
    $id=$_GET['id']??'';
    if(!is_string($id)||!preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/D',$id))fail(400,'Invalid preview ID.');
    // Preview only for a current trending result, not a general-purpose asset proxy.
    $list=catalogue($dir,'craftdex',1);
    if(!in_array($id,array_column($list['items'],'id'),true))fail(404,'Skin is no longer listed.');
    $file=$dir.'/craftdex-preview-'.$id.'.png';
    $lock=@fopen($file.'.lock','c+');if(!$lock||!flock($lock,LOCK_EX))fail(503,'Preview cache busy.');
    $png=is_file($file)&&time()-filemtime($file)<86400?@file_get_contents($file):false;
    if(!is_string($png)||!validpng($png)){
        limit($dir);
        $r=jsonpull('https://craftdex.net/skins/'.$id.'.json',1000000);
        if(($r['id']??'')!==$id||($r['banned']??true)||!empty($r['deleted_at']))fail(404,'Preview is not available.');
        $b64=$r['texture']??null;if(!is_string($b64)||strlen($b64)>174768)fail(502,'Invalid preview data.');
        $png=base64_decode($b64,true);if($png===false||!validpng($png))fail(502,'Invalid preview PNG.');
        @file_put_contents($file,$png,LOCK_EX);
    }
    flock($lock,LOCK_UN);fclose($lock);
    header('Content-Type: image/png');header('Cache-Control: private, max-age=3600');header('Content-Length: '.strlen($png));echo $png;exit;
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

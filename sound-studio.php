<?php
header('Content-Type: application/json');
header('Cache-Control: no-store');
function finishSound($status, $message) {
    http_response_code($status);
    echo json_encode(['message' => $message]);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') finishSound(405, 'POST required.');
if (!in_array($_SERVER['REMOTE_ADDR'], ['127.0.0.1','::1','::ffff:127.0.0.1'], true)
    || !preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?$/iD', $_SERVER['HTTP_HOST'])
    || ($_SERVER['HTTP_X_WILDGRID_STUDIO'] ?? '') !== '1'
    || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') finishSound(403, 'Save through localhost.');
$key = $_POST['target'] ?? '';
if (!is_string($key) || !preg_match('/^(step|land|break|place|hit|mine|eat|chest_open|chest_close|gloam|pickup|throw|hurt|craft|swing|door|swim|mob_(?:sproutling|dune_skitter|prism_mote|sky_whale|stillwatch|brambleback))(\.(soil|wood|stone|leaf|sand|metal|water|glass|snow))?$/D', $key)) finishSound(400, 'Invalid sound target.');
$action = $_POST['action'] ?? '';
if (!in_array($action,['save','restore','mute','unmute'],true)) finishSound(400,'Invalid action.');
$restore = $action === 'restore';
$root = __DIR__.'/assets/sounds';
$files = $_FILES['clips'] ?? [];
$clips = [];
if ($action === 'save') {
    $names = $files['name'] ?? [];
    if (!is_array($names) || !$names || count($names)>12) finishSound(400, 'Choose 1 to 12 clips.');
    foreach ($names as $i => $name) {
        if ($files['error'][$i] !== UPLOAD_ERR_OK || $files['size'][$i]>2*1024*1024) finishSound(413, 'A file exceeds the upload limit.');
        $bytes = file_get_contents($files['tmp_name'][$i]);
        $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        $ok = ['wav'=>substr($bytes,0,4)==='RIFF' && substr($bytes,8,4)==='WAVE',
            'ogg'=>substr($bytes,0,4)==='OggS','m4a'=>substr($bytes,4,4)==='ftyp',
            'mp3'=>substr($bytes,0,3)==='ID3' || (strlen($bytes)>2 && ord($bytes[0])===255 && (ord($bytes[1])&224)===224)];
        if (!($ok[$ext] ?? false)) finishSound(400, 'Unsupported audio format.');
        $clips[hash('sha256',$bytes).'.'.$ext]=$bytes;
    }
}
$lock=fopen($root.'/.library.lock','c');
if (!$lock || !flock($lock,LOCK_EX)) finishSound(500,'Cannot lock sound library.');
$index=$root.'/library.json';
$library=json_decode(file_get_contents($index),true);
if (!is_array($library)) finishSound(500,'Cannot read sound library.');
$previous=$library[$key] ?? [];
foreach ($clips as $file=>$bytes) {
    if (!is_file($root.'/'.$file) && file_put_contents($root.'/'.$file,$bytes)!==strlen($bytes)) {
        @unlink($root.'/'.$file);finishSound(500,'Cannot store clip.');
    }
}
if ($action === 'mute') $library['_muted'][$key]=true;
elseif ($action === 'unmute') unset($library['_muted'][$key]);
elseif ($restore) unset($library[$key]);
else $library[$key]=array_keys($clips);
if (empty($library['_muted'])) unset($library['_muted']);
$tmp=tempnam($root,'index');
if (!$tmp || file_put_contents($tmp,json_encode((object)$library))===false || !rename($tmp,$index)) finishSound(500,'Cannot publish library.');
foreach ($previous as $file) {
    if (preg_match('/^[a-f0-9]{64}\.(wav|mp3|ogg|m4a)$/D',$file) && !array_filter($library,function($set) use ($file){return in_array($file,$set,true);})) @unlink($root.'/'.$file);
}
finishSound(200,$restore?'Restored.':'Saved to game.');

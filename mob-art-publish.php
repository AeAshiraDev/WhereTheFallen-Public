<?php
// Local developer write endpoint. Production only needs the static assets/mob-art folder.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function art_reply($status, $payload) {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

$host = strtolower($_SERVER['HTTP_HOST'] ?? '');
$scheme = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http';
$local = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1', '::ffff:127.0.0.1'], true)
    && preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/D', $host)
    && !isset($_SERVER['HTTP_FORWARDED']) && !isset($_SERVER['HTTP_X_FORWARDED_FOR'])
    && !isset($_SERVER['HTTP_X_FORWARDED_HOST']);
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'GET') art_reply(200, ['writable' => (bool)$local]);
if ($method !== 'POST') art_reply(405, ['error' => 'Method not allowed.']);
if (!$local || ($_SERVER['HTTP_ORIGIN'] ?? '') !== $scheme . '://' . $host
    || ($_SERVER['HTTP_X_WILDGRID_MOB_ART'] ?? '') !== '1'
    || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') {
    art_reply(403, ['error' => 'Open Asset Studio from localhost to change the project default.']);
}
$limit = 4 * 1024 * 1024;
$raw = file_get_contents('php://input', false, null, 0, 2 * $limit + 2049);
if ($raw === false || strlen($raw) > 2 * $limit + 2048) art_reply(413, ['error' => 'Upload exceeds the size limit.']);
$r = json_decode($raw, true, 80);
$key = $r['id'] ?? null;
$action = $r['action'] ?? '';
$keys = ['sproutling', 'dune-skitter', 'prism-mote', 'stillwatch', 'brambleback', 'sky-whale', 'skull-skitter', 'missing-frame', 'drowned-bell', 'false-door', 'cairn-hound', 'ticktap', 'lantern-hart', 'peekstone', 'stray-kite', 'stairback'];
if (!in_array($key, $keys, true) || !in_array($action, ['publish', 'restore'], true)) art_reply(400, ['error' => 'Unknown mob or action.']);

function valid_art($raw, $mesh) {
    $model = json_decode($raw, true, 80);
    $elements = $model['elements'] ?? null;
    $textures = $model['textures'] ?? [];
    if (!is_array($model['meta'] ?? null) || !is_array($elements) || count($elements) < 1 || count($elements) > 512
        || !is_array($textures) || count($textures) > 8 || !is_array($model['outliner'] ?? null)) return false;
    $triangles = 0;
    foreach ($elements as $e) {
        if (!is_array($e)) return false;
        $type = $e['type'] ?? 'cube';
        if ($type === 'cube') {
            if (!is_array($e['from'] ?? null) || !is_array($e['to'] ?? null)
                || count($e['from']) !== 3 || count($e['to']) !== 3) return false;
            if (isset($e['faces']) && !is_array($e['faces'])) return false;
            $triangles += count($e['faces'] ?? array_fill(0, 6, 0)) * 2;
        } elseif ($mesh && $type === 'mesh') {
            if (!is_array($e['vertices'] ?? null) || count($e['vertices']) > 4096
                || !is_array($e['faces'] ?? null) || count($e['faces']) > 2400) return false;
            foreach ($e['faces'] as $f) {
                if (!is_array($f['vertices'] ?? null) || !in_array(count($f['vertices']), [3,4], true)) return false;
                $triangles += count($f['vertices']) - 2;
            }
        } else return false;
        if ($triangles > 2400) return false;
    }
    foreach ($textures as $texture) {
        $s = $texture['source'] ?? '';
        $prefix = 'data:image/png;base64,';
        if (!is_string($s) || strncmp($s, $prefix, strlen($prefix)) !== 0) return false;
        $png = base64_decode(substr($s, strlen($prefix)), true);
        $info = $png !== false && strlen($png) <= 2 * 1024 * 1024 ? @getimagesizefromstring($png) : false;
        if (!$info || $info[2] !== IMAGETYPE_PNG || $info[0] < 1 || $info[1] < 1 || max($info[0], $info[1]) > 1024) return false;
    }
    return true;
}
$source = $r['source'] ?? null;
if ($action === 'publish' && (!is_string($source) || strlen($source) > $limit || !valid_art($source, $key === 'sky-whale'))) {
    art_reply(422, ['error' => 'Use a supported .bbmodel with embedded PNG textures and at most 2,400 triangles.']);
}

$root = __DIR__ . '/assets/mob-art';
if (is_link($root) || (!is_dir($root) && !@mkdir($root, 0775) && !is_dir($root))) art_reply(500, ['error' => 'Cannot open the mob-art folder.']);
$lock = @fopen($root . '/.publish.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX)) art_reply(500, ['error' => 'Could not lock the mob-art folder.']);
function art_write($root, $path, $payload) {
    if (is_link($path)) return false;
    $tmp = @tempnam($root, '.mob-');
    if ($tmp === false) return false;
    $ok = realpath(dirname($tmp)) === realpath($root)
        && @file_put_contents($tmp, $payload) === strlen($payload) && @rename($tmp, $path);
    if (!$ok) @unlink($tmp);
    return $ok;
}
$manifestPath = $root . '/manifest.json';
$current = is_file($manifestPath) ? json_decode(@file_get_contents($manifestPath), true) : ['schema'=>1, 'models'=>[]];
if (!is_array($current['models'] ?? null) || ($current['schema'] ?? null) !== 1) art_reply(500, ['error'=>'The mob-art manifest is not valid.']);
$models = array_intersect_key($current['models'], array_fill_keys($keys, true));
if ($action === 'publish') {
    $hash = hash('sha256', $source);
    $file = $key . '.' . $hash . '.bbmodel';
    $out = $root . '/' . $file;
    if ((!is_file($out) || is_link($out) || hash_file('sha256', $out) !== $hash) && !art_write($root, $out, $source)) {
        art_reply(500, ['error'=>'Could not save the model. Check project folder permissions.']);
    }
    $models[$key] = ['file'=>$file, 'savedAt'=>gmdate('c')];
} else unset($models[$key]);
ksort($models);
$next = json_encode(['schema'=>1, 'models'=>(object)$models], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
if (!art_write($root, $manifestPath, $next)) art_reply(500, ['error'=>'Could not update the art manifest. The previous default is unchanged.']);
flock($lock, LOCK_UN);
fclose($lock);
art_reply(200, ['ok'=>true, 'models'=>(object)$models]);

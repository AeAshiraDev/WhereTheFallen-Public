<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond($value, $status = 200) {
    http_response_code($status);
    echo json_encode($value);
    exit;
}

$root = __DIR__ . '/assets/studio-overrides';
$limit = 4 * 1024 * 1024;
$local = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1', '::ffff:127.0.0.1'], true)
    && preg_match('/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/iD', $_SERVER['HTTP_HOST'] ?? '');
$valid = static function ($kind, $id) {
    return is_string($id) && preg_match('/^[a-z][a-z0-9_]{0,80}$/D', $id)
        && in_array($kind, ['png', 'model', 'cube', 'display'], true);
};
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'GET') {
    $records = [];
    foreach (['png' => 'png', 'model' => 'bbmodel', 'cube' => 'cube.png', 'display' => 'appearance'] as $kind => $ext) {
        foreach (glob($root . '/*.' . $ext) ?: [] as $path) {
            $id = basename($path, '.' . $ext);
            if (!$valid($kind, $id) || !is_file($path) || is_link($path)) continue;
            $record = ['kind' => $kind, 'id' => $id];
            if ($kind === 'display') {
                $value = trim((string)file_get_contents($path, false, null, 0, 16));
                if (!in_array($value, ['auto', 'cube', 'model'], true)) continue;
                $record['source'] = $value;
            }
            $records[] = $record;
        }
    }
    respond(['writable' => (bool)$local, 'records' => $records]);
}

if ($method !== 'POST') respond(['error' => 'Method not allowed.'], 405);
if (!$local || ($_SERVER['HTTP_X_WILDGRID_STUDIO'] ?? '') !== '1'
    || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') {
    respond(['error' => 'Open Asset Studio through localhost to change project files.'], 403);
}
$bodyLimit = 2 * $limit + 2048;
$body = file_get_contents('php://input', false, null, 0, $bodyLimit + 1);
if ($body === false || strlen($body) > $bodyLimit) respond(['error' => 'Asset exceeds the upload limit.'], 413);
$request = json_decode($body, true);
$kind = $request['kind'] ?? null;
$id = $request['id'] ?? null;
$action = $request['action'] ?? null;
if (!$valid($kind, $id) || !in_array($action, ['save', 'restore'], true)) {
    respond(['error' => 'Unknown asset target or action.'], 400);
}
$path = $root . '/' . $id . ['model'=>'.bbmodel','cube'=>'.cube.png','png'=>'.png','display'=>'.appearance'][$kind];
if ($action === 'restore') {
    if (is_file($path) && !@unlink($path)) respond(['error' => 'Could not remove the project override.'], 500);
    respond(['ok' => true]);
}
$source = $request['source'] ?? null;
if (!is_string($source) || strlen($source) > $limit) respond(['error' => 'Invalid asset file.'], 400);
if ($kind === 'display') {
    if (!in_array($source, ['auto', 'cube', 'model'], true)) respond(['error' => 'Unknown block appearance.'], 400);
    $bytes = $source . "\n";
} else {
    if ($kind === 'model') {
        $project = json_decode($source, true);
        $elements = $project['elements'] ?? null;
        $textures = $project['textures'] ?? null;
        if (!is_array($elements) || count($elements) < 1 || count($elements) > 512
            || !is_array($textures) || count($textures) !== 1) {
            respond(['error' => 'Expected a Blockbench cuboid project with one embedded PNG.'], 400);
        }
        foreach ($elements as $element) {
            if (!is_array($element) || ($element['type'] ?? 'cube') !== 'cube'
                || !is_array($element['from'] ?? null) || count($element['from']) !== 3
                || !is_array($element['to'] ?? null) || count($element['to']) !== 3) {
                respond(['error' => 'Invalid Blockbench cuboid.'], 400);
            }
        }
        $encoded = $textures[0]['source'] ?? null;
    } else {
        $encoded = $source;
    }
    $prefix = 'data:image/png;base64,';
    $png = is_string($encoded) && strncmp($encoded, $prefix, strlen($prefix)) === 0
        ? base64_decode(substr($encoded, strlen($prefix)), true) : false;
    $image = $png !== false ? @getimagesizefromstring($png) : false;
    if (!$image || $image[2] !== IMAGETYPE_PNG
        || ($kind === 'model' ? max($image[0], $image[1]) > 64
            : ($image[0] !== ($kind === 'cube' ? 96 : 16) || $image[1] !== 16))) {
        respond(['error' => 'Invalid embedded PNG dimensions.'], 400);
    }
    $bytes = $kind === 'model' ? $source : $png;
}
if (!is_dir($root) && !@mkdir($root) && !is_dir($root)) respond(['error' => 'Could not create the project asset folder.'], 500);
$tmp = @tempnam($root, '.studio-');
if ($tmp === false || realpath(dirname($tmp)) !== realpath($root)
    || @file_put_contents($tmp, $bytes) !== strlen($bytes) || !@rename($tmp, $path)) {
    if ($tmp !== false) @unlink($tmp);
    respond(['error' => 'Could not write the asset. Check the project folder permissions.'], 500);
}
respond(['ok' => true]);

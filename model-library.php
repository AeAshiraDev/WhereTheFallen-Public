<?php
// Same-origin, read-only list and delivery for CPM files in this game's model folder.
$root = __DIR__ . DIRECTORY_SEPARATOR . 'model';
$max = 16 * 1024 * 1024;
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'HEAD') {
    header('Allow: GET, HEAD');
    http_response_code(405);
    exit;
}
$entries = [];
foreach (is_dir($root) && !is_link($root) ? (@scandir($root) ?: []) : [] as $name) {
    if ($name[0] === '.' || !preg_match('/\.(?:cpmproject|cpmmodel)$/iD', $name) ||
        !preg_match('//u', $name) || preg_match('/[\x00-\x1F\x7F\\\\\/]/', $name)) continue;
    $path = $root . DIRECTORY_SEPARATOR . $name;
    if (is_link($path) || !is_file($path)) continue;
    $bytes = @filesize($path);
    if ($bytes === false || $bytes > $max) continue;
    $entries[$name] = ['name' => $name, 'bytes' => $bytes];
}
if (array_key_exists('file', $_GET)) {
    $name = $_GET['file'];
    if (!is_string($name) || !isset($entries[$name])) {
        http_response_code(404);
        exit;
    }
    $stream = @fopen($root . DIRECTORY_SEPARATOR . $name, 'rb');
    if ($stream === false) { http_response_code(404); exit; }
    header('Content-Type: application/octet-stream');
    header('Content-Disposition: attachment');
    header('Content-Length: ' . $entries[$name]['bytes']);
    if ($method === 'GET') fpassthru($stream);
    fclose($stream);
    exit;
}
header('Content-Type: application/json; charset=utf-8');
if ($method === 'GET') echo json_encode(array_values($entries), JSON_UNESCAPED_UNICODE);

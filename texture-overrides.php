<?php
header('Content-Type: application/json');
header('Cache-Control: no-store');

$pack = isset($_GET['format']) && $_GET['format'] === 'pack1';

// Opt-in filter for the new stock art. Leave the original pack and any edited PNG intact.
$legacy = array();
if (($_GET['theme'] ?? '') === 'astra63') {
    $json = @file_get_contents(__DIR__ . '/assets/astra-legacy-textures.json');
    $snapshot = is_string($json) ? json_decode($json, true) : null;
    if (is_array($snapshot)) $legacy = $snapshot;
}
$names = array();
$tiles = array();
$bytesLeft = 1024 * 1024;
foreach (glob(__DIR__ . '/assets/texture-overrides/*.png') ?: array() as $file) {
    $name = basename($file, '.png');
    if (!preg_match('/^[a-z0-9_]+$/D', $name)) continue;
    if (isset($legacy[$name]) && @hash_file('sha256', $file) === $legacy[$name]) continue;
    if (!$pack) {
        $names[] = $name;
        continue;
    }
    // Keep the bundle bounded. Unusually large PNGs still use their old URL.
    $limit = min(65536, $bytesLeft);
    $png = $limit ? @file_get_contents($file, false, null, 0, $limit + 1) : false;
    if ($png !== false && strlen($png) > 0 && strlen($png) <= $limit) {
        $tiles[$name] = base64_encode($png);
        $bytesLeft -= strlen($png);
    } else {
        $tiles[$name] = null;
    }
}
echo json_encode($pack ? array('version' => 1, 'tiles' => (object) $tiles) : $names);
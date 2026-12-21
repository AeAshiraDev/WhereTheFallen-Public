<?php
// Public Java appearance only. No login, credentials, arbitrary URL or upload.
header('X-Content-Type-Options: nosniff');
header('Cross-Origin-Resource-Policy: same-origin');
header('Cache-Control: no-store');

function reply($status, $message) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => $message]);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    reply(405, 'Only GET is supported.');
}
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') reply(403, 'Use the game to look up a skin.');

$name = $_GET['name'] ?? null;
$hash = $_GET['texture'] ?? null;
if ($name !== null && $hash === null) {
    if (!is_string($name) || !preg_match('/\A[A-Za-z0-9_]{1,16}\z/', $name)) reply(400, 'Use a Minecraft Java username (letters, numbers, underscore).');
} elseif ($name !== null || !is_string($hash) || !preg_match('/\A[a-f0-9]{64}\z/', $hash)) {
    reply(400, 'Invalid skin request.');
}

if (!function_exists('curl_init')) reply(503, 'Skin lookup needs PHP cURL on this server.');
// Bound the number of calls to Mojang even across concurrent Apache workers.
$limit = @fopen(sys_get_temp_dir() . '/wildgrid-skin-' . substr(hash('sha256', __DIR__), 0, 16) . '.rate', 'c+');
if (!$limit || !flock($limit, LOCK_EX)) reply(503, 'Skin lookup is temporarily unavailable.');
$now = (int) floor(time() / 60);
$state = json_decode(stream_get_contents($limit, 16384), true);
if (!is_array($state) || ($state['minute'] ?? null) !== $now) $state = ['minute' => $now, 'total' => 0, 'users' => []];
$who = substr(hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'local'), 0, 24);
$user = $state['users'][$who] ?? [0,0];
$offset = $name !== null ? 0 : 1;
if ($state['total'] >= 180 || $user[$offset] >= ($name !== null ? 15 : 36)) {
    flock($limit, LOCK_UN);
    fclose($limit);
    header('Retry-After: ' . (60 - time() % 60));
    reply(429, 'Too many skin requests. Try again in a minute.');
}
$state['total']++;
$user[$offset]++;
$state['users'][$who] = $user;
rewind($limit);
ftruncate($limit, 0);
fwrite($limit, json_encode($state));
flock($limit, LOCK_UN);
fclose($limit);

function get_minecraft($url, $accept, $max) {
    $body = '';
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 5,
        CURLOPT_HTTPHEADER => ['Accept: ' . $accept],
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_WRITEFUNCTION => function ($curl, $data) use (&$body, $max) {
            if (strlen($body) + strlen($data) > $max) return 0;
            $body .= $data;
            return strlen($data);
        },
    ]);
    $ok = curl_exec($curl);
    $code = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    // Releasing the handle works on PHP 7 and 8; curl_close emits a notice on PHP 8.5+.
    unset($curl);
    if ($code === 429) reply(429, 'Minecraft is limiting requests. Try again later.');
    if (!$ok || !in_array($code, [200,204,400,404], true)) reply(502, 'Could not reach the Minecraft skin service.');
    return [$code, $body];
}

if ($name !== null) {
    [$code, $raw] = get_minecraft('https://api.minecraftservices.com/minecraft/profile/lookup/name/' . rawurlencode($name), 'application/json', 16384);
    $profile = json_decode($raw, true);
    $id = $profile['id'] ?? '';
    if ($code !== 200 || !preg_match('/\A[a-f0-9]{32}\z/', $id)) reply(404, 'Minecraft Java player not found.');
    [$code, $raw] = get_minecraft('https://sessionserver.mojang.com/session/minecraft/profile/' . $id, 'application/json', 16384);
    $session = json_decode($raw, true);
    $skin = null;
    foreach (($session['properties'] ?? []) as $entry) {
        if (($entry['name'] ?? null) !== 'textures') continue;
        $decoded = json_decode(base64_decode($entry['value'] ?? '', true) ?: '', true);
        $skin = $decoded['textures']['SKIN'] ?? null;
        break;
    }
    if ($code !== 200 || !preg_match('~\Ahttps?://textures\.minecraft\.net/texture/([a-f0-9]{64})\z~', $skin['url'] ?? '', $match)) {
        reply(404, 'This player has no custom skin to import.');
    }
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: private, max-age=120');
    echo json_encode(['name' => $profile['name'], 'texture' => $match[1], 'slim' => ($skin['metadata']['model'] ?? '') === 'slim']);
    exit;
}

[$code, $png] = get_minecraft('https://textures.minecraft.net/texture/' . $hash, 'image/png', 131072);
$size = $code === 200 ? @getimagesizefromstring($png) : false;
if (!$size || $size[2] !== IMAGETYPE_PNG || $size[0] !== 64 || !in_array($size[1], [32,64], true)) {
    reply(404, 'This profile does not have a supported 64x64 or 64x32 PNG skin.');
}
header('Content-Type: image/png');
header('Cache-Control: public, max-age=604800, immutable');
header('Content-Length: ' . strlen($png));
echo $png;

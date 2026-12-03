<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES);
    exit;
}

function pudoRequest(string $url, string $method = 'GET', ?array $body = null, array $headers = []): array
{
    if (!function_exists('curl_init')) {
        respond(500, ['error' => 'PHP cURL is required to connect to PUDO.']);
    }
    $curl = curl_init($url);
    $requestHeaders = array_merge(['Accept: application/json'], $headers);
    if ($body !== null) {
        $requestHeaders[] = 'Content-Type: application/json';
    }
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $requestHeaders,
        CURLOPT_TIMEOUT => 20,
    ]);
    if ($body !== null) {
        curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_SLASHES));
    }
    $response = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $curlError = curl_error($curl);
    curl_close($curl);
    if ($response === false) {
        respond(502, ['error' => 'Could not reach PUDO. ' . $curlError]);
    }
    $decoded = json_decode($response, true);
    if ($status < 200 || $status >= 300) {
        respond(502, ['error' => 'PUDO could not complete that request. Check the server API key and collection address.']);
    }
    if (!is_array($decoded)) {
        respond(502, ['error' => 'PUDO returned an unexpected response.']);
    }
    return $decoded;
}

$resource = $_GET['resource'] ?? '';
if ($resource === 'lockers' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $data = pudoRequest('https://api-pudo.co.za/lockers-data');
    respond(200, $data);
}

if ($resource === 'rates' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $apiKey = getenv('PUDO_API_KEY');
    $collectionAddressJson = getenv('PUDO_COLLECTION_ADDRESS_JSON');
    $collectionAddress = $collectionAddressJson ? json_decode($collectionAddressJson, true) : null;
    if (!$apiKey || !is_array($collectionAddress)) {
        respond(503, ['error' => 'PUDO live prices need a server API key and your shop pickup address.']);
    }
    $input = json_decode(file_get_contents('php://input') ?: '', true);
    $terminalId = is_array($input) ? (string) ($input['terminalId'] ?? '') : '';
    if (!preg_match('/^CG[0-9]+$/', $terminalId)) {
        respond(400, ['error' => 'Choose a valid PUDO locker first.']);
    }
    $payload = [
        'collection_address' => $collectionAddress,
        'delivery_address' => ['terminal_id' => $terminalId],
        'opt_in_rates' => [],
        'opt_in_time_based_rates' => [],
    ];
    $data = pudoRequest('https://api-pudo.co.za/rates', 'POST', $payload, ['Authorization: Bearer ' . $apiKey]);
    respond(200, $data);
}

respond(404, ['error' => 'Unknown PUDO request.']);

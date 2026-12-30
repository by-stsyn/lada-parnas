<?php
declare(strict_types=1);

// Быстрый прокси XML-фида MaxPoster для Reg.ru (PHP 7.4+ / 8.x):
// - скачивает фид по IPv4 с gzip-сжатием
// - потоково фильтрует только LADA/ВАЗ дилера «Парнас» с фото через XMLReader
// - вырезает неиспользуемые теги (avito/autoru/drom/phones/address и т.д.)
// - сохраняет готовый предсжатый .xml.gz кеш (0% CPU на повторные запросы)
// - поддерживает ETag / 304 Not Modified и Cache-Control stale-while-revalidate
// - защищён от stampede через non-blocking flock() и фоновое обновление через fastcgi_finish_request()

$feedUrl = 'https://export.maxposter.ru/dealer-export/1983-38233.xml';
$cacheTtl = 600;        // 10 минут — свежий кеш
$staleServeTtl = 86400; // до 24 часов можно мгновенно отдавать устаревший кеш, обновляя его в фоне
$timeoutSec = 25;

$tmpDir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR);
$cacheFile = $tmpDir . DIRECTORY_SEPARATOR . 'lada_parnas_filtered_feed_v2.xml';
$cacheGzFile = $cacheFile . '.gz';
$lockFile = $cacheFile . '.lock';

header('Content-Type: application/xml; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Vary: Accept-Encoding');
header('Cache-Control: public, max-age=120, stale-while-revalidate=600');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'HEAD') {
    http_response_code(405);
    echo '<?xml version="1.0" encoding="UTF-8"?><error>Method Not Allowed</error>';
    exit;
}

if ($method === 'HEAD') {
    http_response_code(200);
    exit;
}

function clientAcceptsGzip(): bool
{
    $acceptEncoding = $_SERVER['HTTP_ACCEPT_ENCODING'] ?? '';
    return stripos($acceptEncoding, 'gzip') !== false
        && !ini_get('zlib.output_compression');
}

function sendNotModifiedIfMatched(string $etag): bool
{
    $ifNoneMatch = $_SERVER['HTTP_IF_NONE_MATCH'] ?? '';
    if ($ifNoneMatch === '') {
        return false;
    }
    $cleanClient = trim($ifNoneMatch);
    if ($cleanClient === $etag || $cleanClient === '*' || strpos($cleanClient, $etag) !== false) {
        header('ETag: ' . $etag);
        http_response_code(304);
        return true;
    }
    return false;
}

function outputCachedFiles(string $xmlFile, string $gzFile, bool $allowEarlyFinish = false): bool
{
    if (!is_file($xmlFile)) {
        return false;
    }

    $mtime = (int) @filemtime($xmlFile);
    $size = (int) @filesize($xmlFile);
    if ($size <= 0) {
        return false;
    }

    $etag = '"' . dechex($mtime) . '-' . dechex($size) . '"';
    if (sendNotModifiedIfMatched($etag)) {
        if ($allowEarlyFinish && function_exists('fastcgi_finish_request')) {
            fastcgi_finish_request();
        }
        return true;
    }

    header('ETag: ' . $etag);

    if (clientAcceptsGzip() && is_file($gzFile) && (int) @filesize($gzFile) > 0) {
        $gzSize = (int) @filesize($gzFile);
        header('Content-Encoding: gzip');
        header('Content-Length: ' . $gzSize);
        if ($allowEarlyFinish) {
            header('Connection: close');
        }
        readfile($gzFile);
        if ($allowEarlyFinish && function_exists('fastcgi_finish_request')) {
            fastcgi_finish_request();
        }
        return true;
    }

    $xml = @file_get_contents($xmlFile);
    if (!is_string($xml) || $xml === '') {
        return false;
    }

    outputXmlPayload($xml, $allowEarlyFinish);
    return true;
}

function outputXmlPayload(string $xml, bool $allowEarlyFinish = false): void
{
    if (clientAcceptsGzip() && function_exists('gzencode')) {
        $compressed = gzencode($xml, 6);
        if (is_string($compressed)) {
            header('Content-Encoding: gzip');
            header('Content-Length: ' . strlen($compressed));
            if ($allowEarlyFinish) {
                header('Connection: close');
            }
            echo $compressed;
            if ($allowEarlyFinish && function_exists('fastcgi_finish_request')) {
                fastcgi_finish_request();
            }
            return;
        }
    }

    header('Content-Length: ' . strlen($xml));
    if ($allowEarlyFinish) {
        header('Connection: close');
    }
    echo $xml;
    if ($allowEarlyFinish && function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    }
}

function isValidFeedStart(string $filePath): bool
{
    $fh = @fopen($filePath, 'rb');
    if ($fh === false) {
        return false;
    }
    $head = (string) @fread($fh, 1024);
    fclose($fh);
    $trimmed = ltrim($head);
    return $trimmed !== '' && (stripos($trimmed, '<?xml') === 0 || stripos($trimmed, '<vehicles') !== false);
}

function downloadFeedToFile(string $url, string $destFile, int $timeoutSec): bool
{
    $userAgent = 'Mozilla/5.0 (compatible; LadaParnasFeedProxy/2.0; +https://parnas.lada.ru)';

    if (function_exists('curl_init')) {
        $fp = @fopen($destFile, 'wb');
        if ($fp !== false) {
            $ch = curl_init($url);
            if ($ch !== false) {
                $opts = [
                    CURLOPT_FILE => $fp,
                    CURLOPT_FOLLOWLOCATION => true,
                    CURLOPT_MAXREDIRS => 3,
                    CURLOPT_CONNECTTIMEOUT => 8,
                    CURLOPT_TIMEOUT => $timeoutSec,
                    CURLOPT_SSL_VERIFYPEER => true,
                    CURLOPT_SSL_VERIFYHOST => 2,
                    CURLOPT_USERAGENT => $userAgent,
                    CURLOPT_ENCODING => '',
                    CURLOPT_HTTPHEADER => ['Accept: application/xml, text/xml, */*'],
                ];
                if (defined('CURL_IPRESOLVE_V4')) {
                    $opts[CURLOPT_IPRESOLVE] = CURL_IPRESOLVE_V4;
                }
                curl_setopt_array($ch, $opts);
                $ok = curl_exec($ch);
                $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
                curl_close($ch);
                fclose($fp);

                if ($ok === true && $httpCode >= 200 && $httpCode < 300 && isValidFeedStart($destFile)) {
                    return true;
                }
                @unlink($destFile);
                return false;
            }
            fclose($fp);
        }
    }

    $context = stream_context_create([
        'http' => [
            'method' => 'GET',
            'timeout' => $timeoutSec,
            'ignore_errors' => true,
            'header' => "User-Agent: {$userAgent}\r\nAccept: application/xml, text/xml, */*\r\n",
        ],
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
        ],
    ]);

    $body = @file_get_contents($url, false, $context);
    if (is_string($body) && @file_put_contents($destFile, $body, LOCK_EX) !== false && isValidFeedStart($destFile)) {
        return true;
    }

    @unlink($destFile);
    return false;
}

function compactVehicleXml(string $nodeXml): string
{
    static $keepTags = [
        'id', 'vin', 'dealer', 'brand', 'model', 'modification', 'year', 'price',
        'creditDiscount', 'credit_discount', 'tradeinDiscount', 'tradein_discount',
        'insuranceDiscount', 'insurance_discount', 'bodyType', 'body_type', 'bodyConfiguration',
        'bodyColor', 'color', 'colorHex', 'color_hex', 'driveType', 'drive', 'gear_type',
        'gearboxType', 'gearbox', 'transmission', 'engineType', 'fuel_type', 'engineVolume', 'volume',
        'enginePower', 'power', 'mileage', 'run', 'complectation', 'equipment',
        'ownersCount', 'owners_number', 'vehicleCondition', 'condition', 'state',
        'bodyDoorCount', 'doorsCount', 'doors_count', 'steeringWheel', 'wheel',
        'ptsType', 'pts', 'description', 'comment', 'remark', 'photos',
    ];

    $parts = [];
    foreach ($keepTags as $tag) {
        if (preg_match('/<' . $tag . '(?:\s[^>]*)?>([\s\S]*?)<\/' . $tag . '>/i', $nodeXml, $m) === 1) {
            $inner = $m[1];
            if (trim($inner) === '') {
                continue;
            }
            if ($tag === 'equipment' || $tag === 'photos') {
                $inner = (string) preg_replace('/>\s+</', '><', trim($inner));
            }
            $parts[] = '<' . $tag . '>' . $inner . '</' . $tag . '>';
        }
    }

    if (empty($parts)) {
        return $nodeXml;
    }

    return '<vehicle>' . implode('', $parts) . '</vehicle>';
}

function buildFilteredFeedFile(string $rawFile, string $outFile): bool
{
    if (!class_exists('XMLReader')) {
        return false;
    }

    $out = @fopen($outFile, 'wb');
    if ($out === false) {
        return false;
    }

    fwrite($out, "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<vehicles>\n");
    $matchedCount = 0;

    try {
        $reader = new XMLReader();
        if (!$reader->open($rawFile, 'UTF-8', LIBXML_NONET | LIBXML_COMPACT)) {
            fclose($out);
            @unlink($outFile);
            return false;
        }

        while ($reader->read()) {
            if ($reader->nodeType !== XMLReader::ELEMENT || $reader->name !== 'vehicle') {
                continue;
            }
            $nodeXml = $reader->readOuterXml();
            if ($nodeXml === '' || preg_match('/<photo[\s>]/i', $nodeXml) !== 1) {
                continue;
            }

            if (preg_match('/<dealer[^>]*>(.*?)<\/dealer>/isu', $nodeXml, $dm) !== 1) {
                continue;
            }
            if (preg_match('/парнас/iu', html_entity_decode($dm[1], ENT_QUOTES | ENT_XML1, 'UTF-8')) !== 1) {
                continue;
            }

            if (preg_match('/<brand[^>]*>(.*?)<\/brand>/isu', $nodeXml, $bm) !== 1) {
                continue;
            }
            $brand = html_entity_decode($bm[1], ENT_QUOTES | ENT_XML1, 'UTF-8');
            if (preg_match('/lada|ваз/iu', $brand) !== 1) {
                continue;
            }

            fwrite($out, compactVehicleXml($nodeXml) . "\n");
            $matchedCount++;
        }

        $reader->close();
    } catch (Throwable $e) {
        fclose($out);
        @unlink($outFile);
        return false;
    }

    fwrite($out, "</vehicles>\n");
    fclose($out);

    if ($matchedCount === 0) {
        @unlink($outFile);
        return false;
    }

    return true;
}

function writeGzipCache(string $xml, string $gzFile, string $tmpDir, string $pid): void
{
    if (!function_exists('gzencode') || !is_writable($tmpDir)) {
        return;
    }
    $gz = gzencode($xml, 6);
    if (!is_string($gz) || $gz === '') {
        return;
    }
    $gzTmp = $tmpDir . DIRECTORY_SEPARATOR . 'lada_parnas_gz_' . $pid . '.tmp';
    if (@file_put_contents($gzTmp, $gz, LOCK_EX) !== false) {
        @rename($gzTmp, $gzFile);
    } else {
        @unlink($gzTmp);
    }
}

function refreshFeedCache(string $feedUrl, string $tmpDir, string $cacheFile, string $cacheGzFile, int $timeoutSec): ?string
{
    $pid = (string) getmypid();
    $rawTmp = $tmpDir . DIRECTORY_SEPARATOR . 'lada_parnas_raw_' . $pid . '.xml';
    $filteredTmp = $tmpDir . DIRECTORY_SEPARATOR . 'lada_parnas_filtered_' . $pid . '.xml';

    if (!downloadFeedToFile($feedUrl, $rawTmp, $timeoutSec)) {
        return null;
    }

    $targetFile = $rawTmp;
    if (buildFilteredFeedFile($rawTmp, $filteredTmp)) {
        $targetFile = $filteredTmp;
        @unlink($rawTmp);
    }

    $resultXml = @file_get_contents($targetFile);
    if (!is_string($resultXml) || $resultXml === '') {
        @unlink($rawTmp);
        @unlink($filteredTmp);
        return null;
    }

    if (is_writable($tmpDir)) {
        @rename($targetFile, $cacheFile);
        writeGzipCache($resultXml, $cacheGzFile, $tmpDir, $pid);
    } else {
        @unlink($targetFile);
    }

    return $resultXml;
}

// 1. Свежий кеш — отдаём мгновенно (предсжатый .gz или 304 по ETag)
$cacheExists = is_file($cacheFile);
$cacheAge = $cacheExists ? (time() - (int) @filemtime($cacheFile)) : PHP_INT_MAX;

if ($cacheExists && $cacheAge < $cacheTtl) {
    if (outputCachedFiles($cacheFile, $cacheGzFile, false)) {
        exit;
    }
}

// 2. Если кеш устарел, но ещё пригоден — пытаемся захватить non-blocking lock
$lockFp = is_writable($tmpDir) ? @fopen($lockFile, 'cb') : false;
$gotLock = $lockFp !== false && flock($lockFp, LOCK_EX | LOCK_NB);

if ($cacheExists && $cacheAge < $staleServeTtl) {
    $isFpm = function_exists('fastcgi_finish_request');
    // Под PHP-FPM отдаём устаревший кеш мгновенно и обновляем в фоне.
    // Под mod_php (без FPM) конкурентные запросы тоже получают устаревший кеш мгновенно,
    // а единственный процесс с lock обновляет его (раз в $cacheTtl секунд).
    if ($isFpm || !$gotLock) {
        $canBgRefresh = $gotLock && $isFpm;
        if (outputCachedFiles($cacheFile, $cacheGzFile, $canBgRefresh)) {
            if ($canBgRefresh) {
                @ignore_user_abort(true);
                @set_time_limit(60);
                refreshFeedCache($feedUrl, $tmpDir, $cacheFile, $cacheGzFile, $timeoutSec);
            }
            if ($lockFp !== false) {
                if ($gotLock) {
                    flock($lockFp, LOCK_UN);
                }
                fclose($lockFp);
            }
            exit;
        }
    }
}

// 3. Холодный старт (кеша ещё нет) или не-FPM: ждём lock, чтобы не плодить параллельные загрузки
if ($lockFp !== false && !$gotLock) {
    flock($lockFp, LOCK_EX);
    $gotLock = true;
    // Возможно, соседний процесс уже обновил кеш
    if (is_file($cacheFile) && (time() - (int) @filemtime($cacheFile)) < $cacheTtl) {
        outputCachedFiles($cacheFile, $cacheGzFile, false);
        flock($lockFp, LOCK_UN);
        fclose($lockFp);
        exit;
    }
}

$freshXml = refreshFeedCache($feedUrl, $tmpDir, $cacheFile, $cacheGzFile, $timeoutSec);

if ($lockFp !== false) {
    if ($gotLock) {
        flock($lockFp, LOCK_UN);
    }
    fclose($lockFp);
}

if (is_string($freshXml) && $freshXml !== '') {
    $mtime = is_file($cacheFile) ? (int) @filemtime($cacheFile) : time();
    header('ETag: "' . dechex($mtime) . '-' . dechex(strlen($freshXml)) . '"');
    outputXmlPayload($freshXml, false);
    exit;
}

// 4. Фолбэк на устаревший кеш, если MaxPoster временно недоступен
if (is_file($cacheFile) && outputCachedFiles($cacheFile, $cacheGzFile, false)) {
    exit;
}

http_response_code(502);
echo '<?xml version="1.0" encoding="UTF-8"?><error>Unable to fetch vehicle feed</error>';

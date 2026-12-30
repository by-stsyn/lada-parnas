<?php
declare(strict_types=1);

// Прокси XML-фида MaxPoster для Reg.ru (PHP 7.4+ / 8.x):
// - скачивает фид по IPv4 с gzip-сжатием (быстрее и надёжнее на шаред-хостинге)
// - потоково фильтрует только автомобили LADA/ВАЗ дилера «Парнас» через XMLReader
//   (экономия памяти на сервере и уменьшение ответа с ~16 МБ до ~300 КБ / ~40 КБ gzip)
// - кеширует результат в sys_get_temp_dir() на 5 минут с фолбэком на устаревший кеш

$feedUrl = 'https://export.maxposter.ru/dealer-export/1983-38233.xml';
$cacheTtl = 300; // 5 минут
$timeoutSec = 25;

$tmpDir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR);
$cacheFile = $tmpDir . DIRECTORY_SEPARATOR . 'lada_parnas_filtered_feed.xml';

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('Vary: Accept-Encoding');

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

function outputXmlPayload(string $xml): void
{
    $acceptEncoding = $_SERVER['HTTP_ACCEPT_ENCODING'] ?? '';
    $canGzip = stripos($acceptEncoding, 'gzip') !== false
        && function_exists('gzencode')
        && !ini_get('zlib.output_compression');

    if ($canGzip) {
        $compressed = gzencode($xml, 6);
        if (is_string($compressed)) {
            header('Content-Encoding: gzip');
            header('Content-Length: ' . strlen($compressed));
            echo $compressed;
            return;
        }
    }

    header('Content-Length: ' . strlen($xml));
    echo $xml;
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
    $userAgent = 'Mozilla/5.0 (compatible; LadaParnasFeedProxy/1.0; +https://parnas.lada.ru)';

    if (function_exists('curl_init')) {
        $fp = @fopen($destFile, 'wb');
        if ($fp !== false) {
            $ch = curl_init($url);
            if ($ch !== false) {
                $opts = [
                    CURLOPT_FILE => $fp,
                    CURLOPT_FOLLOWLOCATION => true,
                    CURLOPT_MAXREDIRS => 3,
                    CURLOPT_CONNECTTIMEOUT => 10,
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
            if ($nodeXml === '') {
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

            fwrite($out, $nodeXml . "\n");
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

// 1. Отдаём свежий кеш отфильтрованного фида
if (is_file($cacheFile) && (time() - (int) @filemtime($cacheFile)) < $cacheTtl) {
    $cached = @file_get_contents($cacheFile);
    if (is_string($cached) && $cached !== '') {
        outputXmlPayload($cached);
        exit;
    }
}

// 2. Скачиваем свежий фид и фильтруем его на стороне сервера
$pid = (string) getmypid();
$rawTmp = $tmpDir . DIRECTORY_SEPARATOR . 'lada_parnas_raw_' . $pid . '.xml';
$filteredTmp = $tmpDir . DIRECTORY_SEPARATOR . 'lada_parnas_filtered_' . $pid . '.xml';

if (downloadFeedToFile($feedUrl, $rawTmp, $timeoutSec)) {
    $targetFile = $rawTmp;
    if (buildFilteredFeedFile($rawTmp, $filteredTmp)) {
        $targetFile = $filteredTmp;
        @unlink($rawTmp);
    }

    $resultXml = @file_get_contents($targetFile);
    if (is_string($resultXml) && $resultXml !== '') {
        if (is_writable($tmpDir)) {
            @rename($targetFile, $cacheFile);
        } else {
            @unlink($targetFile);
        }
        outputXmlPayload($resultXml);
        exit;
    }

    @unlink($rawTmp);
    @unlink($filteredTmp);
}

// 3. Фолбэк на устаревший кеш, если MaxPoster временно недоступен
if (is_file($cacheFile)) {
    $stale = @file_get_contents($cacheFile);
    if (is_string($stale) && $stale !== '') {
        outputXmlPayload($stale);
        exit;
    }
}

http_response_code(502);
echo '<?xml version="1.0" encoding="UTF-8"?><error>Unable to fetch vehicle feed</error>';

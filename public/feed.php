<?php
// Этот скрипт скачивает фид с Макспостера и отдает его сайту, обходя CORS
header('Content-Type: text/xml; charset=utf-8');
header('Access-Control-Allow-Origin: *');

// 👇 ВСТАВЬ СЮДА СВОЮ НАСТОЯЩУЮ ССЫЛКУ НА XML ФИД МАКСПОСТЕРА 👇
$feed_url = 'https://export.maxposter.ru/dealer-export/1983-38233.xml'; 

echo file_get_contents($feed_url);
?>

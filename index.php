<?php
$ip = $_SERVER['REMOTE_ADDR'];
$apiKey = "ipl_AXgTNRmlIg25IkuE7VCI3twiNTef1WnNxx9ig2YMKHAHYU0a";
$url = "https://api.iplocation.net/?ip=".$ip."&key=".$apiKey;

$response = file_get_contents($url);
$data = json_decode($response, true);

echo "IP: " . $data['ip'] . "<br>";
echo "Şehir: " . $data['city_name'] . "<br>";
echo "Ülke: " . $data['country_name'] . "<br>";
echo "ISP: " . $data['isp'] . "<br>";
?>

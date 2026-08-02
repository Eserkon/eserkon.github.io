$ip = $_SERVER['REMOTE_ADDR'];
$apiKey = "API_KEYİN";
$url = "https://api.iplocation.net/?ip=".$ip."&key=".$apiKey;

$response = file_get_contents($url);
$data = json_decode($response, true);

// Log dosyasına yaz
$log = "IP: ".$data['ip']." | Şehir: ".$data['city_name']." | Ülke: ".$data['country_name']." | ISP: ".$data['isp']."\n";
file_put_contents("logs.txt", $log, FILE_APPEND);

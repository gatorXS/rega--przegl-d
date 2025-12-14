<?php
$data = json_decode(file_get_contents("php://input"), true);

if (isset($data["image"])) {
    $imageData = $data["image"];
    $imageData = str_replace("data:image/png;base64,", "", $imageData);
    $imageData = str_replace(" ", "+", $imageData);
    $image = base64_decode($imageData);

    $folderPath = "C:/Users/TRON/Desktop/regal_przeglad/Zdjęcia_z_przeglądu/";
    if (!file_exists($folderPath)) {
        mkdir($folderPath, 0777, true);
    }

    $fileName = $folderPath . "zdjęcie_" . time() . ".png";

    if (file_put_contents($fileName, $image)) {
        echo json_encode(["success" => true, "file" => $fileName]);
    } else {
        echo json_encode(["success" => false, "error" => "Nie udało się zapisać pliku"]);
    }
} else {
    echo json_encode(["success" => false, "error" => "Brak obrazu do zapisania"]);
}
?>

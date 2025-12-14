# Regal Przegląd → zapis na Google Drive (bez serwera)

## Co jest w paczce
- Twoje strony HTML + CSS
- Nowe pliki:
  - drive_config.js  (tu wklejasz URL z Apps Script)
  - drive_sync.js    (wysyłka raportu + kolejka offline)

## 1) Utwórz folder na Google Drive
Na swoim Dysku utwórz folder np. **Raporty_Regałów**.
Skopiuj jego **ID** z adresu URL (po `/folders/`).

## 2) Zrób backend w Google Apps Script
1. Wejdź na https://script.google.com → New project
2. Wklej kod poniżej do `Code.gs`
3. Wklej ID folderu w ROOT_FOLDER_ID
4. Deploy → New deployment → Web app
   - Execute as: Me
   - Who has access: Anyone
5. Skopiuj URL Web App

### Kod Apps Script (Code.gs)
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // 1) USTAW ROOT_FOLDER_ID: ID folderu na Twoim Google Drive (np. Raporty_Regałów)
    const ROOT_FOLDER_ID = "WKLEJ_TUTAJ_ID_FOLDERU_Z_DRIVE";

    const root = DriveApp.getFolderById(ROOT_FOLDER_ID);

    const year = new Date().getFullYear().toString();
    const location = (data.location || "Brak_lokalizacji").toString();

    const yearFolder = getOrCreateFolder(root, year);
    const locationFolder = getOrCreateFolder(yearFolder, sanitize(location));

    const fileName = (data._meta && data._meta.fileHint)
      ? data._meta.fileHint
      : ("Raport_" + new Date().toISOString().replace(/[:.]/g, "-"));

    // zapis JSON
    locationFolder.createFile(
      fileName + ".json",
      JSON.stringify(data, null, 2),
      MimeType.JSON
    );

    return ContentService
      .createTextOutput(JSON.stringify({ status: "OK" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "ERROR", error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getOrCreateFolder(parent, name) {
  const folders = parent.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : parent.createFolder(name);
}

function sanitize(text) {
  return text
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 80) || "Brak_lokalizacji";
}


## 3) Wklej URL do aplikacji
Otwórz plik **drive_config.js** i wklej:
`const APPS_SCRIPT_URL = "..."`

## 4) Używanie
- Wypełnij raport jak dotychczas
- Na stronie z archiwum lub zakończenia kliknij:
  - **ZAKOŃCZ RAPORT (zapis + wysyłka na Drive)**
- Jeśli brak internetu: zapisze się do kolejki i wyślesz później:
  - **Wyślij zaległe**

## Uwagi o zdjęciach
Zdjęcia w localStorage mogą być duże (limit przeglądarki).
Jeśli chcesz, dopiszę automatyczne zmniejszanie zdjęć przed zapisem.


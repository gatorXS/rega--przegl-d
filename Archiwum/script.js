// Funkcja do przełączania widoczności pola wartości A x B [mm]
function toggleSizeInput() {
    const element = document.getElementById("damage-element").value;
    const sizeInputs = document.getElementById("size-inputs");

    if (["Słup-przód", "Słup-tył", "Trawers", "Diagonal", "Horyzontal"].includes(element)) {
        sizeInputs.style.display = "block";
    } else {
        sizeInputs.style.display = "none";
    }
}

// Funkcja do zmiany koloru pola klasyfikacji uszkodzenia
function changeClassificationColor() {
    const classificationField = document.getElementById("damage-classification");
    const selectedValue = classificationField.value;

    if (selectedValue === "ZIELONY") {
        classificationField.style.backgroundColor = "lightgreen";
    } else if (selectedValue === "POMARAŃCZOWY") {
        classificationField.style.backgroundColor = "orange";
    } else if (selectedValue === "NIEBIESKI") {
        classificationField.style.backgroundColor = "lightblue";
    }
}

// Funkcja do zapisywania uszkodzeń w LocalStorage
document.getElementById("damage-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const damageData = {
        location: document.getElementById("rack-location").value,
        element: document.getElementById("damage-element").value,
        sizeA: document.getElementById("size-a").value || "N/A",
        sizeB: document.getElementById("size-b").value || "N/A",
        description: document.getElementById("damage-description").value,
        classification: document.getElementById("damage-classification").value
    };

    let damageHistory = JSON.parse(localStorage.getItem("damageHistory")) || [];
    damageHistory.push(damageData);
    localStorage.setItem("damageHistory", JSON.stringify(damageHistory));

    document.getElementById("damage-form").reset();
    document.getElementById("size-inputs").style.display = "none";
    displayDamageHistory();
});

// Funkcja do wyświetlania zapisanych uszkodzeń
function displayDamageHistory() {
    const damageHistory = JSON.parse(localStorage.getItem("damageHistory")) || [];
    const historyList = document.getElementById("damage-history");

    historyList.innerHTML = "";
    damageHistory.forEach((damage, index) => {
        historyList.innerHTML += `<li>${index + 1}. ${damage.location} - ${damage.element} (${damage.sizeA} x ${damage.sizeB} mm): ${damage.description} [${damage.classification}]</li>`;
    });

    document.getElementById("damage-list").style.display = "block";
}

// Funkcja do zakończenia wprowadzania uszkodzeń i przeniesienia do archiwum
function finishDamageEntry() {
    let damageHistory = JSON.parse(localStorage.getItem("damageHistory")) || [];

    if (damageHistory.length === 0) {
        alert("Brak zapisanych uszkodzeń!");
        return;
    }

    let reports = JSON.parse(localStorage.getItem("inspectionReports")) || [];
    reports.push(damageHistory);
    localStorage.setItem("inspectionReports", JSON.stringify(reports));

    // Usuwamy bieżące uszkodzenia po zapisaniu raportu
    localStorage.removeItem("damageHistory");

    alert("Zapisano wszystkie uszkodzenia! Przenoszę do archiwum...");
    window.location.href = "archive.html";
}

// Funkcja do ładowania zapisanych raportów w archiwum
function loadReports() {
    let reports = JSON.parse(localStorage.getItem("inspectionReports")) || [];
    const reportsList = document.getElementById("reports-list");

    reportsList.innerHTML = "";  // Czyszczenie listy

    if (reports.length === 0) {
        reportsList.innerHTML = "<li>Brak zapisanych raportów.</li>";
        return;
    }

    let lastReport = reports[reports.length - 1]; // Pobieramy ostatni zapisany raport

    lastReport.forEach((damage, index) => {
        const li = document.createElement("li");
        li.innerHTML = `${index + 1}. ${damage.location} - ${damage.element} (${damage.sizeA} x ${damage.sizeB} mm): ${damage.description} [${damage.classification}]`;
        reportsList.appendChild(li);
    });
}

// Funkcja do powrotu na stronę identyfikacji uszkodzeń (RESETUJEMY stare wpisy)
function goToDamageIdentification() {
    localStorage.removeItem("damageHistory");
    window.location.href = "damage-identification.html";
}

// Funkcja do powrotu na stronę główną
function goBack() {
    window.location.href = "index.html";
}

// Ładowanie zapisanych uszkodzeń po załadowaniu strony
if (document.getElementById("damage-history")) {
    window.onload = displayDamageHistory;
}

// Ładowanie raportów w archiwum
if (document.getElementById("reports-list")) {
    window.onload = loadReports;
}

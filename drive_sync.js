// Wysyłanie raportu do Google Drive przez Google Apps Script
// - działa z plików lokalnych (file://) i z hostingu
// - ma kolejkę offline (localStorage)

function isOnline() {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

function nowIsoForName() {
  // bez : i . żeby dobrze wyglądało w nazwie pliku
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function sanitizeForFolder(text) {
  return (text || "")
    .toString()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 80) || "Brak_lokalizacji";
}

function getQueue() {
  try { return JSON.parse(localStorage.getItem("driveQueue") || "[]"); }
  catch { return []; }
}

function setQueue(q) {
  localStorage.setItem("driveQueue", JSON.stringify(q || []));
}

async function postJson(url, payload) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const txt = await res.text();
  // Apps Script czasem zwraca tekst – próbujemy JSON, a jak nie, to oddajemy tekst
  try { return JSON.parse(txt); } catch { return { raw: txt, http: res.status }; }
}

async function saveReportToDrive(reportData) {
  if (typeof APPS_SCRIPT_URL === "undefined" || !APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("WKLEJ_TUTAJ")) {
    alert("❌ Brak konfiguracji: w pliku drive_config.js wklej URL z Google Apps Script.");
    return { status: "CONFIG_MISSING" };
  }

  // Dopisujemy metadane pomocnicze
  const payload = {
    ...reportData,
    _meta: {
      app: "RegalPrzeglad",
      createdIso: new Date().toISOString(),
      fileHint: `Raport_${nowIsoForName()}`,
      locationFolder: sanitizeForFolder(reportData.location),
    }
  };

  if (!isOnline()) {
    const q = getQueue();
    q.push(payload);
    setQueue(q);
    alert("📴 Brak internetu — zapisano do kolejki. Wyślesz później przyciskiem „Wyślij zaległe”.");
    return { status: "QUEUED_OFFLINE" };
  }

  try {
    const result = await postJson(APPS_SCRIPT_URL, payload);

    if (result && result.status === "OK") {
      return result;
    }

    // Jeśli coś poszło nie tak — wrzuć do kolejki, żeby nie zgubić
    const q = getQueue();
    q.push(payload);
    setQueue(q);

    alert("⚠️ Nie udało się wysłać (dodałem do kolejki). Wejdź w archiwum i kliknij „Wyślij zaległe”.");
    return { status: "QUEUED_ON_ERROR", result };
  } catch (err) {
    const q = getQueue();
    q.push(payload);
    setQueue(q);

    alert("⚠️ Błąd wysyłki (dodałem do kolejki): " + (err?.message || err));
    return { status: "QUEUED_ON_EXCEPTION", error: String(err) };
  }
}

async function flushDriveQueue() {
  const q = getQueue();
  if (!q.length) {
    alert("✅ Brak zaległych raportów w kolejce.");
    return { status: "EMPTY" };
  }
  if (!isOnline()) {
    alert("📴 Brak internetu — nie mogę wysłać kolejki.");
    return { status: "OFFLINE" };
  }
  if (typeof APPS_SCRIPT_URL === "undefined" || !APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("WKLEJ_TUTAJ")) {
    alert("❌ Brak konfiguracji: w pliku drive_config.js wklej URL z Google Apps Script.");
    return { status: "CONFIG_MISSING" };
  }

  let sent = 0;
  let failed = 0;
  const remaining = [];

  for (const item of q) {
    try {
      const result = await postJson(APPS_SCRIPT_URL, item);
      if (result && result.status === "OK") sent++;
      else { failed++; remaining.push(item); }
    } catch {
      failed++; remaining.push(item);
    }
  }

  setQueue(remaining);

  alert(`📤 Wysyłka zakończona.\nWysłano: ${sent}\nNieudane: ${failed}`);
  return { status: "DONE", sent, failed, remaining: remaining.length };
}

// helper: download json locally (backup)
function downloadJson(filename, dataObj) {
  const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

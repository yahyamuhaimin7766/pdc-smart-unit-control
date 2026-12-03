const CACHE_KEY = "pdc_smart_unit_prod_v1";
const URL_OVERRIDE_KEY = "pdc_apps_script_url_override";

// Tempel URL Web App Google Apps Script Anda di bawah ini:
const DEFAULT_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbweyHEcsX_Y8nz34dK5XEXrlOJs9nqY2vuLfaublP7PwKHrPgltrNHP_t3eZOvmB6Pz/exec";

export function getApiUrl() {
  return localStorage.getItem(URL_OVERRIDE_KEY) || import.meta.env.VITE_APPS_SCRIPT_URL || DEFAULT_APPS_SCRIPT_URL || "";
}

export function setApiUrlOverride(url) {
  if (!url) {
    localStorage.removeItem(URL_OVERRIDE_KEY);
  } else {
    localStorage.setItem(URL_OVERRIDE_KEY, url.trim());
  }
}

export function loadCachedData() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Cache parse error:", e);
  }
  return { units: [], logs: [] };
}

export function saveCachedData(payload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn("Cache write error:", e);
  }
}

export async function fetchAllUnits() {
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    throw new Error("URL Google Apps Script belum diatur.");
  }

  const res = await fetch(`${apiUrl}?action=getAllData`, {
    method: "GET",
    cache: "no-store",
  });
  const json = await res.json();
  if (json && json.success) {
    saveCachedData(json);
    return json;
  }
  throw new Error(json.message || "Gagal memuat data dari Google Sheets");
}

export async function postAction(payload) {
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    return {
      success: false,
      message: "Gagal menyimpan: URL Google Apps Script belum diatur.",
    };
  }

  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (json.success && json.data) {
    saveCachedData(json.data);
  }
  return json;
}

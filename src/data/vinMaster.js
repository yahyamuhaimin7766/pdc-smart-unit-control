export const DAIHATSU_MODELS = ["SIGRA", "AYLA", "TERIOS", "NEW XENIA", "XENIA", "ROCKY", "SIRION", "GRAN MAX PU", "GRAN MAX MB", "GRAN MAX BV", "LUXIO"];

export const DAIHATSU_VARIANTS = ["1.0 D", "1.0 M", "1.2 X", "1.2 R", "1.2 R DELUXE", "1.3 X", "1.3 R", "1.3 R ADS", "1.5 R", "1.5 R CUSTOM", "1.5 X", "R", "X", "M", "D", "1.3 PU", "1.5 PU", "1.3 BV", "1.3 D", "1.5 M"];

export const DAIHATSU_COLORS = [
  "WHITE",
  "ICY WHITE",
  "ULTRA BLACK SOLID",
  "BLACK",
  "CLASSIC SILVER",
  "GLITTERING SILVER",
  "DARK GREY METALLIC",
  "SCARLET RED",
  "COMPANION RED",
  "ORANGE METALLIC",
  "YELLOW METALLIC",
  "BRONZE METALLIC",
  "BLUE METALLIC",
];

// Kamus kode warna & alias stiker kaca Astra Daihatsu -> Nama standar DAIHATSU_COLORS
const COLOR_ALIAS_RULES = [
  { target: "ICY WHITE", patterns: ["ICY WHITE", "W09", "W19", "W24"] },
  { target: "WHITE", patterns: ["WHITE", "PUTIH", "SOLID WHITE", "W01"] },
  { target: "ULTRA BLACK SOLID", patterns: ["ULTRA BLACK", "BLACK SOLID", "X07", "X12", "X13"] },
  { target: "BLACK", patterns: ["BLACK", "HITAM", "209"] },
  { target: "CLASSIC SILVER", patterns: ["CLASSIC SILVER", "S28", "1E0"] },
  { target: "GLITTERING SILVER", patterns: ["GLITTERING SILVER", "SILVER METALLIC", "SILVER", "S40", "1G3"] },
  { target: "DARK GREY METALLIC", patterns: ["DARK GREY", "DARK GRAY", "GREY METALLIC", "GREY", "GRAY", "ABU", "1E7", "1G6", "S38"] },
  { target: "SCARLET RED", patterns: ["SCARLET RED", "R67", "R75"] },
  { target: "COMPANION RED", patterns: ["COMPANION RED", "RED METALLIC", "RED", "MERAH", "R71", "3Q3"] },
  { target: "ORANGE METALLIC", patterns: ["ORANGE", "R72", "4R8"] },
  { target: "YELLOW METALLIC", patterns: ["YELLOW", "KUNING", "Y13", "5B7"] },
  { target: "BRONZE METALLIC", patterns: ["BRONZE", "COKLAT", "T22", "4T3"] },
  { target: "BLUE METALLIC", patterns: ["BLUE", "BIRU", "B79", "8X2"] },
];

export const DEFAULT_VIN_MASTER = [
  // SIGRA
  { prefix: "MHKS6GJ1", model: "SIGRA", varian: "1.0 D" },
  { prefix: "MHKS6GJ2", model: "SIGRA", varian: "1.0 M" },
  { prefix: "MHKS6GJ3", model: "SIGRA", varian: "1.2 X" },
  { prefix: "MHKS6GJ6", model: "SIGRA", varian: "1.2 R" },
  { prefix: "MHKS6GJ7", model: "SIGRA", varian: "1.2 R DELUXE" },
  // AYLA
  { prefix: "MHKA6GJ1", model: "AYLA", varian: "1.0 M" },
  { prefix: "MHKA6GJ2", model: "AYLA", varian: "1.0 X" },
  { prefix: "MHKA6GJ6", model: "AYLA", varian: "1.2 R" },
  // TERIOS
  { prefix: "MHKG8FA2", model: "TERIOS", varian: "1.5 X" },
  { prefix: "MHKG8FA3", model: "TERIOS", varian: "1.5 R" },
  { prefix: "MHKG8FA4", model: "TERIOS", varian: "1.5 R CUSTOM" },
  // NEW XENIA
  { prefix: "MHKAA1BA", model: "NEW XENIA", varian: "1.3 M" },
  { prefix: "MHKAA1BB", model: "NEW XENIA", varian: "1.3 X" },
  { prefix: "MHKAA1BC", model: "NEW XENIA", varian: "1.3 R" },
  { prefix: "MHKAA2BC", model: "NEW XENIA", varian: "1.5 R" },
  // ROCKY
  { prefix: "MHKA2BA1", model: "ROCKY", varian: "1.2 M" },
  { prefix: "MHKA2BA2", model: "ROCKY", varian: "1.2 X" },
  { prefix: "MHKA2BB3", model: "ROCKY", varian: "1.0 R" },
  // GRAN MAX & LUXIO
  { prefix: "MHKP3CA1", model: "GRAN MAX PU", varian: "1.3 PU" },
  { prefix: "MHKP3CA2", model: "GRAN MAX PU", varian: "1.5 PU" },
  { prefix: "MHKB3BA1", model: "GRAN MAX MB", varian: "1.3 D" },
  { prefix: "MHKB3BA2", model: "GRAN MAX MB", varian: "1.5 M" },
  { prefix: "MHKL3BA1", model: "LUXIO", varian: "1.5 X" },
];

export function normalizeDaihatsuColor(rawText) {
  if (!rawText) return "";
  const upper = String(rawText)
    .toUpperCase()
    .replace(/[^A-Z0-9\s/-]/g, " ");

  for (const rule of COLOR_ALIAS_RULES) {
    for (const pat of rule.patterns) {
      const regex = new RegExp(`(^|[^A-Z0-9])${pat}([^A-Z0-9]|$)`);
      if (regex.test(upper)) {
        return rule.target;
      }
    }
  }
  return "";
}

export function lookupVinMaster(vin, masterList = DEFAULT_VIN_MASTER) {
  if (!vin) return null;
  const clean = String(vin)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (clean.length < 6) return null;

  for (const item of masterList) {
    if (clean.startsWith(item.prefix.toUpperCase())) {
      return { model: item.model, varian: item.varian };
    }
  }
  return null;
}

/**
 * Mengekstrak VIN (17 karakter), Model, Varian, dan Warna sekaligus dari teks stiker kaca
 */
export function extractStickerInfoFromText(rawText, masterList = DEFAULT_VIN_MASTER) {
  const upper = String(rawText || "").toUpperCase();
  const lines = upper
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Cari VIN 17 karakter (diawali MHK untuk Daihatsu Indonesia atau 17 alfanumerik valid)
  const compact = upper.replace(/[^A-Z0-9]/g, " ");
  const tokens = compact.split(/\s+/);

  let detectedVin = "";
  for (const tok of tokens) {
    if (tok.startsWith("MHK") && tok.length >= 17) {
      detectedVin = tok.slice(0, 17);
      break;
    }
  }
  if (!detectedVin) {
    for (const tok of tokens) {
      if (tok.length === 17 && /^[A-HJ-NPR-Z0-9]{17}$/.test(tok)) {
        detectedVin = tok;
        break;
      }
    }
  }

  // 2. Hapus VIN sebelum mendeteksi warna/model agar kode di dalam VIN tidak salah terbaca
  const textWithoutVin = detectedVin ? upper.replace(detectedVin, " ") : upper;
  const detectedColor = normalizeDaihatsuColor(textWithoutVin);

  // 3. Cari Model & Varian dari VIN Master atau teks stiker
  const vinMaster = lookupVinMaster(detectedVin, masterList);
  let detectedModel = vinMaster ? vinMaster.model : "";
  let detectedVarian = vinMaster ? vinMaster.varian : "";

  if (!detectedModel) {
    for (const m of DAIHATSU_MODELS) {
      if (textWithoutVin.includes(m)) {
        detectedModel = m;
        break;
      }
    }
  }

  for (const line of lines) {
    if (detectedVin && line.includes(detectedVin)) continue;
    for (const m of DAIHATSU_MODELS) {
      if (line.includes(m)) {
        detectedModel = m;
        break;
      }
    }
  }

  if (!detectedVarian) {
    const sortedVariants = [...DAIHATSU_VARIANTS].sort((a, b) => b.length - a.length);
    for (const v of sortedVariants) {
      const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(^|[^A-Z0-9])${escaped}([^A-Z0-9]|$)`);
      if (regex.test(textWithoutVin)) {
        detectedVarian = v;
        break;
      }
    }
  }

  return {
    vin: detectedVin,
    model: detectedModel,
    varian: detectedVarian,
    warna: detectedColor,
    matched: Boolean(detectedModel || detectedColor),
  };
}

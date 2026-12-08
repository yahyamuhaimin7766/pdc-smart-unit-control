export const DAIHATSU_MODELS = ["SIGRA", "AYLA", "TERIOS", "NEW XENIA", "XENIA", "ROCKY", "SIRION", "NEW MINIBUS", "MINIBUS", "BLINDVAN", "PICK UP", "LUXIO"];

export const DAIHATSU_VARIANTS = ["1.3 FF FH", "1.5 PS FH", "1.5 STD", "1.5 3W", "1.3 3W", "1.3 FH", "X 1.3", "R 1.5", "R-1.5", "X-1.2", "R-1.2", "1.5 D", "STD", "1.5", "1.3", "1.2", "D+", "R", "X", "M", "D"];

// Tetap 9 warna standar sesuai ketentuan
export const DAIHATSU_COLORS = ["BLACK", "WHITE", "SILVER", "RED", "YELLOW", "GREY", "BRONZE", "ORANGE", "GREEN"];

// Master VIN lengkap (106 prefix resmi)
export const DEFAULT_VIN_MASTER = [
  { prefix: "MHKV5EA1J", model: "XENIA", varian: "X 1.3" },
  { prefix: "MHKV5EA2J", model: "XENIA", varian: "R" },
  { prefix: "MHKV5EB1J", model: "XENIA", varian: "X" },
  { prefix: "MHKV5EB2J", model: "XENIA", varian: "R" },
  { prefix: "MHKV5FA2J", model: "XENIA", varian: "R-1.5" },
  { prefix: "MHKV5FB2J", model: "XENIA", varian: "R-1.5" },
  { prefix: "MHKG8FA1J", model: "TERIOS", varian: "X" },
  { prefix: "MHKG8FA2J", model: "TERIOS", varian: "R" },
  { prefix: "MHKG8FB1J", model: "TERIOS", varian: "X" },
  { prefix: "MHKG8FB2J", model: "TERIOS", varian: "R" },
  { prefix: "MHKV3BA3J", model: "MINIBUS", varian: "1.3 FH" },
  { prefix: "MHKV3BA6J", model: "MINIBUS", varian: "1.3 FF FH" },
  { prefix: "MHKV3CA3J", model: "MINIBUS", varian: "1.5 PS FH" },
  { prefix: "MHKV3FA3J", model: "NEW MINIBUS", varian: "1.5 D" },
  { prefix: "MHKW3CA1J", model: "LUXIO", varian: "D" },
  { prefix: "MHKW3CA3J", model: "LUXIO", varian: "X" },
  { prefix: "MHKW3CB3J", model: "LUXIO", varian: "X" },
  { prefix: "MHKB3BA1J", model: "BLINDVAN", varian: "1.3" },
  { prefix: "MHKB3CA1J", model: "BLINDVAN", varian: "1.3" },
  { prefix: "MHKS4DA1J", model: "AYLA", varian: "D+" },
  { prefix: "MHKS4DA2J", model: "AYLA", varian: "M" },
  { prefix: "MHKS4DA3J", model: "AYLA", varian: "X" },
  { prefix: "MHKS4DB2J", model: "AYLA", varian: "M" },
  { prefix: "MHKS4DB3J", model: "AYLA", varian: "X" },
  { prefix: "MHKS4GA4J", model: "AYLA", varian: "X-1.2" },
  { prefix: "MHKS4GA5J", model: "AYLA", varian: "R-1.2" },
  { prefix: "MHKS4GB4J", model: "AYLA", varian: "X-1.2" },
  { prefix: "MHKS4GB5J", model: "AYLA", varian: "R-1.2" },
  { prefix: "MHKS6DJ1J", model: "SIGRA", varian: "D" },
  { prefix: "MHKS6DJ2J", model: "SIGRA", varian: "M" },
  { prefix: "MHKS6GJ3J", model: "SIGRA", varian: "X" },
  { prefix: "MHKS6GJ6J", model: "SIGRA", varian: "R" },
  { prefix: "MHKS6GK6J", model: "SIGRA", varian: "R" },
  { prefix: "MHKS6GK3J", model: "SIGRA", varian: "X" },
  { prefix: "PM2M804S1", model: "SIRION", varian: "STD" },
  { prefix: "MHKB3FA1J", model: "BLINDVAN", varian: "1.5" },
  { prefix: "MHKP3BA1J", model: "PICK UP", varian: "1.3" },
  { prefix: "MHKT3CA1J", model: "PICK UP", varian: "1.5 3W" },
  { prefix: "MHKT3BA1J", model: "PICK UP", varian: "1.3 3W" },
  { prefix: "MHKP3FA1J", model: "PICK UP", varian: "1.5 STD" },
  { prefix: "MHKT3FA1J", model: "PICK UP", varian: "1.5 3W" },
  { prefix: "MHKAA1AA1", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA2", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA3", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA4", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA5", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA7", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA8", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AAX", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA6", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA0", model: "ROCKY", varian: "R" },
  { prefix: "MHKAA1AA9", model: "ROCKY", varian: "R" },
  { prefix: "MHKAB1AA0", model: "ROCKY", varian: "1.2" },
  { prefix: "MHKAB1AA1", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA2", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA3", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA4", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA5", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA6", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA7", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA8", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AA9", model: "ROCKY", varian: "X-1.2" },
  { prefix: "MHKAB1AAX", model: "ROCKY", varian: "X-1.2" },
  { prefix: "PM2M804S3", model: "SIRION", varian: "STD" },
  { prefix: "MHKAA1AY0", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY1", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY2", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY3", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY4", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY5", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY6", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY7", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY8", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AY9", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAA1AYX", model: "NEW XENIA", varian: "X 1.3" },
  { prefix: "MHKAB1AY0", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY3", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY8", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY2", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY6", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY4", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY5", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY7", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AYX", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY1", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAB1AY9", model: "NEW XENIA", varian: "R 1.5" },
  { prefix: "MHKAA1AC0", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC1", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC2", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC3", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC4", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC5", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC6", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC7", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC8", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1AC9", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAA1ACX", model: "NEW AYLA", varian: "X" },
  { prefix: "MHKAB1AC0", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC1", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC2", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC3", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC4", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC5", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC6", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC7", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC8", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1AC9", model: "NEW AYLA", varian: "R" },
  { prefix: "MHKAB1ACX", model: "NEW AYLA", varian: "R" },
];

// Tahap 1: Nama warna stiker & toleransi typo OCR -> dipetakan ke 9 warna standar
const COLOR_NAME_RULES = [
  {
    target: "WHITE",
    tokens: ["ICY WHITE", "SOLID WHITE", "PEARL WHITE", "WHITE", "WH1TE", "WHTE", "VVHITE", "PUTIH"],
  },
  {
    target: "BLACK",
    tokens: ["ULTRA BLACK", "BLACK SOLID", "BLACK ME", "BLACK", "B1ACK", "8LACK", "BLACX", "HITAM"],
  },
  {
    target: "SILVER",
    tokens: ["CLASSIC SILVER", "GLITTERING SILVER", "SILVER ME", "SILVER", "S1LVER", "5ILVER", "SLIVER", "SILVFR"],
  },
  {
    target: "GREY",
    tokens: ["DARK GREY", "DARK GRAY", "GRANITE GREY", "GREY ME", "GRAY ME", "GREY", "GRAY", "GR3Y", "GREV", "GRFY", "GPEY", "ABU"],
  },
  {
    target: "RED",
    tokens: ["DARK RED", "SCARLET RED", "COMPANION RED", "RED ME", "RED MM", "RED", "R3D", "MERAH"],
  },
  {
    target: "YELLOW",
    tokens: ["YELLOW ME", "YELLOW", "YELL0W", "VELLOW", "YELOW", "KUNING"],
  },
  {
    target: "BRONZE",
    tokens: ["BRONZE ME", "BRONZE", "BR0NZE", "BRON2E", "COKLAT"],
  },
  {
    target: "ORANGE",
    tokens: ["ORANGE ME", "ORANGE", "0RANGE", "ORAN6E"],
  },
  {
    target: "GREEN",
    tokens: ["GREEN ME", "GREEN", "GR3EN", "6REEN", "HIJAU"],
  },
];

// Tahap 2: Kode cat resmi pabrik Daihatsu pada stiker kaca (bebas angka ambigu)
const DAIHATSU_PAINT_CODE_RULES = [
  { target: "WHITE", codes: ["W09", "WO9", "W19", "W24", "W01"] },
  { target: "BLACK", codes: ["X07", "XO7", "X12", "X13", "X11"] },
  { target: "SILVER", codes: ["S28", "S40", "S42", "1E0"] },
  { target: "GREY", codes: ["1E7", "1G3", "1G6", "S38", "S43"] },
  { target: "RED", codes: ["3Q3", "R67", "R71", "R75", "R40"] },
  { target: "YELLOW", codes: ["Y13", "Y15", "5B7"] },
  { target: "BRONZE", codes: ["T22", "T23", "4T3"] },
  { target: "ORANGE", codes: ["R72", "4R8"] },
  { target: "GREEN", codes: ["G55", "6W2"] },
];

function matchColorInSegment(segment) {
  const clean = String(segment || "")
    .toUpperCase()
    .replace(/[^A-Z0-9\s/-]/g, " ");
  if (!clean.trim()) return "";

  // 1. Prioritas kata nama warna (WHITE, BLACK ME, DARK RED, DARK GREY, dll.)
  for (const rule of COLOR_NAME_RULES) {
    for (const tok of rule.tokens) {
      const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(^|[^A-Z0-9])${escaped}([^A-Z0-9]|$)`);
      if (regex.test(clean)) {
        return rule.target;
      }
    }
  }

  // 2. Prioritas kode cat pabrik Daihatsu (W09, X12, S28, 3Q3, 1E7, dll.)
  for (const rule of DAIHATSU_PAINT_CODE_RULES) {
    for (const code of rule.codes) {
      const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(^|[^A-Z0-9])${escaped}([^A-Z0-9]|$)`);
      if (regex.test(clean)) {
        return rule.target;
      }
    }
  }

  return "";
}

export function normalizeDaihatsuColor(rawText) {
  if (!rawText) return "";
  const upper = String(rawText).toUpperCase();

  // Buang VIN (MHK... / PM2...) & kode model/mesin agar tidak mengganggu deteksi warna
  const sanitized = upper
    .replace(/\b(MHK|PM2)[A-Z0-9]{10,14}\b/g, " ")
    .replace(/\b[BFWAS]\d{3}[A-Z]{2}\b/g, " ")
    .replace(/\b[123](NR|SZ|KR)\b/g, " ");

  const lines = sanitized
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Prioritas 1: Baris yang jelas merupakan baris warna stiker (ada kata COLOR/WARNA/ME./MM./SOLID)
  const priorityLines = lines.filter((l) => /\b(COLOR|WARNA|CLR|ME|MM|SOLID|METALLIC|PEARL)\b/.test(l));
  for (const line of priorityLines) {
    const found = matchColorInSegment(line);
    if (found) return found;
  }

  // Prioritas 2: Periksa baris lainnya satu per satu
  for (const line of lines) {
    const found = matchColorInSegment(line);
    if (found) return found;
  }

  return matchColorInSegment(sanitized);
}

export function normalizeVinOcr(rawVin) {
  let clean = String(rawVin || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (clean.length > 17) clean = clean.slice(0, 17);
  if (clean.length === 17) {
    // 6 digit terakhir pada VIN standar selalu angka
    const head = clean.slice(0, 11);
    const tail = clean.slice(11).replace(/O/g, "0").replace(/Q/g, "0").replace(/I/g, "1").replace(/Z/g, "2").replace(/S/g, "5").replace(/B/g, "8");
    clean = head + tail;
  }
  return clean;
}

export function lookupVinMaster(vin, masterList = DEFAULT_VIN_MASTER) {
  if (!vin) return null;
  const clean = normalizeVinOcr(vin);
  if (clean.length < 8) return null;

  for (const item of masterList) {
    const pref = String(item.prefix || "").toUpperCase();
    if (clean.startsWith(pref)) {
      return {
        prefix: pref,
        model: item.model,
        varian: item.varian,
        correctedVin: clean,
      };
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

  const compact = upper.replace(/[^A-Z0-9]/g, " ");
  const tokens = compact.split(/\s+/);

  let detectedVin = "";
  for (const tok of tokens) {
    if ((tok.startsWith("MHK") || tok.startsWith("PM2")) && tok.length >= 17) {
      detectedVin = normalizeVinOcr(tok.slice(0, 17));
      break;
    }
  }
  if (!detectedVin) {
    for (const tok of tokens) {
      if (tok.length === 17 && /^[A-HJ-NPR-Z0-9]{17}$/.test(tok)) {
        detectedVin = normalizeVinOcr(tok);
        break;
      }
    }
  }

  // Hapus VIN sebelum mendeteksi warna/model agar karakter di dalam VIN tidak ikut terbaca
  const textWithoutVin = detectedVin ? upper.replace(detectedVin, " ") : upper;
  const detectedColor = normalizeDaihatsuColor(textWithoutVin);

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

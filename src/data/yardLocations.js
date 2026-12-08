export const MAX_UNITS_PER_SLOT = 2;

export const YARD_BLOCK_CONFIG = [
  // 1U - 7U & 1S - 7S : 01 - 42
  { block: "1U", max: 42 },
  { block: "1S", max: 42 },
  { block: "2U", max: 42 },
  { block: "2S", max: 42 },
  { block: "3U", max: 42 },
  { block: "3S", max: 42 },
  { block: "4U", max: 42 },
  { block: "4S", max: 42 },
  { block: "5U", max: 42 },
  { block: "5S", max: 42 },
  { block: "6U", max: 42 },
  { block: "6S", max: 42 },
  { block: "7U", max: 42 },
  { block: "7S", max: 42 },

  // 8U - 9U & 8S - 9S : 01 - 82
  { block: "8U", max: 82 },
  { block: "8S", max: 82 },
  { block: "9U", max: 82 },
  { block: "9S", max: 82 },

  // 10U & 10S : 01 - 107
  { block: "10U", max: 107 },
  { block: "10S", max: 107 },

  // 11U : 01 - 84 & 11S : 01 - 92
  { block: "11U", max: 84 },
  { block: "11S", max: 92 },

  // 12S : 01 - 47
  { block: "12S", max: 47 },
];

export const ALL_YARD_BLOCKS = YARD_BLOCK_CONFIG.map((b) => b.block);

/**
 * Menyeragamkan penulisan lokasi agar data lama & baru sinkron
 * Contoh: "1s-4", "10S.107", "10S -28" -> "1S-04", "10S-107", "10S-28"
 */
export function normalizeSlotCode(raw) {
  if (!raw) return "";
  const clean = String(raw).trim().toUpperCase();
  if (clean === "P" || clean === "C") return clean;

  const match = clean.match(/^0*(\d{1,2})\s*([US])\s*[-.\s]*0*(\d{1,3})$/);
  if (match) {
    const blockNum = match[1];
    const dir = match[2];
    const slotNum = match[3].padStart(2, "0");
    return `${blockNum}${dir}-${slotNum}`;
  }
  return clean.replace(/\s+/g, "");
}

/**
 * Menghasilkan seluruh daftar 1.353 slot lokasi standar
 */
export function generateMasterSlots() {
  const slots = [];
  for (const cfg of YARD_BLOCK_CONFIG) {
    for (let i = 1; i <= cfg.max; i++) {
      const numStr = String(i).padStart(2, "0");
      slots.push({
        code: `${cfg.block}-${numStr}`,
        block: cfg.block,
        number: i,
        isCustom: false,
      });
    }
  }
  return slots;
}

const MASTER_SLOTS_CACHE = generateMasterSlots();

/**
 * Menggabungkan 1.353 slot kosong dengan data unit IN_STOCK yang sudah masuk di Google Sheets.
 * Urutan parkir dalam 1 slot (maks 2 unit):
 * - Index 0 (masuk lebih dulu) = Depan (1/2)
 * - Index 1 (masuk berikutnya)   = Belakang (2/2)
 */
export function buildYardState(units = []) {
  const activeUnits = units.filter((u) => u.status === "IN_STOCK");

  // Kelompokkan unit aktif berdasarkan kode lokasi ternormalisasi
  const groupedBySlot = new Map();
  for (const u of activeUnits) {
    const code = normalizeSlotCode(u.lokasi);
    if (!code || code === "P" || code === "C") continue;
    if (!groupedBySlot.has(code)) {
      groupedBySlot.set(code, []);
    }
    groupedBySlot.get(code).push(u);
  }

  // Urutkan penghuni tiap slot berdasarkan waktu masuk terlama -> terbaru (Depan lalu Belakang)
  for (const [, list] of groupedBySlot.entries()) {
    list.sort((a, b) => {
      const ta = a.tanggalMasuk ? new Date(a.tanggalMasuk).getTime() : 0;
      const tb = b.tanggalMasuk ? new Date(b.tanggalMasuk).getTime() : 0;
      return ta - tb;
    });
  }

  const unitPositionMap = {};
  const knownCodes = new Set();
  const slots = [];

  for (const baseSlot of MASTER_SLOTS_CACHE) {
    knownCodes.add(baseSlot.code);
    const occupants = groupedBySlot.get(baseSlot.code) || [];
    const depan = occupants[0] || null;
    const belakang = occupants[1] || null;

    if (depan) {
      unitPositionMap[depan.vin] = {
        slotCode: baseSlot.code,
        positionIndex: 1,
        positionLabel: "Depan",
        totalInSlot: occupants.length,
        partnerVin: belakang ? belakang.vin : "",
      };
    }
    if (belakang) {
      unitPositionMap[belakang.vin] = {
        slotCode: baseSlot.code,
        positionIndex: 2,
        positionLabel: "Belakang",
        totalInSlot: occupants.length,
        partnerVin: depan ? depan.vin : "",
      };
    }

    slots.push({
      ...baseSlot,
      occupants,
      depan,
      belakang,
      count: occupants.length,
      availableSpaces: Math.max(0, MAX_UNITS_PER_SLOT - occupants.length),
      status: occupants.length === 0 ? "EMPTY" : occupants.length < MAX_UNITS_PER_SLOT ? "PARTIAL" : "FULL",
    });
  }

  // Jika ada data stok lama di Google Sheets yang kode lokasinya di luar daftar standar, tetap tampilkan agar tidak hilang
  for (const [code, occupants] of groupedBySlot.entries()) {
    if (knownCodes.has(code)) continue;
    const depan = occupants[0] || null;
    const belakang = occupants[1] || null;
    const blockMatch = code.match(/^([0-9]+[US])/);
    const blockName = blockMatch ? blockMatch[1] : "LAINNYA";

    if (depan) {
      unitPositionMap[depan.vin] = {
        slotCode: code,
        positionIndex: 1,
        positionLabel: "Depan",
        totalInSlot: occupants.length,
        partnerVin: belakang ? belakang.vin : "",
      };
    }
    if (belakang) {
      unitPositionMap[belakang.vin] = {
        slotCode: code,
        positionIndex: 2,
        positionLabel: "Belakang",
        totalInSlot: occupants.length,
        partnerVin: depan ? depan.vin : "",
      };
    }

    slots.push({
      code,
      block: blockName,
      number: 999,
      isCustom: true,
      occupants,
      depan,
      belakang,
      count: occupants.length,
      availableSpaces: Math.max(0, MAX_UNITS_PER_SLOT - occupants.length),
      status: occupants.length === 0 ? "EMPTY" : occupants.length < MAX_UNITS_PER_SLOT ? "PARTIAL" : "FULL",
    });
  }

  const emptySlots = slots.filter((s) => s.count === 0).length;
  const partialSlots = slots.filter((s) => s.count === 1).length;
  const fullSlots = slots.filter((s) => s.count >= MAX_UNITS_PER_SLOT).length;
  const totalCapacity = slots.length * MAX_UNITS_PER_SLOT;
  const occupiedCapacity = activeUnits.length;

  return {
    slots,
    unitPositionMap,
    summary: {
      totalSlots: slots.length,
      emptySlots,
      partialSlots,
      fullSlots,
      totalCapacity,
      occupiedCapacity,
      remainingCapacity: Math.max(0, totalCapacity - occupiedCapacity),
    },
  };
}

<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-box">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px">
        <h3 style="font-size: 16px; font-weight: 800; display: flex; align-items: center; gap: 8px">
          <ScanLine :size="20" color="#003B7E" />
          Scan OCR Label Unit (VIN, Tipe &amp; Warna)
        </h3>
        <button class="btn btn-outline" style="padding: 6px 10px" @click="$emit('close')">
          <X :size="16" />
        </button>
      </div>

      <p style="font-size: 13px; color: #64748b; margin-bottom: 14px">Foto stiker spesifikasi unit pada kaca mobil. Sistem otomatis membaca <strong>VIN</strong>, <strong>Tipe/Varian</strong>, dan <strong>Warna</strong>.</p>

      <label
        style="
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 2px dashed #94a3b8;
          border-radius: 12px;
          padding: 20px 16px;
          background: #f8fafc;
          cursor: pointer;
          text-align: center;
          margin-bottom: 14px;
        "
      >
        <Camera :size="30" color="#003B7E" style="margin-bottom: 6px" />
        <span style="font-weight: 700; font-size: 14px; color: #0f172a"> Buka Kamera / Pilih Foto Stiker Unit </span>
        <span style="font-size: 12px; color: #64748b; margin-top: 2px"> Pastikan tulisan Warna &amp; 17 digit VIN (MHK... / PM2...) terlihat jelas </span>
        <input type="file" accept="image/*" capture="environment" style="display: none" @change="handleImageUpload" />
      </label>

      <div v-if="previewUrl" style="margin-bottom: 12px; text-align: center">
        <img :src="previewUrl" alt="Preview VIN" style="max-height: 130px; border-radius: 8px; border: 1px solid #cbd5e1" />
      </div>

      <div v-if="isScanning" style="padding: 12px; background: #e6f0fa; border-radius: 9px; margin-bottom: 12px">
        <div style="font-size: 13px; font-weight: 700; color: #003b7e; margin-bottom: 4px">Membaca VIN, Tipe Mobil &amp; Warna... {{ progress }}%</div>
        <div style="height: 6px; background: #cbd5e1; border-radius: 99px; overflow: hidden">
          <div :style="{ width: progress + '%', height: '100%', background: '#003B7E', transition: 'width 0.2s' }"></div>
        </div>
      </div>

      <div v-if="detectedVin" style="margin-bottom: 14px">
        <label style="font-size: 11px; font-weight: 700; color: #475569; display: block; margin-bottom: 4px"> NOMOR VIN TERBACA (DAPAT DIEDIT JIKA PERLU): </label>
        <input
          v-model="detectedVin"
          type="text"
          maxlength="17"
          class="mono"
          style="width: 100%; padding: 10px 12px; border: 2px solid #003b7e; border-radius: 9px; font-size: 16px; font-weight: 800; text-transform: uppercase; background: #f8fafc"
        />

        <!-- Hasil Pencocokan Otomatis Tipe, Varian & Warna -->
        <div style="margin-top: 10px; padding: 12px; background: #ecfdf5; border: 1.5px solid #10b981; border-radius: 10px">
          <div style="font-size: 11px; font-weight: 800; color: #047857; text-transform: uppercase">✓ Teridentifikasi Otomatis {{ masterMatch ? `(Prefix: ${masterMatch.prefix})` : "" }}</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-top: 8px">
            <div>
              <div style="font-size: 10px; color: #065f46; font-weight: 700">TIPE / MODEL</div>
              <div style="font-size: 14px; font-weight: 800; color: #0f172a">
                {{ masterMatch ? masterMatch.model : "-" }}
              </div>
            </div>
            <div>
              <div style="font-size: 10px; color: #065f46; font-weight: 700">VARIAN</div>
              <div style="font-size: 14px; font-weight: 800; color: #003b7e">
                {{ masterMatch ? masterMatch.varian : "-" }}
              </div>
            </div>
            <div>
              <div style="font-size: 10px; color: #065f46; font-weight: 700">WARNA</div>
              <select v-model="detectedColor" style="width: 100%; margin-top: 2px; padding: 3px 6px; border-radius: 6px; border: 1px solid #10b981; font-weight: 800; font-size: 13px; color: #0f172a; background: #ffffff">
                <option value="">- PILIH -</option>
                <option v-for="c in DAIHATSU_COLORS" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div v-if="rawText && !detectedVin" style="font-size: 12px; color: #b91c1c; margin-bottom: 12px">VIN 17 karakter belum terbaca utuh. Silakan foto ulang lebih dekat atau ketik manual.</div>

      <div style="display: flex; justify-content: flex-end; gap: 8px">
        <button class="btn btn-outline" @click="$emit('close')">Batal</button>
        <button class="btn btn-primary" :disabled="!detectedVin" @click="confirmVin"><Check :size="16" /> Gunakan Data Ini</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { Camera, ScanLine, X, Check } from "lucide-vue-next";
import { DEFAULT_VIN_MASTER, DAIHATSU_COLORS, normalizeVinOcr, lookupVinMaster, detectColorFromOcr } from "../data/vinMaster.js";

const emit = defineEmits(["close", "detected"]);

const previewUrl = ref("");
const isScanning = ref(false);
const progress = ref(0);
const detectedVin = ref("");
const detectedColor = ref("");
const rawText = ref("");

const masterMatch = computed(() => {
  if (!detectedVin.value) return null;
  return lookupVinMaster(detectedVin.value, DEFAULT_VIN_MASTER);
});

function extractVinFromText(text) {
  const lines = text.toUpperCase().split(/\r?\n/);

  // Prioritas 1: Baris di sekitar label VEHICLE IDENTIFICATION NUMBER (menghindari SAP / PO / RRN)
  for (let i = 0; i < lines.length; i++) {
    if (/VIN|IDENTIFICATION|RANGKA|CHASSIS/.test(lines[i])) {
      const windowText = [lines[i], lines[i + 1] || ""].join("").replace(/[^A-Z0-9]/g, "");
      const vinNearLabel = windowText.match(/(?:MHK|PM2)[A-Z0-9]{14}/);
      if (vinNearLabel) {
        const normalized = normalizeVinOcr(vinNearLabel[0]);
        const match = lookupVinMaster(normalized, DEFAULT_VIN_MASTER);
        return match ? match.correctedVin : normalized;
      }
    }
  }

  // Prioritas 2: Pola 17 karakter MHK... / PM2... di seluruh teks label
  const cleanedLines = lines.map((line) => line.replace(/[^A-Z0-9]/g, ""));
  for (const token of cleanedLines) {
    const vinMatch = token.match(/(?:MHK|PM2)[A-Z0-9]{14}/);
    if (vinMatch) {
      const normalized = normalizeVinOcr(vinMatch[0]);
      const match = lookupVinMaster(normalized, DEFAULT_VIN_MASTER);
      return match ? match.correctedVin : normalized;
    }
  }

  return "";
}

async function handleImageUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  previewUrl.value = URL.createObjectURL(file);
  isScanning.value = true;
  progress.value = 10;
  detectedVin.value = "";
  detectedColor.value = "";
  rawText.value = "";

  try {
    const Tesseract = await import("tesseract.js");
    const result = await Tesseract.recognize(file, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text" && m.progress) {
          progress.value = Math.round(m.progress * 100);
        }
      },
    });

    const text = result.data.text || "";
    rawText.value = text;
    detectedVin.value = extractVinFromText(text);
    detectedColor.value = detectColorFromOcr(text);
  } catch (err) {
    console.error("OCR Error:", err);
  } finally {
    isScanning.value = false;
  }
}

function confirmVin() {
  if (!detectedVin.value) return;
  const clean = normalizeVinOcr(detectedVin.value);
  const match = lookupVinMaster(clean, DEFAULT_VIN_MASTER);

  emit("detected", {
    vin: match ? match.correctedVin : clean,
    model: match ? match.model : "",
    varian: match ? match.varian : "",
    warna: detectedColor.value || "",
    matched: Boolean(match),
  });
  emit("close");
}
</script>

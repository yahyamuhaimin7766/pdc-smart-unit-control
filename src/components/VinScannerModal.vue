<template>
  <div class="ocr-overlay" @click.self="closeModal">
    <div class="ocr-card">
      <div class="ocr-header">
        <div>
          <div class="ocr-title">SCAN STIKER VIN &amp; WARNA</div>
          <div class="ocr-sub">Arahkan kotak ke stiker kaca — otomatis terbaca &amp; terisi</div>
        </div>
        <button type="button" class="ocr-close-btn" @click="closeModal">
          <X :size="18" />
        </button>
      </div>

      <div class="ocr-viewport-wrap">
        <video ref="videoRef" autoplay playsinline muted class="ocr-video"></video>

        <!-- Panduan Area Stiker (ROI Crop) -->
        <div class="ocr-roi-box">
          <div class="ocr-roi-label">POSISIKAN STIKER VIN &amp; WARNA DI DALAM KOTAK</div>
          <div class="ocr-scan-line"></div>
        </div>

        <div v-if="cameraError" class="ocr-error-box">
          {{ cameraError }}
        </div>
      </div>

      <!-- Status Kecepatan & Hasil Instan -->
      <div class="ocr-status-bar">
        <span class="ocr-status-dot" :class="{ busy: isProcessing }"></span>
        <span>{{ statusText }}</span>
      </div>

      <!-- Tombol Jepret Cepat & Galeri -->
      <div class="ocr-footer">
        <button type="button" class="btn btn-primary ocr-capture-btn" :disabled="isProcessing || Boolean(cameraError)" @click="captureAndScanOnce">
          <Camera :size="18" />
          {{ isProcessing ? "Membaca Stiker..." : "Jepret & Baca Sekarang" }}
        </button>

        <label class="btn btn-outline ocr-upload-btn" title="Pilih foto dari galeri">
          <ImagePlus :size="17" />
          <span>Galeri</span>
          <input type="file" accept="image/*" hidden @change="handleFileUpload" />
        </label>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { Camera, X, ImagePlus } from "lucide-vue-next";
import { createWorker } from "tesseract.js";
import { DEFAULT_VIN_MASTER, lookupVinMaster, extractStickerInfoFromText } from "../data/vinMaster.js";

const props = defineProps({
  masterList: {
    type: Array,
    default: () => DEFAULT_VIN_MASTER,
  },
});

const emit = defineEmits(["close", "detected"]);

const videoRef = ref(null);
const cameraError = ref("");
const isProcessing = ref(false);
const statusText = ref("Menyiapkan kamera & mesin scan cepat...");

let mediaStream = null;
let autoScanTimer = null;
let barcodeTimer = null;
let isUnmounted = false;
let lockedBarcodeVin = "";

// =========================================================================
// SINGLETON TESSERACT WORKER (Hanya inisialisasi 1x di memori -> Super Cepat)
// =========================================================================
let sharedWorkerPromise = null;

async function getFastOcrWorker() {
  if (!sharedWorkerPromise) {
    sharedWorkerPromise = (async () => {
      const worker = await createWorker("eng", 1, {
        logger: () => {},
      });
      await worker.setParameters({
        tessedit_pageseg_mode: "6",
        tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/.: ",
      });
      return worker;
    })();
  }
  return sharedWorkerPromise;
}

getFastOcrWorker().catch(() => {
  sharedWorkerPromise = null;
});

function closeModal() {
  stopAllLoops();
  emit("close");
}

function stopAllLoops() {
  if (autoScanTimer) {
    clearInterval(autoScanTimer);
    autoScanTimer = null;
  }
  if (barcodeTimer) {
    clearInterval(barcodeTimer);
    barcodeTimer = null;
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
}

function buildFastCroppedCanvas(sourceEl, sourceWidth, sourceHeight) {
  // Perluas area vertikal agar baris warna di bawah barcode VIN tidak terpotong
  const cropW = Math.floor(sourceWidth * 0.9);
  const cropH = Math.floor(sourceHeight * 0.62);
  const cropX = Math.floor((sourceWidth - cropW) / 2);
  const cropY = Math.floor((sourceHeight - cropH) / 2);

  const targetW = Math.min(920, cropW);
  const scale = targetW / cropW;
  const targetH = Math.max(150, Math.floor(cropH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(sourceEl, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);

  // Kontras adaptif (auto-levels) agar pantulan/bayangan kaca tetap tajam terbaca
  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imgData.data;
  const totalPixels = data.length / 4;
  const grays = new Uint8Array(totalPixels);

  let minG = 255;
  let maxG = 0;
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const g = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) | 0;
    grays[p] = g;
    if (g < minG) minG = g;
    if (g > maxG) maxG = g;
  }

  const range = Math.max(40, maxG - minG);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const stretched = ((grays[p] - minG) * 255) / range;
    const val = stretched > 140 ? Math.min(255, stretched * 1.1) : Math.max(0, stretched * 0.85);
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas;
}

function emitSuccessAndClose(info) {
  stopAllLoops();
  emit("detected", info);
  emit("close");
}

function startFastBarcodeDetector() {
  if (!("BarcodeDetector" in window)) return;

  try {
    const detector = new window.BarcodeDetector({
      formats: ["code_128", "code_39", "qr_code", "data_matrix"],
    });

    barcodeTimer = setInterval(async () => {
      if (isUnmounted || !videoRef.value || videoRef.value.readyState < 2 || lockedBarcodeVin) return;
      try {
        const barcodes = await detector.detect(videoRef.value);
        for (const b of barcodes) {
          const raw = String(b.rawValue || "")
            .trim()
            .toUpperCase();
          const extracted = extractStickerInfoFromText(raw, props.masterList);
          if (extracted.vin && extracted.vin.length === 17) {
            lockedBarcodeVin = extracted.vin;
            statusText.value = `VIN terkunci (${extracted.vin}), membaca warna stiker...`;
            // Jalankan 1x pembacaan OCR cepat pada frame yang sama agar baris warna ikut terbaca
            runOcrOnCurrentFrame(false, lockedBarcodeVin);
            return;
          }
        }
      } catch (e) {
        // Abaikan frame gagal deteksi barcode
      }
    }, 250);
  } catch (e) {
    // Browser tidak mendukung format barcode ini
  }
}

async function runOcrOnCurrentFrame(isManual = false, presetVin = "") {
  if (isProcessing.value || isUnmounted || !videoRef.value) return;
  const video = videoRef.value;
  if (video.readyState < 2 || !video.videoWidth) return;

  isProcessing.value = true;
  if (isManual) {
    statusText.value = "Memproses gambar stiker...";
  }

  try {
    const t0 = performance.now();
    const canvas = buildFastCroppedCanvas(video, video.videoWidth, video.videoHeight);
    const worker = await getFastOcrWorker();
    const { data } = await worker.recognize(canvas);
    const elapsed = ((performance.now() - t0) / 1000).toFixed(1);

    const extracted = extractStickerInfoFromText(data.text, props.masterList);
    const finalVin = presetVin || lockedBarcodeVin || extracted.vin;

    if (finalVin && finalVin.length === 17) {
      const master = lookupVinMaster(finalVin, props.masterList);
      const resultPayload = {
        vin: master?.correctedVin || finalVin,
        model: master?.model || extracted.model || "",
        varian: master?.varian || extracted.varian || "",
        warna: extracted.warna || "",
        matched: Boolean(master || extracted.model || extracted.warna),
      };

      statusText.value = `Terdeteksi (${elapsed} dtk): ${resultPayload.vin}`;
      emitSuccessAndClose(resultPayload);
      return;
    }

    statusText.value = isManual ? `VIN belum terbaca jelas (${elapsed} dtk). Dekatkan kamera ke stiker.` : `Auto-scan aktif (${elapsed} dtk/frame) — arahkan ke stiker VIN & warna...`;
  } catch (err) {
    sharedWorkerPromise = null;
    if (presetVin || lockedBarcodeVin) {
      const fallbackVin = presetVin || lockedBarcodeVin;
      const master = lookupVinMaster(fallbackVin, props.masterList);
      emitSuccessAndClose({
        vin: master?.correctedVin || fallbackVin,
        model: master?.model || "",
        varian: master?.varian || "",
        warna: "",
        matched: Boolean(master),
      });
      return;
    }
    statusText.value = "Mengulang pembacaan OCR...";
  } finally {
    isProcessing.value = false;
  }
}

function captureAndScanOnce() {
  runOcrOnCurrentFrame(true);
}

async function handleFileUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  isProcessing.value = true;
  statusText.value = "Membaca stiker dari foto...";

  try {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();

    const maxW = 1000;
    const scale = Math.min(1, maxW / img.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(img.width * scale);
    canvas.height = Math.floor(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(img.src);

    const worker = await getFastOcrWorker();
    const { data } = await worker.recognize(canvas);
    const extracted = extractStickerInfoFromText(data.text, props.masterList);

    if (extracted.vin) {
      emitSuccessAndClose(extracted);
    } else {
      statusText.value = "Nomor VIN 17 digit tidak ditemukan pada foto tersebut.";
    }
  } catch (err) {
    statusText.value = "Gagal memproses foto: " + err.message;
  } finally {
    isProcessing.value = false;
  }
}

async function startCamera() {
  try {
    lockedBarcodeVin = "";
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    });

    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream;
      await videoRef.value.play();
    }

    statusText.value = "Auto-scan aktif — arahkan ke stiker kaca...";
    startFastBarcodeDetector();

    autoScanTimer = setInterval(() => {
      if (!lockedBarcodeVin) {
        runOcrOnCurrentFrame(false);
      }
    }, 1000);
  } catch (err) {
    cameraError.value = "Kamera tidak dapat diakses. Pastikan izin kamera diaktifkan atau gunakan tombol Galeri.";
    statusText.value = "Kamera tidak tersedia";
  }
}

onMounted(() => {
  startCamera();
});

onBeforeUnmount(() => {
  isUnmounted = true;
  stopAllLoops();
});
</script>

<style scoped>
.ocr-overlay {
  position: fixed;
  inset: 0;
  height: 100dvh;
  background: rgba(15, 23, 42, 0.88);
  z-index: 2500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  overflow-y: auto;
  box-sizing: border-box;
}

.ocr-card {
  width: 100%;
  max-width: 500px;
  margin: auto 0;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

.ocr-header {
  background: #003b7e;
  color: #ffffff;
  padding: 13px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ocr-title {
  font-size: 14px;
  font-weight: 800;
}

.ocr-sub {
  font-size: 11.5px;
  color: #cbd5e1;
  margin-top: 2px;
}

.ocr-close-btn {
  background: rgba(255, 255, 255, 0.16);
  border: none;
  color: #ffffff;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.ocr-viewport-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  background: #0f172a;
  overflow: hidden;
}

.ocr-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ocr-roi-box {
  position: absolute;
  left: 5%;
  top: 19%;
  width: 90%;
  height: 62%;
  border: 2.5px solid #10b981;
  border-radius: 10px;
  box-shadow: 0 0 0 9999px rgba(15, 23, 42, 0.45);
  pointer-events: none;
}

.ocr-roi-label {
  position: absolute;
  top: -22px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 10px;
  font-weight: 800;
  color: #34d399;
  letter-spacing: 0.4px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
}

.ocr-scan-line {
  position: absolute;
  left: 4%;
  right: 4%;
  height: 2px;
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
  animation: scanMove 1.8s ease-in-out infinite alternate;
}

@keyframes scanMove {
  from {
    top: 12%;
  }
  to {
    top: 86%;
  }
}

.ocr-error-box {
  position: absolute;
  inset: 16px;
  background: rgba(153, 27, 27, 0.92);
  color: #ffffff;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 13px;
  font-weight: 700;
}

.ocr-status-bar {
  padding: 9px 14px;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
}

.ocr-status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #10b981;
  flex-shrink: 0;
}

.ocr-status-dot.busy {
  background: #f59e0b;
  animation: pulseDot 0.6s infinite alternate;
}

@keyframes pulseDot {
  from {
    opacity: 0.4;
  }
  to {
    opacity: 1;
  }
}

.ocr-footer {
  padding: 12px 14px;
  display: flex;
  gap: 8px;
}

.ocr-capture-btn {
  flex: 1;
  justify-content: center;
  padding: 11px 14px;
}

.ocr-upload-btn {
  justify-content: center;
  padding: 11px 14px;
  cursor: pointer;
}
</style>

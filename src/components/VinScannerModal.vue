<template>
  <div class="ocr-overlay" @click.self="closeModal">
    <div class="ocr-card">
      <div class="ocr-header">
        <div>
          <div class="ocr-title">SCAN STIKER VIN &amp; WARNA (TURBO)</div>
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
import { DEFAULT_VIN_MASTER, extractStickerInfoFromText } from "../data/vinMaster.js";

const emit = defineEmits(["close", "detected"]);

const videoRef = ref(null);
const cameraError = ref("");
const isProcessing = ref(false);
const statusText = ref("Menyiapkan kamera & mesin scan cepat...");

let mediaStream = null;
let autoScanTimer = null;
let barcodeTimer = null;
let isUnmounted = false;

// =========================================================================
// SINGLETON TESSERACT WORKER (Hanya inisialisasi 1x di memori -> Super Cepat!)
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
        tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/. ",
      });
      return worker;
    })();
  }
  return sharedWorkerPromise;
}

// Pre-warm worker segera saat file dimuat agar saat modal dibuka sudah siap 100%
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

/**
 * Mengambil hanya area tengah stiker (ROI) + downscale max 880px + kontras tajam
 */
function buildFastCroppedCanvas(sourceEl, sourceWidth, sourceHeight) {
  const cropW = Math.floor(sourceWidth * 0.88);
  const cropH = Math.floor(sourceHeight * 0.48);
  const cropX = Math.floor((sourceWidth - cropW) / 2);
  const cropY = Math.floor((sourceHeight - cropH) / 2);

  const targetW = Math.min(880, cropW);
  const scale = targetW / cropW;
  const targetH = Math.max(120, Math.floor(cropH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(sourceEl, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);

  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const contrasted = gray > 135 ? Math.min(255, gray * 1.18) : Math.max(0, gray * 0.72);
    data[i] = contrasted;
    data[i + 1] = contrasted;
    data[i + 2] = contrasted;
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas;
}

function emitSuccessAndClose(info) {
  stopAllLoops();
  emit("detected", info);
  emit("close");
}

/**
 * Jalur 1: Native BarcodeDetector (< 50 ms jika stiker kaca memiliki barcode VIN)
 */
function startFastBarcodeDetector() {
  if (!("BarcodeDetector" in window)) return;

  try {
    const detector = new window.BarcodeDetector({
      formats: ["code_128", "code_39", "qr_code", "data_matrix"],
    });

    barcodeTimer = setInterval(async () => {
      if (isUnmounted || !videoRef.value || videoRef.value.readyState < 2) return;
      try {
        const barcodes = await detector.detect(videoRef.value);
        for (const b of barcodes) {
          const raw = String(b.rawValue || "")
            .trim()
            .toUpperCase();
          const extracted = extractStickerInfoFromText(raw, DEFAULT_VIN_MASTER);
          if (extracted.vin && extracted.vin.length === 17) {
            statusText.value = `Barcode terbaca instan: ${extracted.vin}`;
            emitSuccessAndClose(extracted);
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

/**
 * Jalur 2: Fast Crop OCR (jalan otomatis tiap 1 detik & bisa dipicu tombol manual)
 */
async function runOcrOnCurrentFrame(isManual = false) {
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

    const extracted = extractStickerInfoFromText(data.text, DEFAULT_VIN_MASTER);

    if (extracted.vin && extracted.vin.length === 17) {
      statusText.value = `Terdeteksi (${elapsed} dtk): ${extracted.vin}`;
      emitSuccessAndClose(extracted);
      return;
    }

    statusText.value = isManual ? `VIN belum terbaca jelas (${elapsed} dtk). Dekatkan kamera ke stiker.` : `Auto-scan aktif (${elapsed} dtk/frame) — arahkan ke stiker VIN & warna...`;
  } catch (err) {
    sharedWorkerPromise = null;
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
    const extracted = extractStickerInfoFromText(data.text, DEFAULT_VIN_MASTER);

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
      runOcrOnCurrentFrame(false);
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
  left: 6%;
  top: 26%;
  width: 88%;
  height: 48%;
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

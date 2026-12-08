<template>
  <!-- ========================================================= -->
  <!-- ROLE GATE: RESPONSIVE SESUAI RESOLUSI HP / TABLET / DESKTOP -->
  <!-- ========================================================= -->
  <div v-if="!sessionReady" class="role-gate-overlay">
    <div class="role-gate-card">
      <div class="role-gate-header">
        <div class="role-gate-logo-box">
          <img v-if="!logoError" src="/logo.png" alt="Astra Daihatsu" class="role-gate-logo-img" @error="logoError = true" />
          <span v-else class="role-gate-logo-fallback"> ASTRA <span style="color: #e60012">DAIHATSU</span> </span>
        </div>
        <h2 class="role-gate-title">PDC SMART UNIT CONTROL</h2>
        <p class="role-gate-subtitle">Tetapkan Role Tugas &amp; Nama Petugas Sebelum Mulai</p>
      </div>

      <form class="role-gate-body" @submit.prevent="confirmSessionRole">
        <div class="role-step-label">1. PILIH ROLE PETUGAS:</div>

        <div class="role-options-grid">
          <button v-for="r in ROLE_OPTIONS" :key="r.id" type="button" class="role-option-btn" :class="{ active: gateRole === r.id }" @click="gateRole = r.id">
            <div class="role-option-top">
              <span class="role-badge-tag" :style="{ background: r.color }">
                {{ r.tag }}
              </span>
              <span v-if="gateRole === r.id" class="role-check-mark">✓ Aktif</span>
            </div>
            <div class="role-option-title">{{ r.label }}</div>
            <div class="role-option-desc">{{ r.desc }}</div>
          </button>
        </div>

        <div class="role-pic-group">
          <label for="gate-pic-input" class="role-step-label" style="margin-bottom: 6px"> 2. NAMA PETUGAS / PIC AKTIF: </label>
          <input id="gate-pic-input" v-model="gatePic" type="text" class="role-pic-input" autocomplete="name" placeholder="Ketik nama lengkap Anda..." required />
        </div>

        <button type="submit" class="btn btn-primary role-submit-btn" :disabled="!gateRole || !gatePic.trim()">
          <UserCheck :size="18" />
          <span>
            {{ gateRole ? `Mulai Bertugas sebagai ${gateRole.toUpperCase()}` : "Pilih Role Terlebih Dahulu" }}
          </span>
        </button>
      </form>
    </div>
  </div>

  <!-- ========================================================= -->
  <!-- MAIN LAYOUT                                               -->
  <!-- ========================================================= -->
  <div v-else class="app-shell">
    <!-- BACKDROP MOBILE -->
    <div v-if="mobileMenuOpen" class="mobile-backdrop" @click="mobileMenuOpen = false"></div>

    <!-- SIDEBAR -->
    <aside class="sidebar" :class="{ open: mobileMenuOpen }">
      <div class="brand-box">
        <div class="logo-card">
          <img v-if="!logoError" src="/logo.png" alt="Astra Daihatsu" style="max-height: 34px; max-width: 100%; object-fit: contain" @error="logoError = true" />
          <div v-else style="font-weight: 900; color: #003b7e; font-size: 15px">ASTRA <span style="color: #e60012">DAIHATSU</span></div>
        </div>
        <div class="brand-title">PDC SMART UNIT CONTROL</div>
        <div class="brand-sub">Logistic Monitoring System</div>
      </div>

      <nav class="nav-list">
        <button v-for="item in visibleMenus" :key="item.id" class="nav-item" :class="{ active: activeTab === item.id }" @click="selectTab(item.id)">
          <component :is="item.icon" :size="17" />
          <span style="flex: 1; text-align: left">{{ item.label }}</span>
          <span v-if="item.badge !== undefined" class="nav-badge" :class="item.badgeClass">
            {{ item.badge }}
          </span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <div class="active-user-box">
          <div style="font-size: 10px; font-weight: 700; color: #94a3b8; letter-spacing: 0.5px">ROLE &amp; PETUGAS AKTIF</div>
          <div style="font-size: 13.5px; font-weight: 800; color: #ffffff; margin-top: 2px">
            {{ currentRole.toUpperCase() }}
          </div>
          <div style="font-size: 11.5px; color: #cbd5e1">
            PIC: <strong>{{ currentPic }}</strong>
          </div>
        </div>
        <button class="btn-switch-role" @click="openSwitchRole"><ArrowLeftRight :size="14" /> Ganti Role / Petugas</button>
      </div>
    </aside>

    <!-- MAIN CONTENT -->
    <main class="main-area">
      <!-- TOP BAR -->
      <header class="topbar">
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap">
          <button type="button" class="btn btn-outline btn-sm mobile-menu-btn" @click="mobileMenuOpen = !mobileMenuOpen">
            <Menu :size="16" />
          </button>

          <div class="role-pill">
            <UserCheck :size="15" color="#003B7E" />
            <span>
              <strong>{{ currentRole.toUpperCase() }}</strong> • {{ currentPic }}
            </span>
          </div>
          <button class="btn btn-outline btn-sm" @click="openSwitchRole"><ArrowLeftRight :size="14" /> Ganti Role</button>
        </div>

        <div style="display: flex; align-items: center; gap: 8px">
          <span v-if="isSyncing" style="font-size: 12px; color: #003b7e; font-weight: 600"> Menyinkronkan... </span>
          <button class="btn btn-outline btn-sm" :disabled="isSyncing" @click="syncData(true)"><RefreshCw :size="14" :class="{ spin: isSyncing }" /> Refresh</button>
          <button class="btn btn-outline btn-sm" title="Pengaturan URL Apps Script" @click="showSettings = true">
            <Settings :size="15" />
          </button>
        </div>
      </header>

      <!-- TOAST NOTIFICATION -->
      <div v-if="toast.show" class="toast-banner" :class="toast.type">
        <span>{{ toast.message }}</span>
        <button style="background: none; border: none; color: inherit; cursor: pointer" @click="toast.show = false">✕</button>
      </div>

      <!-- ========================================================= -->
      <!-- TAB 1: DASHBOARD                                          -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'dashboard'" class="content-wrap">
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-head">
              <span>TOTAL STOCK YARD</span>
              <Warehouse :size="18" color="#003B7E" />
            </div>
            <div class="kpi-val" style="color: #003b7e">{{ inStockUnits.length }}</div>
            <div class="kpi-sub">
              Sunter: <strong>{{ countByAsal("PDC Sunter") }}</strong> • Assy Plant:
              <strong>{{ countByAsal("Karawang Assy Plant") }}</strong>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-head">
              <span>KAPASITAS SLOT YARD</span>
              <MapPin :size="18" color="#0284c7" />
            </div>
            <div class="kpi-val" style="color: #0284c7">
              {{ yardState.summary.remainingCapacity }}
            </div>
            <div class="kpi-sub">Sisa ruang dari {{ yardState.summary.totalCapacity }} kapasitas (maks 2/slot)</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-head">
              <span>UNIT MASUK (HARI INI)</span>
              <ArrowDownToLine :size="18" color="#059669" />
            </div>
            <div class="kpi-val" style="color: #059669">{{ todayMasukTotal }}</div>
            <div class="kpi-sub">
              Yard: <strong>{{ todayMasukYard }}</strong> • Langsung Evakuasi:
              <strong>{{ todayEvakuasiTotal }}</strong>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-head">
              <span>UNIT KELUAR / EVAKUASI (HARI INI)</span>
              <Truck :size="18" color="#6d28d9" />
            </div>
            <div class="kpi-val" style="color: #6d28d9">{{ todayKeluarTotal }}</div>
            <div class="kpi-sub">
              Evakuasi Sunter (P): <strong>{{ todayEvakP }}</strong> • Cibitung (C):
              <strong>{{ todayEvakC }}</strong>
            </div>
          </div>

          <div class="kpi-card" :class="{ 'kpi-danger': agingOver30Units.length > 0 }">
            <div class="kpi-head">
              <span>AGING &gt; 30 HARI</span>
              <AlertTriangle :size="18" color="#dc2626" />
            </div>
            <div class="kpi-val" style="color: #dc2626">{{ agingOver30Units.length }}</div>
            <div class="kpi-sub" style="color: #dc2626">Batas maksimal 30 hari di stockyard</div>
          </div>
        </div>

        <!-- LOG AUDIT TERBARU -->
        <div class="panel-card" style="margin-top: 18px">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px">
            <div>
              <h2 class="panel-title">Aktivitas Pergerakan Unit Terbaru (Log Audit)</h2>
              <p class="panel-sub">Mencatat setiap input masuk yard (Depan/Belakang), langsung evakuasi (P/C), keluar &amp; hapus oleh Security, QC, Transferman, dan Admin.</p>
            </div>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Aksi</th>
                  <th>Nomor VIN</th>
                  <th>Asal / Tujuan</th>
                  <th>Lokasi / Kode</th>
                  <th>Petugas (Role)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="log in logs.slice(0, 25)" :key="log.id">
                  <td style="white-space: nowrap; font-size: 12.5px; color: #475569">
                    {{ formatDateTime(log.timestamp) }}
                  </td>
                  <td>
                    <span class="badge" :class="badgeAksiClass(log.aksi)">
                      {{ formatAksiLabel(log.aksi) }}
                    </span>
                  </td>
                  <td class="mono" style="font-weight: 700">{{ log.vin }}</td>
                  <td>{{ log.asalTujuan }}</td>
                  <td>
                    <span class="slot-pill">{{ log.lokasi }}</span>
                  </td>
                  <td>
                    <strong>{{ log.role }}</strong> — {{ log.pic }}
                  </td>
                </tr>
                <tr v-if="logs.length === 0">
                  <td colspan="6" style="text-align: center; color: #94a3b8; padding: 24px">Belum ada log aktivitas.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ========================================================= -->
      <!-- TAB 2: CARI / LACAK UNIT                                  -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'search'" class="content-wrap">
        <div class="panel-card">
          <h2 class="panel-title">Cari &amp; Lacak Posisi Unit (VIN / Lokasi / Model)</h2>
          <p class="panel-sub">Scan stiker VIN menggunakan kamera OCR atau ketik sebagian nomor VIN / kode lokasi parkir.</p>

          <div style="display: flex; gap: 10px; margin-top: 14px; flex-wrap: wrap">
            <input v-model="searchQuery" type="text" class="form-input" style="flex: 1; min-width: 240px" placeholder="Ketik 6-17 digit VIN, lokasi (misal 1S-04 / 10S-107), atau model..." />
            <button type="button" class="btn btn-dark" @click="openOcr('search')"><Camera :size="16" /> Scan OCR VIN</button>
            <button v-if="searchQuery" type="button" class="btn btn-outline" @click="searchQuery = ''">Reset</button>
          </div>

          <div class="table-wrap" style="margin-top: 16px">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Lokasi &amp; Posisi</th>
                  <th>Nomor VIN</th>
                  <th>Model &amp; Varian</th>
                  <th>Warna</th>
                  <th>Asal Unit</th>
                  <th>Status</th>
                  <th>Aging</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in searchedUnits" :key="u.vin + u.tanggalMasuk">
                  <td>
                    <span class="slot-pill">{{ u.lokasi }}</span>
                    <span v-if="u.status === 'IN_STOCK' && yardState.unitPositionMap[u.vin]" class="pos-tag" :class="yardState.unitPositionMap[u.vin].positionIndex === 1 ? 'pos-depan' : 'pos-belakang'">
                      {{ yardState.unitPositionMap[u.vin].positionLabel }} ({{ yardState.unitPositionMap[u.vin].positionIndex }}/2)
                    </span>
                  </td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong> {{ u.varian }}
                  </td>
                  <td>{{ u.warna }}</td>
                  <td>{{ u.asal }}</td>
                  <td>
                    <span class="badge" :class="u.status === 'IN_STOCK' ? 'badge-green' : 'badge-gray'">
                      {{ u.status }}
                    </span>
                  </td>
                  <td>{{ calcAgingDays(u) }} Hari</td>
                </tr>
                <tr v-if="searchedUnits.length === 0">
                  <td colspan="7" style="text-align: center; color: #94a3b8; padding: 24px">Unit tidak ditemukan.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ========================================================= -->
      <!-- TAB 3: UNIT MASUK (Security, QC, Admin)                   -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'masuk'" class="content-wrap">
        <div class="panel-card" style="max-width: 780px">
          <h2 class="panel-title">Input Unit Masuk Stockyard</h2>
          <p class="panel-sub">
            Scan OCR otomatis mengisi <strong>VIN</strong>, <strong>Model/Jenis</strong>, <strong>Varian/Tipe</strong> dari Master VIN, serta <strong>Warna</strong>. 1 lokasi maksimal <strong>2 unit</strong> (Depan &amp; Belakang).
          </p>

          <!-- Pilihan Mode Khusus QC & Admin -->
          <div v-if="canUseEvakuasi" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-top: 14px">
            <button type="button" class="mode-btn" :class="{ active: formMasuk.modeMasuk === 'YARD' }" @click="setModeMasuk('YARD')">
              <Warehouse :size="16" />
              <div>
                <div style="font-weight: 800">Masuk Stockyard</div>
                <div style="font-size: 11px; opacity: 0.8">Parkir di blok 1U – 12S (maks 2/slot)</div>
              </div>
            </button>
            <button type="button" class="mode-btn mode-evak" :class="{ active: formMasuk.modeMasuk === 'EVAKUASI' }" @click="setModeMasuk('EVAKUASI')">
              <Truck :size="16" />
              <div>
                <div style="font-weight: 800">Langsung Evakuasi (Out)</div>
                <div style="font-size: 11px; opacity: 0.8">Sunter (P) / Cibitung (C)</div>
              </div>
            </button>
          </div>

          <form style="margin-top: 16px" @submit.prevent="submitUnitMasuk">
            <div class="form-grid">
              <!-- Sumber Unit -->
              <div class="form-group">
                <label>Asal Unit</label>
                <select v-model="formMasuk.asal" class="form-input" :disabled="currentRole === 'Security' || currentRole === 'QC'">
                  <option value="PDC Sunter">PDC Sunter</option>
                  <option value="Karawang Assy Plant">Karawang Assy Plant</option>
                </select>
              </div>

              <!-- Nomor VIN + Scan OCR -->
              <div class="form-group">
                <label>
                  Nomor Rangka (VIN 17 Digit)
                  <span v-if="vinMasterMatched" style="color: #059669; font-size: 11px; margin-left: 4px"> ✓ Master VIN Terdeteksi </span>
                </label>
                <div style="display: flex; gap: 8px">
                  <input v-model="formMasuk.vin" type="text" maxlength="17" class="form-input mono" placeholder="Scan OCR / Ketik MHK..." required @input="onManualVinInput" />
                  <button type="button" class="btn btn-dark" @click="openOcr('masuk')"><Camera :size="16" /> OCR</button>
                </div>
              </div>

              <!-- Model (Otomatis dari Master VIN) -->
              <div class="form-group">
                <label>Jenis / Model Mobil (Master VIN)</label>
                <input v-model="formMasuk.model" type="text" class="form-input" :class="{ 'input-locked': vinMasterMatched }" placeholder="Otomatis terisi dari OCR / VIN..." :readonly="vinMasterMatched" required />
              </div>

              <!-- Varian (Otomatis dari Master VIN) -->
              <div class="form-group">
                <label>Varian / Tipe (Master VIN)</label>
                <input v-model="formMasuk.varian" type="text" class="form-input" :class="{ 'input-locked': vinMasterMatched }" placeholder="Otomatis terisi dari OCR / VIN..." :readonly="vinMasterMatched" required />
              </div>

              <!-- Warna -->
              <div class="form-group">
                <label>Warna Unit</label>
                <select v-model="formMasuk.warna" class="form-input" required>
                  <option value="" disabled>Pilih Warna / Otomatis OCR</option>
                  <option v-for="w in availableColorOptions" :key="w" :value="w">{{ w }}</option>
                </select>
              </div>

              <!-- Lokasi Parkir atau Evakuasi P/C -->
              <div class="form-group">
                <label>
                  {{ formMasuk.modeMasuk === "EVAKUASI" && canUseEvakuasi ? "Tujuan Evakuasi (P / C)" : "Lokasi Parkir Yard (Maks 2 Unit)" }}
                </label>

                <div v-if="formMasuk.modeMasuk === 'EVAKUASI' && canUseEvakuasi" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
                  <button type="button" class="btn" :class="formMasuk.lokasi === 'P' ? 'btn-primary' : 'btn-outline'" @click="formMasuk.lokasi = 'P'">[ P ] PDC Sunter</button>
                  <button type="button" class="btn" :class="formMasuk.lokasi === 'C' ? 'btn-primary' : 'btn-outline'" @click="formMasuk.lokasi = 'C'">[ C ] PDC Cibitung</button>
                </div>

                <div v-else>
                  <input
                    v-model="formMasuk.lokasi"
                    type="text"
                    class="form-input mono"
                    placeholder="Contoh: 1U-01, 5U-30, 10S-107"
                    autocomplete="off"
                    autocorrect="off"
                    autocapitalize="characters"
                    spellcheck="false"
                    required
                    @input="onLokasiInput"
                    @blur="formMasuk.lokasi = normalizeSlotCode(formMasuk.lokasi)"
                  />

                  <!-- Saran Cepat Maksimal 6 Slot (Ringan, Tanpa Freeze di iOS/Android) -->
                  <div v-if="quickSlotSuggestions.length > 0" style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">
                    <button v-for="s in quickSlotSuggestions" :key="s.code" type="button" class="btn btn-outline btn-sm mono" style="padding: 4px 9px; font-size: 11.5px" @click="formMasuk.lokasi = s.code">
                      {{ s.code }} ({{ s.count }}/2)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- STATUS REAL-TIME SLOT PARKIR (0/2, 1/2, atau 2/2 PENUH) -->
            <div v-if="formMasuk.modeMasuk !== 'EVAKUASI' && selectedSlotPreview" class="slot-status-box" :class="'slot-' + selectedSlotPreview.status.toLowerCase()">
              <div style="font-weight: 800; font-size: 13px">
                <template v-if="selectedSlotPreview.status === 'EMPTY'"> ✓ Slot {{ selectedSlotPreview.code }} Kosong (0/2) — Unit masuk ke Posisi DEPAN (1/2) </template>
                <template v-else-if="selectedSlotPreview.status === 'PARTIAL'"> ✓ Slot {{ selectedSlotPreview.code }} Tersedia 1 Ruang — Unit masuk ke Posisi BELAKANG (2/2) </template>
                <template v-else> ✕ SLOT {{ selectedSlotPreview.code }} PENUH (2/2) — Depan &amp; Belakang Sudah Terisi! </template>
              </div>
              <div style="font-size: 12px; margin-top: 4px">
                <span v-if="selectedSlotPreview.depan"> • <strong>Depan:</strong> {{ selectedSlotPreview.depan.vin }} ({{ selectedSlotPreview.depan.model }}) </span>
                <span v-else>• <strong>Depan:</strong> Kosong</span>
                <br />
                <span v-if="selectedSlotPreview.belakang"> • <strong>Belakang:</strong> {{ selectedSlotPreview.belakang.vin }} ({{ selectedSlotPreview.belakang.model }}) </span>
                <span v-else>• <strong>Belakang:</strong> Kosong</span>
              </div>
            </div>

            <div style="margin-top: 18px; display: flex; gap: 10px">
              <button type="submit" class="btn btn-primary" :disabled="isSubmitting || isSelectedSlotFull || !formMasuk.model || !formMasuk.varian">
                <CheckCircle2 :size="16" />
                {{ isSubmitting ? "Menyimpan..." : formMasuk.modeMasuk === "EVAKUASI" && canUseEvakuasi ? "Simpan Langsung Evakuasi" : "Simpan Unit Masuk" }}
              </button>
            </div>
          </form>
        </div>
      </section>

      <!-- ========================================================= -->
      <!-- TAB 4: UNIT KELUAR (Transferman & Admin)                  -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'keluar'" class="content-wrap">
        <div class="panel-card" style="max-width: 720px">
          <h2 class="panel-title">Input Unit Keluar Stockyard</h2>
          <p class="panel-sub">Pilih unit aktif di yard (ditampilkan beserta posisi parkir <strong>Depan</strong> atau <strong>Belakang</strong>).</p>

          <form style="margin-top: 16px" @submit.prevent="submitUnitKeluar">
            <div class="form-group" style="margin-bottom: 14px">
              <label>Pilih Unit di Stockyard (Diurutkan Aging Terlama / FIFO)</label>
              <select v-model="formKeluar.vin" class="form-input mono" required>
                <option value="" disabled>-- Pilih Lokasi &amp; Nomor VIN --</option>
                <option v-for="u in fifoSortedUnits" :key="u.vin" :value="u.vin">
                  [{{ u.lokasi }} • {{ yardState.unitPositionMap[u.vin]?.positionLabel || "Unit" }}] {{ u.vin }} — {{ u.model }} {{ u.varian }} ({{ calcAgingDays(u) }} Hari)
                </option>
              </select>
            </div>

            <div class="form-group" style="margin-bottom: 14px">
              <label>Atau Scan / Ketik Manual Nomor VIN</label>
              <div style="display: flex; gap: 8px">
                <input v-model="formKeluar.vin" type="text" maxlength="17" class="form-input mono" placeholder="MHK..." required />
                <button type="button" class="btn btn-dark" @click="openOcr('keluar')"><Camera :size="16" /> OCR</button>
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 16px">
              <label>Tujuan Pengiriman / Ekspedisi</label>
              <input v-model="formKeluar.tujuan" type="text" class="form-input" placeholder="Contoh: Delivery Dealer / Expedisi" required />
            </div>

            <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
              <Truck :size="16" />
              {{ isSubmitting ? "Memproses..." : "Konfirmasi Unit Keluar" }}
            </button>
          </form>
        </div>
      </section>

      <!-- ========================================================= -->
      <!-- TAB 5: STOK UNIT                                          -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'stok'" class="content-wrap">
        <div class="panel-card">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px">
            <div>
              <h2 class="panel-title">Daftar Stok Unit Aktif di Yard ({{ inStockUnits.length }} Unit)</h2>
              <p class="panel-sub">Menampilkan seluruh unit berstatus IN_STOCK beserta posisi parkir Depan / Belakang.</p>
            </div>
            <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap">
              <input v-model="stokFilter" type="text" class="form-input" style="width: 240px" placeholder="Filter VIN / Lokasi / Model..." />
              <button v-if="currentRole === 'Admin' && selectedVinsForDelete.length > 0" class="btn btn-danger btn-sm" @click="deleteSelectedUnits"><Trash2 :size="14" /> Hapus ({{ selectedVinsForDelete.length }})</button>
            </div>
          </div>

          <div class="table-wrap" style="margin-top: 14px">
            <table class="data-table">
              <thead>
                <tr>
                  <th v-if="currentRole === 'Admin'" style="width: 36px">
                    <input type="checkbox" @change="toggleSelectAllStok" />
                  </th>
                  <th>Lokasi &amp; Posisi</th>
                  <th>Nomor VIN</th>
                  <th>Model &amp; Varian</th>
                  <th>Warna</th>
                  <th>Asal Unit</th>
                  <th>Tanggal Masuk</th>
                  <th>Aging</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in filteredStokUnits" :key="u.vin">
                  <td v-if="currentRole === 'Admin'">
                    <input v-model="selectedVinsForDelete" type="checkbox" :value="u.vin" />
                  </td>
                  <td>
                    <span class="slot-pill">{{ u.lokasi }}</span>
                    <span v-if="yardState.unitPositionMap[u.vin]" class="pos-tag" :class="yardState.unitPositionMap[u.vin].positionIndex === 1 ? 'pos-depan' : 'pos-belakang'">
                      {{ yardState.unitPositionMap[u.vin].positionLabel }} ({{ yardState.unitPositionMap[u.vin].positionIndex }}/2)
                    </span>
                  </td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong> {{ u.varian }}
                  </td>
                  <td>{{ u.warna }}</td>
                  <td>{{ u.asal }}</td>
                  <td style="font-size: 12.5px">{{ formatDateTime(u.tanggalMasuk) }}</td>
                  <td>
                    <span class="badge" :class="calcAgingDays(u) > 30 ? 'badge-red' : 'badge-green'"> {{ calcAgingDays(u) }} Hari </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ========================================================= -->
      <!-- TAB 6: LOKASI & EVAKUASI                                  -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'lokasi'" class="content-wrap">
        <div class="kpi-grid" style="margin-bottom: 16px">
          <div class="kpi-card">
            <div class="kpi-head"><span>TOTAL SLOT PARKIR</span></div>
            <div class="kpi-val" style="color: #003b7e">{{ yardState.summary.totalSlots }}</div>
            <div class="kpi-sub">Kapasitas maks {{ yardState.summary.totalCapacity }} unit (2/slot)</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-head"><span>SLOT KOSONG PENUH (0/2)</span></div>
            <div class="kpi-val" style="color: #059669">{{ yardState.summary.emptySlots }}</div>
            <div class="kpi-sub">Depan &amp; Belakang tersedia</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-head"><span>TERISI 1/2 (SISA BELAKANG)</span></div>
            <div class="kpi-val" style="color: #d97706">{{ yardState.summary.partialSlots }}</div>
            <div class="kpi-sub">Masih muat 1 unit di belakang</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-head"><span>SLOT PENUH (2/2)</span></div>
            <div class="kpi-val" style="color: #dc2626">{{ yardState.summary.fullSlots }}</div>
            <div class="kpi-sub">Depan &amp; Belakang terisi penuh</div>
          </div>
        </div>

        <div class="panel-card">
          <div>
            <h2 class="panel-title">Monitoring Peta Slot Yard (Depan &amp; Belakang)</h2>
            <p class="panel-sub">Klik slot yang masih kosong (<strong>0/2</strong> atau <strong>1/2</strong>) untuk langsung menginput unit ke lokasi tersebut.</p>
          </div>

          <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px">
            <select v-model="selectedBlockFilter" class="form-input" style="width: 185px">
              <option value="ALL">Semua Blok (23 Blok)</option>
              <option v-for="b in ALL_YARD_BLOCKS" :key="b" :value="b">Blok {{ b }}</option>
            </select>

            <select v-model="selectedSlotStatusFilter" class="form-input" style="width: 215px">
              <option value="ALL">Semua Status Slot</option>
              <option value="EMPTY">Kosong Penuh (0/2)</option>
              <option value="PARTIAL">Sisa 1 Ruang (1/2)</option>
              <option value="OCCUPIED">Ada Unit (1/2 &amp; 2/2)</option>
              <option value="FULL">Penuh (2/2)</option>
            </select>

            <input v-model="slotSearchQuery" type="text" class="form-input" style="flex: 1; min-width: 220px" placeholder="Cari kode lokasi (misal 10S-107) atau nomor VIN..." />
          </div>

          <div class="yard-grid" style="margin-top: 16px">
            <div v-for="slot in displayedSlots" :key="slot.code" class="yard-slot-card" :class="'slot-card-' + slot.status.toLowerCase()" @click="handleSelectSlotFromMap(slot)">
              <div class="slot-card-head">
                <span class="mono" style="font-weight: 800; font-size: 13.5px">{{ slot.code }}</span>
                <span class="slot-cap-badge" :class="'cap-' + slot.status.toLowerCase()"> {{ slot.count }}/2 </span>
              </div>

              <div class="tandem-row" :class="{ filled: Boolean(slot.depan) }">
                <span class="tandem-label">DEPAN</span>
                <template v-if="slot.depan">
                  <div class="tandem-info">
                    <div class="mono" style="font-weight: 700; font-size: 11px">
                      {{ slot.depan.vin }}
                    </div>
                    <div style="font-size: 10.5px; color: #475569">{{ slot.depan.model }} • {{ slot.depan.warna }}</div>
                  </div>
                </template>
                <span v-else class="tandem-empty">Kosong</span>
              </div>

              <div class="tandem-row" :class="{ filled: Boolean(slot.belakang) }">
                <span class="tandem-label">BLKNG</span>
                <template v-if="slot.belakang">
                  <div class="tandem-info">
                    <div class="mono" style="font-weight: 700; font-size: 11px">
                      {{ slot.belakang.vin }}
                    </div>
                    <div style="font-size: 10.5px; color: #475569">{{ slot.belakang.model }} • {{ slot.belakang.warna }}</div>
                  </div>
                </template>
                <span v-else class="tandem-empty">Kosong</span>
              </div>
            </div>
          </div>

          <div v-if="filteredSlotsAll.length > displayedSlots.length" style="text-align: center; margin-top: 16px">
            <button class="btn btn-outline" @click="slotDisplayLimit += 120">Tampilkan Lebih Banyak ({{ displayedSlots.length }} dari {{ filteredSlotsAll.length }} slot)</button>
          </div>
        </div>
      </section>

      <!-- ========================================================= -->
      <!-- TAB 7: AGING > 30 HARI                                    -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'aging'" class="content-wrap">
        <div class="panel-card">
          <h2 class="panel-title">Monitoring Aging &amp; Prioritas FIFO</h2>
          <p class="panel-sub">Unit yang mendekati atau melewati batas penyimpanan 30 hari wajib diprioritaskan keluar.</p>

          <div class="table-wrap" style="margin-top: 14px">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Aging</th>
                  <th>Lokasi &amp; Posisi</th>
                  <th>Nomor VIN</th>
                  <th>Model &amp; Varian</th>
                  <th>Asal Unit</th>
                  <th>Tanggal Masuk</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in fifoSortedUnits" :key="u.vin">
                  <td>
                    <span class="badge" :class="calcAgingDays(u) > 30 ? 'badge-red' : calcAgingDays(u) >= 20 ? 'badge-amber' : 'badge-green'"> {{ calcAgingDays(u) }} Hari </span>
                  </td>
                  <td>
                    <span class="slot-pill">{{ u.lokasi }}</span>
                    <span v-if="yardState.unitPositionMap[u.vin]" class="pos-tag" :class="yardState.unitPositionMap[u.vin].positionIndex === 1 ? 'pos-depan' : 'pos-belakang'">
                      {{ yardState.unitPositionMap[u.vin].positionLabel }}
                    </span>
                  </td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong> {{ u.varian }}
                  </td>
                  <td>{{ u.asal }}</td>
                  <td>{{ formatDateTime(u.tanggalMasuk) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ========================================================= -->
      <!-- TAB 8: LAPORAN & AUDIT (KHUSUS ADMIN SAJA)                -->
      <!-- ========================================================= -->
      <section v-if="activeTab === 'laporan' && currentRole === 'Admin'" class="content-wrap">
        <div class="panel-card">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px">
            <div>
              <h2 class="panel-title">Laporan Rekap &amp; Export Excel (.CSV)</h2>
              <p class="panel-sub">Filter laporan berdasarkan <strong>Tanggal (Date)</strong>, <strong>Bulan</strong>, atau <strong>Tahun</strong> (Khusus Admin).</p>
            </div>

            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
              <button class="btn btn-primary" :disabled="filteredReportUnits.length === 0" @click="exportCsvReport"><Download :size="16" /> Export Laporan ({{ filteredReportUnits.length }} Unit)</button>
            </div>
          </div>

          <!-- PANEL FILTER TANGGAL / BULAN / TAHUN -->
          <div class="report-filter-box">
            <div class="report-filter-grid">
              <!-- 1. Mode Periode -->
              <div class="form-group">
                <label>Mode Filter Periode</label>
                <select v-model="reportFilter.mode" class="form-input">
                  <option value="ALL">Semua Waktu (Semua Data)</option>
                  <option value="DATE">Per Tanggal (Date Picker)</option>
                  <option value="MONTH">Per Bulan &amp; Tahun</option>
                  <option value="YEAR">Per Tahun</option>
                </select>
              </div>

              <!-- 2A. Input Date (Jika Mode = DATE) -->
              <template v-if="reportFilter.mode === 'DATE'">
                <div class="form-group">
                  <label>Dari Tanggal</label>
                  <input v-model="reportFilter.startDate" type="date" class="form-input" />
                </div>
                <div class="form-group">
                  <label>Sampai Tanggal</label>
                  <input v-model="reportFilter.endDate" type="date" class="form-input" />
                </div>
              </template>

              <!-- 2B. Input Bulan & Tahun (Jika Mode = MONTH) -->
              <template v-if="reportFilter.mode === 'MONTH'">
                <div class="form-group">
                  <label>Pilih Bulan</label>
                  <select v-model="reportFilter.month" class="form-input">
                    <option v-for="m in MONTH_OPTIONS" :key="m.value" :value="m.value">
                      {{ m.label }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Pilih Tahun</label>
                  <select v-model="reportFilter.year" class="form-input">
                    <option v-for="y in availableReportYears" :key="y" :value="y">
                      {{ y }}
                    </option>
                  </select>
                </div>
              </template>

              <!-- 2C. Input Tahun (Jika Mode = YEAR) -->
              <template v-if="reportFilter.mode === 'YEAR'">
                <div class="form-group">
                  <label>Pilih Tahun</label>
                  <select v-model="reportFilter.year" class="form-input">
                    <option v-for="y in availableReportYears" :key="y" :value="y">
                      {{ y }}
                    </option>
                  </select>
                </div>
              </template>

              <!-- 3. Acuan Kolom Tanggal -->
              <div v-if="reportFilter.mode !== 'ALL'" class="form-group">
                <label>Acuan Waktu</label>
                <select v-model="reportFilter.dateBasis" class="form-input">
                  <option value="MASUK">Tanggal Masuk</option>
                  <option value="KELUAR">Tanggal Keluar / Evakuasi</option>
                  <option value="BOTH">Masuk atau Keluar</option>
                </select>
              </div>

              <!-- 4. Filter Status Unit -->
              <div class="form-group">
                <label>Status Unit</label>
                <select v-model="reportFilter.status" class="form-input">
                  <option value="ALL">Semua Status</option>
                  <option value="IN_STOCK">IN_STOCK (Di Yard)</option>
                  <option value="OUT">OUT (Keluar / Evakuasi)</option>
                </select>
              </div>
            </div>

            <!-- Tombol Pintasan Cepat & Reset -->
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px dashed #cbd5e1">
              <div style="font-size: 12.5px; color: #334155; font-weight: 700">
                Menampilkan <strong>{{ filteredReportUnits.length }}</strong> dari {{ units.length }} total data ({{ activeReportPeriodLabel }})
              </div>

              <div style="display: flex; gap: 6px; flex-wrap: wrap">
                <button type="button" class="btn btn-outline btn-sm" @click="setReportToday">Hari Ini</button>
                <button type="button" class="btn btn-outline btn-sm" @click="setReportThisMonth">Bulan Ini</button>
                <button v-if="reportFilter.mode !== 'ALL' || reportFilter.status !== 'ALL'" type="button" class="btn btn-outline btn-sm" @click="resetReportFilter">Reset Filter</button>
              </div>
            </div>
          </div>

          <!-- TABEL PREVIEW HASIL FILTER LAPORAN -->
          <div class="table-wrap" style="margin-top: 14px">
            <table class="data-table">
              <thead>
                <tr>
                  <th>VIN</th>
                  <th>Model / Varian</th>
                  <th>Warna</th>
                  <th>Asal</th>
                  <th>Lokasi / Kode</th>
                  <th>Status</th>
                  <th>Tgl Masuk</th>
                  <th>PIC Masuk</th>
                  <th>Tgl Keluar</th>
                  <th>PIC Keluar</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in filteredReportUnits.slice(0, reportDisplayLimit)" :key="u.vin + u.tanggalMasuk">
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>{{ u.model }} {{ u.varian }}</td>
                  <td>{{ u.warna }}</td>
                  <td>{{ u.asal }}</td>
                  <td>
                    <span class="slot-pill">{{ u.lokasi }}</span>
                  </td>
                  <td>
                    <span class="badge" :class="u.status === 'IN_STOCK' ? 'badge-green' : 'badge-gray'">
                      {{ u.status }}
                    </span>
                  </td>
                  <td style="white-space: nowrap; font-size: 12px">
                    {{ formatDateTime(u.tanggalMasuk) }}
                  </td>
                  <td>{{ u.picMasuk }}</td>
                  <td style="white-space: nowrap; font-size: 12px">
                    {{ u.tanggalKeluar ? formatDateTime(u.tanggalKeluar) : "-" }}
                  </td>
                  <td>{{ u.picKeluar || "-" }}</td>
                </tr>
                <tr v-if="filteredReportUnits.length === 0">
                  <td colspan="10" style="text-align: center; color: #94a3b8; padding: 24px">Tidak ada data unit pada periode tanggal / bulan / tahun yang dipilih.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="filteredReportUnits.length > reportDisplayLimit" style="text-align: center; margin-top: 14px">
            <button class="btn btn-outline btn-sm" @click="reportDisplayLimit += 100">Tampilkan Lebih Banyak ({{ reportDisplayLimit }} dari {{ filteredReportUnits.length }} baris)</button>
          </div>
        </div>
      </section>
    </main>

    <!-- MODAL OCR SCANNER -->
    <VinScannerModal v-if="showOcrModal" :master-list="DEFAULT_VIN_MASTER" @close="showOcrModal = false" @detected="handleOcrDetected" />

    <!-- MODAL SETTINGS URL APPS SCRIPT -->
    <div v-if="showSettings" class="role-gate-overlay" @click.self="showSettings = false">
      <div class="role-gate-card" style="max-width: 480px; padding: 20px">
        <h3 style="font-size: 16px; font-weight: 800; margin-bottom: 8px">Pengaturan Koneksi Google Apps Script</h3>
        <p style="font-size: 12.5px; color: #64748b; margin-bottom: 12px">Tempel URL Web App deployment terbaru dari Google Apps Script Anda:</p>
        <input v-model="settingsUrlInput" type="text" class="role-pic-input" placeholder="https://script.google.com/macros/s/.../exec" />
        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px">
          <button class="btn btn-outline" @click="showSettings = false">Batal</button>
          <button class="btn btn-primary" @click="saveSettingsUrl">Simpan &amp; Sinkronkan</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import {
  LayoutDashboard,
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  Warehouse,
  MapPin,
  AlertTriangle,
  FileSpreadsheet,
  RefreshCw,
  Settings,
  ArrowLeftRight,
  UserCheck,
  Camera,
  CheckCircle2,
  Truck,
  Trash2,
  Download,
  Menu,
} from "lucide-vue-next";

import VinScannerModal from "./components/VinScannerModal.vue";
import { DEFAULT_VIN_MASTER, DAIHATSU_COLORS, lookupVinMaster, normalizeDaihatsuColor } from "./data/vinMaster.js";
import { ALL_YARD_BLOCKS, MAX_UNITS_PER_SLOT, normalizeSlotCode, buildYardState } from "./data/yardLocations.js";
import { getApiUrl, setApiUrlOverride, loadCachedData, fetchAllUnits, postAction } from "./services/api.js";

const ROLE_OPTIONS = [
  {
    id: "Security",
    tag: "UNIT MASUK YARD",
    label: "1. Security (Gate Sunter)",
    desc: "Input unit masuk dari PDC Sunter ke Stockyard",
    color: "#059669",
  },
  {
    id: "QC",
    tag: "EVAKUASI / MASUK",
    label: "2. QC (Assy Plant)",
    desc: "Input unit masuk & langsung evakuasi Sunter (P) / Cibitung (C)",
    color: "#7c3aed",
  },
  {
    id: "Transferman",
    tag: "UNIT KELUAR",
    label: "3. Transferman (Out Yard)",
    desc: "Pengeluaran unit parkir dari stockyard",
    color: "#dc2626",
  },
  {
    id: "Admin",
    tag: "FULL CONTROL",
    label: "4. Admin (Audit & Laporan)",
    desc: "Akses semua menu, evakuasi, laporan & hapus data",
    color: "#003b7e",
  },
];

const MONTH_OPTIONS = [
  { value: "01", label: "01 - Januari" },
  { value: "02", label: "02 - Februari" },
  { value: "03", label: "03 - Maret" },
  { value: "04", label: "04 - April" },
  { value: "05", label: "05 - Mei" },
  { value: "06", label: "06 - Juni" },
  { value: "07", label: "07 - Juli" },
  { value: "08", label: "08 - Agustus" },
  { value: "09", label: "09 - September" },
  { value: "10", label: "10 - Oktober" },
  { value: "11", label: "11 - November" },
  { value: "12", label: "12 - Desember" },
];

const logoError = ref(false);
const sessionReady = ref(false);
const gateRole = ref("");
const gatePic = ref("");
const currentRole = ref("");
const currentPic = ref("");
const mobileMenuOpen = ref(false);

const activeTab = ref("dashboard");
const units = ref([]);
const logs = ref([]);
const isSyncing = ref(false);
const isSubmitting = ref(false);

const showOcrModal = ref(false);
const ocrTarget = ref("masuk");
const showSettings = ref(false);
const settingsUrlInput = ref(getApiUrl());

const toast = reactive({ show: false, message: "", type: "success" });
function triggerToast(message, type = "success") {
  toast.message = message;
  toast.type = type;
  toast.show = true;
  setTimeout(() => {
    toast.show = false;
  }, 4500);
}

// =========================================================
// STATE YARD & SLOT (MAKS 2 UNIT DEPAN/BELAKANG)
// =========================================================
const yardState = computed(() => buildYardState(units.value));

const inStockUnits = computed(() => units.value.filter((u) => u.status === "IN_STOCK"));

const agingOver30Units = computed(() => inStockUnits.value.filter((u) => calcAgingDays(u) > 30));

const fifoSortedUnits = computed(() => [...inStockUnits.value].sort((a, b) => calcAgingDays(b) - calcAgingDays(a)));

// =========================================================
// ROLE & NAVIGASI (LAPORAN & AUDIT KHUSUS ADMIN)
// =========================================================
const canUseEvakuasi = computed(() => currentRole.value === "QC" || currentRole.value === "Admin");

const visibleMenus = computed(() => {
  const role = currentRole.value;
  const menus = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "search", label: "Cari / Lacak Unit", icon: Search },
  ];

  if (role !== "Transferman") {
    menus.push({ id: "masuk", label: "Unit Masuk", icon: ArrowDownToLine });
  }
  if (role !== "Security" && role !== "QC") {
    menus.push({ id: "keluar", label: "Unit Keluar", icon: ArrowUpFromLine });
  }

  menus.push(
    { id: "stok", label: "Stok Unit", icon: Warehouse, badge: inStockUnits.value.length },
    { id: "lokasi", label: "Lokasi & Evakuasi", icon: MapPin },
    {
      id: "aging",
      label: "Aging > 30 Hari",
      icon: AlertTriangle,
      badge: agingOver30Units.value.length || undefined,
      badgeClass: "badge-danger",
    }
  );

  // Menu Laporan & Audit hanya ditampilkan untuk Admin
  if (role === "Admin") {
    menus.push({ id: "laporan", label: "Laporan & Audit", icon: FileSpreadsheet });
  }

  return menus;
});

function selectTab(tabId) {
  if (tabId === "laporan" && currentRole.value !== "Admin") {
    triggerToast("Akses ditolak: Menu Laporan & Audit hanya untuk Admin.", "error");
    return;
  }
  activeTab.value = tabId;
  mobileMenuOpen.value = false;
}

function confirmSessionRole() {
  if (!gateRole.value || !gatePic.value.trim()) return;
  currentRole.value = gateRole.value;
  currentPic.value = gatePic.value.trim();
  sessionReady.value = true;
  mobileMenuOpen.value = false;

  if (currentRole.value === "Security") {
    formMasuk.asal = "PDC Sunter";
    formMasuk.modeMasuk = "YARD";
    formMasuk.lokasi = "";
    activeTab.value = "masuk";
  } else if (currentRole.value === "QC") {
    formMasuk.asal = "Karawang Assy Plant";
    formMasuk.modeMasuk = "YARD";
    formMasuk.lokasi = "";
    activeTab.value = "masuk";
  } else if (currentRole.value === "Transferman") {
    activeTab.value = "keluar";
  } else {
    activeTab.value = "dashboard";
  }
}

function openSwitchRole() {
  gateRole.value = currentRole.value;
  gatePic.value = currentPic.value;
  mobileMenuOpen.value = false;
  sessionReady.value = false;
}

// =========================================================
// FORM UNIT MASUK & AUTO-FILL MASTER VIN
// =========================================================
const formMasuk = reactive({
  modeMasuk: "YARD",
  asal: "Karawang Assy Plant",
  vin: "",
  model: "",
  varian: "",
  warna: "",
  lokasi: "",
});

const vinMasterMatched = ref(false);

const availableColorOptions = computed(() => {
  if (formMasuk.warna && !DAIHATSU_COLORS.includes(formMasuk.warna)) {
    return [formMasuk.warna, ...DAIHATSU_COLORS];
  }
  return DAIHATSU_COLORS;
});

function setModeMasuk(mode) {
  if (mode === "EVAKUASI" && !canUseEvakuasi.value) return;
  formMasuk.modeMasuk = mode;
  formMasuk.lokasi = mode === "EVAKUASI" ? "P" : "";
}

function onLokasiInput() {
  const upper = String(formMasuk.lokasi || "").toUpperCase();
  if (formMasuk.lokasi !== upper) {
    formMasuk.lokasi = upper;
  }
  const trimmed = upper.trim();
  if ((trimmed === "P" || trimmed === "C") && canUseEvakuasi.value) {
    formMasuk.modeMasuk = "EVAKUASI";
    formMasuk.lokasi = trimmed;
  }
}

const quickSlotSuggestions = computed(() => {
  const q = normalizeSlotCode(formMasuk.lokasi);
  if (!q || q === "P" || q === "C") return [];

  const results = [];
  const slots = yardState.value.slots;
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s.count < MAX_UNITS_PER_SLOT && s.code.startsWith(q)) {
      if (s.code === q) return [];
      results.push(s);
      if (results.length >= 6) break;
    }
  }
  return results;
});

function applyMasterVinLookup(vinStr, fallbackModel = "", fallbackVarian = "") {
  const match = lookupVinMaster(vinStr, DEFAULT_VIN_MASTER);
  if (match && match.model) {
    formMasuk.vin = match.correctedVin || vinStr;
    formMasuk.model = String(match.model).toUpperCase();
    formMasuk.varian = String(match.varian || "-").toUpperCase();
    vinMasterMatched.value = true;
    return true;
  }
  if (fallbackModel) {
    formMasuk.model = String(fallbackModel).toUpperCase();
    formMasuk.varian = String(fallbackVarian || "-").toUpperCase();
    vinMasterMatched.value = true;
    return true;
  }
  if (!vinStr) {
    formMasuk.model = "";
    formMasuk.varian = "";
  }
  vinMasterMatched.value = false;
  return false;
}

function onManualVinInput() {
  formMasuk.vin = String(formMasuk.vin || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  applyMasterVinLookup(formMasuk.vin);
}

const selectedSlotPreview = computed(() => {
  const code = normalizeSlotCode(formMasuk.lokasi);
  if (!code || code === "P" || code === "C") return null;
  const found = yardState.value.slots.find((s) => s.code === code);
  if (found) return found;
  return {
    code,
    count: 0,
    depan: null,
    belakang: null,
    status: "EMPTY",
  };
});

const isSelectedSlotFull = computed(() => {
  if (formMasuk.modeMasuk === "EVAKUASI") return false;
  return Boolean(selectedSlotPreview.value && selectedSlotPreview.value.count >= MAX_UNITS_PER_SLOT);
});

async function submitUnitMasuk() {
  if (isSubmitting.value) return;
  const normalizedLokasi = normalizeSlotCode(formMasuk.lokasi);

  if (!canUseEvakuasi.value && (normalizedLokasi === "P" || normalizedLokasi === "C")) {
    triggerToast("Role Security tidak memiliki akses Evakuasi (P/C).", "error");
    return;
  }

  if (!formMasuk.model || !formMasuk.varian) {
    triggerToast("Model & Varian belum terisi. Scan stiker VIN terlebih dahulu.", "error");
    return;
  }

  if (isSelectedSlotFull.value) {
    triggerToast(`Slot ${normalizedLokasi} sudah penuh (2/2 unit Depan & Belakang).`, "error");
    return;
  }

  isSubmitting.value = true;
  try {
    const res = await postAction({
      action: "unitMasuk",
      modeMasuk: formMasuk.modeMasuk,
      vin: formMasuk.vin.trim().toUpperCase(),
      model: formMasuk.model.trim().toUpperCase(),
      varian: formMasuk.varian.trim().toUpperCase(),
      warna: formMasuk.warna,
      asal: formMasuk.asal,
      lokasi: normalizedLokasi,
      role: currentRole.value,
      pic: currentPic.value,
    });

    if (res.success) {
      if (res.data) {
        units.value = res.data.units || [];
        logs.value = res.data.logs || [];
      }
      triggerToast(res.message, "success");
      formMasuk.vin = "";
      formMasuk.model = "";
      formMasuk.varian = "";
      vinMasterMatched.value = false;
      if (formMasuk.modeMasuk !== "EVAKUASI") {
        formMasuk.lokasi = "";
      }
    } else {
      triggerToast(res.message || "Gagal menyimpan unit masuk.", "error");
    }
  } catch (err) {
    triggerToast("Error jaringan: " + err.message, "error");
  } finally {
    isSubmitting.value = false;
  }
}

// =========================================================
// FORM UNIT KELUAR
// =========================================================
const formKeluar = reactive({
  vin: "",
  tujuan: "Delivery Dealer / Expedisi",
});

async function submitUnitKeluar() {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try {
    const res = await postAction({
      action: "unitKeluar",
      vin: formKeluar.vin.trim().toUpperCase(),
      tujuan: formKeluar.tujuan.trim(),
      role: currentRole.value,
      pic: currentPic.value,
    });

    if (res.success) {
      if (res.data) {
        units.value = res.data.units || [];
        logs.value = res.data.logs || [];
      }
      triggerToast(res.message, "success");
      formKeluar.vin = "";
    } else {
      triggerToast(res.message || "Gagal mengeluarkan unit.", "error");
    }
  } catch (err) {
    triggerToast("Error jaringan: " + err.message, "error");
  } finally {
    isSubmitting.value = false;
  }
}

// =========================================================
// OCR HANDLER
// =========================================================
function openOcr(target) {
  ocrTarget.value = target;
  showOcrModal.value = true;
}

function handleOcrDetected(payload) {
  showOcrModal.value = false;

  const rawVin = (typeof payload === "string" ? payload : payload?.vin || "").trim().toUpperCase();
  if (!rawVin) return;

  const masterMatch = lookupVinMaster(rawVin, DEFAULT_VIN_MASTER);
  const finalVin = masterMatch?.correctedVin || rawVin;

  if (ocrTarget.value === "search") {
    searchQuery.value = finalVin;
    triggerToast(`VIN terbaca: ${finalVin}`, "success");
    return;
  }

  if (ocrTarget.value === "keluar") {
    formKeluar.vin = finalVin;
    triggerToast(`VIN terbaca: ${finalVin}`, "success");
    return;
  }

  formMasuk.vin = finalVin;
  const payloadModel = typeof payload === "object" ? payload.model : "";
  const payloadVarian = typeof payload === "object" ? payload.varian : "";
  applyMasterVinLookup(finalVin, payloadModel, payloadVarian);

  const rawWarna = typeof payload === "object" ? payload.warna : "";
  const normalizedWarna = normalizeDaihatsuColor(rawWarna);
  if (normalizedWarna) {
    formMasuk.warna = normalizedWarna;
  } else if (rawWarna) {
    formMasuk.warna = String(rawWarna).toUpperCase().trim();
  }

  const infoParts = [];
  if (formMasuk.model) infoParts.push(`${formMasuk.model} ${formMasuk.varian}`.trim());
  if (formMasuk.warna) infoParts.push(`Warna: ${formMasuk.warna}`);

  if (infoParts.length > 0) {
    triggerToast(`OCR Terdeteksi: ${finalVin} → ${infoParts.join(" • ")}`, "success");
  } else {
    triggerToast(`VIN terbaca: ${finalVin}`, "success");
  }
}

// =========================================================
// FILTER & PETA LOKASI YARD
// =========================================================
const searchQuery = ref("");
const searchedUnits = computed(() => {
  const q = searchQuery.value.trim().toUpperCase();
  if (!q) return units.value.slice(0, 50);
  return units.value.filter((u) => u.vin.includes(q) || u.lokasi.includes(q) || u.model.toUpperCase().includes(q) || u.warna.toUpperCase().includes(q));
});

const stokFilter = ref("");
const filteredStokUnits = computed(() => {
  const q = stokFilter.value.trim().toUpperCase();
  if (!q) return inStockUnits.value;
  return inStockUnits.value.filter((u) => u.vin.includes(q) || u.lokasi.includes(q) || u.model.toUpperCase().includes(q));
});

const selectedVinsForDelete = ref([]);
function toggleSelectAllStok(e) {
  if (e.target.checked) {
    selectedVinsForDelete.value = filteredStokUnits.value.map((u) => u.vin);
  } else {
    selectedVinsForDelete.value = [];
  }
}

async function deleteSelectedUnits() {
  if (selectedVinsForDelete.value.length === 0) return;
  if (!confirm(`Hapus permanen ${selectedVinsForDelete.value.length} unit terpilih?`)) return;

  isSubmitting.value = true;
  try {
    const res = await postAction({
      action: "deleteUnits",
      vins: selectedVinsForDelete.value,
      role: currentRole.value,
      pic: currentPic.value,
    });
    if (res.success) {
      if (res.data) {
        units.value = res.data.units || [];
        logs.value = res.data.logs || [];
      }
      selectedVinsForDelete.value = [];
      triggerToast(res.message, "success");
    } else {
      triggerToast(res.message, "error");
    }
  } finally {
    isSubmitting.value = false;
  }
}

const selectedBlockFilter = ref("ALL");
const selectedSlotStatusFilter = ref("ALL");
const slotSearchQuery = ref("");
const slotDisplayLimit = ref(120);

const filteredSlotsAll = computed(() => {
  const q = slotSearchQuery.value.trim().toUpperCase();
  return yardState.value.slots.filter((slot) => {
    if (selectedBlockFilter.value !== "ALL" && slot.block !== selectedBlockFilter.value) {
      return false;
    }
    if (selectedSlotStatusFilter.value === "EMPTY" && slot.count !== 0) return false;
    if (selectedSlotStatusFilter.value === "PARTIAL" && slot.count !== 1) return false;
    if (selectedSlotStatusFilter.value === "OCCUPIED" && slot.count === 0) return false;
    if (selectedSlotStatusFilter.value === "FULL" && slot.count < MAX_UNITS_PER_SLOT) return false;

    if (q) {
      const matchCode = slot.code.includes(q);
      const matchDepan = slot.depan && slot.depan.vin.includes(q);
      const matchBelakang = slot.belakang && slot.belakang.vin.includes(q);
      return matchCode || matchDepan || matchBelakang;
    }
    return true;
  });
});

const displayedSlots = computed(() => {
  if (selectedBlockFilter.value !== "ALL" || slotSearchQuery.value.trim()) {
    return filteredSlotsAll.value;
  }
  return filteredSlotsAll.value.slice(0, slotDisplayLimit.value);
});

function handleSelectSlotFromMap(slot) {
  if (currentRole.value === "Transferman") {
    if (slot.depan) {
      formKeluar.vin = slot.depan.vin;
      activeTab.value = "keluar";
    }
    return;
  }
  if (slot.count >= MAX_UNITS_PER_SLOT) {
    triggerToast(`Slot ${slot.code} sudah penuh (2/2 unit Depan & Belakang).`, "error");
    return;
  }
  formMasuk.modeMasuk = "YARD";
  formMasuk.lokasi = slot.code;
  activeTab.value = "masuk";
  triggerToast(`Lokasi ${slot.code} dipilih (${slot.count === 0 ? "Posisi Depan" : "Posisi Belakang"})`, "success");
}

// =========================================================
// FILTER LAPORAN ADMIN (TANGGAL / BULAN / TAHUN) & EXPORT CSV
// =========================================================
function getTodayLocalYMD() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function toLocalYMD(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const nowInit = new Date();
const reportDisplayLimit = ref(100);
const reportFilter = reactive({
  mode: "ALL", // 'ALL' | 'DATE' | 'MONTH' | 'YEAR'
  startDate: getTodayLocalYMD(),
  endDate: getTodayLocalYMD(),
  month: String(nowInit.getMonth() + 1).padStart(2, "0"),
  year: String(nowInit.getFullYear()),
  dateBasis: "MASUK", // 'MASUK' | 'KELUAR' | 'BOTH'
  status: "ALL", // 'ALL' | 'IN_STOCK' | 'OUT'
});

const availableReportYears = computed(() => {
  const yearsSet = new Set([String(new Date().getFullYear())]);
  for (const u of units.value) {
    if (u.tanggalMasuk) {
      const yIn = new Date(u.tanggalMasuk).getFullYear();
      if (!Number.isNaN(yIn)) yearsSet.add(String(yIn));
    }
    if (u.tanggalKeluar) {
      const yOut = new Date(u.tanggalKeluar).getFullYear();
      if (!Number.isNaN(yOut)) yearsSet.add(String(yOut));
    }
  }
  return Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
});

function matchDateCondition(isoStr) {
  const ymd = toLocalYMD(isoStr);
  if (!ymd) return false;

  if (reportFilter.mode === "DATE") {
    let start = reportFilter.startDate;
    let end = reportFilter.endDate;
    if (start && end && start > end) {
      const tmp = start;
      start = end;
      end = tmp;
    }
    if (start && ymd < start) return false;
    if (end && ymd > end) return false;
    return true;
  }

  if (reportFilter.mode === "MONTH") {
    return ymd.startsWith(`${reportFilter.year}-${reportFilter.month}`);
  }

  if (reportFilter.mode === "YEAR") {
    return ymd.startsWith(`${reportFilter.year}-`);
  }

  return true;
}

const filteredReportUnits = computed(() => {
  return units.value.filter((u) => {
    if (reportFilter.status !== "ALL" && u.status !== reportFilter.status) {
      return false;
    }

    if (reportFilter.mode === "ALL") {
      return true;
    }

    if (reportFilter.dateBasis === "MASUK") {
      return matchDateCondition(u.tanggalMasuk);
    }
    if (reportFilter.dateBasis === "KELUAR") {
      return matchDateCondition(u.tanggalKeluar);
    }
    return matchDateCondition(u.tanggalMasuk) || matchDateCondition(u.tanggalKeluar);
  });
});

const activeReportPeriodLabel = computed(() => {
  if (reportFilter.mode === "ALL") return "Semua Waktu";
  if (reportFilter.mode === "DATE") {
    if (reportFilter.startDate && reportFilter.endDate) {
      return reportFilter.startDate === reportFilter.endDate ? `Tanggal ${reportFilter.startDate}` : `${reportFilter.startDate} s/d ${reportFilter.endDate}`;
    }
    return `Tanggal ${reportFilter.startDate || reportFilter.endDate || "-"}`;
  }
  if (reportFilter.mode === "MONTH") {
    const mObj = MONTH_OPTIONS.find((m) => m.value === reportFilter.month);
    return `${mObj ? mObj.label.slice(5) : reportFilter.month} ${reportFilter.year}`;
  }
  return `Tahun ${reportFilter.year}`;
});

function setReportToday() {
  const today = getTodayLocalYMD();
  reportFilter.mode = "DATE";
  reportFilter.startDate = today;
  reportFilter.endDate = today;
}

function setReportThisMonth() {
  const now = new Date();
  reportFilter.mode = "MONTH";
  reportFilter.month = String(now.getMonth() + 1).padStart(2, "0");
  reportFilter.year = String(now.getFullYear());
}

function resetReportFilter() {
  reportFilter.mode = "ALL";
  reportFilter.status = "ALL";
  reportFilter.dateBasis = "MASUK";
}

function exportCsvReport() {
  if (currentRole.value !== "Admin") {
    triggerToast("Hanya role Admin yang dapat mengekspor laporan.", "error");
    return;
  }

  const targetList = filteredReportUnits.value;
  if (targetList.length === 0) {
    triggerToast("Tidak ada data pada filter yang dipilih untuk diekspor.", "error");
    return;
  }

  const headers = ["VIN", "Model", "Varian", "Warna", "Asal", "Lokasi", "Posisi_Parkir", "Status", "Aging_Hari", "Tanggal_Masuk", "PIC_Masuk", "Tanggal_Keluar", "PIC_Keluar", "Tujuan"];

  const rows = targetList.map((u) => [
    u.vin,
    u.model,
    u.varian,
    u.warna,
    u.asal,
    u.lokasi,
    yardState.value.unitPositionMap[u.vin]?.positionLabel || "-",
    u.status,
    calcAgingDays(u),
    formatDateTime(u.tanggalMasuk),
    u.picMasuk,
    u.tanggalKeluar ? formatDateTime(u.tanggalKeluar) : "-",
    u.picKeluar || "-",
    u.tujuanKeluar || "-",
  ]);

  const csvBody = [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");

  const blob = new Blob(["\uFEFF" + csvBody], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  let suffix = getTodayLocalYMD();
  if (reportFilter.mode === "DATE") {
    suffix = `${reportFilter.startDate || "awal"}_sd_${reportFilter.endDate || "akhir"}`;
  } else if (reportFilter.mode === "MONTH") {
    suffix = `Bulan_${reportFilter.year}-${reportFilter.month}`;
  } else if (reportFilter.mode === "YEAR") {
    suffix = `Tahun_${reportFilter.year}`;
  }

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `Laporan_PDC_${suffix}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  triggerToast(`Berhasil mengekspor ${targetList.length} data (${activeReportPeriodLabel.value}).`, "success");
}

// =========================================================
// KPI HELPERS & DATA SYNC
// =========================================================
function countByAsal(asalName) {
  return inStockUnits.value.filter((u) => u.asal === asalName).length;
}

function isSameLocalDay(isoStr) {
  if (!isoStr) return false;
  const d = new Date(isoStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

const todayMasukYard = computed(() => units.value.filter((u) => u.lokasi !== "P" && u.lokasi !== "C" && isSameLocalDay(u.tanggalMasuk)).length);

const todayEvakP = computed(() => units.value.filter((u) => u.lokasi === "P" && isSameLocalDay(u.tanggalMasuk)).length);

const todayEvakC = computed(() => units.value.filter((u) => u.lokasi === "C" && isSameLocalDay(u.tanggalMasuk)).length);

const todayEvakuasiTotal = computed(() => todayEvakP.value + todayEvakC.value);
const todayMasukTotal = computed(() => todayMasukYard.value + todayEvakuasiTotal.value);

const todayKeluarTotal = computed(() => units.value.filter((u) => u.status === "OUT" && isSameLocalDay(u.tanggalKeluar)).length);

function calcAgingDays(u) {
  if (!u.tanggalMasuk) return 0;
  const start = new Date(u.tanggalMasuk).getTime();
  const end = u.status === "OUT" && u.tanggalKeluar ? new Date(u.tanggalKeluar).getTime() : Date.now();
  return Math.max(0, Math.floor((end - start) / 86400000));
}

function formatDateTime(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAksiLabel(aksi) {
  if (aksi === "UNIT_MASUK") return "MASUK";
  if (aksi === "EVAKUASI_LANGSUNG") return "EVAKUASI";
  if (aksi === "UNIT_KELUAR") return "KELUAR";
  return aksi;
}

function badgeAksiClass(aksi) {
  if (aksi === "UNIT_MASUK") return "badge-green";
  if (aksi === "EVAKUASI_LANGSUNG") return "badge-amber";
  if (aksi === "HAPUS_UNIT") return "badge-red";
  return "badge-gray";
}

async function syncData(showFeedback = false) {
  isSyncing.value = true;
  try {
    const data = await fetchAllUnits();
    units.value = data.units || [];
    logs.value = data.logs || [];
    if (showFeedback) triggerToast("Data berhasil disinkronkan dari Google Sheets.", "success");
  } catch (err) {
    if (showFeedback) triggerToast(err.message, "error");
  } finally {
    isSyncing.value = false;
  }
}

function saveSettingsUrl() {
  setApiUrlOverride(settingsUrlInput.value);
  showSettings.value = false;
  syncData(true);
}

onMounted(() => {
  const cached = loadCachedData();
  if (cached && cached.units) {
    units.value = cached.units;
    logs.value = cached.logs || [];
  }
  syncData(false);
});
</script>

<!-- STYLE GLOBAL UNTUK POPUP VinScannerModal AGAR SELALU TAMPIL DI ATAS SEMUA ELEMEN -->
<style>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  z-index: 9999;
}

.modal-box {
  background: #ffffff;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  max-height: 92dvh;
  overflow-y: auto;
  padding: 18px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.35);
}
</style>

<style scoped>
* {
  box-sizing: border-box;
}

.role-gate-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  max-height: 100dvh;
  background: rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(4px);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}

.role-gate-card {
  width: 100%;
  max-width: 540px;
  margin: auto 0;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  flex-shrink: 0;
}

.role-gate-header {
  background: linear-gradient(135deg, #002855 0%, #003b7e 100%);
  padding: 16px 18px;
  text-align: center;
}

.role-gate-logo-box {
  background: #ffffff;
  border-radius: 9px;
  padding: 6px 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  max-width: 100%;
}

.role-gate-logo-img {
  height: 30px;
  width: auto;
  max-width: 100%;
  display: block;
  object-fit: contain;
}

.role-gate-logo-fallback {
  font-weight: 900;
  font-size: 16px;
  color: #003b7e;
}

.role-gate-title {
  font-size: clamp(16px, 4.4vw, 19px);
  font-weight: 800;
  color: #ffffff;
  margin: 0;
  line-height: 1.25;
}

.role-gate-subtitle {
  font-size: clamp(11.5px, 3.2vw, 13px);
  color: #cbd5e1;
  margin: 4px 0 0;
  line-height: 1.35;
}

.role-gate-body {
  padding: 16px 18px 20px;
}

.role-step-label {
  display: block;
  font-size: 11.5px;
  font-weight: 800;
  color: #334155;
  text-transform: uppercase;
  margin-bottom: 8px;
  letter-spacing: 0.2px;
}

.role-options-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.role-option-btn {
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 11px;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.role-option-btn:hover {
  border-color: #94a3b8;
  background: #ffffff;
}

.role-option-btn.active {
  border-color: #003b7e;
  background: #eff6ff;
  box-shadow: 0 4px 12px rgba(0, 59, 126, 0.14);
}

.role-option-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 5px;
}

.role-badge-tag {
  color: #ffffff;
  font-size: 9.5px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 5px;
  letter-spacing: 0.3px;
  white-space: nowrap;
}

.role-check-mark {
  font-size: 11px;
  font-weight: 800;
  color: #003b7e;
  white-space: nowrap;
}

.role-option-title {
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.3;
  word-break: break-word;
}

.role-option-desc {
  font-size: 11.5px;
  color: #475569;
  margin-top: 2px;
  line-height: 1.3;
  word-break: break-word;
}

.role-pic-group {
  margin-top: 14px;
}

.role-pic-input {
  width: 100%;
  padding: 11px 13px;
  border: 2px solid #cbd5e1;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  background: #ffffff;
  transition: border-color 0.15s ease;
}

.role-pic-input:focus {
  outline: none;
  border-color: #003b7e;
}

.role-submit-btn {
  width: 100%;
  justify-content: center;
  padding: 13px 16px;
  font-size: 14px;
  margin-top: 14px;
  border-radius: 10px;
  min-height: 46px;
}

.app-shell {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: #f1f5f9;
  color: #0f172a;
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 260px;
  background: #0a2540;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  padding: 14px 12px;
  overflow-y: auto;
  z-index: 40;
  transition: transform 0.2s ease;
}

.brand-box {
  margin-bottom: 12px;
  flex-shrink: 0;
}

.logo-card {
  background: #ffffff;
  border-radius: 9px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.brand-title {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.3px;
}

.brand-sub {
  font-size: 11px;
  color: #94a3b8;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8.5px 11px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #cbd5e1;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.15s;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.nav-item.active {
  background: #004a99;
  color: #ffffff;
}

.nav-badge {
  background: rgba(255, 255, 255, 0.16);
  padding: 1.5px 7px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
}

.nav-badge.badge-danger {
  background: #dc2626;
  color: #ffffff;
}

.sidebar-footer {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  flex-shrink: 0;
}

.active-user-box {
  background: rgba(255, 255, 255, 0.07);
  border-radius: 8px;
  padding: 8px 10px;
  margin-bottom: 7px;
}

.btn-switch-role {
  width: 100%;
  padding: 8px;
  border-radius: 8px;
  border: none;
  background: #ffffff;
  color: #0f172a;
  font-weight: 700;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
}

.main-area {
  margin-left: 260px;
  width: calc(100% - 260px);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mobile-menu-btn {
  display: none;
}

.mobile-backdrop {
  display: none;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  padding: 12px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.role-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 99px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  font-size: 12.5px;
  color: #1e3a8a;
}

.content-wrap {
  padding: 20px 22px;
  width: 100%;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(205px, 1fr));
  gap: 14px;
}

.kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
}

.kpi-card.kpi-danger {
  border-color: #fecaca;
  background: #fef2f2;
}

.kpi-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
}

.kpi-val {
  font-size: 28px;
  font-weight: 800;
  margin: 6px 0 4px;
}

.kpi-sub {
  font-size: 12px;
  color: #64748b;
}

.panel-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 18px;
}

.panel-title {
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}

.panel-sub {
  font-size: 12.5px;
  color: #64748b;
  margin: 3px 0 0;
}

.report-filter-box {
  margin-top: 14px;
  padding: 14px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
}

.report-filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 12px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 14px;
}

.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #334155;
  margin-bottom: 5px;
}

.form-input {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  background: #ffffff;
}

.input-locked {
  background: #f1f5f9;
  color: #0f172a;
  font-weight: 800;
  border-color: #cbd5e1;
  cursor: not-allowed;
}

.mode-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  text-align: left;
  cursor: pointer;
}

.mode-btn.active {
  border-color: #003b7e;
  background: #eff6ff;
  color: #003b7e;
}

.mode-btn.mode-evak.active {
  border-color: #d97706;
  background: #fffbeb;
  color: #92400e;
}

.slot-status-box {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1.5px solid;
}

.slot-status-box.slot-empty {
  background: #ecfdf5;
  border-color: #10b981;
  color: #065f46;
}

.slot-status-box.slot-partial {
  background: #fffbeb;
  border-color: #f59e0b;
  color: #92400e;
}

.slot-status-box.slot-full {
  background: #fef2f2;
  border-color: #ef4444;
  color: #991b1b;
}

.yard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
  gap: 10px;
}

.yard-slot-card {
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 10px;
  background: #f8fafc;
  cursor: pointer;
  transition: 0.15s;
}

.yard-slot-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
}

.yard-slot-card.slot-card-empty {
  border-color: #cbd5e1;
  background: #ffffff;
}

.yard-slot-card.slot-card-partial {
  border-color: #f59e0b;
  background: #fffbeb;
}

.yard-slot-card.slot-card-full {
  border-color: #2563eb;
  background: #eff6ff;
}

.slot-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.slot-cap-badge {
  font-size: 11px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 99px;
}

.cap-empty {
  background: #e2e8f0;
  color: #475569;
}

.cap-partial {
  background: #fef3c7;
  color: #b45309;
}

.cap-full {
  background: #dbeafe;
  color: #1d4ed8;
}

.tandem-row {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 7px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.75);
  border: 1px dashed #cbd5e1;
  margin-top: 5px;
}

.tandem-row.filled {
  border-style: solid;
  border-color: #93c5fd;
  background: #ffffff;
}

.tandem-label {
  font-size: 9.5px;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 4px;
  background: #0f172a;
  color: #ffffff;
  flex-shrink: 0;
}

.tandem-empty {
  font-size: 11px;
  color: #94a3b8;
  font-style: italic;
}

.pos-tag {
  display: inline-block;
  margin-left: 5px;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 99px;
}

.pos-depan {
  background: #dbeafe;
  color: #1e40af;
}

.pos-belakang {
  background: #fef3c7;
  color: #92400e;
}

.table-wrap {
  overflow-x: auto;
  width: 100%;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table th {
  text-align: left;
  padding: 10px 12px;
  background: #f8fafc;
  color: #475569;
  font-weight: 700;
  border-bottom: 1px solid #e2e8f0;
}

.data-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #f1f5f9;
}

.slot-pill {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 6px;
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 700;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
}

.badge {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
}

.badge-green {
  background: #dcfce7;
  color: #166534;
}

.badge-amber {
  background: #fef3c7;
  color: #92400e;
}

.badge-red {
  background: #fee2e2;
  color: #991b1b;
}

.badge-gray {
  background: #e2e8f0;
  color: #334155;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  border: 1px solid transparent;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-sm {
  padding: 6px 10px;
  font-size: 12px;
}

.btn-primary {
  background: #003b7e;
  color: #ffffff;
}

.btn-dark {
  background: #0f172a;
  color: #ffffff;
}

.btn-danger {
  background: #dc2626;
  color: #ffffff;
}

.btn-outline {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #0f172a;
}

.toast-banner {
  margin: 14px 22px 0;
  padding: 11px 16px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toast-banner.success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #86efac;
}

.toast-banner.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.mono {
  font-family: "JetBrains Mono", monospace;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 820px) {
  .sidebar {
    transform: translateX(-100%);
    z-index: 50;
  }
  .sidebar.open {
    transform: translateX(0);
  }
  .mobile-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    z-index: 45;
  }
  .mobile-menu-btn {
    display: inline-flex;
  }
  .main-area {
    margin-left: 0;
    width: 100%;
  }
  .topbar {
    padding: 10px 14px;
  }
  .content-wrap {
    padding: 14px;
  }
}

@media (max-width: 540px) {
  .role-gate-overlay {
    padding: max(8px, env(safe-area-inset-top)) 10px max(12px, env(safe-area-inset-bottom)) 10px;
  }

  .role-gate-header {
    padding: 13px 14px;
  }

  .role-gate-logo-img {
    height: 24px;
  }

  .role-gate-body {
    padding: 13px 14px 16px;
  }

  .role-options-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 7px;
  }

  .role-option-btn {
    padding: 9px 11px;
  }

  .role-option-top {
    margin-bottom: 3px;
  }

  .form-input {
    font-size: 16px;
  }
}
</style>

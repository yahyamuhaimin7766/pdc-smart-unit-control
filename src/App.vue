<template>
  <div class="app-shell" :class="{ 'gate-locked': !isRoleConfirmed }">
    <!-- =========================================================
         GATE WAJIB PILIH & TETAPKAN ROLE SEBELUM INPUT (RESPONSIVE)
    ========================================================== -->
    <div v-if="!isRoleConfirmed" class="role-gate-overlay">
      <div class="role-gate-card">
        <div class="role-gate-header">
          <div class="role-gate-logo-box">
            <img v-if="!logoLoadError" src="/logo.png" alt="ASTRA DAIHATSU" class="role-gate-logo-img" @error="logoLoadError = true" />
            <span v-else class="role-gate-logo-fallback"> ASTRA <span style="color: #e60012">DAIHATSU</span> </span>
          </div>
          <h2 class="role-gate-title">PDC SMART UNIT CONTROL</h2>
          <p class="role-gate-subtitle">Tetapkan Role Tugas &amp; Nama Petugas Sebelum Input</p>
        </div>

        <form class="role-gate-body" @submit.prevent="confirmRoleSelection">
          <div class="role-step-label">1. Pilih Role Operasional Anda:</div>

          <div class="role-options-grid">
            <button v-for="opt in roleOptions" :key="opt.role" type="button" class="role-option-btn" :class="{ selected: pendingRole === opt.role }" @click="pendingRole = opt.role">
              <div class="role-option-top">
                <span class="role-badge-tag" :style="{ background: opt.color }">
                  {{ opt.tag }}
                </span>
                <span v-if="pendingRole === opt.role" class="role-check-mark">✓ Aktif</span>
              </div>
              <div class="role-option-title">{{ opt.title }}</div>
              <div class="role-option-desc">{{ opt.desc }}</div>
            </button>
          </div>

          <div class="role-pic-group">
            <label for="gate-pic-input" class="role-step-label" style="margin-bottom: 6px"> 2. Nama Petugas / PIC Bertugas: </label>
            <input id="gate-pic-input" v-model="pendingPic" type="text" required autocomplete="name" placeholder="Ketik nama lengkap Anda..." class="role-pic-input" />
          </div>

          <button type="submit" class="btn btn-primary role-submit-btn" :disabled="!pendingRole || !pendingPic.trim()">
            <UserCheck :size="18" />
            <span>
              {{ pendingRole ? `Tetapkan Role: ${pendingRole.toUpperCase()} & Mulai` : "Pilih Role Terlebih Dahulu" }}
            </span>
          </button>
        </form>
      </div>
    </div>

    <!-- Backdrop Layar Mobile: Ketuk di luar sidebar untuk menutup menu -->
    <div v-if="mobileMenuOpen" class="mobile-sidebar-backdrop" @click="mobileMenuOpen = false" @touchstart.passive="handleTouchStart" @touchend.passive="handleTouchEnd"></div>

    <!-- Sidebar Navigasi -->
    <aside class="sidebar" :class="{ open: mobileMenuOpen }" @touchstart.passive="handleTouchStart" @touchend.passive="handleTouchEnd">
      <div class="brand-header">
        <div style="background: #ffffff; border-radius: 10px; padding: 10px 12px; margin-bottom: 10px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2)">
          <img v-if="!logoLoadError" src="/logo.png" alt="ASTRA DAIHATSU - member of ASTRA" style="width: 100%; height: auto; display: block; object-fit: contain" @error="logoLoadError = true" />
          <svg v-else viewBox="0 0 420 92" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: auto; display: block">
            <text x="2" y="56" fill="#003B7E" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="900" font-size="52" letter-spacing="-1">ASTRA</text>
            <text x="176" y="56" fill="#E60012" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="900" font-size="52" letter-spacing="-1">DAIHATSU</text>
            <text x="252" y="84" fill="#003B7E" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="500" font-size="22">member of</text>
            <text x="356" y="84" fill="#003B7E" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="800" font-size="22">ASTRA</text>
          </svg>
        </div>

        <div class="brand-title">PDC SMART UNIT CONTROL</div>
        <div class="brand-sub">Logistic Monitoring System</div>
      </div>

      <nav class="nav-list">
        <button v-for="item in menuItems" :key="item.id" class="nav-item" :class="{ active: activeTab === item.id }" @click="selectTab(item.id)">
          <span class="nav-left">
            <component :is="item.icon" :size="18" />
            <span>{{ item.label }}</span>
          </span>
          <span v-if="item.badge !== undefined" class="nav-pill" :class="{ danger: item.danger }">
            {{ item.badge }}
          </span>
        </button>
      </nav>

      <!-- Info Role Aktif & Tombol Ganti Role -->
      <div class="sidebar-footer">
        <div style="font-size: 11px; color: #94a3b8; font-weight: 700; margin-bottom: 4px">ROLE &amp; PETUGAS AKTIF</div>
        <div style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 9px; padding: 9px 11px; margin-bottom: 8px">
          <div style="font-size: 13px; font-weight: 800; color: #ffffff">
            {{ currentUser.role.toUpperCase() }}
          </div>
          <div style="font-size: 12px; color: #cbd5e1; margin-top: 2px">
            PIC: <strong>{{ currentUser.pic || "-" }}</strong>
          </div>
        </div>

        <button type="button" class="btn btn-outline" style="width: 100%; justify-content: center; background: #ffffff; color: #003b7e; font-weight: 800; font-size: 12.5px" @click="openRoleSwitcher">
          <ArrowRightLeft :size="15" />
          Ganti Role / Petugas
        </button>
      </div>
    </aside>

    <!-- Main Workspace -->
    <main class="main-content">
      <!-- Topbar Bersih: Tombol Menu + Identitas Role Aktif + Refresh & Settings -->
      <header class="topbar">
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
          <button class="btn btn-outline mobile-toggle" @click="mobileMenuOpen = !mobileMenuOpen">
            <Menu :size="18" />
          </button>

          <div class="active-role-pill" :style="{ background: activeRoleMeta.bg, borderColor: activeRoleMeta.color, color: activeRoleMeta.color }">
            <UserCheck :size="15" />
            <span>
              <strong>{{ currentUser.role.toUpperCase() }}</strong>
              <span v-if="currentUser.pic"> • {{ currentUser.pic }}</span>
            </span>
          </div>

          <button type="button" class="btn btn-outline" style="padding: 6px 11px; font-size: 12.5px; font-weight: 700" @click="openRoleSwitcher">
            <ArrowRightLeft :size="14" />
            Ganti Role
          </button>
        </div>

        <div style="display: flex; align-items: center; gap: 8px">
          <button class="btn btn-outline" :disabled="isSyncing" @click="syncData(true)">
            <RefreshCw :size="15" :class="{ spin: isSyncing }" />
            {{ isSyncing ? "Sync..." : "Refresh" }}
          </button>

          <button class="btn btn-outline" title="Konfigurasi URL API Apps Script" @click="showApiModal = true">
            <Settings :size="15" />
          </button>
        </div>
      </header>

      <!-- Peringatan jika URL Google Apps Script belum diisi -->
      <div
        v-if="!hasApiUrl"
        style="
          background: #fef2f2;
          border: 1.5px solid #fca5a5;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 18px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 13.5px;
        "
      >
        <span> <strong>Koneksi Google Sheets belum aktif:</strong> Masukkan URL Web App Google Apps Script Anda agar data tersimpan ke Sheets. </span>
        <button class="btn btn-danger" style="padding: 7px 12px; font-size: 12.5px" @click="showApiModal = true">Atur URL Apps Script</button>
      </div>

      <!-- =========================================================
           TAB 1: DASHBOARD UTAMA
      ========================================================== -->
      <div v-if="activeTab === 'dashboard'">
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-header">
              <span>Total Stock Yard</span>
              <Warehouse :size="18" color="#003B7E" />
            </div>
            <div class="kpi-value" style="color: #003b7e">{{ inStockUnits.length }}</div>
            <div class="kpi-foot">
              Sunter: <strong>{{ stockBySource.sunter }}</strong> • Assy Plant: <strong>{{ stockBySource.assy }}</strong>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-header">
              <span>Unit Masuk (Hari Ini)</span>
              <ArrowDownToLine :size="18" color="#059669" />
            </div>
            <div class="kpi-value" style="color: #059669">{{ todayInCount }}</div>
            <div class="kpi-foot">
              Yard: <strong>{{ todayYardInCount }}</strong> • Langsung Evakuasi: <strong>{{ todayEvakuasiStats.total }}</strong>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-header">
              <span>Unit Keluar / Evakuasi (Hari Ini)</span>
              <Truck :size="18" color="#7c3aed" />
            </div>
            <div class="kpi-value" style="color: #7c3aed">{{ todayOutCount }}</div>
            <div class="kpi-foot">
              Evakuasi Sunter (P): <strong>{{ todayEvakuasiStats.sunter }}</strong> • Cibitung (C): <strong>{{ todayEvakuasiStats.cibitung }}</strong>
            </div>
          </div>

          <div class="kpi-card" :class="{ 'alert-card': overAgingUnits.length > 0 }">
            <div class="kpi-header">
              <span style="color: #e60012">Aging &gt; 30 Hari</span>
              <AlertTriangle :size="18" color="#E60012" />
            </div>
            <div class="kpi-value" style="color: #e60012">{{ overAgingUnits.length }}</div>
            <div class="kpi-foot" style="color: #991b1b; font-weight: 600">Batas maksimal 30 hari di stockyard</div>
          </div>
        </div>

        <!-- Peringatan Prioritas Aging > 30 Hari -->
        <div v-if="overAgingUnits.length > 0" class="card" style="border-left: 5px solid #e60012">
          <div class="card-title" style="color: #e60012">
            <AlertTriangle :size="18" />
            Prioritas Pengeluaran Segera (Aging Lebih dari 30 Hari)
          </div>
          <p class="card-desc">Unit berikut telah melampaui batas standar 30 hari. Transferman harap memprioritaskan pengeluaran unit ini.</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>VIN</th>
                  <th>Model</th>
                  <th>Varian</th>
                  <th>Warna</th>
                  <th>Asal Unit</th>
                  <th>Lokasi</th>
                  <th>Tanggal Masuk</th>
                  <th>Aging</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in overAgingUnits" :key="u.vin">
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong>
                  </td>
                  <td>
                    <span class="badge badge-out">{{ u.varian || "-" }}</span>
                  </td>
                  <td>{{ u.warna }}</td>
                  <td>{{ u.asal }}</td>
                  <td>
                    <span class="badge badge-blue mono">{{ u.lokasi }}</span>
                  </td>
                  <td>{{ formatDate(u.tanggalMasuk) }}</td>
                  <td>
                    <span class="badge badge-danger">{{ getAgingDays(u) }} Hari</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Log Aktivitas Terbaru -->
        <div class="card">
          <div class="card-title">
            <History :size="18" color="#003B7E" />
            Aktivitas Pergerakan Unit Terbaru (Log Audit)
          </div>
          <p class="card-desc">Mencatat setiap input masuk yard, langsung evakuasi QC (P/C), keluar &amp; hapus oleh Security, QC, Transferman, dan Admin.</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Aksi</th>
                  <th>Nomor VIN</th>
                  <th>Lokasi / Kode</th>
                  <th>Asal / Tujuan</th>
                  <th>Petugas (Role)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="logs.length === 0">
                  <td colspan="6" style="text-align: center; color: #64748b; padding: 20px">Belum ada aktivitas pergerakan unit tercatat.</td>
                </tr>
                <tr v-for="log in logs.slice(0, 12)" :key="log.id">
                  <td>{{ formatDateTime(log.timestamp) }}</td>
                  <td>
                    <span class="badge" :class="getLogBadgeClass(log)">
                      {{ getLogActionLabel(log) }}
                    </span>
                  </td>
                  <td class="mono" style="font-weight: 700">{{ log.vin }}</td>
                  <td class="mono">
                    <span v-if="log.lokasi === 'P'" class="badge badge-evak-p">P • SUNTER</span>
                    <span v-else-if="log.lokasi === 'C'" class="badge badge-evak-c">C • CIBITUNG</span>
                    <span v-else>{{ log.lokasi }}</span>
                  </td>
                  <td>{{ log.asalTujuan }}</td>
                  <td>
                    <strong>{{ log.role }}</strong> — {{ log.pic }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           TAB: CARI / LACAK UNIT
      ========================================================== -->
      <div v-if="activeTab === 'cari'">
        <div class="card">
          <div class="card-title">
            <Search :size="18" color="#003B7E" />
            Cari &amp; Lacak Posisi Unit (VIN / Lokasi / Kode Evakuasi)
          </div>
          <p class="card-desc">Ketik atau scan VIN, kode slot parkir (misal <strong>5U-30</strong>), atau kode evakuasi (<strong>P</strong> untuk Sunter / <strong>C</strong> untuk Cibitung).</p>

          <form style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px" @submit.prevent="executeVinSearch()">
            <div class="input-group" style="flex: 1; min-width: 220px">
              <Search :size="16" class="input-icon" />
              <input v-model="searchVinQuery" type="text" placeholder="Ketik / Scan VIN, Lokasi (5U-30), atau P / C..." class="mono" style="text-transform: uppercase" />
            </div>
            <button type="button" class="btn btn-ocr" title="Scan VIN via Kamera OCR" @click="openOcrFor('search')"><Camera :size="16" /> Scan OCR</button>
            <button type="submit" class="btn btn-primary"><Search :size="16" /> Cari Unit</button>
            <button v-if="searchVinQuery || searchedUnitResult" type="button" class="btn btn-outline" @click="resetSearch">Reset</button>
          </form>

          <!-- HASIL PENCARIAN VIN (SPOTLIGHT CARD) -->
          <section v-if="searchedUnitResult !== null" class="vin-spotlight" style="margin-bottom: 0">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px">
              <div>
                <div style="font-size: 11px; font-weight: 800; color: #003b7e; text-transform: uppercase">Hasil Pelacakan Unit</div>
                <div class="mono" style="font-size: 20px; font-weight: 800; margin-top: 2px">
                  {{ searchedUnitResult.vin }}
                </div>
                <div style="font-size: 13px; color: #475569">
                  <strong>{{ searchedUnitResult.model }}</strong> — Varian <strong>{{ searchedUnitResult.varian || "-" }}</strong>
                  <span v-if="searchedUnitResult.warna">
                    • Warna: <strong>{{ searchedUnitResult.warna }}</strong></span
                  >
                  <span v-if="!searchedUnitResult.notFound">
                    • Asal: <strong>{{ searchedUnitResult.asal }}</strong></span
                  >
                </div>
              </div>

              <button class="btn btn-outline" style="padding: 6px 10px" @click="searchedUnitResult = null"><X :size="16" /> Tutup</button>
            </div>

            <div v-if="searchedUnitResult.notFound" style="margin-top: 12px; color: #b91c1c; font-weight: 700; font-size: 13.5px">
              Unit dengan kata kunci tersebut tidak ditemukan di database, namun teridentifikasi sebagai tipe
              <strong>{{ searchedUnitResult.model }} ({{ searchedUnitResult.varian }})</strong>
              <span v-if="searchedUnitResult.warna">
                warna <strong>{{ searchedUnitResult.warna }}</strong></span
              >.
            </div>

            <div v-else class="spotlight-grid">
              <div>
                <div style="font-size: 11px; color: #64748b; font-weight: 700">STATUS UNIT</div>
                <div style="margin-top: 4px">
                  <span class="badge" :class="getUnitStatusBadgeClass(searchedUnitResult)">
                    {{ getUnitStatusText(searchedUnitResult) }}
                  </span>
                </div>
              </div>

              <div>
                <div style="font-size: 11px; color: #64748b; font-weight: 700">LOKASI / JALUR EVAKUASI</div>
                <div class="mono" style="font-size: 16px; font-weight: 800; color: #003b7e; margin-top: 2px">
                  {{ formatLokasiDisplay(searchedUnitResult.lokasi) }}
                </div>
              </div>

              <div>
                <div style="font-size: 11px; color: #64748b; font-weight: 700">WAKTU INPUT / KELUAR</div>
                <div style="font-size: 13.5px; font-weight: 700; margin-top: 3px">
                  {{ formatDateTime(searchedUnitResult.tanggalMasuk) }}
                </div>
              </div>

              <div>
                <div style="font-size: 11px; color: #64748b; font-weight: 700">TUJUAN / AGING</div>
                <div style="margin-top: 3px">
                  <span v-if="isDirectEvakuasiUnit(searchedUnitResult)" class="badge badge-evak-p">
                    {{ searchedUnitResult.tujuanKeluar || formatLokasiDisplay(searchedUnitResult.lokasi) }}
                  </span>
                  <span v-else class="badge" :class="getAgingDays(searchedUnitResult) > 30 ? 'badge-danger' : getAgingDays(searchedUnitResult) >= 21 ? 'badge-warn' : 'badge-blue'">
                    {{ getAgingDays(searchedUnitResult) }} Hari
                    {{ getAgingDays(searchedUnitResult) > 30 ? "(OVER LIMIT >30 HARI!)" : "" }}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Tabel Filter Cepat Semua Unit -->
        <div class="card">
          <div class="card-title">Hasil Pencarian Cepat di Database ({{ matchingUnitsList.length }} Unit)</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lokasi / Kode</th>
                  <th>VIN</th>
                  <th>Model &amp; Varian</th>
                  <th>Warna</th>
                  <th>Asal</th>
                  <th>Status</th>
                  <th>Keterangan / Aging</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="matchingUnitsList.length === 0">
                  <td colspan="7" style="text-align: center; color: #64748b; padding: 20px">Tidak ada unit yang cocok dengan pencarian "{{ searchVinQuery }}".</td>
                </tr>
                <tr v-for="u in matchingUnitsList.slice(0, 35)" :key="u.vin + u.tanggalMasuk" style="cursor: pointer" @click="searchedUnitResult = u">
                  <td>
                    <span class="badge mono" :class="getLokasiBadgeClass(u.lokasi)">
                      {{ formatLokasiDisplay(u.lokasi) }}
                    </span>
                  </td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong> {{ u.varian }}
                  </td>
                  <td>{{ u.warna }}</td>
                  <td>{{ u.asal }}</td>
                  <td>
                    <span class="badge" :class="getUnitStatusBadgeClass(u)">
                      {{ getUnitStatusShort(u) }}
                    </span>
                  </td>
                  <td>
                    <span v-if="isDirectEvakuasiUnit(u)" style="font-size: 12px; font-weight: 700; color: #5b21b6">
                      {{ u.tujuanKeluar || "Langsung Evakuasi" }}
                    </span>
                    <span v-else>{{ getAgingDays(u) }} Hari</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           TAB 2: INPUT UNIT (SECURITY = YARD ONLY | QC = EVAKUASI P/C & YARD)
      ========================================================== -->
      <div v-if="activeTab === 'masuk'">
        <div class="card" :style="{ borderTop: canUseEvakuasi && formMasuk.placementMode === 'EVAKUASI' ? '4px solid #7c3aed' : '4px solid #059669' }">
          <div
            style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; border-radius: 9px; margin-bottom: 14px; font-size: 13px"
            :style="canUseEvakuasi && formMasuk.placementMode === 'EVAKUASI' ? { background: '#f5f3ff', border: '1px solid #ddd6fe', color: '#5b21b6' } : { background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46' }"
          >
            <span>
              FORMULIR
              <strong>
                {{ canUseEvakuasi && formMasuk.placementMode === "EVAKUASI" ? "LANGSUNG EVAKUASI (DIRECT OUT)" : "UNIT MASUK STOCKYARD" }}
              </strong>
              • Petugas: <strong>{{ currentUser.role.toUpperCase() }} ({{ currentUser.pic }})</strong> — Sumber: <strong>{{ formMasuk.asal }}</strong>
            </span>
            <button type="button" class="btn btn-outline" style="padding: 4px 10px; font-size: 12px; background: #fff" @click="openRoleSwitcher">Salah Role? Ganti</button>
          </div>

          <div class="card-title">
            <Truck v-if="canUseEvakuasi && formMasuk.placementMode === 'EVAKUASI'" :size="18" color="#7c3aed" />
            <ArrowDownToLine v-else :size="18" color="#059669" />
            {{ canUseEvakuasi && formMasuk.placementMode === "EVAKUASI" ? "Input QC Pasca-Accessories → Langsung Evakuasi Ekspedisi (OUT)" : "Input Unit Masuk Parkir Stockyard" }}
          </div>
          <p class="card-desc">
            <template v-if="canUseEvakuasi && formMasuk.placementMode === 'EVAKUASI'">
              Unit setelah proses <strong>accessories</strong> otomatis tercatat <strong>LANGSUNG OUT</strong> menuju ekspedisi <strong>PDC Sunter (P)</strong> atau <strong>PDC Cibitung (C)</strong> tanpa masuk ke stok parkir yard.
            </template>
            <template v-else-if="currentUser.role === 'Security'">
              <strong>Security</strong> menginput unit masuk dari <strong>PDC Sunter</strong> ke slot parkir stockyard (contoh: <strong>5U-30</strong> atau <strong>12S-20</strong>).
            </template>
            <template v-else> Input unit masuk ke slot parkir stockyard. Scan OCR otomatis mengisi <strong>VIN</strong>, <strong>Tipe</strong>, <strong>Varian</strong>, dan <strong>Warna</strong>. </template>
          </p>

          <div v-if="currentUser.role === 'Transferman'" style="padding: 14px; background: #fef3c7; color: #92400e; border-radius: 9px; font-weight: 600; font-size: 13.5px">
            Role Anda saat ini adalah <strong>Transferman</strong> (khusus menu <em>Unit Keluar</em>). Silakan pindah ke tab <strong>Unit Keluar</strong> atau klik <strong>Ganti Role</strong>.
          </div>

          <form v-else @submit.prevent="submitUnitMasuk">
            <!-- PILIHAN JALUR EVAKUASI HANYA TAMPIL UNTUK QC & ADMIN (SECURITY TIDAK DIBERI AKSES) -->
            <div v-if="canUseEvakuasi" class="placement-mode-box">
              <div class="placement-mode-label">Pilih Jalur Penempatan Unit (Khusus QC):</div>
              <div class="placement-mode-grid">
                <button type="button" class="mode-choice-btn evakuasi" :class="{ active: formMasuk.placementMode === 'EVAKUASI' }" @click="setPlacementMode('EVAKUASI')">
                  <div class="mode-choice-head">
                    <Truck :size="16" />
                    <span>LANGSUNG EVAKUASI (DIRECT OUT)</span>
                    <span v-if="formMasuk.placementMode === 'EVAKUASI'" class="mode-pill-active">AKTIF</span>
                  </div>
                  <div class="mode-choice-sub">Unit pasca-accessories • Langsung keluar ke <strong>Sunter (P)</strong> / <strong>Cibitung (C)</strong></div>
                </button>

                <button type="button" class="mode-choice-btn yard" :class="{ active: formMasuk.placementMode === 'YARD' }" @click="setPlacementMode('YARD')">
                  <div class="mode-choice-head">
                    <Warehouse :size="16" />
                    <span>MASUK STOCKYARD (IN STOCK)</span>
                    <span v-if="formMasuk.placementMode === 'YARD'" class="mode-pill-active yard">AKTIF</span>
                  </div>
                  <div class="mode-choice-sub">Unit parkir di blok stockyard (contoh: <strong>5U-30</strong>, <strong>12S-20</strong>)</div>
                </button>
              </div>

              <!-- TOMBOL CEPAT TUJUAN EVAKUASI: P (SUNTER) & C (CIBITUNG) -->
              <div v-if="formMasuk.placementMode === 'EVAKUASI'" class="evakuasi-target-panel">
                <div style="font-size: 11.5px; font-weight: 800; color: #5b21b6; text-transform: uppercase; margin-bottom: 8px">Pilih Tujuan Ekspedisi Evakuasi (Kode Lokasi Otomatis):</div>
                <div class="evakuasi-target-grid">
                  <button type="button" class="evak-dest-btn sunter" :class="{ selected: formMasuk.lokasi.trim().toUpperCase() === 'P' }" @click="selectEvakuasiTarget('P')">
                    <span class="evak-code-badge">P</span>
                    <div style="text-align: left">
                      <div style="font-size: 13.5px; font-weight: 800">EVAKUASI PDC SUNTER</div>
                      <div style="font-size: 11.5px; opacity: 0.85">Lokasi: <strong>P</strong> • Status langsung <strong>OUT</strong></div>
                    </div>
                  </button>

                  <button type="button" class="evak-dest-btn cibitung" :class="{ selected: formMasuk.lokasi.trim().toUpperCase() === 'C' }" @click="selectEvakuasiTarget('C')">
                    <span class="evak-code-badge cibitung">C</span>
                    <div style="text-align: left">
                      <div style="font-size: 13.5px; font-weight: 800">EVAKUASI PDC CIBITUNG</div>
                      <div style="font-size: 11.5px; opacity: 0.85">Lokasi: <strong>C</strong> • Status langsung <strong>OUT</strong></div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div class="form-grid">
              <div class="form-field">
                <label>Sumber / Asal Unit</label>
                <select v-model="formMasuk.asal" :disabled="currentUser.role !== 'Admin'">
                  <option value="PDC Sunter">PDC Sunter (Input Security)</option>
                  <option value="Karawang Assy Plant">Karawang Assy Plant (Input QC)</option>
                </select>
              </div>

              <div class="form-field">
                <label>
                  Nomor VIN (17 Karakter)
                  <span v-if="vinAutoDetectedBadge" style="color: #059669; font-size: 10.5px; margin-left: 4px"> ✓ Auto-Fill Tipe &amp; Warna </span>
                </label>
                <div style="display: flex; gap: 6px">
                  <input v-model="formMasuk.vin" type="text" maxlength="17" required placeholder="MHKS6GJ6JTJ..." class="mono" style="flex: 1; text-transform: uppercase" />
                  <button type="button" class="btn btn-ocr" @click="openOcrFor('masuk')">
                    <Camera :size="16" />
                  </button>
                </div>
              </div>

              <div class="form-field">
                <label>
                  {{ canUseEvakuasi && formMasuk.placementMode === "EVAKUASI" ? "Kode Lokasi Evakuasi (P / C)" : "Lokasi Parkir Stockyard" }}
                </label>
                <input
                  ref="lokasiMasukInputRef"
                  v-model="formMasuk.lokasi"
                  type="text"
                  required
                  :placeholder="canUseEvakuasi && formMasuk.placementMode === 'EVAKUASI' ? 'P (Sunter) atau C (Cibitung)' : 'Contoh: 5U-30 atau 12S-20'"
                  class="mono"
                  style="text-transform: uppercase; font-weight: 800"
                  @input="handleLokasiInputSync"
                />
              </div>

              <div class="form-field">
                <label>Jenis / Model Mobil</label>
                <input v-model="formMasuk.model" list="list-models" type="text" required placeholder="SIGRA / TERIOS / NEW XENIA..." style="text-transform: uppercase; font-weight: 700" />
                <datalist id="list-models">
                  <option v-for="m in DAIHATSU_MODELS" :key="m" :value="m" />
                </datalist>
              </div>

              <div class="form-field">
                <label>Varian / Tipe</label>
                <input v-model="formMasuk.varian" list="list-variants" type="text" required placeholder="1.2 R / 1.3 R / R..." style="text-transform: uppercase; font-weight: 700" />
                <datalist id="list-variants">
                  <option v-for="v in DAIHATSU_VARIANTS" :key="v" :value="v" />
                </datalist>
              </div>

              <div class="form-field">
                <label>Warna Unit</label>
                <select v-model="formMasuk.warna" required style="font-weight: 700">
                  <option v-for="c in DAIHATSU_COLORS" :key="c" :value="c">
                    {{ c }}
                  </option>
                </select>
              </div>

              <div class="form-field">
                <label>Petugas Penginput ({{ currentUser.role }})</label>
                <input v-model="currentUser.pic" type="text" required placeholder="Nama Petugas" />
              </div>
            </div>

            <div style="margin-top: 18px; display: flex; justify-content: flex-end">
              <button type="submit" class="btn" :class="canUseEvakuasi && formMasuk.placementMode === 'EVAKUASI' ? 'btn-evakuasi' : 'btn-primary'" :disabled="isSubmitting">
                <Truck v-if="canUseEvakuasi && formMasuk.placementMode === 'EVAKUASI'" :size="16" />
                <PlusCircle v-else :size="16" />
                {{
                  isSubmitting
                    ? "Menyimpan..."
                    : canUseEvakuasi && formMasuk.placementMode === "EVAKUASI"
                    ? `Simpan & Langsung Evakuasi (${formMasuk.lokasi.trim().toUpperCase() === "C" ? "C - Cibitung" : "P - Sunter"})`
                    : "Simpan Unit Masuk ke Stockyard"
                }}
              </button>
            </div>
          </form>
        </div>

        <!-- Riwayat Input Unit (Masuk Yard & Langsung Evakuasi) -->
        <div class="card">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px">
            <div class="card-title" style="margin-bottom: 0">Daftar Riwayat Input Unit (Stockyard &amp; Langsung Evakuasi)</div>

            <div v-if="selectedVins.length > 0" class="bulk-bar">
              <span
                ><strong>{{ selectedVins.length }}</strong> unit dipilih</span
              >
              <button class="btn btn-outline" style="padding: 5px 10px; font-size: 12px" @click="selectedVins = []">Batal</button>
              <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12.5px" :disabled="isDeleting" @click="deleteSelectedUnits">
                <Trash2 :size="15" />
                {{ isDeleting ? "Menghapus..." : `Hapus Terpilih (${selectedVins.length})` }}
              </button>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style="width: 38px; text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="isAllSelected(units)" :disabled="units.length === 0" title="Pilih Semua" @change="toggleSelectAll(units)" />
                  </th>
                  <th>Waktu Input</th>
                  <th>VIN</th>
                  <th>Model</th>
                  <th>Varian</th>
                  <th>Warna</th>
                  <th>Asal Unit</th>
                  <th>Lokasi / Kode</th>
                  <th>Status</th>
                  <th>PIC</th>
                  <th style="width: 60px; text-align: center">Hapus</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="units.length === 0">
                  <td colspan="11" style="text-align: center; color: #64748b; padding: 20px">Belum ada data unit.</td>
                </tr>
                <tr v-for="u in units" :key="u.vin + u.tanggalMasuk" :class="{ 'row-selected': selectedVins.includes(u.vin) }">
                  <td style="text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="selectedVins.includes(u.vin)" @change="toggleSelectVin(u.vin)" />
                  </td>
                  <td>{{ formatDateTime(u.tanggalMasuk) }}</td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong>
                  </td>
                  <td>
                    <span class="badge badge-out">{{ u.varian || "-" }}</span>
                  </td>
                  <td>
                    <strong>{{ u.warna }}</strong>
                  </td>
                  <td>{{ u.asal }}</td>
                  <td class="mono">
                    <span class="badge" :class="getLokasiBadgeClass(u.lokasi)">
                      {{ formatLokasiDisplay(u.lokasi) }}
                    </span>
                  </td>
                  <td>
                    <span class="badge" :class="getUnitStatusBadgeClass(u)">
                      {{ getUnitStatusShort(u) }}
                    </span>
                  </td>
                  <td>{{ u.picMasuk }}</td>
                  <td style="text-align: center">
                    <button type="button" class="btn-icon-delete" title="Hapus data unit ini" :disabled="isDeleting" @click="deleteSingleUnit(u)">
                      <Trash2 :size="15" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           TAB 3: UNIT KELUAR (KHUSUS TRANSFERMAN & ADMIN)
      ========================================================== -->
      <div v-if="activeTab === 'keluar'">
        <div class="card" style="border-top: 4px solid #e60012">
          <div
            style="
              display: flex;
              flex-wrap: wrap;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              background: #fef2f2;
              border: 1px solid #fecaca;
              color: #991b1b;
              padding: 10px 14px;
              border-radius: 9px;
              margin-bottom: 14px;
              font-size: 13px;
            "
          >
            <span>
              FORMULIR <strong>UNIT KELUAR (OUT)</strong> • Anda bertugas sebagai
              <strong>{{ currentUser.role.toUpperCase() }} ({{ currentUser.pic }})</strong>
            </span>
            <button type="button" class="btn btn-outline" style="padding: 4px 10px; font-size: 12px; background: #fff" @click="openRoleSwitcher">Salah Role? Ganti</button>
          </div>

          <div class="card-title">
            <ArrowUpFromLine :size="18" color="#E60012" />
            Input Unit Keluar dari Stockyard (Khusus Transferman)
          </div>
          <p class="card-desc">
            Untuk pengeluaran unit yang sebelumnya parkir di <strong>Stockyard</strong>. (Unit QC yang langsung evakuasi ke <strong>P</strong> / <strong>C</strong> sudah otomatis berstatus <strong>OUT</strong> saat diinput QC).
          </p>

          <div v-if="currentUser.role === 'Security' || currentUser.role === 'QC'" style="padding: 14px; background: #fef3c7; color: #92400e; border-radius: 9px; font-weight: 600; font-size: 13.5px">
            Role Anda saat ini adalah <strong>{{ currentUser.role }}</strong
            >. Klik <strong>Ganti Role</strong> di atas untuk beralih ke <strong>Transferman</strong>.
          </div>

          <form v-else @submit.prevent="submitUnitKeluar">
            <div class="form-grid">
              <div class="form-field">
                <label>Pilih Unit di Stockyard (Lokasi • VIN • Tipe)</label>
                <select v-model="formKeluar.vin" required>
                  <option value="" disabled>-- Pilih Lokasi / VIN di Stockyard --</option>
                  <option v-for="u in fifoSortedStock" :key="u.vin" :value="u.vin">[{{ u.lokasi }}] {{ u.vin }} — {{ u.model }} {{ u.varian }} ({{ u.warna }} • {{ getAgingDays(u) }} hr)</option>
                </select>
              </div>

              <div class="form-field">
                <label>Atau Scan / Ketik Manual VIN</label>
                <div style="display: flex; gap: 6px">
                  <input v-model="formKeluar.vin" type="text" maxlength="17" placeholder="Scan / Ketik VIN..." class="mono" style="flex: 1; text-transform: uppercase" />
                  <button type="button" class="btn btn-ocr" @click="openOcrFor('keluar')">
                    <Camera :size="16" />
                  </button>
                </div>
              </div>

              <div class="form-field">
                <label>Tujuan Pengiriman / Gate Out</label>
                <input v-model="formKeluar.tujuan" type="text" required placeholder="Contoh: Car Carrier / Ekspedisi PDC Sunter / Dealer" />
              </div>

              <div class="form-field">
                <label>Nama Transferman / PIC ({{ currentUser.role }})</label>
                <input v-model="currentUser.pic" type="text" required />
              </div>
            </div>

            <div v-if="selectedKeluarPreview" style="margin-top: 14px; padding: 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 9px; font-size: 13px">
              Lokasi Pengambilan: <strong class="mono" style="color: #003b7e">{{ selectedKeluarPreview.lokasi }}</strong> • Unit:
              <strong>{{ selectedKeluarPreview.model }} ({{ selectedKeluarPreview.varian }} — {{ selectedKeluarPreview.warna }})</strong> • Asal: <strong>{{ selectedKeluarPreview.asal }}</strong> • Aging:
              <strong>{{ getAgingDays(selectedKeluarPreview) }} Hari</strong>
            </div>

            <div style="margin-top: 18px; display: flex; justify-content: flex-end">
              <button type="submit" class="btn btn-danger" :disabled="isSubmitting || !formKeluar.vin">
                <CheckCircle2 :size="16" />
                {{ isSubmitting ? "Memproses..." : "Konfirmasi Unit Keluar" }}
              </button>
            </div>
          </form>
        </div>

        <div class="card">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px">
            <div class="card-title" style="margin-bottom: 0">Riwayat Unit Keluar &amp; Evakuasi Langsung</div>

            <div v-if="selectedVins.length > 0" class="bulk-bar">
              <span
                ><strong>{{ selectedVins.length }}</strong> unit dipilih</span
              >
              <button class="btn btn-outline" style="padding: 5px 10px; font-size: 12px" @click="selectedVins = []">Batal</button>
              <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12.5px" :disabled="isDeleting" @click="deleteSelectedUnits">
                <Trash2 :size="15" />
                {{ isDeleting ? "Menghapus..." : `Hapus Terpilih (${selectedVins.length})` }}
              </button>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style="width: 38px; text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="isAllSelected(outUnits)" :disabled="outUnits.length === 0" title="Pilih Semua" @change="toggleSelectAll(outUnits)" />
                  </th>
                  <th>Tanggal Keluar</th>
                  <th>VIN</th>
                  <th>Model &amp; Varian</th>
                  <th>Warna</th>
                  <th>Lokasi / Kode</th>
                  <th>Tujuan</th>
                  <th>Aging</th>
                  <th>PIC Keluar</th>
                  <th style="width: 60px; text-align: center">Hapus</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="outUnits.length === 0">
                  <td colspan="10" style="text-align: center; color: #64748b; padding: 20px">Belum ada unit keluar.</td>
                </tr>
                <tr v-for="u in outUnits" :key="u.vin + (u.tanggalKeluar || u.tanggalMasuk)" :class="{ 'row-selected': selectedVins.includes(u.vin) }">
                  <td style="text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="selectedVins.includes(u.vin)" @change="toggleSelectVin(u.vin)" />
                  </td>
                  <td>{{ formatDateTime(u.tanggalKeluar || u.tanggalMasuk) }}</td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong> {{ u.varian }}
                  </td>
                  <td>{{ u.warna }}</td>
                  <td class="mono">
                    <span class="badge" :class="getLokasiBadgeClass(u.lokasi)">
                      {{ formatLokasiDisplay(u.lokasi) }}
                    </span>
                  </td>
                  <td>{{ u.tujuanKeluar || "-" }}</td>
                  <td>{{ getAgingDays(u) }} Hari</td>
                  <td>{{ u.picKeluar || u.picMasuk }}</td>
                  <td style="text-align: center">
                    <button type="button" class="btn-icon-delete" title="Hapus data unit ini" :disabled="isDeleting" @click="deleteSingleUnit(u)">
                      <Trash2 :size="15" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           TAB 4: STOK UNIT AKTIF
      ========================================================== -->
      <div v-if="activeTab === 'stok'">
        <div class="card">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px">
            <div>
              <div class="card-title">Monitoring Stok Unit Aktif di Yard ({{ filteredStock.length }} Unit)</div>
              <div style="font-size: 13px; color: #64748b">Hanya unit berstatus IN STOCK di yard (unit langsung evakuasi P/C otomatis OUT)</div>
            </div>

            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
              <div v-if="selectedVins.length > 0" class="bulk-bar">
                <span
                  ><strong>{{ selectedVins.length }}</strong> dipilih</span
                >
                <button class="btn btn-outline" style="padding: 5px 10px; font-size: 12px" @click="selectedVins = []">Batal</button>
                <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12.5px" :disabled="isDeleting" @click="deleteSelectedUnits">
                  <Trash2 :size="15" />
                  {{ isDeleting ? "Menghapus..." : `Hapus (${selectedVins.length})` }}
                </button>
              </div>

              <select v-model="filterAsal" style="padding: 8px 12px; border-radius: 8px; border: 1px solid #cbd5e1">
                <option value="ALL">Semua Sumber</option>
                <option value="PDC Sunter">PDC Sunter</option>
                <option value="Karawang Assy Plant">Karawang Assy Plant</option>
              </select>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style="width: 38px; text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="isAllSelected(filteredStock)" :disabled="filteredStock.length === 0" title="Pilih Semua" @change="toggleSelectAll(filteredStock)" />
                  </th>
                  <th>Lokasi</th>
                  <th>Nomor VIN</th>
                  <th>Model</th>
                  <th>Varian</th>
                  <th>Warna</th>
                  <th>Asal Unit</th>
                  <th>Tanggal Masuk</th>
                  <th>Aging</th>
                  <th style="width: 60px; text-align: center">Hapus</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredStock.length === 0">
                  <td colspan="10" style="text-align: center; color: #64748b; padding: 20px">Stok unit aktif di stockyard masih kosong.</td>
                </tr>
                <tr v-for="u in filteredStock" :key="u.vin" :class="{ 'row-selected': selectedVins.includes(u.vin) }">
                  <td style="text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="selectedVins.includes(u.vin)" @change="toggleSelectVin(u.vin)" />
                  </td>
                  <td>
                    <span class="badge badge-blue mono">{{ u.lokasi }}</span>
                  </td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong>
                  </td>
                  <td>
                    <span class="badge badge-out">{{ u.varian || "-" }}</span>
                  </td>
                  <td>
                    <strong>{{ u.warna }}</strong>
                  </td>
                  <td>{{ u.asal }}</td>
                  <td>{{ formatDate(u.tanggalMasuk) }}</td>
                  <td>
                    <span class="badge" :class="getAgingDays(u) > 30 ? 'badge-danger' : getAgingDays(u) >= 21 ? 'badge-warn' : 'badge-stock'"> {{ getAgingDays(u) }} Hari </span>
                  </td>
                  <td style="text-align: center">
                    <button type="button" class="btn-icon-delete" title="Hapus unit dari stok" :disabled="isDeleting" @click="deleteSingleUnit(u)">
                      <Trash2 :size="15" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           TAB 5: LOKASI STOCKYARD MAP & RINGKASAN EVAKUASI P / C
      ========================================================== -->
      <div v-if="activeTab === 'lokasi'">
        <div class="card">
          <div class="card-title">
            <MapPin :size="18" color="#003B7E" />
            Monitoring Slot Lokasi Stockyard &amp; Jalur Evakuasi
          </div>
          <p class="card-desc">Memantau blok parkir yard (<strong>5U</strong> &amp; <strong>12S</strong>) serta rekap pengiriman langsung evakuasi ekspedisi QC ke <strong>PDC Sunter (P)</strong> dan <strong>PDC Cibitung (C)</strong>.</p>

          <!-- Ringkasan Jalur Evakuasi Langsung Hari Ini -->
          <div class="evak-summary-strip">
            <div class="evak-strip-card sunter">
              <div style="display: flex; align-items: center; gap: 10px">
                <span class="evak-code-badge">P</span>
                <div>
                  <div style="font-size: 12px; font-weight: 800; color: #5b21b6">JALUR EVAKUASI PDC SUNTER</div>
                  <div style="font-size: 12px; color: #475569">Direct Out Pasca-Accessories QC</div>
                </div>
              </div>
              <div style="text-align: right">
                <div style="font-size: 20px; font-weight: 900; color: #5b21b6">{{ todayEvakuasiStats.sunter }} Unit</div>
                <div style="font-size: 11px; color: #64748b">Hari ini (Total: {{ totalEvakuasiStats.sunter }})</div>
              </div>
            </div>

            <div class="evak-strip-card cibitung">
              <div style="display: flex; align-items: center; gap: 10px">
                <span class="evak-code-badge cibitung">C</span>
                <div>
                  <div style="font-size: 12px; font-weight: 800; color: #9a3412">JALUR EVAKUASI PDC CIBITUNG</div>
                  <div style="font-size: 12px; color: #475569">Direct Out Pasca-Accessories QC</div>
                </div>
              </div>
              <div style="text-align: right">
                <div style="font-size: 20px; font-weight: 900; color: #9a3412">{{ todayEvakuasiStats.cibitung }} Unit</div>
                <div style="font-size: 11px; color: #64748b">Hari ini (Total: {{ totalEvakuasiStats.cibitung }})</div>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; font-size: 12.5px">
            <span class="badge badge-blue">Biru: Slot Terisi (Normal)</span>
            <span class="badge badge-danger">Merah: Terisi &amp; Aging &gt; 30 Hari</span>
            <span class="badge badge-out">Abu-abu: Slot Kosong</span>
          </div>

          <h4 style="font-size: 13px; font-weight: 800; margin-bottom: 10px; color: #334155">BLOK 5U (5U-25 s/d 5U-36)</h4>
          <div class="yard-grid" style="margin-bottom: 22px">
            <div v-for="slot in blok5USlots" :key="slot.code" class="slot-box" :class="{ occupied: slot.unit, 'over-aging': slot.unit && getAgingDays(slot.unit) > 30 }">
              <div class="slot-code mono">
                <span>{{ slot.code }}</span>
                <span style="font-size: 10px">{{ slot.unit ? getAgingDays(slot.unit) + "d" : "FREE" }}</span>
              </div>
              <div v-if="slot.unit" style="margin-top: 6px">
                <div class="mono" style="font-size: 10.5px; font-weight: 700; word-break: break-all">
                  {{ slot.unit.vin }}
                </div>
                <div style="font-size: 11px; color: #334155; font-weight: 700; margin-top: 2px">{{ slot.unit.model }} {{ slot.unit.varian }} ({{ slot.unit.warna }})</div>
              </div>
              <div v-else style="font-size: 11px; color: #94a3b8; margin-top: 8px">Kosong</div>
            </div>
          </div>

          <h4 style="font-size: 13px; font-weight: 800; margin-bottom: 10px; color: #334155">BLOK 12S (12S-15 s/d 12S-26)</h4>
          <div class="yard-grid">
            <div v-for="slot in blok12SSlots" :key="slot.code" class="slot-box" :class="{ occupied: slot.unit, 'over-aging': slot.unit && getAgingDays(slot.unit) > 30 }">
              <div class="slot-code mono">
                <span>{{ slot.code }}</span>
                <span style="font-size: 10px">{{ slot.unit ? getAgingDays(slot.unit) + "d" : "FREE" }}</span>
              </div>
              <div v-if="slot.unit" style="margin-top: 6px">
                <div class="mono" style="font-size: 10.5px; font-weight: 700; word-break: break-all">
                  {{ slot.unit.vin }}
                </div>
                <div style="font-size: 11px; color: #334155; font-weight: 700; margin-top: 2px">{{ slot.unit.model }} {{ slot.unit.varian }} ({{ slot.unit.warna }})</div>
              </div>
              <div v-else style="font-size: 11px; color: #94a3b8; margin-top: 8px">Kosong</div>
            </div>
          </div>

          <div v-if="otherOccupiedSlots.length > 0" style="margin-top: 22px">
            <h4 style="font-size: 13px; font-weight: 800; margin-bottom: 10px; color: #334155">SLOT AKTIF BLOK LAINNYA</h4>
            <div class="yard-grid">
              <div v-for="u in otherOccupiedSlots" :key="u.vin" class="slot-box occupied" :class="{ 'over-aging': getAgingDays(u) > 30 }">
                <div class="slot-code mono">
                  <span>{{ u.lokasi }}</span>
                  <span style="font-size: 10px">{{ getAgingDays(u) }}d</span>
                </div>
                <div style="margin-top: 6px">
                  <div class="mono" style="font-size: 10.5px; font-weight: 700; word-break: break-all">
                    {{ u.vin }}
                  </div>
                  <div style="font-size: 11px; color: #334155; font-weight: 700; margin-top: 2px">{{ u.model }} {{ u.varian }} ({{ u.warna }})</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- =========================================================
           TAB 6: AGING CONTROL (>30 HARI ALERT)
      ========================================================== -->
      <div v-if="activeTab === 'aging'">
        <div class="card">
          <div class="card-title">
            <Clock :size="18" color="#d97706" />
            Monitoring Aging Unit Stockyard (Batas Maksimal 30 Hari)
          </div>
          <p class="card-desc">Kategori: <strong>Aman (0–20 Hari)</strong> • <strong>Warning (21–30 Hari)</strong> • <strong>Kritis (Lebih dari 30 Hari)</strong></p>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Status Aging</th>
                  <th>Umur (Hari)</th>
                  <th>Lokasi</th>
                  <th>Nomor VIN</th>
                  <th>Model &amp; Varian</th>
                  <th>Warna</th>
                  <th>Asal Unit</th>
                  <th>Tanggal Masuk</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="fifoSortedStock.length === 0">
                  <td colspan="8" style="text-align: center; color: #64748b; padding: 20px">Tidak ada unit di stockyard.</td>
                </tr>
                <tr v-for="u in fifoSortedStock" :key="u.vin">
                  <td>
                    <span class="badge" :class="getAgingDays(u) > 30 ? 'badge-danger' : getAgingDays(u) >= 21 ? 'badge-warn' : 'badge-stock'">
                      {{ getAgingDays(u) > 30 ? "KRITIS (>30 HARI)" : getAgingDays(u) >= 21 ? "WARNING (21-30)" : "AMAN" }}
                    </span>
                  </td>
                  <td>
                    <strong>{{ getAgingDays(u) }} Hari</strong>
                  </td>
                  <td class="mono">
                    <strong>{{ u.lokasi }}</strong>
                  </td>
                  <td class="mono">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong> {{ u.varian }}
                  </td>
                  <td>{{ u.warna }}</td>
                  <td>{{ u.asal }}</td>
                  <td>{{ formatDate(u.tanggalMasuk) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- =========================================================
           TAB 7: LAPORAN & EXPORT EXCEL (CSV)
      ========================================================== -->
      <div v-if="activeTab === 'laporan'">
        <div class="card">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px">
            <div>
              <div class="card-title">
                <FileSpreadsheet :size="18" color="#059669" />
                Laporan Logistik &amp; Rekonsiliasi Anti-Selisih
              </div>
              <div style="font-size: 13px; color: #64748b">Mencakup unit Stockyard dan unit Langsung Evakuasi QC (P = PDC Sunter, C = PDC Cibitung)</div>
            </div>

            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
              <div v-if="selectedVins.length > 0" class="bulk-bar">
                <span
                  ><strong>{{ selectedVins.length }}</strong> dipilih</span
                >
                <button class="btn btn-outline" style="padding: 5px 10px; font-size: 12px" @click="selectedVins = []">Batal</button>
                <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12.5px" :disabled="isDeleting" @click="deleteSelectedUnits">
                  <Trash2 :size="15" />
                  {{ isDeleting ? "Menghapus..." : `Hapus (${selectedVins.length})` }}
                </button>
              </div>

              <button class="btn btn-primary" :disabled="units.length === 0" @click="exportCsvReport"><Download :size="16" /> Export Laporan (.CSV / Excel)</button>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style="width: 38px; text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="isAllSelected(units)" :disabled="units.length === 0" title="Pilih Semua" @change="toggleSelectAll(units)" />
                  </th>
                  <th>VIN</th>
                  <th>Model</th>
                  <th>Varian</th>
                  <th>Warna</th>
                  <th>Asal</th>
                  <th>Lokasi / Kode</th>
                  <th>Status</th>
                  <th>Tgl Masuk</th>
                  <th>PIC Masuk</th>
                  <th>Tgl Keluar</th>
                  <th>Tujuan</th>
                  <th style="width: 60px; text-align: center">Hapus</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="units.length === 0">
                  <td colspan="13" style="text-align: center; color: #64748b; padding: 20px">Belum ada data laporan.</td>
                </tr>
                <tr v-for="u in units" :key="u.vin + u.updatedAt" :class="{ 'row-selected': selectedVins.includes(u.vin) }">
                  <td style="text-align: center">
                    <input type="checkbox" class="row-checkbox" :checked="selectedVins.includes(u.vin)" @change="toggleSelectVin(u.vin)" />
                  </td>
                  <td class="mono" style="font-weight: 700">{{ u.vin }}</td>
                  <td>
                    <strong>{{ u.model }}</strong>
                  </td>
                  <td>{{ u.varian || "-" }}</td>
                  <td>{{ u.warna }}</td>
                  <td>{{ u.asal }}</td>
                  <td class="mono">
                    <span class="badge" :class="getLokasiBadgeClass(u.lokasi)">
                      {{ formatLokasiDisplay(u.lokasi) }}
                    </span>
                  </td>
                  <td>
                    <span class="badge" :class="getUnitStatusBadgeClass(u)">
                      {{ getUnitStatusShort(u) }}
                    </span>
                  </td>
                  <td>{{ formatDate(u.tanggalMasuk) }}</td>
                  <td>{{ u.picMasuk }}</td>
                  <td>{{ u.tanggalKeluar ? formatDate(u.tanggalKeluar) : "-" }}</td>
                  <td>{{ u.tujuanKeluar || "-" }}</td>
                  <td style="text-align: center">
                    <button type="button" class="btn-icon-delete" title="Hapus data unit ini" :disabled="isDeleting" @click="deleteSingleUnit(u)">
                      <Trash2 :size="15" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>

    <!-- MODAL OCR SCANNER (SISTEM SCANNING UTUH TIDAK DIUBAH) -->
    <VinScannerModal v-if="showOcrModal" @close="showOcrModal = false" @detected="handleOcrDetected" />

    <!-- MODAL KONFIGURASI URL APPS SCRIPT -->
    <div v-if="showApiModal" class="modal-backdrop" @click.self="showApiModal = false">
      <div class="modal-box">
        <h3 style="font-size: 16px; font-weight: 800; margin-bottom: 6px">Koneksi Google Sheets API (Apps Script)</h3>
        <p style="font-size: 13px; color: #64748b; margin-bottom: 14px">Tempel URL Web App dari Google Apps Script Anda agar seluruh data tersimpan secara real-time di Google Sheets.</p>
        <input v-model="apiUrlInput" type="url" placeholder="https://script.google.com/macros/s/.../exec" style="width: 100%; padding: 10px 12px; border: 1.5px solid #cbd5e1; border-radius: 9px; margin-bottom: 14px; font-size: 16px" />
        <div style="display: flex; justify-content: flex-end; gap: 8px">
          <button class="btn btn-outline" @click="showApiModal = false">Batal</button>
          <button class="btn btn-primary" @click="saveApiConfig">Simpan &amp; Sinkronkan</button>
        </div>
      </div>
    </div>

    <!-- TOAST FEEDBACK -->
    <div v-if="toast.show" class="toast" :class="toast.type">
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted } from "vue";
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Warehouse,
  MapPin,
  Clock,
  FileSpreadsheet,
  Search,
  Camera,
  RefreshCw,
  Settings,
  AlertTriangle,
  History,
  PlusCircle,
  CheckCircle2,
  Download,
  Menu,
  X,
  Trash2,
  UserCheck,
  ArrowRightLeft,
  Truck,
} from "lucide-vue-next";

import VinScannerModal from "./components/VinScannerModal.vue";
import { DEFAULT_VIN_MASTER, DAIHATSU_MODELS, DAIHATSU_VARIANTS, DAIHATSU_COLORS, lookupVinMaster } from "./data/vinMaster.js";
import { loadCachedData, fetchAllUnits, postAction, getApiUrl, setApiUrlOverride } from "./services/api.js";

const SESSION_ROLE_KEY = "pdc_active_shift_session_v1";

const initialCache = loadCachedData();
const units = ref(initialCache.units || []);
const logs = ref(initialCache.logs || []);

const logoLoadError = ref(false);
const hasApiUrl = ref(Boolean(getApiUrl()));
const isSyncing = ref(false);
const isSubmitting = ref(false);
const isDeleting = ref(false);
const activeTab = ref("dashboard");
const mobileMenuOpen = ref(false);
const lokasiMasukInputRef = ref(null);

const touchStartX = ref(0);
function handleTouchStart(e) {
  if (e.touches && e.touches.length > 0) {
    touchStartX.value = e.touches[0].clientX;
  }
}
function handleTouchEnd(e) {
  if (!mobileMenuOpen.value) return;
  if (e.changedTouches && e.changedTouches.length > 0) {
    const deltaX = e.changedTouches[0].clientX - touchStartX.value;
    if (deltaX < -50) {
      mobileMenuOpen.value = false;
    }
  }
}

const selectedVins = ref([]);

const roleOptions = [
  {
    role: "Security",
    tag: "UNIT MASUK YARD",
    title: "1. Security (Gate PDC)",
    desc: "Khusus input unit masuk dari PDC Sunter ke Stockyard",
    color: "#059669",
    bg: "#ecfdf5",
  },
  {
    role: "QC",
    tag: "EVAKUASI / MASUK",
    title: "2. QC (Karawang Assy Plant)",
    desc: "Pasca-accessories langsung evakuasi Sunter (P) / Cibitung (C)",
    color: "#7c3aed",
    bg: "#f5f3ff",
  },
  {
    role: "Transferman",
    tag: "UNIT KELUAR",
    title: "3. Transferman (Out Stockyard)",
    desc: "Pengeluaran unit parkir dari stockyard",
    color: "#dc2626",
    bg: "#fef2f2",
  },
  {
    role: "Admin",
    tag: "FULL CONTROL",
    title: "4. Admin (Audit & Laporan)",
    desc: "Akses semua menu, evakuasi, laporan & hapus data",
    color: "#003b7e",
    bg: "#eff6ff",
  },
];

function loadSavedSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_ROLE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.role && parsed.pic) {
        return parsed;
      }
    }
  } catch (e) {
    // Abaikan jika sessionStorage tidak tersedia
  }
  return null;
}

const savedSession = loadSavedSession();
const isRoleConfirmed = ref(Boolean(savedSession));
const pendingRole = ref(savedSession ? savedSession.role : "");
const pendingPic = ref(savedSession ? savedSession.pic : "");

const currentUser = reactive({
  role: savedSession ? savedSession.role : "Security",
  pic: savedSession ? savedSession.pic : "",
});

// Hak akses evakuasi (P / C) HANYA diberikan kepada QC (dan Admin), Security TIDAK diberi akses
const canUseEvakuasi = computed(() => currentUser.role === "QC" || currentUser.role === "Admin");

const activeRoleMeta = computed(() => {
  return (
    roleOptions.find((r) => r.role === currentUser.role) || {
      color: "#003b7e",
      bg: "#eff6ff",
    }
  );
});

const formMasuk = reactive({
  asal: currentUser.role === "QC" ? "Karawang Assy Plant" : "PDC Sunter",
  placementMode: currentUser.role === "QC" ? "EVAKUASI" : "YARD",
  vin: "",
  lokasi: currentUser.role === "QC" ? "P" : "",
  model: "SIGRA",
  varian: "R",
  warna: DAIHATSU_COLORS[0] || "BLACK",
});
const vinAutoDetectedBadge = ref(false);

const formKeluar = reactive({
  vin: "",
  tujuan: "Delivery Dealer / Expedisi",
});

function setPlacementMode(mode) {
  if (!canUseEvakuasi.value) {
    formMasuk.placementMode = "YARD";
    return;
  }
  formMasuk.placementMode = mode;
  const currentLoc = formMasuk.lokasi.trim().toUpperCase();
  if (mode === "EVAKUASI") {
    if (currentLoc !== "P" && currentLoc !== "C") {
      formMasuk.lokasi = "P";
    }
  } else if (currentLoc === "P" || currentLoc === "C") {
    formMasuk.lokasi = "";
  }
}

function selectEvakuasiTarget(code) {
  if (!canUseEvakuasi.value) return;
  formMasuk.placementMode = "EVAKUASI";
  formMasuk.lokasi = code;
}

function handleLokasiInputSync() {
  if (!canUseEvakuasi.value) {
    formMasuk.placementMode = "YARD";
    return;
  }
  const loc = formMasuk.lokasi.trim().toUpperCase();
  if (loc === "P" || loc === "C") {
    formMasuk.placementMode = "EVAKUASI";
  } else if (loc.length >= 2) {
    formMasuk.placementMode = "YARD";
  }
}

function applyRoleDefaultsAndRoute(role) {
  if (role === "Security") {
    formMasuk.asal = "PDC Sunter";
    formMasuk.placementMode = "YARD";
    formMasuk.lokasi = "";
    activeTab.value = "masuk";
  } else if (role === "QC") {
    formMasuk.asal = "Karawang Assy Plant";
    formMasuk.placementMode = "EVAKUASI";
    formMasuk.lokasi = "P";
    activeTab.value = "masuk";
  } else if (role === "Transferman") {
    activeTab.value = "keluar";
  } else {
    formMasuk.placementMode = "YARD";
    formMasuk.lokasi = "";
    activeTab.value = "dashboard";
  }
}

function confirmRoleSelection() {
  if (!pendingRole.value || !pendingPic.value.trim()) return;
  currentUser.role = pendingRole.value;
  currentUser.pic = pendingPic.value.trim();
  isRoleConfirmed.value = true;
  selectedVins.value = [];

  try {
    sessionStorage.setItem(SESSION_ROLE_KEY, JSON.stringify({ role: currentUser.role, pic: currentUser.pic }));
  } catch (e) {
    // Abaikan jika gagal simpan sessionStorage
  }

  applyRoleDefaultsAndRoute(currentUser.role);
  triggerToast(`Role ditetapkan: ${currentUser.role.toUpperCase()} (${currentUser.pic})`, "success");
}

function openRoleSwitcher() {
  pendingRole.value = currentUser.role;
  pendingPic.value = currentUser.pic;
  mobileMenuOpen.value = false;
  isRoleConfirmed.value = false;
}

if (savedSession) {
  applyRoleDefaultsAndRoute(savedSession.role);
}

watch(
  () => formMasuk.vin,
  (newVin) => {
    const found = lookupVinMaster(newVin, DEFAULT_VIN_MASTER);
    if (found) {
      formMasuk.model = found.model;
      formMasuk.varian = found.varian;
      vinAutoDetectedBadge.value = true;
    } else {
      vinAutoDetectedBadge.value = false;
    }
  }
);

const searchVinQuery = ref("");
const searchedUnitResult = ref(null);
const showOcrModal = ref(false);
const ocrTarget = ref("search");

const showApiModal = ref(false);
const apiUrlInput = ref(getApiUrl());
const filterAsal = ref("ALL");

const toast = reactive({ show: false, message: "", type: "success" });
function triggerToast(message, type = "success") {
  toast.message = message;
  toast.type = type;
  toast.show = true;
  setTimeout(() => {
    toast.show = false;
  }, 4000);
}

function isDirectEvakuasiUnit(unit) {
  if (!unit) return false;
  const loc = String(unit.lokasi || "")
    .trim()
    .toUpperCase();
  const tujuan = String(unit.tujuanKeluar || "")
    .trim()
    .toUpperCase();
  return loc === "P" || loc === "C" || tujuan.includes("EVAKUASI");
}

function formatLokasiDisplay(lokasi) {
  const loc = String(lokasi || "")
    .trim()
    .toUpperCase();
  if (loc === "P") return "P • EVAKUASI SUNTER";
  if (loc === "C") return "C • EVAKUASI CIBITUNG";
  return loc || "-";
}

function getLokasiBadgeClass(lokasi) {
  const loc = String(lokasi || "")
    .trim()
    .toUpperCase();
  if (loc === "P") return "badge-evak-p";
  if (loc === "C") return "badge-evak-c";
  return "badge-blue";
}

function getUnitStatusBadgeClass(unit) {
  const loc = String(unit?.lokasi || "")
    .trim()
    .toUpperCase();
  if (loc === "P") return "badge-evak-p";
  if (loc === "C") return "badge-evak-c";
  return unit?.status === "IN_STOCK" ? "badge-stock" : "badge-out";
}

function getUnitStatusShort(unit) {
  const loc = String(unit?.lokasi || "")
    .trim()
    .toUpperCase();
  if (loc === "P") return "OUT (EVAK P)";
  if (loc === "C") return "OUT (EVAK C)";
  return unit?.status || "-";
}

function getUnitStatusText(unit) {
  const loc = String(unit?.lokasi || "")
    .trim()
    .toUpperCase();
  if (loc === "P") return "LANGSUNG EVAKUASI — PDC SUNTER (P)";
  if (loc === "C") return "LANGSUNG EVAKUASI — PDC CIBITUNG (C)";
  return unit?.status === "IN_STOCK" ? "IN STOCK (STOCKYARD)" : "SUDAH KELUAR (OUT)";
}

function getLogBadgeClass(log) {
  if (log.aksi === "EVAKUASI_LANGSUNG" || log.lokasi === "P") return "badge-evak-p";
  if (log.lokasi === "C") return "badge-evak-c";
  if (log.aksi === "UNIT_MASUK") return "badge-stock";
  if (log.aksi === "HAPUS_UNIT") return "badge-danger";
  return "badge-out";
}

function getLogActionLabel(log) {
  if (log.aksi === "EVAKUASI_LANGSUNG") return "EVAKUASI";
  if (log.aksi === "UNIT_MASUK") return "MASUK";
  if (log.aksi === "HAPUS_UNIT") return "HAPUS";
  return "KELUAR";
}

function getAgingDays(unit) {
  if (!unit || !unit.tanggalMasuk) return 0;
  if (isDirectEvakuasiUnit(unit)) return 0;
  const start = new Date(unit.tanggalMasuk).getTime();
  const end = unit.status === "OUT" && unit.tanggalKeluar ? new Date(unit.tanggalKeluar).getTime() : Date.now();
  return Math.max(0, Math.floor((end - start) / 86400000));
}

const inStockUnits = computed(() => units.value.filter((u) => u.status === "IN_STOCK" && !isDirectEvakuasiUnit(u)));
const outUnits = computed(() => units.value.filter((u) => u.status === "OUT" || isDirectEvakuasiUnit(u)));
const overAgingUnits = computed(() => inStockUnits.value.filter((u) => getAgingDays(u) > 30));

const fifoSortedStock = computed(() => [...inStockUnits.value].sort((a, b) => getAgingDays(b) - getAgingDays(a)));

const filteredStock = computed(() => {
  if (filterAsal.value === "ALL") return fifoSortedStock.value;
  return fifoSortedStock.value.filter((u) => u.asal === filterAsal.value);
});

const matchingUnitsList = computed(() => {
  const q = searchVinQuery.value.trim().toUpperCase();
  if (!q) return units.value;
  return units.value.filter(
    (u) =>
      u.vin.includes(q) ||
      String(u.lokasi || "")
        .toUpperCase()
        .includes(q) ||
      u.model.toUpperCase().includes(q) ||
      (u.warna && u.warna.toUpperCase().includes(q)) ||
      (u.tujuanKeluar && u.tujuanKeluar.toUpperCase().includes(q))
  );
});

const stockBySource = computed(() => {
  let sunter = 0;
  let assy = 0;
  for (const u of inStockUnits.value) {
    if (u.asal === "PDC Sunter") sunter++;
    else assy++;
  }
  return { sunter, assy };
});

const todayString = new Date().toISOString().slice(0, 10);

const todayInCount = computed(() => units.value.filter((u) => String(u.tanggalMasuk).slice(0, 10) === todayString).length);

const todayYardInCount = computed(() => units.value.filter((u) => String(u.tanggalMasuk).slice(0, 10) === todayString && !isDirectEvakuasiUnit(u)).length);

const todayOutCount = computed(() => outUnits.value.filter((u) => String(u.tanggalKeluar || u.tanggalMasuk).slice(0, 10) === todayString).length);

const todayEvakuasiStats = computed(() => {
  let sunter = 0;
  let cibitung = 0;
  for (const u of units.value) {
    if (String(u.tanggalMasuk).slice(0, 10) !== todayString) continue;
    const loc = String(u.lokasi || "")
      .trim()
      .toUpperCase();
    if (loc === "P") sunter++;
    else if (loc === "C") cibitung++;
  }
  return { sunter, cibitung, total: sunter + cibitung };
});

const totalEvakuasiStats = computed(() => {
  let sunter = 0;
  let cibitung = 0;
  for (const u of units.value) {
    const loc = String(u.lokasi || "")
      .trim()
      .toUpperCase();
    if (loc === "P") sunter++;
    else if (loc === "C") cibitung++;
  }
  return { sunter, cibitung, total: sunter + cibitung };
});

const slotMap = computed(() => {
  const map = new Map();
  for (const u of inStockUnits.value) {
    map.set(u.lokasi.toUpperCase(), u);
  }
  return map;
});

const blok5USlots = computed(() => {
  const arr = [];
  for (let i = 25; i <= 36; i++) {
    const code = `5U-${i}`;
    arr.push({ code, unit: slotMap.value.get(code) || null });
  }
  return arr;
});

const blok12SSlots = computed(() => {
  const arr = [];
  for (let i = 15; i <= 26; i++) {
    const code = `12S-${i}`;
    arr.push({ code, unit: slotMap.value.get(code) || null });
  }
  return arr;
});

const otherOccupiedSlots = computed(() => {
  const predefined = new Set([...blok5USlots.value.map((s) => s.code), ...blok12SSlots.value.map((s) => s.code)]);
  return inStockUnits.value.filter((u) => !predefined.has(u.lokasi.toUpperCase()));
});

const selectedKeluarPreview = computed(() => inStockUnits.value.find((u) => u.vin === formKeluar.vin.toUpperCase()));

const menuItems = computed(() => {
  const role = currentUser.role;
  const items = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "cari", label: "Cari / Lacak Unit", icon: Search },
  ];

  if (role === "Security" || role === "QC" || role === "Admin") {
    items.push({
      id: "masuk",
      label: role === "QC" ? "Input Evakuasi / Masuk" : "Unit Masuk",
      icon: role === "QC" ? Truck : ArrowDownToLine,
    });
  }

  if (role === "Transferman" || role === "Admin") {
    items.push({ id: "keluar", label: "Unit Keluar", icon: ArrowUpFromLine });
  }

  items.push(
    { id: "stok", label: "Stok Unit", icon: Warehouse, badge: inStockUnits.value.length },
    { id: "lokasi", label: "Lokasi & Evakuasi", icon: MapPin },
    {
      id: "aging",
      label: "Aging >30 Hari",
      icon: Clock,
      badge: overAgingUnits.value.length,
      danger: overAgingUnits.value.length > 0,
    },
    { id: "laporan", label: "Laporan", icon: FileSpreadsheet }
  );

  return items;
});

function selectTab(id) {
  activeTab.value = id;
  selectedVins.value = [];
  mobileMenuOpen.value = false;
}

function isAllSelected(list) {
  if (!list || list.length === 0) return false;
  return list.every((u) => selectedVins.value.includes(u.vin));
}

function toggleSelectAll(list) {
  if (!list || list.length === 0) return;
  if (isAllSelected(list)) {
    const removeSet = new Set(list.map((u) => u.vin));
    selectedVins.value = selectedVins.value.filter((vin) => !removeSet.has(vin));
  } else {
    const merged = new Set([...selectedVins.value, ...list.map((u) => u.vin)]);
    selectedVins.value = Array.from(merged);
  }
}

function toggleSelectVin(vin) {
  if (selectedVins.value.includes(vin)) {
    selectedVins.value = selectedVins.value.filter((v) => v !== vin);
  } else {
    selectedVins.value = [...selectedVins.value, vin];
  }
}

async function deleteSingleUnit(unit) {
  const ok = window.confirm(`Hapus permanen unit VIN ${unit.vin} (${unit.model} ${unit.varian || ""} - ${unit.lokasi})?`);
  if (!ok) return;
  await executeDeleteVins([unit.vin]);
}

async function deleteSelectedUnits() {
  if (selectedVins.value.length === 0) return;
  const count = selectedVins.value.length;
  const ok = window.confirm(`Anda yakin ingin menghapus ${count} unit terpilih secara permanen?`);
  if (!ok) return;
  await executeDeleteVins([...selectedVins.value]);
}

async function executeDeleteVins(vinsToDelete) {
  isDeleting.value = true;
  try {
    const res = await postAction({
      action: "deleteUnits",
      vins: vinsToDelete,
      role: currentUser.role,
      pic: currentUser.pic,
    });

    if (res.success) {
      if (res.data) {
        units.value = res.data.units || [];
        logs.value = res.data.logs || [];
      } else {
        const delSet = new Set(vinsToDelete.map((v) => v.toUpperCase()));
        units.value = units.value.filter((u) => !delSet.has(u.vin.toUpperCase()));
      }

      const delSet = new Set(vinsToDelete.map((v) => v.toUpperCase()));
      selectedVins.value = selectedVins.value.filter((v) => !delSet.has(v.toUpperCase()));

      if (searchedUnitResult.value && delSet.has(searchedUnitResult.value.vin)) {
        searchedUnitResult.value = null;
      }

      triggerToast(res.message || `${vinsToDelete.length} unit berhasil dihapus.`, "success");
    } else {
      triggerToast(res.message || "Gagal menghapus data unit.", "error");
    }
  } catch (err) {
    triggerToast("Error saat menghapus data: " + err.message, "error");
  } finally {
    isDeleting.value = false;
  }
}

function executeVinSearch(detectedColor = "") {
  const q = searchVinQuery.value.trim().toUpperCase();
  if (!q) return;

  const found = units.value.find((u) => u.vin === q || u.vin.endsWith(q) || String(u.lokasi || "").toUpperCase() === q);
  if (found) {
    searchedUnitResult.value = found;
  } else {
    const masterMatch = lookupVinMaster(q, DEFAULT_VIN_MASTER);
    searchedUnitResult.value = {
      vin: q,
      notFound: true,
      model: masterMatch ? masterMatch.model : "DAIHATSU",
      varian: masterMatch ? masterMatch.varian : "-",
      warna: detectedColor || "",
    };
  }
}

function resetSearch() {
  searchVinQuery.value = "";
  searchedUnitResult.value = null;
}

function openOcrFor(target) {
  ocrTarget.value = target;
  showOcrModal.value = true;
}

function resolveColorFromOldList(rawWarna) {
  if (!rawWarna) return "";
  const upper = String(rawWarna).toUpperCase().trim();
  const exact = DAIHATSU_COLORS.find((c) => String(c).toUpperCase() === upper);
  if (exact) return exact;
  const partial = DAIHATSU_COLORS.find((c) => upper.includes(String(c).toUpperCase()) || String(c).toUpperCase().includes(upper));
  return partial || "";
}

function handleOcrDetected(payload) {
  const vin = typeof payload === "string" ? payload : payload.vin;
  const model = typeof payload === "object" ? payload.model : "";
  const varian = typeof payload === "object" ? payload.varian : "";
  const rawWarna = typeof payload === "object" ? payload.warna : "";
  const matchedOldColor = resolveColorFromOldList(rawWarna);

  if (ocrTarget.value === "search") {
    searchVinQuery.value = vin;
    executeVinSearch(matchedOldColor || rawWarna);
  } else if (ocrTarget.value === "masuk") {
    formMasuk.vin = vin;
    if (model) {
      formMasuk.model = model;
      if (varian) formMasuk.varian = varian;
      vinAutoDetectedBadge.value = true;
    }
    if (matchedOldColor) {
      formMasuk.warna = matchedOldColor;
      vinAutoDetectedBadge.value = true;
    }
    nextTick(() => {
      if (lokasiMasukInputRef.value && (!canUseEvakuasi.value || formMasuk.placementMode === "YARD")) {
        lokasiMasukInputRef.value.focus();
      }
    });
  } else if (ocrTarget.value === "keluar") {
    formKeluar.vin = vin;
  }

  const infoParts = [];
  if (model) infoParts.push(`${model} ${varian}`.trim());
  if (matchedOldColor) infoParts.push(`Warna: ${matchedOldColor}`);

  if (infoParts.length > 0) {
    triggerToast(`Scan Cepat: ${vin} → ${infoParts.join(" • ")}`, "success");
  } else {
    triggerToast(`VIN terbaca: ${vin} (Teks warna tidak tertera di kotak scan, cek dropdown Warna)`, "success");
  }
}

async function submitUnitMasuk() {
  if (currentUser.role === "Transferman") {
    triggerToast("Akses ditolak: Transferman tidak dapat menginput Unit Masuk.", "error");
    return;
  }

  const cleanVin = formMasuk.vin.trim().toUpperCase();
  const cleanLokasi = formMasuk.lokasi.trim().toUpperCase();

  // Tolak keras jika Security mencoba menginput lokasi evakuasi P atau C
  if (!canUseEvakuasi.value && (cleanLokasi === "P" || cleanLokasi === "C")) {
    triggerToast("Akses ditolak: Security tidak memiliki akses Langsung Evakuasi (P/C). Hanya QC yang diizinkan.", "error");
    return;
  }

  const isEvakuasi = canUseEvakuasi.value && (formMasuk.placementMode === "EVAKUASI" || cleanLokasi === "P" || cleanLokasi === "C");

  if (isEvakuasi && cleanLokasi !== "P" && cleanLokasi !== "C") {
    triggerToast("Untuk Langsung Evakuasi, pilih lokasi P (PDC Sunter) atau C (PDC Cibitung).", "error");
    return;
  }

  if (!isEvakuasi && (!cleanLokasi || cleanLokasi === "P" || cleanLokasi === "C")) {
    triggerToast("Masukkan kode slot parkir stockyard (contoh: 5U-30 atau 12S-20).", "error");
    return;
  }

  const tujuanEvakuasi = cleanLokasi === "C" ? "Evakuasi Ekspedisi PDC Cibitung" : cleanLokasi === "P" ? "Evakuasi Ekspedisi PDC Sunter" : "";

  isSubmitting.value = true;
  try {
    const res = await postAction({
      action: "unitMasuk",
      vin: cleanVin,
      lokasi: cleanLokasi,
      asal: formMasuk.asal,
      model: formMasuk.model.trim().toUpperCase(),
      varian: formMasuk.varian.trim().toUpperCase(),
      warna: formMasuk.warna,
      directEvakuasi: isEvakuasi,
      status: isEvakuasi ? "OUT" : "IN_STOCK",
      tujuanKeluar: tujuanEvakuasi,
      role: currentUser.role,
      pic: currentUser.pic,
    });

    if (res.success) {
      let latestUnits = res.data?.units || units.value;
      let latestLogs = res.data?.logs || logs.value;

      // Fallback otomatis jika Apps Script versi lama masih menandai unit sebagai IN_STOCK
      const savedUnit = latestUnits.find((u) => u.vin === cleanVin);
      if (isEvakuasi && savedUnit && savedUnit.status === "IN_STOCK") {
        const outRes = await postAction({
          action: "unitKeluar",
          vin: cleanVin,
          tujuan: tujuanEvakuasi,
          role: currentUser.role,
          pic: currentUser.pic,
        });
        if (outRes.success && outRes.data) {
          latestUnits = outRes.data.units || latestUnits;
          latestLogs = outRes.data.logs || latestLogs;
        }
      }

      units.value = latestUnits;
      logs.value = latestLogs;

      formMasuk.vin = "";
      if (!isEvakuasi) {
        formMasuk.lokasi = "";
      }
      vinAutoDetectedBadge.value = false;

      triggerToast(isEvakuasi ? `Unit ${cleanVin} berhasil dicatat LANGSUNG EVAKUASI → ${tujuanEvakuasi} (${cleanLokasi}) [Status: OUT]` : res.message, "success");
    } else {
      triggerToast(res.message, "error");
    }
  } catch (err) {
    triggerToast("Gagal terhubung ke server: " + err.message, "error");
  } finally {
    isSubmitting.value = false;
  }
}

async function submitUnitKeluar() {
  if (currentUser.role === "Security" || currentUser.role === "QC") {
    triggerToast(`Akses ditolak: Role ${currentUser.role} tidak dapat menginput Unit Keluar. Hanya Transferman yang diizinkan.`, "error");
    return;
  }

  isSubmitting.value = true;
  try {
    const res = await postAction({
      action: "unitKeluar",
      vin: formKeluar.vin.trim().toUpperCase(),
      tujuan: formKeluar.tujuan,
      role: currentUser.role,
      pic: currentUser.pic,
    });

    if (res.success) {
      if (res.data) {
        units.value = res.data.units || units.value;
        logs.value = res.data.logs || logs.value;
      }
      formKeluar.vin = "";
      triggerToast(res.message, "success");
    } else {
      triggerToast(res.message, "error");
    }
  } catch (err) {
    triggerToast("Gagal memproses unit keluar: " + err.message, "error");
  } finally {
    isSubmitting.value = false;
  }
}

async function syncData(showFeedback = false) {
  isSyncing.value = true;
  try {
    const res = await fetchAllUnits();
    units.value = res.units || [];
    logs.value = res.logs || [];
    hasApiUrl.value = Boolean(getApiUrl());
    if (showFeedback) {
      triggerToast("Data berhasil disinkronkan!", "success");
    }
  } catch (err) {
    if (showFeedback) {
      triggerToast(err.message, "error");
    }
  } finally {
    isSyncing.value = false;
  }
}

function saveApiConfig() {
  setApiUrlOverride(apiUrlInput.value);
  hasApiUrl.value = Boolean(getApiUrl());
  showApiModal.value = false;
  syncData(true);
}

function exportCsvReport() {
  const headers = ["VIN", "Model", "Varian", "Warna", "Asal Unit", "Lokasi / Kode", "Jalur", "Status", "Tanggal Masuk", "PIC Masuk", "Tanggal Keluar", "PIC Keluar", "Tujuan Keluar", "Aging (Hari)"];

  const rows = units.value.map((u) => [
    u.vin,
    `"${u.model}"`,
    `"${u.varian || "-"}"`,
    `"${u.warna}"`,
    `"${u.asal}"`,
    u.lokasi,
    isDirectEvakuasiUnit(u) ? '"LANGSUNG EVAKUASI"' : '"STOCKYARD"',
    u.status,
    formatDateTime(u.tanggalMasuk),
    `"${u.picMasuk}"`,
    u.tanggalKeluar ? formatDateTime(u.tanggalKeluar) : "-",
    `"${u.picKeluar || "-"}"`,
    `"${u.tujuanKeluar || "-"}"`,
    getAgingDays(u),
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Laporan_PDC_Smart_Unit_${todayString}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function formatDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

onMounted(() => {
  if (hasApiUrl.value) {
    syncData(false);
  }
});
</script>

<style scoped>
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.spin {
  animation: spin 0.9s linear infinite;
}

.gate-locked {
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
}

/* Role Gate Modal: 100% Responsive & Safe-Area + Keyboard Friendly */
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
  box-sizing: border-box;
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
  box-sizing: border-box;
}

.role-gate-card *,
.role-gate-card *::before,
.role-gate-card *::after {
  box-sizing: border-box;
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

.role-option-btn.selected {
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

/* Mode Penempatan Unit & Tombol Cepat Evakuasi P / C */
.placement-mode-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 16px;
}

.placement-mode-label {
  font-size: 11.5px;
  font-weight: 800;
  color: #334155;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.placement-mode-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.mode-choice-btn {
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.15s ease;
}

.mode-choice-btn.evakuasi.active {
  border-color: #7c3aed;
  background: #f5f3ff;
  box-shadow: 0 3px 10px rgba(124, 58, 237, 0.14);
}

.mode-choice-btn.yard.active {
  border-color: #059669;
  background: #ecfdf5;
  box-shadow: 0 3px 10px rgba(5, 150, 105, 0.14);
}

.mode-choice-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 800;
  color: #0f172a;
}

.mode-pill-active {
  margin-left: auto;
  font-size: 9.5px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 5px;
  background: #7c3aed;
  color: #ffffff;
}

.mode-pill-active.yard {
  background: #059669;
}

.mode-choice-sub {
  font-size: 11.5px;
  color: #475569;
  margin-top: 4px;
  line-height: 1.35;
}

.evakuasi-target-panel {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #cbd5e1;
}

.evakuasi-target-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.evak-dest-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  cursor: pointer;
  transition: all 0.15s ease;
}

.evak-dest-btn.sunter.selected {
  border-color: #7c3aed;
  background: #ede9fe;
  color: #4c1d95;
}

.evak-dest-btn.cibitung.selected {
  border-color: #ea580c;
  background: #ffedd5;
  color: #7c2d12;
}

.evak-code-badge {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: #7c3aed;
  color: #ffffff;
  font-weight: 900;
  font-size: 17px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.evak-code-badge.cibitung {
  background: #ea580c;
}

.btn-evakuasi {
  background: #7c3aed;
  color: #ffffff;
  border: none;
  font-weight: 800;
}

.btn-evakuasi:hover:not(:disabled) {
  background: #6d28d9;
}

.badge-evak-p {
  background: #ede9fe;
  color: #5b21b6;
  border: 1px solid #c4b5fd;
}

.badge-evak-c {
  background: #ffedd5;
  color: #9a3412;
  border: 1px solid #fdba74;
}

.evak-summary-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.evak-strip-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 11px;
  border: 1.5px solid;
}

.evak-strip-card.sunter {
  background: #f5f3ff;
  border-color: #ddd6fe;
}

.evak-strip-card.cibitung {
  background: #fff7ed;
  border-color: #fed7aa;
}

@media (max-width: 640px) {
  .placement-mode-grid,
  .evakuasi-target-grid,
  .evak-summary-strip {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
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
}

.active-role-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1.5px solid;
  font-size: 12.5px;
}

.mobile-sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 1000;
  backdrop-filter: blur(1px);
}

.sidebar.open {
  z-index: 1001 !important;
}

.row-checkbox {
  width: 16px;
  height: 16px;
  accent-color: #003b7e;
  cursor: pointer;
}

.row-selected {
  background-color: #eff6ff !important;
}

.bulk-bar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 9px;
  font-size: 12.5px;
  color: #991b1b;
}

.btn-icon-delete {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 7px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #dc2626;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-icon-delete:hover:not(:disabled) {
  background: #dc2626;
  color: #ffffff;
  border-color: #dc2626;
}

.btn-icon-delete:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

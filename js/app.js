/* ==========================================================================
   KopiKu8 — Main Application Engine & Admin CMS Controller
   Pure Vanilla JS · Zero external runtime dependencies
   ========================================================================== */

(function () {
  const CMS = window.KopiKu8CMS;
  const DAYS = window.KOPIKU8_DAYS || ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];

  let state = CMS.loadData();
  let ui = {
    menuCategory: 'Semua',
    menuSearch: '',
    selectedOutletId: (state.Outlets[0] && state.Outlets[0].id) || 'klcc',
    stockRange: '1H',
    tradeMode: 'buy', // 'buy' | 'sell'
    adminTab: 'menu',
    adminOutletFilter: (state.Outlets[0] && state.Outlets[0].id) || 'klcc',
    editingMenuId: null,
    editingStaffId: null,
    editingCLevelId: null,
    editingBodId: null,
    editingPromoId: null,
    editingFranchiseId: null,
    chartHoverIdx: null
  };

  /* ----------------------------------------------------------------------
     Utility Helpers
     ---------------------------------------------------------------------- */
  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function num(val, fallback = 0) {
    const n = parseFloat(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function rm(val, decimals = 2) {
    return 'RM ' + num(val).toLocaleString('en-MY', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function getSetting(key, fallback = '') {
    const row = (state.Tetapan || []).find((r) => String(r.kunci) === key);
    return row && row.nilai !== undefined && row.nilai !== '' ? String(row.nilai) : fallback;
  }

  function setSetting(key, val, desc) {
    if (!Array.isArray(state.Tetapan)) state.Tetapan = [];
    const existing = state.Tetapan.find((r) => String(r.kunci) === key);
    if (existing) {
      existing.nilai = val;
    } else {
      state.Tetapan.push({ kunci: key, nilai: val, keterangan: desc || '' });
    }
  }

  function initials(name) {
    return String(name || 'K8')
      .replace(/^(Datuk Seri|Tan Sri Dr\.|Puan Sri|Dato'|Ir\.|Dr\.)\s*/i, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] || '')
      .join('')
      .toUpperCase();
  }

  function toast(message, isError = false) {
    const stack = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function saveState() {
    CMS.saveData(state);
    renderAll();
  }

  function getMalaysiaNow() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur',
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);

    const map = {};
    parts.forEach((p) => (map[p.type] = p.value));
    const dayMap = {
      Monday: 'Isnin',
      Tuesday: 'Selasa',
      Wednesday: 'Rabu',
      Thursday: 'Khamis',
      Friday: 'Jumaat',
      Saturday: 'Sabtu',
      Sunday: 'Ahad'
    };
    const minutes = (parseInt(map.hour || '0', 10) % 24) * 60 + parseInt(map.minute || '0', 10);
    return {
      dayName: dayMap[map.weekday] || 'Isnin',
      minutes,
      timeLabel: `${map.hour || '00'}:${map.minute || '00'}`
    };
  }

  function toMinutes(hhmm) {
    const m = String(hhmm || '').match(/(\d{1,2}):(\d{2})/);
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function isOutletOpenNow(outletId) {
    const now = getMalaysiaNow();
    const row = (state.WaktuKerja || []).find(
      (w) => String(w.outletId) === String(outletId) && String(w.hari) === now.dayName
    );
    if (!row || String(row.status).toLowerCase() === 'tutup') {
      return { open: false, label: 'Tutup Hari Ini', today: now.dayName, timeLabel: now.timeLabel };
    }
    const openM = toMinutes(row.buka);
    const closeM = toMinutes(row.tutup);
    const open = openM !== null && closeM !== null && now.minutes >= openM && now.minutes < closeM;
    return {
      open,
      label: open ? `Buka · Sehingga ${row.tutup}` : `Tutup · Buka ${row.buka}`,
      today: now.dayName,
      timeLabel: now.timeLabel
    };
  }

  function toYoutubeEmbed(url) {
    if (!url) return null;
    if (url.includes('youtube.com/embed/')) return url;
    const m1 = url.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
    if (m1) return `https://www.youtube.com/embed/${m1[1]}?autoplay=1&rel=0`;
    const m2 = url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
    if (m2) return `https://www.youtube.com/embed/${m2[1]}?autoplay=1&rel=0`;
    return null;
  }

  /* ----------------------------------------------------------------------
     Public Site Rendering
     ---------------------------------------------------------------------- */
  function renderStatusBadges() {
    const cfg = CMS.loadConfig();
    const labelMap = {
      'apps-script': `CMS: Google Sheet Live (Apps Script${cfg.lastSync ? ' · ' + cfg.lastSync : ''})`,
      'sheet-gviz': `CMS: Google Sheet Live (${cfg.lastSync || 'Segerak'})`,
      local: 'CMS: Data Tempatan (Sedia untuk Google Sheet)'
    };
    const text = labelMap[cfg.source] || labelMap.local;
    const top = document.getElementById('cmsBadgeText');
    const foot = document.getElementById('footerSyncStatus');
    const badge = document.getElementById('adminSourceBadge');
    if (top) top.textContent = text;
    if (foot) foot.textContent = text;
    if (badge) badge.textContent = cfg.source === 'local' ? 'Tempatan / Demo' : 'Google Sheet Live';
  }

  function renderHeroAndSettings() {
    const brand = getSetting('namaJenama', 'KopiKu8');
    document.getElementById('headerBrandName').textContent = brand.toUpperCase();
    document.getElementById('heroEyebrow').textContent = getSetting('slogan', 'Tradisi Hainan, Dihidangkan Moden.');
    document.getElementById('heroTitle').textContent = getSetting('heroTajuk', 'Secawan kopi Hainan yang menyatukan setiap pagi.');
    document.getElementById('heroDesc').textContent = getSetting('heroDeskripsi');
    document.getElementById('videoTitle').textContent = getSetting('videoTajuk', 'Di Sebalik Panggang KopiKu8');
    document.getElementById('videoDesc').textContent = getSetting('videoDeskripsi');
    document.getElementById('videoPosterImg').src = getSetting('videoPoster', 'assets/images/promo-poster.jpg');
    document.getElementById('footerAddress').textContent = getSetting('alamatHQ');
    document.getElementById('footerContact').textContent = `${getSetting('telefonHQ')} · ${getSetting('emailHubungan')}`;
    document.getElementById('statOutlets').textContent = (state.Outlets || []).length + '+';
    document.getElementById('statMenu').textContent = (state.Menu || []).length;
  }

  function renderMenu() {
    const items = state.Menu || [];
    const cats = ['Semua', ...new Set(items.map((m) => m.kategori).filter(Boolean))];
    if (!cats.includes(ui.menuCategory)) ui.menuCategory = 'Semua';

    const tabsEl = document.getElementById('menuCategoryTabs');
    tabsEl.innerHTML = cats
      .map(
        (cat) =>
          `<button type="button" class="filter-tab ${cat === ui.menuCategory ? 'active' : ''}" data-cat="${esc(cat)}" role="tab" aria-selected="${cat === ui.menuCategory}">${esc(cat)}</button>`
      )
      .join('');

    const q = ui.menuSearch.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const catOk = ui.menuCategory === 'Semua' || item.kategori === ui.menuCategory;
      const qOk =
        !q ||
        String(item.nama).toLowerCase().includes(q) ||
        String(item.penerangan).toLowerCase().includes(q) ||
        String(item.kategori).toLowerCase().includes(q);
      return catOk && qOk;
    });

    const grid = document.getElementById('menuGrid');
    if (filtered.length === 0) {
      grid.innerHTML = `<p style="grid-column:1/-1; color:var(--ink-muted); padding:28px 0;">Tiada item menu sepadan dengan carian anda.</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const promoPrice = num(item.hargaPromo);
        const basePrice = num(item.harga);
        const hasPromo = promoPrice > 0 && promoPrice < basePrice;
        const available = String(item.tersedia || 'Ya').toLowerCase() !== 'tidak';
        return `
          <article class="menu-card" data-menu-id="${esc(item.id)}" tabindex="0" role="button" aria-label="Lihat butiran ${esc(item.nama)}">
            <div class="menu-thumb">
              <img src="${esc(item.gambar || 'assets/images/menu-hot-kopi.jpg')}" alt="${esc(item.nama)}" loading="lazy" />
              ${item.badge ? `<span class="menu-badge ${hasPromo ? 'promo' : ''}">${esc(item.badge)}</span>` : ''}
            </div>
            <div class="menu-body">
              <div class="menu-cat">${esc(item.kategori)}</div>
              <h3 class="menu-title">${esc(item.nama)}</h3>
              <p class="menu-desc">${esc(item.penerangan)}</p>
              <div class="menu-footer">
                <div class="price-group">
                  <span class="price-now">${rm(hasPromo ? promoPrice : basePrice)}</span>
                  ${hasPromo ? `<span class="price-old">${rm(basePrice)}</span>` : ''}
                </div>
                <span class="menu-size">${available ? esc(item.saiz || 'Regular') : 'Habis'}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openDrinkModal(id) {
    const item = (state.Menu || []).find((m) => String(m.id) === String(id));
    if (!item) return;
    const promoPrice = num(item.hargaPromo);
    const basePrice = num(item.harga);
    const hasPromo = promoPrice > 0 && promoPrice < basePrice;
    const displayPrice = hasPromo ? promoPrice : basePrice;
    const isDrink = item.kategori !== 'Roti & Pastri' && item.kategori !== 'Bijian Kopi';

    document.getElementById('drinkModalTitle').textContent = item.nama;
    document.getElementById('drinkModalBody').innerHTML = `
      <div class="drink-modal-grid">
        <img src="${esc(item.gambar || 'assets/images/menu-hot-kopi.jpg')}" alt="${esc(item.nama)}" />
        <div>
          <div class="menu-cat">${esc(item.kategori)} · ${esc(item.saiz || '')}</div>
          <div class="price-group" style="margin:6px 0 12px;">
            <span class="price-now" style="font-size:1.5rem;" id="modalPriceOut">${rm(displayPrice)}</span>
            ${hasPromo ? `<span class="price-old">${rm(basePrice)}</span>` : ''}
          </div>
          <p style="font-size:0.92rem; color:var(--ink-soft); margin-bottom:16px;">${esc(item.penerangan)}</p>
          <div style="font-size:0.8rem; color:var(--ink-muted); margin-bottom:16px;">
            Tenaga: <strong>${esc(item.kalori || '-')}</strong> · Pilihan: <strong>${esc(item.pilihan || 'Standard')}</strong>
          </div>
          ${
            isDrink
              ? `
              <div style="margin-bottom:14px;">
                <label style="font-size:0.78rem; font-weight:700; color:var(--ink-soft);">Saiz</label>
                <div class="option-pills" id="sizePills">
                  <button type="button" class="option-pill active" data-add="0">Regular</button>
                  <button type="button" class="option-pill" data-add="2">Large (+RM 2.00)</button>
                </div>
              </div>
              <div style="margin-bottom:18px;">
                <label style="font-size:0.78rem; font-weight:700; color:var(--ink-soft);">Tahap Kemasan / Gula</label>
                <div class="option-pills" id="sugarPills">
                  <button type="button" class="option-pill" data-sugar="Kosong">Kurang Manis (0%)</button>
                  <button type="button" class="option-pill active" data-sugar="Normal">Sederhana (50%)</button>
                  <button type="button" class="option-pill" data-sugar="Kaw">Extra Kaw (100%)</button>
                </div>
              </div>`
              : ''
          }
          <button type="button" class="btn btn-primary" style="width:100%;" id="btnReserveDrink">Simpan Pilihan Pesanan</button>
        </div>
      </div>
    `;

    const sizePills = document.getElementById('sizePills');
    if (sizePills) {
      sizePills.addEventListener('click', (e) => {
        const b = e.target.closest('.option-pill');
        if (!b) return;
        sizePills.querySelectorAll('.option-pill').forEach((p) => p.classList.remove('active'));
        b.classList.add('active');
        document.getElementById('modalPriceOut').textContent = rm(displayPrice + num(b.dataset.add));
      });
    }
    const sugarPills = document.getElementById('sugarPills');
    if (sugarPills) {
      sugarPills.addEventListener('click', (e) => {
        const b = e.target.closest('.option-pill');
        if (!b) return;
        sugarPills.querySelectorAll('.option-pill').forEach((p) => p.classList.remove('active'));
        b.classList.add('active');
      });
    }
    document.getElementById('btnReserveDrink').addEventListener('click', () => {
      toast(`Pilihan "${item.nama}" disimpan untuk demonstrasi pesanan.`);
      closeModal('drinkModal');
    });

    openModal('drinkModal');
  }

  function renderPromos() {
    const promos = (state.Promo || []).filter((p) => String(p.aktif || 'Ya').toLowerCase() !== 'tidak');
    const grid = document.getElementById('promoGrid');
    if (!promos.length) {
      grid.innerHTML = `<p style="color:var(--ink-muted);">Tiada promosi aktif buat masa ini.</p>`;
      return;
    }

    grid.innerHTML = promos
      .map(
        (p) => `
        <article class="promo-card" style="background:${esc(p.temaBg || '#1e3932')}; color:${esc(p.temaTeks || '#ffffff')};">
          <div class="promo-card-content">
            <div>
              <span class="promo-discount">${esc(p.diskaunTeks || 'PROMO')}</span>
              <h3>${esc(p.tajuk)}</h3>
              <div class="promo-sub">${esc(p.subTajuk)}</div>
              <p class="promo-desc">${esc(p.penerangan)}</p>
            </div>
            <div>
              <div class="promo-actions">
                <button type="button" class="voucher-pill" data-copy-code="${esc(p.kod)}" title="Salin kod promo">
                  <span>KOD: ${esc(p.kod)}</span>
                </button>
                <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.18); color:inherit; border-color:currentColor;" data-poster-id="${esc(p.id)}">
                  Jana Poster
                </button>
              </div>
              <div class="promo-expiry" style="margin-top:10px;">Template: ${esc(p.jenisTemplate || 'Editorial')} · Sah sehingga ${esc(p.tamatPada || '-')}</div>
            </div>
          </div>
          <div class="promo-card-media">
            <img src="${esc(p.gambar || 'assets/images/hero-kopi.jpg')}" alt="${esc(p.tajuk)}" loading="lazy" />
          </div>
        </article>
      `
      )
      .join('');
  }

  function renderPosterCanvas(promoId) {
    const promo = (state.Promo || []).find((p) => String(p.id) === String(promoId));
    if (!promo) return;

    const canvas = document.getElementById('posterCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const bg = promo.temaBg || '#1e3932';
    const fg = promo.temaTeks || '#ffffff';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle editorial frame
    ctx.strokeStyle = fg;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.globalAlpha = 1;

    // Brand heading
    ctx.fillStyle = fg;
    ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KOPIKU8  ·  HAINAN COFFEEHOUSE', 80, 118);

    // Discount badge
    ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#cba258';
    if (bg.toLowerCase() === '#cba258') ctx.fillStyle = '#1e3932';
    ctx.fillText((promo.diskaunTeks || 'PROMO').toUpperCase(), 80, 188);

    // Main title wrapped
    ctx.fillStyle = fg;
    ctx.font = '800 64px "Plus Jakarta Sans", sans-serif';
    wrapCanvasText(ctx, promo.tajuk, 80, 270, W - 160, 74);

    // Image placeholder area
    const imgY = 420;
    const imgH = 440;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(80, imgY, W - 160, imgH);
    ctx.restore();

    function drawFooter() {
      ctx.fillStyle = fg;
      ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
      wrapCanvasText(ctx, promo.subTajuk || '', 80, 920, W - 160, 38);

      ctx.font = '800 40px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`KOD: ${promo.kod || 'KOPIKU8'}`, 80, 995);

      ctx.globalAlpha = 0.78;
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Sah sehingga ${promo.tamatPada || '-'}  ·  Tertakluk terma & syarat`, 80, 1045);
      ctx.globalAlpha = 1;
    }

    const img = new Image();
    const imgSrc = promo.gambar || 'assets/images/hero-kopi.jpg';
    if (/^https?:\/\//i.test(imgSrc) && !imgSrc.startsWith(window.location.origin)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      const ratio = Math.max((W - 160) / img.width, imgH / img.height);
      const sw = img.width * ratio;
      const sh = img.height * ratio;
      ctx.save();
      ctx.beginPath();
      ctx.rect(80, imgY, W - 160, imgH);
      ctx.clip();
      ctx.drawImage(img, 80 + (W - 160 - sw) / 2, imgY + (imgH - sh) / 2, sw, sh);
      ctx.restore();
      drawFooter();
    };
    img.onerror = drawFooter;
    img.src = imgSrc;

    document.getElementById('posterModalTitle').textContent = `Poster: ${promo.tajuk}`;
    document.getElementById('btnDownloadPoster').onclick = () => {
      try {
        const a = document.createElement('a');
        a.download = `kopiku8-promo-${(promo.kod || 'poster').toLowerCase()}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
        toast('Poster promo PNG berjaya dimuat turun.');
      } catch {
        toast('Gambar luar menyekat eksport canvas — guna gambar tempatan.', true);
      }
    };
    openModal('posterModal');
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || '').split(' ');
    let line = '';
    let cy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, cy);
        line = words[i] + ' ';
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, cy);
  }

  /* ----------------------------------------------------------------------
     Stocks / Investor Relations
     ---------------------------------------------------------------------- */
  function renderStocks() {
    const s = (state.Saham && state.Saham[0]) || {
      kod: 'KPK8',
      nama: 'KopiKu8 Holdings Berhad',
      bursa: 'BURSA MY',
      hargaSemasa: 2.48,
      hargaTutupSebelum: 2.41,
      hargaBuka: 2.42,
      hargaBeli: 2.47,
      hargaJual: 2.49,
      tertinggiHari: 2.52,
      terendahHari: 2.40,
      volum: 1842500,
      modalPasaran: 'RM 620.0 Juta',
      peRatio: 18.4,
      dividenYield: '2.8%',
      kemaskini: '-'
    };

    const price = num(s.hargaSemasa);
    const prev = num(s.hargaTutupSebelum, price);
    const delta = price - prev;
    const pct = prev > 0 ? (delta / prev) * 100 : 0;
    const isUp = delta >= 0;
    const sign = isUp ? '+' : '';
    const deltaText = `${sign}${delta.toFixed(2)} (${sign}${pct.toFixed(2)}%)`;

    // Ticker bar
    document.getElementById('tickerBar').innerHTML = `
      <span class="ticker-symbol">${esc(s.kod)}</span>
      <span class="ticker-price">${rm(price)}</span>
      <span class="ticker-delta ${isUp ? 'up' : 'down'}">${deltaText}</span>
      <span style="opacity:0.78;">Beli: ${rm(s.hargaBeli)} · Jual: ${rm(s.hargaJual)}</span>
    `;

    // Main card
    document.getElementById('stockSymbol').textContent = `${s.kod} · ${s.bursa}`;
    document.getElementById('stockCompany').textContent = s.nama;
    document.getElementById('stockPriceBig').textContent = rm(price);
    const pill = document.getElementById('stockChangePill');
    pill.textContent = deltaText;
    pill.className = `stock-change ${isUp ? 'up' : 'down'}`;
    document.getElementById('stockUpdatedAt').textContent = s.kemaskini || '-';

    document.getElementById('stockMetricsGrid').innerHTML = `
      <div class="metric-item"><span>Buka Hari Ini</span><strong>${rm(s.hargaBuka)}</strong></div>
      <div class="metric-item"><span>Julat Harian</span><strong>${num(s.terendahHari).toFixed(2)} – ${num(s.tertinggiHari).toFixed(2)}</strong></div>
      <div class="metric-item"><span>Volum</span><strong>${num(s.volum).toLocaleString('en-MY')}</strong></div>
      <div class="metric-item"><span>Modal Pasaran</span><strong>${esc(s.modalPasaran)}</strong></div>
      <div class="metric-item"><span>Harga Beli (Bid)</span><strong>${rm(s.hargaBeli)}</strong></div>
      <div class="metric-item"><span>Harga Jual (Ask)</span><strong>${rm(s.hargaJual)}</strong></div>
      <div class="metric-item"><span>Nisbah P/E</span><strong>${num(s.peRatio).toFixed(1)}x</strong></div>
      <div class="metric-item"><span>Hasil Dividen</span><strong>${esc(s.dividenYield)}</strong></div>
    `;

    document.getElementById('askPriceVal').textContent = rm(s.hargaJual);
    document.getElementById('bidPriceVal').textContent = rm(s.hargaBeli);

    updateTradeEstimator();
    drawStockChart();
  }

  function updateTradeEstimator() {
    const s = (state.Saham && state.Saham[0]) || { hargaBeli: 2.47, hargaJual: 2.49 };
    const lots = Math.max(1, parseInt(document.getElementById('lotInput').value || '1', 10));
    const units = lots * 100;
    const unitPrice = ui.tradeMode === 'buy' ? num(s.hargaJual) : num(s.hargaBeli);
    const gross = units * unitPrice;
    const fee = Math.max(8, gross * 0.0008);
    const total = ui.tradeMode === 'buy' ? gross + fee : gross - fee;

    document.getElementById('btnModeBuy').classList.toggle('active', ui.tradeMode === 'buy');
    document.getElementById('btnModeSell').classList.toggle('active', ui.tradeMode === 'sell');
    document.getElementById('tradeSummary').innerHTML = `
      <div class="trade-summary-row"><span>Tindakan</span><strong>${ui.tradeMode === 'buy' ? 'BELI (Ask)' : 'JUAL (Bid)'}</strong></div>
      <div class="trade-summary-row"><span>Kuantiti</span><span>${units.toLocaleString('en-MY')} unit (${lots} lot)</span></div>
      <div class="trade-summary-row"><span>Nilai Kasar</span><span>${rm(gross)}</span></div>
      <div class="trade-summary-row"><span>Anggaran Broker</span><span>${rm(fee)}</span></div>
      <div class="trade-summary-row total"><span>${ui.tradeMode === 'buy' ? 'Jumlah Bayaran' : 'Anggaran Terima'}</span><span>${rm(total)}</span></div>
    `;
  }

  function drawStockChart() {
    const canvas = document.getElementById('stockChart');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(280, rect.width || 600);
    const H = Math.max(180, rect.height || 240);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const points = (state.SahamSejarah || []).filter((p) => p.tempoh === ui.stockRange);
    if (!points.length) {
      ctx.fillStyle = '#6c6961';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Tiada sejarah harga untuk tempoh ini.', 20, H / 2);
      return;
    }

    const prices = points.map((p) => num(p.harga));
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const pad = Math.max(0.05, (maxP - minP) * 0.22);
    const lo = minP - pad;
    const hi = maxP + pad;
    const m = { top: 20, right: 18, bottom: 32, left: 54 };
    const cw = W - m.left - m.right;
    const ch = H - m.top - m.bottom;

    const isUp = prices[prices.length - 1] >= prices[0];
    const lineColor = isUp ? '#00754a' : '#b42318';

    // Grid lines & Y labels
    ctx.strokeStyle = '#ece9e2';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#6c6961';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    for (let i = 0; i <= 4; i++) {
      const y = m.top + (ch * i) / 4;
      const val = hi - ((hi - lo) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(m.left, y);
      ctx.lineTo(W - m.right, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(2), m.left - 8, y + 4);
    }

    const coords = points.map((p, i) => ({
      x: m.left + (points.length === 1 ? cw / 2 : (cw * i) / (points.length - 1)),
      y: m.top + ((hi - num(p.harga)) / (hi - lo)) * ch,
      label: p.label,
      harga: num(p.harga)
    }));

    // Gradient fill
    const grad = ctx.createLinearGradient(0, m.top, 0, m.top + ch);
    grad.addColorStop(0, isUp ? 'rgba(0,117,74,0.18)' : 'rgba(180,35,24,0.16)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.lineTo(coords[coords.length - 1].x, m.top + ch);
    ctx.lineTo(coords[0].x, m.top + ch);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Dots & X labels
    ctx.textAlign = 'center';
    coords.forEach((c, idx) => {
      ctx.fillStyle = '#6c6961';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(c.label, c.x, H - 10);

      const isHover = ui.chartHoverIdx === idx;
      ctx.beginPath();
      ctx.arc(c.x, c.y, isHover ? 6 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isHover ? lineColor : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = lineColor;
      ctx.stroke();
    });

    // Hover Tooltip
    if (ui.chartHoverIdx !== null && coords[ui.chartHoverIdx]) {
      const c = coords[ui.chartHoverIdx];
      const text = `${c.label}: ${rm(c.harga)}`;
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(text).width + 18;
      const bx = Math.min(W - tw - 8, Math.max(m.left, c.x - tw / 2));
      const by = Math.max(4, c.y - 38);
      ctx.fillStyle = '#1e3932';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, tw, 26, 6) : ctx.rect(bx, by, tw, 26);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(text, bx + tw / 2, by + 17);
    }

    canvas._coords = coords;
  }

  /* ----------------------------------------------------------------------
     Franchise & Kiosk
     ---------------------------------------------------------------------- */
  function renderFranchise() {
    const list = state.Francais || [];
    document.getElementById('franchiseGrid').innerHTML = list
      .map((f) => {
        const popular = String(f.popular).toLowerCase() === 'ya';
        const features = String(f.ciriUtama || '')
          .split('|')
          .map((x) => x.trim())
          .filter(Boolean);
        return `
          <article class="franchise-card ${popular ? 'featured' : ''}">
            <div class="franchise-photo">
              <img src="${esc(f.gambar || 'assets/images/franchise-kiosk.jpg')}" alt="${esc(f.nama)}" loading="lazy" />
              <span class="franchise-tag ${popular ? 'popular' : ''}">${popular ? 'Paling Popular' : esc(f.kategori)}</span>
            </div>
            <div class="franchise-body">
              <div class="franchise-cat">${esc(f.kategori)}</div>
              <h3>${esc(f.nama)}</h3>
              <div class="franchise-price">${rm(f.hargaMula, 0)} <small>anggaran pelaburan bermula</small></div>
              <p class="franchise-desc">${esc(f.penerangan)}</p>
              <div class="franchise-specs">
                <div><span>Keluasan Tapak</span><strong>${esc(f.keluasan)}</strong></div>
                <div><span>Yuran Francais</span><strong>${esc(f.yuranFrancais)}</strong></div>
                <div><span>Royalti Bulanan</span><strong>${esc(f.royalti)}</strong></div>
                <div><span>Anggaran Pulangan (ROI)</span><strong>${esc(f.anggaranROI)}</strong></div>
              </div>
              <ul class="franchise-features">
                ${features.map((feat) => `<li>${esc(feat)}</li>`).join('')}
              </ul>
              <button type="button" class="btn ${popular ? 'btn-primary' : 'btn-outline-green'}" data-apply-franchise="${esc(f.nama)}">
                Mohon Maklumat &amp; Sebut Harga
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* ----------------------------------------------------------------------
     Outlets, Daily Operating Hours & Staff
     ---------------------------------------------------------------------- */
  function renderOutlets() {
    const outlets = state.Outlets || [];
    if (!outlets.length) return;
    if (!outlets.some((o) => o.id === ui.selectedOutletId)) {
      ui.selectedOutletId = outlets[0].id;
    }

    document.getElementById('outletSelector').innerHTML = outlets
      .map(
        (o) =>
          `<button type="button" class="outlet-pill ${o.id === ui.selectedOutletId ? 'active' : ''}" data-outlet-id="${esc(o.id)}" role="tab" aria-selected="${o.id === ui.selectedOutletId}">
            <span>${esc(o.bandar)}</span>
            <span style="opacity:0.75; font-weight:500;">· ${esc(o.nama.replace('KopiKu8 ', ''))}</span>
          </button>`
      )
      .join('');

    const outlet = outlets.find((o) => o.id === ui.selectedOutletId);
    const live = isOutletOpenNow(outlet.id);
    const hours = (state.WaktuKerja || []).filter((w) => String(w.outletId) === String(outlet.id));

    document.getElementById('outletHoursCard').innerHTML = `
      <div class="outlet-summary-head">
        <div>
          <h3>${esc(outlet.nama)}</h3>
          <div style="font-size:0.84rem; color:var(--green-house); font-weight:700;">${esc(outlet.ciri || '')}</div>
        </div>
        <span class="status-badge ${live.open ? 'open' : 'closed'}">${esc(live.label)}</span>
      </div>
      <div class="outlet-info-list">
        <div><strong>Alamat:</strong> ${esc(outlet.alamat)}</div>
        <div><strong>Telefon:</strong> ${esc(outlet.telefon)} · <strong>Pengurus:</strong> ${esc(outlet.pengurus)}</div>
        <div style="font-size:0.78rem; color:var(--ink-muted);">Waktu semasa Malaysia (MYT): ${esc(live.today)}, ${esc(live.timeLabel)}</div>
      </div>
      <h4 style="font-size:0.9rem; font-weight:800; margin-bottom:10px; color:var(--green-deep);">Jadual Waktu Kerja Harian</h4>
      <table class="hours-table">
        <thead>
          <tr><th>Hari</th><th>Waktu Operasi</th><th>Status</th><th>Nota</th></tr>
        </thead>
        <tbody>
          ${DAYS.map((day) => {
            const row = hours.find((h) => h.hari === day) || { hari: day, buka: '-', tutup: '-', status: 'Tutup', nota: '-' };
            const isToday = day === live.today;
            const isClosed = String(row.status).toLowerCase() === 'tutup';
            return `
              <tr class="${isToday ? 'today' : ''}">
                <td>${esc(day)}${isToday ? ' (Hari Ini)' : ''}</td>
                <td style="font-variant-numeric:tabular-nums;">${isClosed ? '-' : `${esc(row.buka)} – ${esc(row.tutup)}`}</td>
                <td>${esc(row.status)}</td>
                <td style="color:var(--ink-muted); font-size:0.8rem;">${esc(row.nota || '-')}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;

    const staff = (state.Staf || []).filter((s) => String(s.outletId) === String(outlet.id));
    document.getElementById('outletStaffCard').innerHTML = `
      <div class="outlet-summary-head">
        <div>
          <h3>Pengurus &amp; Pasukan Outlet</h3>
          <div style="font-size:0.84rem; color:var(--ink-muted);">${staff.length} orang kakitangan berdaftar di cawangan ini</div>
        </div>
      </div>
      <div class="staff-list">
        ${
          staff.length
            ? staff
                .map(
                  (s) => `
                  <div class="staff-row">
                    <div class="avatar-circle">${esc(initials(s.nama))}</div>
                    <div class="staff-info">
                      <strong>${esc(s.nama)}</strong>
                      <span>${esc(s.jawatan)} · ${esc(s.shift)}</span>
                    </div>
                    <div class="staff-meta">
                      <div>${esc(s.telefon)}</div>
                      <div style="color:var(--green-house); font-weight:700;">${esc(s.status || 'Aktif')}</div>
                    </div>
                  </div>
                `
                )
                .join('')
            : `<p style="color:var(--ink-muted); font-size:0.9rem;">Belum ada rekod pekerja bagi cawangan ini.</p>`
        }
      </div>
    `;
  }

  /* ----------------------------------------------------------------------
     Corporate Leadership (C-Level & BOD)
     ---------------------------------------------------------------------- */
  function renderGovernance() {
    document.getElementById('clevelGrid').innerHTML = (state.CLevel || [])
      .map(
        (c) => `
        <article class="leader-card">
          <div class="leader-top">
            <div class="leader-avatar" style="background:${esc(c.warnaAvatar || '#1e3932')};">${esc(initials(c.nama))}</div>
            <div>
              <h4>${esc(c.nama)}</h4>
              <div class="leader-role">${esc(c.jawatan)}</div>
            </div>
          </div>
          <p class="leader-bio">${esc(c.bio)}</p>
          <div class="leader-meta">
            <span class="leader-chip">${esc(c.jabatan)}</span>
            <span>${esc(c.tempoh)}</span>
          </div>
        </article>
      `
      )
      .join('');

    document.getElementById('bodGrid').innerHTML = (state.BOD || [])
      .map(
        (b) => `
        <article class="leader-card">
          <div class="leader-top">
            <div class="leader-avatar" style="background:${esc(b.warnaAvatar || '#2f3d48')};">${esc(initials(b.nama))}</div>
            <div>
              <h4>${esc(b.nama)}</h4>
              <div class="leader-role">${esc(b.jawatan)}</div>
            </div>
          </div>
          <p class="leader-bio">${esc(b.bio)}</p>
          <div class="leader-meta">
            <span class="leader-chip">${esc(b.kategori)}</span>
            <span>Lantikan ${esc(b.tahunLantik)}</span>
          </div>
          <div style="font-size:0.75rem; color:var(--ink-muted);">${esc(b.jawatankuasa)}</div>
        </article>
      `
      )
      .join('');
  }

  function renderAll() {
    renderStatusBadges();
    renderHeroAndSettings();
    renderMenu();
    renderPromos();
    renderStocks();
    renderFranchise();
    renderOutlets();
    renderGovernance();
  }

  /* ----------------------------------------------------------------------
     Admin CMS Controller
     ---------------------------------------------------------------------- */
  function openAdmin(tab) {
    if (tab) ui.adminTab = tab;
    const session = CMS.getSession();
    if (!session) {
      openModal('loginModal');
      return;
    }
    document.getElementById('adminOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
    renderAdmin();
  }

  function closeAdmin() {
    document.getElementById('adminOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderAdmin() {
    document.querySelectorAll('#adminSidebar .admin-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.adminTab);
    });
    const host = document.getElementById('adminMain');

    switch (ui.adminTab) {
      case 'menu':
        renderAdminMenu(host);
        break;
      case 'waktu':
        renderAdminWaktu(host);
        break;
      case 'staf':
        renderAdminStaf(host);
        break;
      case 'clevel':
        renderAdminCLevel(host);
        break;
      case 'bod':
        renderAdminBOD(host);
        break;
      case 'promo':
        renderAdminPromo(host);
        break;
      case 'saham':
        renderAdminSaham(host);
        break;
      case 'francais':
        renderAdminFrancais(host);
        break;
      case 'sheet':
        renderAdminSheet(host);
        break;
    }
  }

  /* --- Tab 1: Menu --- */
  function renderAdminMenu(host) {
    const editing = (state.Menu || []).find((m) => m.id === ui.editingMenuId) || {};
    host.innerHTML = `
      <div class="admin-panel-head">
        <h2>Pengurusan Menu</h2>
        <span style="font-size:0.84rem; color:var(--ink-muted);">${state.Menu.length} item</span>
      </div>
      <div class="admin-card">
        <h3 style="margin-bottom:14px; font-size:1.05rem;">${editing.id ? 'Edit Item Menu' : 'Tambah Item Menu Baharu'}</h3>
        <form id="formMenu">
          <div class="form-grid">
            <div class="form-group"><label>Nama Menu *</label><input name="nama" class="form-control" required value="${esc(editing.nama || '')}" /></div>
            <div class="form-group"><label>Kategori</label>
              <select name="kategori" class="form-control">
                ${['Kopi Panas', 'Kopi Ais', 'Teh & Matcha', 'Roti & Pastri', 'Bijian Kopi']
                  .map((c) => `<option ${editing.kategori === c ? 'selected' : ''}>${c}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="form-group"><label>Harga Biasa (RM) *</label><input type="number" step="0.01" name="harga" class="form-control" required value="${esc(editing.harga ?? '')}" /></div>
            <div class="form-group"><label>Harga Promo (RM, 0 jika tiada)</label><input type="number" step="0.01" name="hargaPromo" class="form-control" value="${esc(editing.hargaPromo ?? 0)}" /></div>
            <div class="form-group"><label>Saiz</label><input name="saiz" class="form-control" value="${esc(editing.saiz || 'Regular 12oz')}" /></div>
            <div class="form-group"><label>Label / Badge (cth: Baru / -20%)</label><input name="badge" class="form-control" value="${esc(editing.badge || '')}" /></div>
            <div class="form-group"><label>Kalori</label><input name="kalori" class="form-control" value="${esc(editing.kalori || '-')}" /></div>
            <div class="form-group"><label>Status Tersedia</label>
              <select name="tersedia" class="form-control">
                <option ${editing.tersedia !== 'Tidak' ? 'selected' : ''}>Ya</option>
                <option ${editing.tersedia === 'Tidak' ? 'selected' : ''}>Tidak</option>
              </select>
            </div>
            <div class="form-group full"><label>URL Gambar</label><input name="gambar" class="form-control" value="${esc(editing.gambar || 'assets/images/menu-iced-kopi.jpg')}" /></div>
            <div class="form-group full"><label>Penerangan</label><textarea name="penerangan" class="form-control">${esc(editing.penerangan || '')}</textarea></div>
          </div>
          <div style="display:flex; gap:10px; margin-top:16px;">
            <button type="submit" class="btn btn-primary btn-sm">${editing.id ? 'Simpan Kemas Kini' : 'Tambah Menu'}</button>
            ${editing.id ? `<button type="button" class="btn btn-outline btn-sm" id="btnCancelMenu">Batal</button>` : ''}
          </div>
        </form>
      </div>
      <div class="admin-card admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Nama</th><th>Kategori</th><th>Harga</th><th>Promo</th><th>Status</th><th>Tindakan</th></tr></thead>
          <tbody>
            ${state.Menu.map(
              (m) => `
              <tr>
                <td><strong>${esc(m.nama)}</strong></td>
                <td>${esc(m.kategori)}</td>
                <td>${rm(m.harga)}</td>
                <td>${num(m.hargaPromo) > 0 ? rm(m.hargaPromo) : '-'}</td>
                <td>${esc(m.tersedia || 'Ya')}</td>
                <td class="actions-cell">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-menu="${esc(m.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-menu="${esc(m.id)}">Padam</button>
                </td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    `;

    host.querySelector('#formMenu').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const record = {
        id: editing.id || 'm_' + Date.now(),
        nama: fd.get('nama'),
        kategori: fd.get('kategori'),
        harga: num(fd.get('harga')),
        hargaPromo: num(fd.get('hargaPromo')),
        saiz: fd.get('saiz'),
        badge: fd.get('badge'),
        kalori: fd.get('kalori'),
        tersedia: fd.get('tersedia'),
        gambar: fd.get('gambar'),
        penerangan: fd.get('penerangan'),
        pilihan: editing.pilihan || 'Panas / Ais'
      };
      if (editing.id) {
        const idx = state.Menu.findIndex((x) => x.id === editing.id);
        state.Menu[idx] = record;
      } else {
        state.Menu.push(record);
      }
      ui.editingMenuId = null;
      saveState();
      renderAdmin();
      toast('Menu berjaya dikemaskini.');
    });

    const cancel = host.querySelector('#btnCancelMenu');
    if (cancel) cancel.addEventListener('click', () => { ui.editingMenuId = null; renderAdmin(); });
    host.querySelectorAll('[data-edit-menu]').forEach((b) =>
      b.addEventListener('click', () => { ui.editingMenuId = b.dataset.editMenu; renderAdmin(); })
    );
    host.querySelectorAll('[data-del-menu]').forEach((b) =>
      b.addEventListener('click', () => {
        state.Menu = state.Menu.filter((x) => x.id !== b.dataset.delMenu);
        saveState();
        renderAdmin();
        toast('Item menu dipadam.');
      })
    );
  }

  /* --- Tab 2: Waktu Kerja Harian Outlet --- */
  function renderAdminWaktu(host) {
    const outlets = state.Outlets || [];
    if (!outlets.some((o) => o.id === ui.adminOutletFilter)) ui.adminOutletFilter = outlets[0].id;
    const rows = DAYS.map((day) => {
      return (
        state.WaktuKerja.find((w) => w.outletId === ui.adminOutletFilter && w.hari === day) || {
          outletId: ui.adminOutletFilter,
          hari: day,
          buka: '08:00',
          tutup: '22:00',
          status: 'Buka',
          nota: ''
        }
      );
    });

    host.innerHTML = `
      <div class="admin-panel-head">
        <h2>Waktu Kerja Harian Setiap Outlet</h2>
        <select id="adminOutletSelect" class="form-control" style="max-width:280px;">
          ${outlets.map((o) => `<option value="${esc(o.id)}" ${o.id === ui.adminOutletFilter ? 'selected' : ''}>${esc(o.nama)}</option>`).join('')}
        </select>
      </div>
      <div class="admin-card">
        <form id="formWaktu">
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>Hari</th><th>Buka</th><th>Tutup</th><th>Status</th><th>Nota Harian</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                  <tr>
                    <td><strong>${esc(r.hari)}</strong></td>
                    <td><input type="time" name="buka_${r.hari}" class="form-control" value="${esc(r.buka)}" /></td>
                    <td><input type="time" name="tutup_${r.hari}" class="form-control" value="${esc(r.tutup)}" /></td>
                    <td>
                      <select name="status_${r.hari}" class="form-control">
                        <option ${r.status !== 'Tutup' ? 'selected' : ''}>Buka</option>
                        <option ${r.status === 'Tutup' ? 'selected' : ''}>Tutup</option>
                      </select>
                    </td>
                    <td><input type="text" name="nota_${r.hari}" class="form-control" value="${esc(r.nota || '')}" placeholder="cth: Waktu operasi biasa" /></td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <div style="margin-top:16px;">
            <button type="submit" class="btn btn-primary btn-sm">Simpan Jadual 7 Hari</button>
          </div>
        </form>
      </div>
    `;

    host.querySelector('#adminOutletSelect').addEventListener('change', (e) => {
      ui.adminOutletFilter = e.target.value;
      renderAdmin();
    });

    host.querySelector('#formWaktu').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.WaktuKerja = state.WaktuKerja.filter((w) => w.outletId !== ui.adminOutletFilter);
      DAYS.forEach((day) => {
        state.WaktuKerja.push({
          outletId: ui.adminOutletFilter,
          hari: day,
          buka: fd.get(`buka_${day}`),
          tutup: fd.get(`tutup_${day}`),
          status: fd.get(`status_${day}`),
          nota: fd.get(`nota_${day}`)
        });
      });
      ui.selectedOutletId = ui.adminOutletFilter;
      saveState();
      toast('Jadual waktu kerja harian dikemaskini.');
    });
  }

  /* --- Tab 3: Pekerja & Manager Outlet --- */
  function renderAdminStaf(host) {
    const editing = (state.Staf || []).find((s) => s.id === ui.editingStaffId) || {};
    host.innerHTML = `
      <div class="admin-panel-head">
        <h2>Pekerja &amp; Manager Outlet</h2>
        <span style="font-size:0.84rem; color:var(--ink-muted);">${state.Staf.length} kakitangan</span>
      </div>
      <div class="admin-card">
        <h3 style="margin-bottom:14px; font-size:1.05rem;">${editing.id ? 'Edit Rekod Staf' : 'Tambah Pekerja / Manager Baharu'}</h3>
        <form id="formStaf">
          <div class="form-grid">
            <div class="form-group"><label>Nama Penuh *</label><input name="nama" class="form-control" required value="${esc(editing.nama || '')}" /></div>
            <div class="form-group"><label>Outlet</label>
              <select name="outletId" class="form-control">
                ${state.Outlets.map((o) => `<option value="${esc(o.id)}" ${editing.outletId === o.id ? 'selected' : ''}>${esc(o.nama)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Jawatan *</label><input name="jawatan" class="form-control" required value="${esc(editing.jawatan || 'Barista')}" /></div>
            <div class="form-group"><label>Shift Kerja</label><input name="shift" class="form-control" value="${esc(editing.shift || 'Pagi (08:00 - 16:30)')}" /></div>
            <div class="form-group"><label>No. Telefon</label><input name="telefon" class="form-control" value="${esc(editing.telefon || '')}" /></div>
            <div class="form-group"><label>Emel</label><input name="emel" class="form-control" value="${esc(editing.emel || '')}" /></div>
          </div>
          <div style="display:flex; gap:10px; margin-top:16px;">
            <button type="submit" class="btn btn-primary btn-sm">${editing.id ? 'Simpan' : 'Tambah Staf'}</button>
            ${editing.id ? `<button type="button" class="btn btn-outline btn-sm" id="btnCancelStaf">Batal</button>` : ''}
          </div>
        </form>
      </div>
      <div class="admin-card admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Nama</th><th>Outlet</th><th>Jawatan</th><th>Shift</th><th>Telefon</th><th>Tindakan</th></tr></thead>
          <tbody>
            ${state.Staf.map((s) => {
              const oName = (state.Outlets.find((o) => o.id === s.outletId) || {}).nama || s.outletId;
              return `
                <tr>
                  <td><strong>${esc(s.nama)}</strong></td>
                  <td>${esc(oName)}</td>
                  <td>${esc(s.jawatan)}</td>
                  <td>${esc(s.shift)}</td>
                  <td>${esc(s.telefon)}</td>
                  <td class="actions-cell">
                    <button type="button" class="btn btn-outline btn-sm" data-edit-staf="${esc(s.id)}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-staf="${esc(s.id)}">Padam</button>
                  </td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    host.querySelector('#formStaf').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rec = {
        id: editing.id || 's_' + Date.now(),
        outletId: fd.get('outletId'),
        nama: fd.get('nama'),
        jawatan: fd.get('jawatan'),
        shift: fd.get('shift'),
        telefon: fd.get('telefon'),
        emel: fd.get('emel'),
        status: 'Aktif'
      };
      if (editing.id) {
        state.Staf[state.Staf.findIndex((x) => x.id === editing.id)] = rec;
      } else {
        state.Staf.push(rec);
      }
      ui.editingStaffId = null;
      saveState();
      renderAdmin();
      toast('Rekod pekerja / manager dikemaskini.');
    });
    const c = host.querySelector('#btnCancelStaf');
    if (c) c.addEventListener('click', () => { ui.editingStaffId = null; renderAdmin(); });
    host.querySelectorAll('[data-edit-staf]').forEach((b) => b.addEventListener('click', () => { ui.editingStaffId = b.dataset.editStaf; renderAdmin(); }));
    host.querySelectorAll('[data-del-staf]').forEach((b) => b.addEventListener('click', () => {
      state.Staf = state.Staf.filter((x) => x.id !== b.dataset.delStaf);
      saveState();
      renderAdmin();
      toast('Staf dipadam.');
    }));
  }

  /* --- Tab 4: C-Level --- */
  function renderAdminCLevel(host) {
    const editing = (state.CLevel || []).find((x) => x.id === ui.editingCLevelId) || {};
    host.innerHTML = `
      <div class="admin-panel-head"><h2>Barisan Eksekutif (C-Level)</h2></div>
      <div class="admin-card">
        <form id="formCLevel">
          <div class="form-grid">
            <div class="form-group"><label>Nama *</label><input name="nama" class="form-control" required value="${esc(editing.nama || '')}" /></div>
            <div class="form-group"><label>Jawatan *</label><input name="jawatan" class="form-control" required value="${esc(editing.jawatan || '')}" /></div>
            <div class="form-group"><label>Jabatan</label><input name="jabatan" class="form-control" value="${esc(editing.jabatan || '')}" /></div>
            <div class="form-group"><label>Tempoh</label><input name="tempoh" class="form-control" value="${esc(editing.tempoh || 'Sejak 2026')}" /></div>
            <div class="form-group"><label>Emel</label><input name="emel" class="form-control" value="${esc(editing.emel || '')}" /></div>
            <div class="form-group"><label>Warna Avatar</label><input type="color" name="warnaAvatar" class="form-control" style="height:42px;" value="${esc(editing.warnaAvatar || '#1e3932')}" /></div>
            <div class="form-group full"><label>Ringkasan Profil</label><textarea name="bio" class="form-control">${esc(editing.bio || '')}</textarea></div>
          </div>
          <div style="margin-top:16px; display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary btn-sm">${editing.id ? 'Simpan' : 'Tambah C-Level'}</button>
            ${editing.id ? `<button type="button" class="btn btn-outline btn-sm" id="btnCancelCL">Batal</button>` : ''}
          </div>
        </form>
      </div>
      <div class="admin-card admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Nama</th><th>Jawatan</th><th>Jabatan</th><th>Tempoh</th><th>Tindakan</th></tr></thead>
          <tbody>
            ${state.CLevel.map(
              (c) => `
              <tr>
                <td><strong>${esc(c.nama)}</strong></td><td>${esc(c.jawatan)}</td><td>${esc(c.jabatan)}</td><td>${esc(c.tempoh)}</td>
                <td class="actions-cell">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-cl="${esc(c.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-cl="${esc(c.id)}">Padam</button>
                </td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    `;

    host.querySelector('#formCLevel').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rec = {
        id: editing.id || 'c_' + Date.now(),
        nama: fd.get('nama'),
        jawatan: fd.get('jawatan'),
        jabatan: fd.get('jabatan'),
        tempoh: fd.get('tempoh'),
        emel: fd.get('emel'),
        warnaAvatar: fd.get('warnaAvatar'),
        bio: fd.get('bio')
      };
      if (editing.id) state.CLevel[state.CLevel.findIndex((x) => x.id === editing.id)] = rec;
      else state.CLevel.push(rec);
      ui.editingCLevelId = null;
      saveState();
      renderAdmin();
      toast('Senarai C-Level dikemaskini.');
    });
    const c = host.querySelector('#btnCancelCL');
    if (c) c.addEventListener('click', () => { ui.editingCLevelId = null; renderAdmin(); });
    host.querySelectorAll('[data-edit-cl]').forEach((b) => b.addEventListener('click', () => { ui.editingCLevelId = b.dataset.editCl; renderAdmin(); }));
    host.querySelectorAll('[data-del-cl]').forEach((b) => b.addEventListener('click', () => {
      state.CLevel = state.CLevel.filter((x) => x.id !== b.dataset.delCl);
      saveState();
      renderAdmin();
      toast('Rekod C-Level dipadam.');
    }));
  }

  /* --- Tab 5: Board of Directors --- */
  function renderAdminBOD(host) {
    const editing = (state.BOD || []).find((x) => x.id === ui.editingBodId) || {};
    host.innerHTML = `
      <div class="admin-panel-head"><h2>Lembaga Pengarah (Board of Directors)</h2></div>
      <div class="admin-card">
        <form id="formBOD">
          <div class="form-grid">
            <div class="form-group"><label>Nama *</label><input name="nama" class="form-control" required value="${esc(editing.nama || '')}" /></div>
            <div class="form-group"><label>Jawatan *</label><input name="jawatan" class="form-control" required value="${esc(editing.jawatan || '')}" /></div>
            <div class="form-group"><label>Kategori</label>
              <select name="kategori" class="form-control">
                ${['Bebas', 'Bukan Bebas', 'Eksekutif', 'Wakil Pelabur'].map((k) => `<option ${editing.kategori === k ? 'selected' : ''}>${k}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Jawatankuasa</label><input name="jawatankuasa" class="form-control" value="${esc(editing.jawatankuasa || '')}" /></div>
            <div class="form-group"><label>Tahun Dilantik</label><input name="tahunLantik" class="form-control" value="${esc(editing.tahunLantik || '2026')}" /></div>
            <div class="form-group"><label>Warna Avatar</label><input type="color" name="warnaAvatar" class="form-control" style="height:42px;" value="${esc(editing.warnaAvatar || '#2f3d48')}" /></div>
            <div class="form-group full"><label>Ringkasan Profil</label><textarea name="bio" class="form-control">${esc(editing.bio || '')}</textarea></div>
          </div>
          <div style="margin-top:16px; display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary btn-sm">${editing.id ? 'Simpan' : 'Tambah Pengarah'}</button>
            ${editing.id ? `<button type="button" class="btn btn-outline btn-sm" id="btnCancelBOD">Batal</button>` : ''}
          </div>
        </form>
      </div>
      <div class="admin-card admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Nama</th><th>Jawatan</th><th>Kategori</th><th>Lantikan</th><th>Tindakan</th></tr></thead>
          <tbody>
            ${state.BOD.map(
              (b) => `
              <tr>
                <td><strong>${esc(b.nama)}</strong></td><td>${esc(b.jawatan)}</td><td>${esc(b.kategori)}</td><td>${esc(b.tahunLantik)}</td>
                <td class="actions-cell">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-bod="${esc(b.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-bod="${esc(b.id)}">Padam</button>
                </td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    `;

    host.querySelector('#formBOD').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rec = {
        id: editing.id || 'b_' + Date.now(),
        nama: fd.get('nama'),
        jawatan: fd.get('jawatan'),
        kategori: fd.get('kategori'),
        jawatankuasa: fd.get('jawatankuasa'),
        tahunLantik: fd.get('tahunLantik'),
        warnaAvatar: fd.get('warnaAvatar'),
        bio: fd.get('bio')
      };
      if (editing.id) state.BOD[state.BOD.findIndex((x) => x.id === editing.id)] = rec;
      else state.BOD.push(rec);
      ui.editingBodId = null;
      saveState();
      renderAdmin();
      toast('Senarai Board of Directors dikemaskini.');
    });
    const c = host.querySelector('#btnCancelBOD');
    if (c) c.addEventListener('click', () => { ui.editingBodId = null; renderAdmin(); });
    host.querySelectorAll('[data-edit-bod]').forEach((b) => b.addEventListener('click', () => { ui.editingBodId = b.dataset.editBod; renderAdmin(); }));
    host.querySelectorAll('[data-del-bod]').forEach((b) => b.addEventListener('click', () => {
      state.BOD = state.BOD.filter((x) => x.id !== b.dataset.delBod);
      saveState();
      renderAdmin();
      toast('Pengarah dipadam.');
    }));
  }

  /* --- Tab 6: Video & Promo Templates --- */
  function renderAdminPromo(host) {
    const editing = (state.Promo || []).find((p) => p.id === ui.editingPromoId) || {};
    host.innerHTML = `
      <div class="admin-panel-head"><h2>Video Promosi &amp; Template Promo</h2></div>
      <div class="admin-card">
        <h3 style="margin-bottom:14px; font-size:1.05rem;">Tetapan Video Kempen</h3>
        <form id="formVideo">
          <div class="form-grid">
            <div class="form-group"><label>Tajuk Video</label><input name="videoTajuk" class="form-control" value="${esc(getSetting('videoTajuk'))}" /></div>
            <div class="form-group"><label>URL Video (MP4 atau YouTube)</label><input name="videoUrl" class="form-control" placeholder="https://youtu.be/... atau .mp4" value="${esc(getSetting('videoUrl'))}" /></div>
            <div class="form-group full"><label>Poster Video (URL / laluan tempatan)</label><input name="videoPoster" class="form-control" value="${esc(getSetting('videoPoster'))}" /></div>
            <div class="form-group full"><label>Penerangan Video</label><textarea name="videoDeskripsi" class="form-control">${esc(getSetting('videoDeskripsi'))}</textarea></div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm" style="margin-top:14px;">Simpan Video Promosi</button>
        </form>
      </div>

      <div class="admin-card">
        <h3 style="margin-bottom:14px; font-size:1.05rem;">${editing.id ? 'Edit Template Promo' : 'Tambah Template Promo / Diskaun'}</h3>
        <form id="formPromo">
          <div class="form-grid">
            <div class="form-group"><label>Tajuk Kempen *</label><input name="tajuk" class="form-control" required value="${esc(editing.tajuk || '')}" /></div>
            <div class="form-group"><label>Sub-Tajuk</label><input name="subTajuk" class="form-control" value="${esc(editing.subTajuk || '')}" /></div>
            <div class="form-group"><label>Kod Baucar *</label><input name="kod" class="form-control" required value="${esc(editing.kod || '')}" /></div>
            <div class="form-group"><label>Teks Diskaun *</label><input name="diskaunTeks" class="form-control" required placeholder="cth: 20% OFF / RM 10" value="${esc(editing.diskaunTeks || '')}" /></div>
            <div class="form-group"><label>Warna Latar</label><input type="color" name="temaBg" class="form-control" style="height:42px;" value="${esc(editing.temaBg || '#1e3932')}" /></div>
            <div class="form-group"><label>Warna Teks</label><input type="color" name="temaTeks" class="form-control" style="height:42px;" value="${esc(editing.temaTeks || '#ffffff')}" /></div>
            <div class="form-group"><label>Tarikh Tamat</label><input type="date" name="tamatPada" class="form-control" value="${esc(editing.tamatPada || '2027-06-30')}" /></div>
            <div class="form-group"><label>URL Gambar</label><input name="gambar" class="form-control" value="${esc(editing.gambar || 'assets/images/hero-kopi.jpg')}" /></div>
            <div class="form-group full"><label>Penerangan</label><textarea name="penerangan" class="form-control">${esc(editing.penerangan || '')}</textarea></div>
          </div>
          <div style="margin-top:16px; display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary btn-sm">${editing.id ? 'Simpan' : 'Tambah Promo'}</button>
            ${editing.id ? `<button type="button" class="btn btn-outline btn-sm" id="btnCancelPromo">Batal</button>` : ''}
          </div>
        </form>
      </div>

      <div class="admin-card admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Kempen</th><th>Kod</th><th>Diskaun</th><th>Tamat</th><th>Tindakan</th></tr></thead>
          <tbody>
            ${state.Promo.map(
              (p) => `
              <tr>
                <td><strong>${esc(p.tajuk)}</strong></td><td><code>${esc(p.kod)}</code></td><td>${esc(p.diskaunTeks)}</td><td>${esc(p.tamatPada)}</td>
                <td class="actions-cell">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-promo="${esc(p.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-promo="${esc(p.id)}">Padam</button>
                </td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    `;

    host.querySelector('#formVideo').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      setSetting('videoTajuk', fd.get('videoTajuk'));
      setSetting('videoUrl', fd.get('videoUrl'));
      setSetting('videoPoster', fd.get('videoPoster'));
      setSetting('videoDeskripsi', fd.get('videoDeskripsi'));
      saveState();
      toast('Tetapan video promosi disimpan.');
    });

    host.querySelector('#formPromo').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rec = {
        id: editing.id || 'p_' + Date.now(),
        tajuk: fd.get('tajuk'),
        subTajuk: fd.get('subTajuk'),
        kod: String(fd.get('kod')).toUpperCase(),
        diskaunTeks: fd.get('diskaunTeks'),
        jenisTemplate: editing.jenisTemplate || 'Editorial',
        temaBg: fd.get('temaBg'),
        temaTeks: fd.get('temaTeks'),
        tamatPada: fd.get('tamatPada'),
        gambar: fd.get('gambar'),
        penerangan: fd.get('penerangan'),
        aktif: 'Ya'
      };
      if (editing.id) state.Promo[state.Promo.findIndex((x) => x.id === editing.id)] = rec;
      else state.Promo.push(rec);
      ui.editingPromoId = null;
      saveState();
      renderAdmin();
      toast('Template promo dikemaskini.');
    });
    const c = host.querySelector('#btnCancelPromo');
    if (c) c.addEventListener('click', () => { ui.editingPromoId = null; renderAdmin(); });
    host.querySelectorAll('[data-edit-promo]').forEach((b) => b.addEventListener('click', () => { ui.editingPromoId = b.dataset.editPromo; renderAdmin(); }));
    host.querySelectorAll('[data-del-promo]').forEach((b) => b.addEventListener('click', () => {
      state.Promo = state.Promo.filter((x) => x.id !== b.dataset.delPromo);
      saveState();
      renderAdmin();
      toast('Promo dipadam.');
    }));
  }

  /* --- Tab 7: Harga Saham --- */
  function renderAdminSaham(host) {
    const s = (state.Saham && state.Saham[0]) || {};
    host.innerHTML = `
      <div class="admin-panel-head"><h2>Pengurusan Harga Saham &amp; Jual Beli</h2></div>
      <div class="admin-card">
        <form id="formSaham">
          <div class="form-grid">
            <div class="form-group"><label>Kod Saham</label><input name="kod" class="form-control" value="${esc(s.kod || 'KPK8')}" /></div>
            <div class="form-group"><label>Harga Semasa (RM)</label><input type="number" step="0.01" name="hargaSemasa" class="form-control" value="${esc(s.hargaSemasa)}" /></div>
            <div class="form-group"><label>Tutup Sebelum (RM)</label><input type="number" step="0.01" name="hargaTutupSebelum" class="form-control" value="${esc(s.hargaTutupSebelum)}" /></div>
            <div class="form-group"><label>Harga Buka (RM)</label><input type="number" step="0.01" name="hargaBuka" class="form-control" value="${esc(s.hargaBuka)}" /></div>
            <div class="form-group"><label>Harga Beli / Bid (RM)</label><input type="number" step="0.01" name="hargaBeli" class="form-control" value="${esc(s.hargaBeli)}" /></div>
            <div class="form-group"><label>Harga Jual / Ask (RM)</label><input type="number" step="0.01" name="hargaJual" class="form-control" value="${esc(s.hargaJual)}" /></div>
            <div class="form-group"><label>Tertinggi Hari (RM)</label><input type="number" step="0.01" name="tertinggiHari" class="form-control" value="${esc(s.tertinggiHari)}" /></div>
            <div class="form-group"><label>Terendah Hari (RM)</label><input type="number" step="0.01" name="terendahHari" class="form-control" value="${esc(s.terendahHari)}" /></div>
            <div class="form-group"><label>Volum Dagangan</label><input type="number" name="volum" class="form-control" value="${esc(s.volum)}" /></div>
            <div class="form-group"><label>Modal Pasaran</label><input name="modalPasaran" class="form-control" value="${esc(s.modalPasaran)}" /></div>
          </div>
          <div style="margin-top:16px;">
            <button type="submit" class="btn btn-primary btn-sm">Kemas Kini Sebut Harga &amp; Rekod Graf</button>
          </div>
        </form>
      </div>
    `;

    host.querySelector('#formSaham').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const nowLabel = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit' });
      const newPrice = num(fd.get('hargaSemasa'));
      state.Saham[0] = {
        ...s,
        kod: fd.get('kod'),
        hargaSemasa: newPrice,
        hargaTutupSebelum: num(fd.get('hargaTutupSebelum')),
        hargaBuka: num(fd.get('hargaBuka')),
        hargaBeli: num(fd.get('hargaBeli')),
        hargaJual: num(fd.get('hargaJual')),
        tertinggiHari: num(fd.get('tertinggiHari')),
        terendahHari: num(fd.get('terendahHari')),
        volum: num(fd.get('volum')),
        modalPasaran: fd.get('modalPasaran'),
        kemaskini: new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' }) + ' MYT'
      };
      // Append point to 1H chart so chart reacts immediately
      state.SahamSejarah.push({ tempoh: '1H', label: nowLabel, harga: newPrice, volum: num(fd.get('volum')) });
      const h1 = state.SahamSejarah.filter((p) => p.tempoh === '1H');
      if (h1.length > 12) {
        const drop = h1[0];
        state.SahamSejarah = state.SahamSejarah.filter((p) => p !== drop);
      }
      saveState();
      toast('Harga saham dan graf berjaya dikemaskini.');
    });
  }

  /* --- Tab 8: Francais & Kiosk --- */
  function renderAdminFrancais(host) {
    const editing = (state.Francais || []).find((f) => f.id === ui.editingFranchiseId) || {};
    const inquiries = CMS.loadInquiries();
    host.innerHTML = `
      <div class="admin-panel-head"><h2>Harga Francais, Kiosk &amp; Gerai</h2></div>
      <div class="admin-card">
        <form id="formFrancais">
          <div class="form-grid">
            <div class="form-group"><label>Nama Pakej *</label><input name="nama" class="form-control" required value="${esc(editing.nama || '')}" /></div>
            <div class="form-group"><label>Kategori</label><input name="kategori" class="form-control" value="${esc(editing.kategori || 'Kiosk')}" /></div>
            <div class="form-group"><label>Harga Mula (RM) *</label><input type="number" name="hargaMula" class="form-control" required value="${esc(editing.hargaMula || 88000)}" /></div>
            <div class="form-group"><label>Keluasan Tapak</label><input name="keluasan" class="form-control" value="${esc(editing.keluasan || '100 - 200 kps')}" /></div>
            <div class="form-group"><label>Yuran Francais</label><input name="yuranFrancais" class="form-control" value="${esc(editing.yuranFrancais || 'RM 25,000')}" /></div>
            <div class="form-group"><label>Royalti</label><input name="royalti" class="form-control" value="${esc(editing.royalti || '5%')}" /></div>
            <div class="form-group"><label>Anggaran ROI</label><input name="anggaranROI" class="form-control" value="${esc(editing.anggaranROI || '12 - 18 Bulan')}" /></div>
            <div class="form-group"><label>Pakej Popular?</label>
              <select name="popular" class="form-control">
                <option ${editing.popular === 'Ya' ? 'selected' : ''}>Ya</option>
                <option ${editing.popular !== 'Ya' ? 'selected' : ''}>Tidak</option>
              </select>
            </div>
            <div class="form-group full"><label>Ciri Utama (asingkan dengan simbol |)</label><input name="ciriUtama" class="form-control" value="${esc(editing.ciriUtama || '')}" /></div>
            <div class="form-group full"><label>Penerangan</label><textarea name="penerangan" class="form-control">${esc(editing.penerangan || '')}</textarea></div>
          </div>
          <div style="margin-top:16px; display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary btn-sm">${editing.id ? 'Simpan Pakej' : 'Tambah Pakej'}</button>
            ${editing.id ? `<button type="button" class="btn btn-outline btn-sm" id="btnCancelFr">Batal</button>` : ''}
          </div>
        </form>
      </div>

      <div class="admin-card admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Pakej</th><th>Kategori</th><th>Harga</th><th>ROI</th><th>Tindakan</th></tr></thead>
          <tbody>
            ${state.Francais.map(
              (f) => `
              <tr>
                <td><strong>${esc(f.nama)}</strong></td><td>${esc(f.kategori)}</td><td>${rm(f.hargaMula, 0)}</td><td>${esc(f.anggaranROI)}</td>
                <td class="actions-cell">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-fr="${esc(f.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-fr="${esc(f.id)}">Padam</button>
                </td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>

      ${
        inquiries.length
          ? `<div class="admin-card admin-table-wrap">
              <h3 style="margin-bottom:12px; font-size:1rem;">Permohonan Francais Diterima (${inquiries.length})</h3>
              <table class="admin-table">
                <thead><tr><th>Tarikh</th><th>Nama</th><th>Pakej</th><th>Telefon</th><th>Lokasi</th></tr></thead>
                <tbody>${inquiries.map((i) => `<tr><td>${esc(i.tarikh)}</td><td>${esc(i.nama)}</td><td>${esc(i.pakej)}</td><td>${esc(i.telefon)}</td><td>${esc(i.lokasi || '-')}</td></tr>`).join('')}</tbody>
              </table>
            </div>`
          : ''
      }
    `;

    host.querySelector('#formFrancais').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rec = {
        id: editing.id || 'f_' + Date.now(),
        nama: fd.get('nama'),
        kategori: fd.get('kategori'),
        hargaMula: num(fd.get('hargaMula')),
        keluasan: fd.get('keluasan'),
        yuranFrancais: fd.get('yuranFrancais'),
        royalti: fd.get('royalti'),
        anggaranROI: fd.get('anggaranROI'),
        popular: fd.get('popular'),
        ciriUtama: fd.get('ciriUtama'),
        penerangan: fd.get('penerangan'),
        gambar: editing.gambar || 'assets/images/franchise-kiosk.jpg'
      };
      if (editing.id) state.Francais[state.Francais.findIndex((x) => x.id === editing.id)] = rec;
      else state.Francais.push(rec);
      ui.editingFranchiseId = null;
      saveState();
      renderAdmin();
      toast('Pakej francais dikemaskini.');
    });
    const c = host.querySelector('#btnCancelFr');
    if (c) c.addEventListener('click', () => { ui.editingFranchiseId = null; renderAdmin(); });
    host.querySelectorAll('[data-edit-fr]').forEach((b) => b.addEventListener('click', () => { ui.editingFranchiseId = b.dataset.editFr; renderAdmin(); }));
    host.querySelectorAll('[data-del-fr]').forEach((b) => b.addEventListener('click', () => {
      state.Francais = state.Francais.filter((x) => x.id !== b.dataset.delFr);
      saveState();
      renderAdmin();
      toast('Pakej francais dipadam.');
    }));
  }

  /* --- Tab 9: Sambungan Google Sheet --- */
  function renderAdminSheet(host) {
    const cfg = CMS.loadConfig();
    host.innerHTML = `
      <div class="admin-panel-head"><h2>Sambungan Google Sheet CMS</h2></div>

      <div class="callout-note">
        <strong>Google Sheet Rasmi Anda Sudah Disediakan:</strong><br />
        ID: <code>${esc(window.KOPIKU8_DEFAULT_SHEET_ID)}</code> — 11 tab lengkap (<code>Menu</code>, <code>Outlets</code>, <code>WaktuKerja</code>, <code>Staf</code>, <code>CLevel</code>, <code>BOD</code>, <code>Promo</code>, <code>Saham</code>, <code>SahamSejarah</code>, <code>Francais</code>, <code>Tetapan</code>).<br />
        <a href="https://docs.google.com/spreadsheets/d/${esc(window.KOPIKU8_DEFAULT_SHEET_ID)}/edit" target="_blank" rel="noopener" style="text-decoration:underline; font-weight:700;">Buka Google Sheet KopiKu8 Website CMS →</a>
      </div>

      <div class="admin-card">
        <h3 style="margin-bottom:14px; font-size:1.05rem;">Konfigurasi Sambungan Langsung</h3>
        <form id="formSheetCfg">
          <div class="form-grid">
            <div class="form-group full">
              <label>Google Sheet ID (Baca Sahaja jika dikongsi "Anyone with the link")</label>
              <input name="sheetId" class="form-control" value="${esc(cfg.sheetId)}" />
            </div>
            <div class="form-group full">
              <label>URL Google Apps Script Web App (Baca &amp; Tulis Dua Hala — Disyorkan)</label>
              <input name="appsScriptUrl" class="form-control" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(cfg.appsScriptUrl)}" />
            </div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">
            <button type="submit" class="btn btn-primary btn-sm">Simpan Tetapan</button>
            <button type="button" class="btn btn-outline-green btn-sm" id="btnPullSheet">Tarik Data Dari Sheet</button>
            <button type="button" class="btn btn-dark btn-sm" id="btnPushSheet">Hantar Semua ke Sheet</button>
          </div>
        </form>
        <p id="sheetSyncMsg" style="font-size:0.84rem; color:var(--ink-muted); margin-top:14px;">Status semasa: <strong>${esc(cfg.source)}</strong>${cfg.lastSync ? ` · Segerak terakhir: ${esc(cfg.lastSync)}` : ''}</p>
      </div>

      <div class="admin-card">
        <h3 style="margin-bottom:12px; font-size:1.05rem;">Langkah Pemasangan 5 Minit (Google Apps Script)</h3>
        <ol style="margin-left:20px; display:flex; flex-direction:column; gap:8px; font-size:0.9rem; color:var(--ink-soft); margin-bottom:14px;">
          <li>Buka Google Sheet <strong>KopiKu8 Website CMS</strong>.</li>
          <li>Klik <strong>Extensions &rarr; Apps Script</strong>.</li>
          <li>Tampal fail <code>apps-script/Code.gs</code> dari repositori ini, kemudian tekan <strong>Save</strong>.</li>
          <li>Klik <strong>Deploy &rarr; New deployment &rarr; Web app</strong> (Execute as: <em>Me</em>, Access: <em>Anyone</em>).</li>
          <li>Salin URL Web App tersebut dan tampal di ruangan di atas.</li>
        </ol>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <a href="apps-script/Code.gs" target="_blank" class="btn btn-outline btn-sm">Buka Code.gs</a>
          <button type="button" class="btn btn-outline btn-sm" id="btnExportJson">Eksport JSON Penuh</button>
          <button type="button" class="btn btn-outline btn-sm" id="btnExportMenuCsv">Eksport Menu CSV</button>
          <button type="button" class="btn btn-danger btn-sm" id="btnResetSeed">Reset Data Asal</button>
        </div>
      </div>
    `;

    host.querySelector('#formSheetCfg').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const next = { ...CMS.loadConfig(), sheetId: String(fd.get('sheetId')).trim(), appsScriptUrl: String(fd.get('appsScriptUrl')).trim() };
      CMS.saveConfig(next);
      toast('Tetapan Google Sheet disimpan.');
      renderStatusBadges();
    });

    host.querySelector('#btnPullSheet').addEventListener('click', async () => {
      const msg = host.querySelector('#sheetSyncMsg');
      msg.textContent = 'Menyambung ke Google Sheet...';
      try {
        const res = await CMS.pullFromSheet();
        state = res.data;
        renderAll();
        msg.textContent = `Berjaya tarik data daripada Google Sheet (${res.source}).`;
        toast('Data berjaya disegerak daripada Google Sheet!');
      } catch (err) {
        msg.textContent = 'Ralat: ' + err.message;
        toast(err.message, true);
      }
    });

    host.querySelector('#btnPushSheet').addEventListener('click', async () => {
      const msg = host.querySelector('#sheetSyncMsg');
      msg.textContent = 'Menghantar semua tab ke Google Sheet...';
      try {
        await CMS.pushToSheet(state);
        renderStatusBadges();
        msg.textContent = 'Semua perubahan berjaya ditulis ke Google Sheet.';
        toast('Semua perubahan disimpan ke Google Sheet!');
      } catch (err) {
        msg.textContent = 'Ralat: ' + err.message;
        toast(err.message, true);
      }
    });

    host.querySelector('#btnExportJson').addEventListener('click', () => {
      CMS.downloadFile('kopiku8-cms-backup.json', JSON.stringify(state, null, 2), 'application/json');
      toast('Fail JSON dieksport.');
    });

    host.querySelector('#btnExportMenuCsv').addEventListener('click', () => {
      CMS.downloadFile('kopiku8-menu.csv', CMS.toCsv(state.Menu), 'text/csv');
      toast('Fail Menu CSV dieksport.');
    });

    host.querySelector('#btnResetSeed').addEventListener('click', () => {
      state = CMS.resetData();
      renderAll();
      renderAdmin();
      toast('Data dipulihkan kepada contoh asal.');
    });
  }

  /* ----------------------------------------------------------------------
     Event Wiring
     ---------------------------------------------------------------------- */
  function bindEvents() {
    // Mobile nav toggle
    const btnMobile = document.getElementById('btnMobileMenu');
    const mobileNav = document.getElementById('mobileNav');
    btnMobile.addEventListener('click', () => mobileNav.classList.toggle('open'));
    mobileNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => mobileNav.classList.remove('open')));

    // Admin triggers
    document.getElementById('btnOpenAdmin').addEventListener('click', () => openAdmin('menu'));
    document.getElementById('btnOpenAdminMobile').addEventListener('click', () => { mobileNav.classList.remove('open'); openAdmin('menu'); });
    document.getElementById('btnBannerOpenSheet').addEventListener('click', () => openAdmin('sheet'));
    document.getElementById('footerAdminLink').addEventListener('click', (e) => { e.preventDefault(); openAdmin('menu'); });
    document.getElementById('footerSheetLink').addEventListener('click', (e) => { e.preventDefault(); openAdmin('sheet'); });

    document.querySelectorAll('[data-admin-tab]').forEach((b) =>
      b.addEventListener('click', () => openAdmin(b.dataset.adminTab))
    );

    // Quick sync button in ticker
    document.getElementById('btnQuickSync').addEventListener('click', async () => {
      try {
        const res = await CMS.pullFromSheet();
        state = res.data;
        renderAll();
        toast('Berjaya disegerak daripada Google Sheet!');
      } catch (err) {
        toast('Masukkan URL Apps Script di Panel Admin > Sambungan Google Sheet.', true);
      }
    });

    // Video play handler
    document.getElementById('btnPlayVideo').addEventListener('click', () => {
      const url = getSetting('videoUrl', '').trim();
      const box = document.getElementById('videoContainer');
      const yt = toYoutubeEmbed(url);
      if (yt) {
        box.innerHTML = `<iframe src="${esc(yt)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Video Promosi KopiKu8"></iframe>`;
      } else if (url && /\.mp4|\.webm|\.mov/i.test(url)) {
        box.innerHTML = `<video src="${esc(url)}" controls autoplay playsinline poster="${esc(getSetting('videoPoster'))}"></video>`;
      } else {
        // Graceful editorial campaign showcase when video URL is not yet linked
        box.innerHTML = `
          <div style="width:100%; height:100%; background:var(--green-deep); color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:32px; text-align:center; gap:14px;">
            <span style="font-size:0.78rem; letter-spacing:0.14em; color:var(--gold-roast); font-weight:700; text-transform:uppercase;">Pratonton Kempen KopiKu8</span>
            <h4 style="font-size:1.5rem; font-weight:800;">URL video promosi belum ditetapkan</h4>
            <p style="max-width:44ch; font-size:0.9rem; color:rgba(255,255,255,0.78);">Tambah pautan video MP4 atau YouTube melalui <strong>Panel Admin &rarr; Video &amp; Promo</strong> atau terus di tab <code>Tetapan</code> Google Sheet.</p>
            <button type="button" class="btn btn-white btn-sm" id="btnSetVideoNow">Tetapkan URL Video</button>
          </div>
        `;
        document.getElementById('btnSetVideoNow').addEventListener('click', () => openAdmin('promo'));
      }
    });

    // Menu filters & search
    document.getElementById('menuCategoryTabs').addEventListener('click', (e) => {
      const b = e.target.closest('.filter-tab');
      if (!b) return;
      ui.menuCategory = b.dataset.cat;
      renderMenu();
    });
    document.getElementById('menuSearchInput').addEventListener('input', (e) => {
      ui.menuSearch = e.target.value;
      renderMenu();
    });
    document.getElementById('menuGrid').addEventListener('click', (e) => {
      const card = e.target.closest('.menu-card');
      if (card) openDrinkModal(card.dataset.menuId);
    });
    document.getElementById('menuGrid').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.menu-card');
        if (card) { e.preventDefault(); openDrinkModal(card.dataset.menuId); }
      }
    });

    // Promo copy voucher & poster generator
    document.getElementById('promoGrid').addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-copy-code]');
      if (copyBtn) {
        const code = copyBtn.dataset.copyCode;
        navigator.clipboard?.writeText(code).catch(() => {});
        toast(`Kod baucar "${code}" disalin ke papan keratan.`);
        return;
      }
      const posterBtn = e.target.closest('[data-poster-id]');
      if (posterBtn) renderPosterCanvas(posterBtn.dataset.posterId);
    });

    // Stock range tabs & trade estimator
    document.querySelectorAll('.range-btn').forEach((b) =>
      b.addEventListener('click', () => {
        document.querySelectorAll('.range-btn').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        ui.stockRange = b.dataset.range;
        ui.chartHoverIdx = null;
        drawStockChart();
      })
    );
    document.getElementById('btnModeBuy').addEventListener('click', () => { ui.tradeMode = 'buy'; updateTradeEstimator(); });
    document.getElementById('btnModeSell').addEventListener('click', () => { ui.tradeMode = 'sell'; updateTradeEstimator(); });
    document.getElementById('lotInput').addEventListener('input', updateTradeEstimator);
    document.getElementById('btnSimulateOrder').addEventListener('click', () => {
      const lots = document.getElementById('lotInput').value || 10;
      toast(`Simulasi ${ui.tradeMode === 'buy' ? 'BELI' : 'JUAL'} ${lots} lot KPK8 direkodkan.`);
    });

    // Chart hover tooltip
    const chart = document.getElementById('stockChart');
    chart.addEventListener('mousemove', (e) => {
      const coords = chart._coords || [];
      if (!coords.length) return;
      const rect = chart.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      let nearest = 0;
      let best = Infinity;
      coords.forEach((c, i) => {
        const d = Math.abs(c.x - mx);
        if (d < best) { best = d; nearest = i; }
      });
      if (ui.chartHoverIdx !== nearest) {
        ui.chartHoverIdx = nearest;
        drawStockChart();
      }
    });
    chart.addEventListener('mouseleave', () => {
      ui.chartHoverIdx = null;
      drawStockChart();
    });
    window.addEventListener('resize', drawStockChart);

    // Franchise apply button
    document.getElementById('franchiseGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-apply-franchise]');
      if (!btn) return;
      document.getElementById('inqPakej').value = btn.dataset.applyFranchise;
      openModal('franchiseModal');
    });

    document.getElementById('franchiseForm').addEventListener('submit', (e) => {
      e.preventDefault();
      CMS.saveInquiry({
        pakej: document.getElementById('inqPakej').value,
        nama: document.getElementById('inqNama').value,
        telefon: document.getElementById('inqTelefon').value,
        emel: document.getElementById('inqEmel').value,
        lokasi: document.getElementById('inqLokasi').value,
        catatan: document.getElementById('inqCatatan').value
      });
      e.target.reset();
      closeModal('franchiseModal');
      toast('Permohonan francais anda berjaya direkodkan. Pasukan kami akan menghubungi anda.');
    });

    // Outlet selector
    document.getElementById('outletSelector').addEventListener('click', (e) => {
      const b = e.target.closest('[data-outlet-id]');
      if (!b) return;
      ui.selectedOutletId = b.dataset.outletId;
      renderOutlets();
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach((b) =>
      b.addEventListener('click', () => closeModal(b.dataset.close))
    );
    document.querySelectorAll('.modal-backdrop').forEach((bg) =>
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.remove('open');
      })
    );

    // Login form
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const pass = document.getElementById('loginPassword').value;
      const err = document.getElementById('loginError');
      if (CMS.login(email, pass)) {
        err.style.display = 'none';
        closeModal('loginModal');
        toast('Log masuk admin berjaya.');
        openAdmin(ui.adminTab);
      } else {
        err.textContent = 'Emel atau kata laluan tidak tepat. (Demo: admin@kopiku8.my / kopiku8admin)';
        err.style.display = 'block';
      }
    });

    // Admin sidebar & topbar
    document.getElementById('adminSidebar').addEventListener('click', (e) => {
      const b = e.target.closest('.admin-nav-btn');
      if (!b) return;
      ui.adminTab = b.dataset.tab;
      renderAdmin();
    });
    document.getElementById('btnAdminClose').addEventListener('click', closeAdmin);
    document.getElementById('btnAdminLogout').addEventListener('click', () => {
      CMS.logout();
      closeAdmin();
      toast('Anda telah log keluar daripada Admin CMS.');
    });
  }

  // Boot
  bindEvents();
  renderAll();
})();

// script.js - Engine Bing Mobile & MSN Reader
(function () {
  // 1. Parameter Akun & Batas
  const urlParams = new URLSearchParams(window.location.search);
  const accID = parseInt(urlParams.get('acc')) || 1;
  const TOTAL_ACCOUNTS = 100;
  const MSN_COUNT = 10;

  // Rentang jeda acak (Detik)
  const MIN_DELAY = 6;
  const MAX_DELAY = 12;

  // Update Tampilan Awal
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("accBadge").innerText = `Akun Clone: #${accID}`;
    
    // Validasi Database
    if (!window.SEARCH_DATABASE || window.SEARCH_DATABASE.length === 0) {
      document.getElementById("statusBox").innerHTML = "<span style='color:#ef4444;'>❌ File data.js belum dimuat atau kosong!</span>";
      document.getElementById("btnStart").disabled = true;
    }
  });

  // Helper Delay
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const getRandomDelay = () => Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY + 1) + MIN_DELAY) * 1000;

  // Sharding Kata Kunci Per Akun
  function getAccountPool() {
    const totalItems = window.SEARCH_DATABASE.length;
    const chunkSize = Math.floor(totalItems / TOTAL_ACCOUNTS);
    const startIndex = (accID - 1) * chunkSize;
    const endIndex = accID === TOTAL_ACCOUNTS ? totalItems : startIndex + chunkSize;
    return window.SEARCH_DATABASE.slice(startIndex, endIndex);
  }

  // Pointer Rotasi Kata Kunci
  function getNextKeyword(accountPool) {
    const STORAGE_KEY = `bot_ptr_acc_${accID}`;
    let pointer = parseInt(localStorage.getItem(STORAGE_KEY)) || 0;

    if (pointer >= accountPool.length) pointer = 0;

    const query = accountPool[pointer];
    localStorage.setItem(STORAGE_KEY, pointer + 1);
    return { query, current: pointer + 1, total: accountPool.length };
  }

  // Tarik & Acak Artikel MSN via Live RSS Feed
  async function fetchMSNArticles() {
    const rssUrl = "https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fassets.msn.com%2Fcontent%2Ffeed%2Fv1%2Fid-id%2Fnews%2Frss";
    try {
      const res = await fetch(rssUrl);
      const data = await res.json();
      if (data.status === "ok" && data.items && data.items.length > 0) {
        let links = data.items.map(item => item.link);
        
        // Fisher-Yates Shuffle
        for (let i = links.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [links[i], links[j]] = [links[j], links[i]];
        }

        return links.slice(0, MSN_COUNT);
      }
    } catch (e) {
      console.warn("Gagal mengambil RSS MSN, menggunakan fallback Bing News:", e.message);
    }
    
    // Fallback URL jika RSS terhalang
    return Array.from({ length: MSN_COUNT }, (_, i) => `https://www.msn.com/id-id/news?account=${accID}&art=${i + 1}`);
  }

  // Main Controller
  window.startAutomation = async function () {
    const isSearchActive = document.getElementById("toggleSearch").checked;
    const isMSNActive = document.getElementById("toggleMSN").checked;
    const status = document.getElementById("statusBox");
    const btn = document.getElementById("btnStart");

    if (!isSearchActive && !isMSNActive) {
      status.innerText = "Pilih minimal satu opsi pencarian atau MSN.";
      return;
    }

    btn.disabled = true;
    btn.innerText = "⏳ Sedang Berjalan...";

    // 1. Eksekusi Pencarian Web Bing
    if (isSearchActive) {
      const pool = getAccountPool();
      const { query, current, total } = getNextKeyword(pool);
      const searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;

      status.innerHTML = `
        <b>[1/2] Pencarian Bing:</b><br>
        <i>"${query}"</i><br>
        <small>Index: ${current}/${total}</small>
      `;

      // Jika opsi MSN aktif, buka pencarian di tab baru lalu lanjut baca artikel
      if (isMSNActive) {
        window.open(searchUrl, '_blank');
        const delay = getRandomDelay();
        await sleep(delay);
      } else {
        // Jika hanya pencarian web, langsung redirect
        setTimeout(() => { window.location.href = searchUrl; }, 1500);
        return;
      }
    }

    // 2. Eksekusi Baca Artikel MSN
    if (isMSNActive) {
      status.innerHTML = `<b>[2/2] Memuat 10 Artikel MSN...</b>`;
      const articles = await fetchMSNArticles();

      for (let i = 0; i < articles.length; i++) {
        const articleUrl = articles[i];
        status.innerHTML = `
          <b>[2/2] Membaca Artikel MSN (${i + 1}/${articles.length}):</b><br>
          <a href="${articleUrl}" target="_blank" style="color:#38bdf8;">Buka Artikel #${i + 1}</a>
        `;
        
        window.open(articleUrl, '_blank');
        const dwellTime = Math.floor(Math.random() * (7000 - 4000 + 1)) + 4000;
        await sleep(dwellTime);
      }
    }

    status.innerHTML = "<b style='color:#4ade80;'>✅ Selesai! Semua tugas berhasil dijalankan.</b>";
    btn.disabled = false;
    btn.innerText = "Mulai Otomasi";
  };
})();
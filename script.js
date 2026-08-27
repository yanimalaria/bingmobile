// script.js - BING ELITE ENGINE CONTROLLER
(function () {
  const accountList = [
    "01_PUCUK", "02_BAMBANG", "03_SELBONG", "04_ISTIGHFAR", "05_RISAVIA", 
    "06_DIKA", "07_B217AN", "08_VERONICA", "09_SIME", "10_AURORA", 
    "11_TRESNO", "12_KEYSHA", "13_SARONAH", "14_RANIA", "15_MASTESS", 
    "16_MIRA", "17_LUNA", "18_DIRVINA", "19_CHOI", "20_LEE", 
    "21_BELLA", "22_SOFFEL", "23_MEDISTI", "24_BRIANA", "25_OSPIA", 
    "26_BONDIA", "27_BIRDIVA", "28_NATASHA", "29_GODZILLA", "30_BENTO", 
    "31_BOB", "32_ALUMNI", "33_TUBAGUS", "34_DUBLIN", "35_JIKRAB", 
    "36_YALDELDA", "37_KUSNIRO", "38_JANA", "39_ULANA", "40_JENDAM", 
    "41_ADRIAN", "42_TIBAUT", "43_TISSA", "44_UDIN", "45_MANUEL", 
    "46_BASTIAN", "47_NOUNA", "48_YUVINDRA", "49_JULLIET", "50_VELOPE", 
    "51_OCHI", "52_JESSIVA", "53_ALPHA", "54_BRAVO", "55_CHARLIE",
    "56_DELTA", "57_ECHO", "58_FOXTROT", "59_GOLF", "60_HOTEL",
    "61_INDIA", "62_JULIETT", "63_KILO", "64_LIMA", "65_MIKE",
    "66_NOVEMBER", "67_OSCAR", "68_PAPA", "69_QUEBEC", "70_ROMEO",
    "71_SIERRA", "72_TANGO", "73_UNIFORM", "74_VICTOR", "75_WHISKEY",
    "76_XRAY", "77_YANKEE", "78_ZULU", "79_TITAN", "80_PHOENIX",
    "81_ORION", "82_DRACO", "83_PEGASUS", "84_CENTAUR", "85_HERCULES",
    "86_ATLAS", "87_NEPTUNE", "88_TRITON", "89_VULCAN", "90_APOLLO",
    "91_ARTEMIS", "92_ATHENA", "93_HERMES", "94_ARES", "95_HEPHAESTUS",
    "96_CRONOS", "97_HYPERION", "98_NEXUS", "99_VORTEX", "100_ZENITH"
  ];

  // Baca Parameter URL ?acc=
  const urlParams = new URLSearchParams(window.location.search);
  let accNum = parseInt(urlParams.get('acc')) || 1;
  if (accNum < 1) accNum = 1;
  if (accNum > 100) accNum = 100;

  const currentAccName = accountList[accNum - 1];
  const ACCOUNT_KEY = `AKUN_${currentAccName}`;
  const accountDisplayName = `AKUN ${currentAccName.replace('_', ' ')}`;

  // Warna Aksen Dinamis Berdasarkan Akun
  const hue = Math.floor(((accNum - 1) * 137.5) % 360);
  const accentColor = `hsl(${hue}, 85%, 55%)`;
  document.documentElement.style.setProperty('--accent', accentColor);
  document.documentElement.style.setProperty('--header-bg', `linear-gradient(180deg, ${accentColor}22 0%, #000000 100%)`);

  let cB = 0, cM = 0, isBingActive = false, isMsnActive = false, isPaused = false, activeWin = null;
  let activeTimer = null;
  let liveMsnArticles = [];

  function getMasterData() {
    return window.SEARCH_DATABASE || window.DATABASE_80K || [];
  }

  function initDailyTarget() {
    const todayStr = new Date().toISOString().split('T')[0];
    const savedDate = localStorage.getItem('bing_target_date_' + ACCOUNT_KEY);
    let targetSearch;

    if (savedDate !== todayStr) {
      targetSearch = Math.floor(Math.random() * 9) + 22; 
      localStorage.setItem('bing_target_date_' + ACCOUNT_KEY, todayStr);
      localStorage.setItem('bing_daily_target_' + ACCOUNT_KEY, targetSearch);
    } else {
      targetSearch = parseInt(localStorage.getItem('bing_daily_target_' + ACCOUNT_KEY)) || 25;
    }

    document.getElementById('tgtB').value = targetSearch;
    document.getElementById('totalB').innerText = targetSearch;
  }

  function loadEngineData() {
    const rawDB = getMasterData();
    if (rawDB.length > 0) {
      addLog("SUCCESS: MASTER DATABASE CONNECTED (" + rawDB.length.toLocaleString() + " TOPICS)");
    } else { 
      addLog("ERROR: DATABASE TIDAK TERDETEKSI. PASTIKAN data.js SATU FOLDER!"); 
    }
  }

  function getUnusedQuery() {
    const rawDB = getMasterData();
    if (rawDB.length === 0) return "fundamental concepts of academic research methodology";

    const chunkSize = Math.floor(rawDB.length / 100);
    const startIdx = (accNum - 1) * chunkSize;
    const maxOffset = (accNum === 100) ? (rawDB.length - startIdx) : chunkSize;

    const pointerKey = 'bing_cursor_idx_' + ACCOUNT_KEY;
    let currentOffset = parseInt(localStorage.getItem(pointerKey)) || 0;

    if (currentOffset >= maxOffset) {
      currentOffset = 0;
    }

    const targetIndex = startIdx + currentOffset;
    const selectedQuery = rawDB[targetIndex] || "advancements in modern technological systems";
    localStorage.setItem(pointerKey, currentOffset + 1);

    return selectedQuery;
  }

  async function fetchLiveMSN() {
    const rssFeedUrl = "https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fassets.msn.com%2Fcontent%2Ffeed%2Fv1%2Fid-id%2Fnews%2Frss";
    try {
      const res = await fetch(rssFeedUrl);
      const data = await res.json();
      if (data.status === "ok" && data.items && data.items.length > 0) {
        let links = data.items.map(i => i.link);
        for (let i = links.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [links[i], links[j]] = [links[j], links[i]];
        }
        liveMsnArticles = links;
        return;
      }
    } catch (e) {
      console.warn("Gagal RSS MSN, menggunakan fallback:", e.message);
    }
    liveMsnArticles = [
      "https://www.msn.com/id-id/news",
      "https://www.msn.com/id-id/otomotif",
      "https://www.msn.com/id-id/keuangan"
    ];
  }

  function generateCVID() {
    let chars = '0123456789abcdef';
    let res = '';
    for (let i = 0; i < 32; i++) res += chars.charAt(Math.floor(Math.random() * chars.length));
    return res;
  }

  function addLog(msg) { 
    const container = document.getElementById('logContainer'); 
    if(!container) return; 
    const entry = document.createElement('div'); 
    entry.className = 'log-entry'; 
    const time = new Date().toLocaleTimeString('id-ID', { hour12: false }); 
    entry.innerHTML = '<span class="log-time">['+time+']</span> ' + msg; 
    container.appendChild(entry); 
    container.scrollTop = container.scrollHeight; 
  }

  function notify(msg, isError = false) { 
    const el = document.getElementById('eliteNotify'); 
    document.getElementById('ntMsg').innerText = msg; 
    el.className = isError ? 'error show' : 'show'; 
    setTimeout(() => { el.className = ''; }, 3000); 
  }

  window.resetApp = function () { 
    if(activeTimer) clearInterval(activeTimer);
    if(activeWin) try { activeWin.close(); } catch(e){}
    cB = 0; cM = 0; isBingActive = false; isMsnActive = false; isPaused = false; 
    document.getElementById('btnStart').style.display = 'block'; 
    document.getElementById('runningBtns').style.display = 'none'; 
    document.getElementById('finishedBtns').style.display = 'none'; 
    document.getElementById('finalNote').style.display = 'none'; 
    document.querySelectorAll('.content input').forEach(el => el.disabled = false); 
    document.getElementById('secM').classList.remove('active-card'); 
    document.getElementById('secB').classList.remove('active-card'); 
    document.getElementById('doneM').innerText = '00'; 
    document.getElementById('doneB').innerText = '00'; 
    document.getElementById('fillM').style.width = '0%'; 
    document.getElementById('fillB').style.width = '0%'; 
    document.getElementById('msgM').innerText = 'Off'; 
    document.getElementById('msgB').innerText = 'Standby'; 
  };
  
  window.launch = async function () { 
    if(!document.getElementById('onB').checked && !document.getElementById('onM').checked) return; 
    document.getElementById('btnStart').style.display = 'none'; 
    document.getElementById('runningBtns').style.display = 'grid'; 
    document.querySelectorAll('.content input').forEach(el => el.disabled = true); 
    document.getElementById('totalB').innerText = document.getElementById('tgtB').value; 
    document.getElementById('totalM').innerText = document.getElementById('tgtM').value; 
    addLog(`OPERATIONS STARTED FOR ${accountDisplayName}`); 
    
    if (document.getElementById('onM').checked) { 
      isMsnActive = true; 
      document.getElementById('secM').classList.add('active-card'); 
      await fetchLiveMSN();
      runMsn(); 
    } else if (document.getElementById('onB').checked) { 
      isBingActive = true; 
      document.getElementById('secB').classList.add('active-card'); 
      runBing(); 
    } 
  };

  function runMsn() { 
    if (isPaused || !isMsnActive) return; 
    const tgt = parseInt(document.getElementById('tgtM').value); 
    const vMin = parseInt(document.getElementById('vMinM').value) || 8; 
    const vMax = parseInt(document.getElementById('vMaxM').value) || 16; 
    const vSec = Math.floor(Math.random() * (vMax - vMin + 1)) + vMin;
    const targetDuration = vSec * 1000;
    
    const url = liveMsnArticles[cM % liveMsnArticles.length] || "https://www.msn.com";
    document.getElementById('msgM').innerText = "READING MSN: " + vSec + "S"; 
    activeWin = window.open(url, '_blank');
    
    const startTime = Date.now();
    if (activeTimer) clearInterval(activeTimer);
    activeTimer = setInterval(() => {
      if (Date.now() - startTime >= targetDuration) {
        clearInterval(activeTimer);
        activeTimer = null;
        try { if (activeWin && !activeWin.closed) activeWin.close(); } catch(e){}
        
        cM++; 
        document.getElementById('doneM').innerText = cM.toString().padStart(2, '0'); 
        document.getElementById('fillM').style.width = (cM/tgt*100) + "%"; 
        
        if (cM < tgt) { 
          document.getElementById('msgM').innerText = "RESTING: 2S";
          setTimeout(() => { runMsn(); }, 2000); 
        } else { 
          isMsnActive = false; 
          document.getElementById('secM').classList.remove('active-card'); 
          if(document.getElementById('onB').checked) { 
            setTimeout(() => { isBingActive = true; document.getElementById('secB').classList.add('active-card'); runBing(); }, 2000); 
          } else finishAll(); 
        }
      }
    }, 500);
  }

  function runBing() { 
    if (isPaused || !isBingActive) return; 
    const tgt = parseInt(document.getElementById('tgtB').value); 
    const vMin = parseInt(document.getElementById('vMinB').value) || 8; 
    const vMax = parseInt(document.getElementById('vMaxB').value) || 15; 
    const vSec = Math.floor(Math.random() * (vMax - vMin + 1)) + vMin; 
    const targetDuration = vSec * 1000;
    
    const q = getUnusedQuery(); 
    document.getElementById('msgB').innerText = "SEARCHING BING: " + vSec + "S"; 
    addLog("BING SEARCH: '" + q + "' [" + (cB+1) + "/" + tgt + "] (WAIT " + vSec + "S)"); 
    
    const bingUrl = "https://www.bing.com/search?q=" + encodeURIComponent(q) + "&qs=n&form=QBRE&cvid=" + generateCVID(); 
    activeWin = window.open(bingUrl, '_blank');
    
    const startTime = Date.now();
    if (activeTimer) clearInterval(activeTimer);
    activeTimer = setInterval(() => {
      if (Date.now() - startTime >= targetDuration) {
        clearInterval(activeTimer);
        activeTimer = null;
        try { if (activeWin && !activeWin.closed) activeWin.close(); } catch(e){}
        
        cB++; 
        document.getElementById('doneB').innerText = cB.toString().padStart(2, '0'); 
        document.getElementById('fillB').style.width = (cB/tgt*100) + "%"; 
        
        if (cB < tgt) { 
          document.getElementById('msgB').innerText = "RESTING: 2S";
          setTimeout(() => { runBing(); }, 2000); 
        } else { 
          isBingActive = false; 
          document.getElementById('secB').classList.remove('active-card'); 
          finishAll(); 
        }
      }
    }, 500);
  }

  function finishAll() { 
    document.getElementById('finalNote').style.display = 'block'; 
    document.getElementById('runningBtns').style.display = 'none'; 
    document.getElementById('finishedBtns').style.display = 'grid'; 
    addLog("SYSTEM: ALL MISSIONS ACCOMPLISHED"); 
  }

  window.togglePause = function () { 
    isPaused = !isPaused; 
    document.getElementById('btnPause').innerText = isPaused ? "RESUME" : "HOLD"; 
    if (!isPaused) { 
      if (isMsnActive) runMsn(); 
      else if (isBingActive) runBing(); 
    } else { 
      if(activeTimer) clearInterval(activeTimer); 
    } 
  };

  window.exportLogToTXT = function () {
    const container = document.getElementById('logContainer');
    if (!container) return;
    let logText = "=== SYSTEM ACTIVITY LOG - " + ACCOUNT_KEY + " ===\n";
    logText += "Generated Date: " + new Date().toLocaleString('id-ID') + "\n";
    logText += "--------------------------------------------------\n\n";
    const entries = container.querySelectorAll('.log-entry');
    entries.forEach(entry => { logText += entry.innerText + "\n"; });
    const blob = new Blob([logText], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    link.href = URL.createObjectURL(blob);
    link.download = "LOG_" + ACCOUNT_KEY + "_" + dateStr + ".txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog("SYSTEM: LOG EXPORTED TO TXT FILE");
  };

  window.onload = () => { 
    document.getElementById('modeName').innerText = `${accountDisplayName} ENGINE`;
    initDailyTarget();
    loadEngineData(); 
    notify(`${accountDisplayName} READY - STANDBY`);
  };
})();

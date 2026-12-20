// ==========================================
// 1. FORCE BUTTONS TO BE CLICKABLE (CSS FIX)
// ==========================================
const btnFixStyle = document.createElement("style");
btnFixStyle.textContent = `
  button, .nav-btn, .s-btn, .s-tab, .s-card-btn, .game-card, .card, .music-btn {
    cursor: pointer !important;
    pointer-events: auto !important;
    position: relative;
    z-index: 10;
  }
  #settings-modal:not(.open) {
    display: none !important;
    pointer-events: none !important;
  }
  #settings-modal.open {
    display: flex !important;
    pointer-events: auto !important;
    z-index: 10000 !important;
  }
`;
document.head.appendChild(btnFixStyle);

// ==========================================
// 2. UNIVERSAL CLICK HANDLER FOR ALL BUTTONS
// ==========================================
document.addEventListener("click", (e) => {
  // --- Top Navigation Tabs (Home / Movies / TV) ---
  const tabBtn = e.target.closest(".nav-btn[data-tab]");
  if (tabBtn) {
    document.querySelectorAll(".nav-btn[data-tab]").forEach(b => b.classList.remove("active"));
    tabBtn.classList.add("active");

    const target = tabBtn.getAttribute("data-tab");
    const searchSec = document.getElementById("search-section");
    const moviesSec = document.getElementById("movies-section");
    const tvSec = document.getElementById("tv-section");

    if (searchSec) searchSec.classList.remove("active");
    if (moviesSec && tvSec) {
      if (target === "all") {
        moviesSec.classList.add("active");
        tvSec.classList.add("active");
      } else if (target === "movies") {
        moviesSec.classList.add("active");
        tvSec.classList.remove("active");
      } else if (target === "tv") {
        moviesSec.classList.remove("active");
        tvSec.classList.add("active");
      }
    }
    return;
  }

  // --- Open Settings Modal Button ---
  if (e.target.closest("#open-settings-btn")) {
    const modal = document.getElementById("settings-modal");
    if (modal) modal.classList.add("open");
    return;
  }

  // --- Close Settings Modal Button ---
  if (e.target.closest("#s-close-btn") || e.target.closest("#close-settings-btn")) {
    const modal = document.getElementById("settings-modal");
    if (modal) modal.classList.remove("open");
    return;
  }

  // --- Settings Sub-Tabs (Wallpaper / Cloaking / Shortcuts / About) ---
  const sTab = e.target.closest(".s-tab[data-panel]");
  if (sTab) {
    document.querySelectorAll(".s-tab[data-panel]").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".s-panel").forEach(p => p.classList.remove("active"));
    sTab.classList.add("active");
    const panel = document.getElementById(sTab.getAttribute("data-panel"));
    if (panel) panel.classList.add("active");
    return;
  }

  // --- about:blank Launcher Button ---
  if (e.target.closest("#about-blank-btn")) {
    const win = window.open("about:blank", "_blank");
    if (!win) {
      alert("Pop-up blocked! Allow pop-ups in your browser to use about:blank.");
      return;
    }
    win.document.title = document.title;
    const icon = document.getElementById("dynamic-favicon");
    if (icon) {
      const newIcon = win.document.createElement("link");
      newIcon.rel = "icon";
      newIcon.href = icon.href;
      win.document.head.appendChild(newIcon);
    }
    const iframe = win.document.createElement("iframe");
    iframe.src = window.location.href;
    iframe.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:none;";
    win.document.body.style.margin = "0";
    win.document.body.appendChild(iframe);
    return;
  }

  // --- Search Button ---
  if (e.target.closest("#search-btn") && typeof searchTitles === "function") {
    searchTitles();
    return;
  }
});


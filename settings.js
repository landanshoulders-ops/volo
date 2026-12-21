// ==========================================
// 1. CLOAK PRESETS & COLOR THEMES
// ==========================================
const CLOAK_PRESETS = [
  {
    id: "default",
    name: "Default (StudyChase)",
    title: "StudyChase | Social Studies Math Language Arts Science PE Spanish French & More",
    icon: "data:image/svg+xml,<svg xmlns='http://w3.org' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📚</text></svg>"
  },
  {
    id: "classroom",
    name: "Google Classroom",
    title: "Home - Classroom",
    icon: "https://gstatic.com"
  },
  {
    id: "drive",
    name: "Google Drive",
    title: "My Drive - Google Drive",
    icon: "https://gstatic.com"
  },
  {
    id: "docs",
    name: "Google Docs",
    title: "Google Docs",
    icon: "https://gstatic.com"
  },
  {
    id: "desmos",
    name: "Desmos Graphing",
    title: "Desmos | Graphing Calculator",
    icon: "https://desmos.com"
  },
  {
    id: "clever",
    name: "Clever Portal",
    title: "Clever | Portal",
    icon: "https://clever.com"
  }
];

const COLOR_THEMES = [
  { name: "VOLO Emerald", mode: "dark", bg: "#0d0d0f", accent: "#16A085" },
  { name: "Midnight Blue", mode: "dark", bg: "#0b132b", accent: "#3a86ff" },
  { name: "Deep Purple", mode: "dark", bg: "#160c28", accent: "#9b5de5" },
  { name: "Crimson Dark", mode: "dark", bg: "#1a090d", accent: "#e63946" },
  { name: "Clean Daylight", mode: "light", bg: "#f4f4f6", accent: "#16A085" },
  { name: "Sky Light", mode: "light", bg: "#eef5ff", accent: "#2563eb" }
];

// ==========================================
// 2. INJECT SETTINGS & LIGHT/DARK MODE CSS
// ==========================================
const settingsStyle = document.createElement("style");
settingsStyle.textContent = `
  /* Light Mode Overrides across all pages */
  body.light-mode {
    background-color: #f4f4f6 !important;
    color: #18181b !important;
  }
  body.light-mode header,
  body.light-mode #music-bar,
  body.light-mode .s-box {
    background: rgba(255, 255, 255, 0.92) !important;
    border-color: #d4d4d8 !important;
    color: #18181b !important;
  }
  body.light-mode .nav-btn,
  body.light-mode .card,
  body.light-mode .game-card,
  body.light-mode .server-card,
  body.light-mode .fav-card,
  body.light-mode .test-box,
  body.light-mode #live-clock,
  body.light-mode #search-input,
  body.light-mode #game-search,
  body.light-mode #music-search,
  body.light-mode #track-select,
  body.light-mode .music-btn {
    background: #ffffff !important;
    border-color: #d4d4d8 !important;
    color: #18181b !important;
  }
  body.light-mode .nav-btn:hover,
  body.light-mode .nav-btn.active,
  body.light-mode .music-btn:hover {
    background: var(--accent, #16A085) !important;
    border-color: var(--accent, #16A085) !important;
    color: #ffffff !important;
  }
  body.light-mode .s-row,
  body.light-mode .s-card-btn,
  body.light-mode .s-tab {
    background: #e4e4e7 !important;
    border-color: #d4d4d8 !important;
    color: #18181b !important;
  }
  body.light-mode .s-tab.active,
  body.light-mode .s-card-btn.selected {
    background: var(--accent, #16A085) !important;
    color: #ffffff !important;
  }
  body.light-mode .s-row label,
  body.light-mode .hero-clock {
    color: #18181b !important;
  }

  /* Settings Modal Styles */
  #settings-modal {
    display: none; position: fixed; inset: 0;
    background: rgba(0, 0, 0, 0.8); z-index: 10000;
    align-items: center; justify-content: center; padding: 16px;
  }
  #settings-modal.open { display: flex !important; }
  .s-box {
    background: #181818; border: 1px solid #333; border-radius: 12px;
    width: 100%; max-width: 540px; max-height: 85vh; overflow-y: auto;
    color: #fff; font-family: sans-serif; padding: 20px;
  }
  .s-header {
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1px solid #2b2b2b; padding-bottom: 10px; margin-bottom: 14px;
  }
  .s-header h3 { margin: 0; color: var(--accent, #16A085); }
  .s-close { background: none; border: none; color: #aaa; font-size: 20px; cursor: pointer; }
  .s-tabs { display: flex; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
  .s-tab {
    background: #242424; border: 1px solid #383838; color: #ccc;
    padding: 7px 12px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 13px;
  }
  .s-tab.active { background: var(--accent, #16A085); border-color: var(--accent, #16A085); color: #fff; }
  .s-panel { display: none; }
  .s-panel.active { display: block; }
  .s-row {
    display: flex; justify-content: space-between; align-items: center;
    background: #222; padding: 10px 12px; border-radius: 6px; margin-bottom: 10px; gap: 10px;
  }
  .s-row label { font-size: 13px; color: #ddd; }
  .s-input {
    background: #141414; border: 1px solid #444; color: #fff;
    padding: 7px 10px; border-radius: 5px; font-size: 13px; width: 100%;
  }
  .s-btn {
    background: var(--accent, #16A085); border: none; color: #fff;
    padding: 8px 12px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 13px;
    white-space: nowrap;
  }
  .s-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 8px; }
  .s-card-btn {
    display: flex; align-items: center; gap: 8px; background: #222;
    border: 1px solid #3a3a3a; color: #fff; padding: 9px; border-radius: 6px;
    cursor: pointer; font-size: 13px; text-align: left;
  }
  .s-card-btn.selected, .s-card-btn:hover { border-color: var(--accent, #16A085); background: #2a2a2a; }
  .s-card-btn img { width: 18px; height: 18px; object-fit: contain; }
  .swatch { width: 16px; height: 16px; border-radius: 50%; display: inline-block; border: 1px solid #666; }
`;
document.head.appendChild(settingsStyle);

// ==========================================
// 3. BUILD SETTINGS MODAL HTML
// ==========================================
const modalWrap = document.createElement("div");
modalWrap.id = "settings-modal";
modalWrap.innerHTML = `
  <div class="s-box">
    <div class="s-header">
      <h3>⚙️ VOLO Settings</h3>
      <button type="button" class="s-close" id="s-close-btn">✕</button>
    </div>

    <div class="s-tabs">
      <button type="button" class="s-tab active" data-panel="panel-wallpaper">🎨 Appearance</button>
      <button type="button" class="s-tab" data-panel="panel-cloaking">🕵️ Cloaking</button>
      <button type="button" class="s-tab" data-panel="panel-shortcuts">⌨️ Shortcuts</button>
      <button type="button" class="s-tab" data-panel="panel-about">ℹ️ About</button>
    </div>

    <!-- 1. APPEARANCE (LIGHT/DARK + ACCENT + WALLPAPER) -->
    <div id="panel-wallpaper" class="s-panel active">
      <div class="s-row">
        <label><strong>Light / Dark Mode</strong><br><span style="font-size:11px;color:#888;">Switch between dark and light interface</span></label>
        <button type="button" class="s-btn" id="toggle-mode-btn">🌙 Dark Mode</button>
      </div>

      <div class="s-row">
        <label><strong>Custom Accent Color</strong><br><span style="font-size:11px;color:#888;">Changes buttons, highlights, and logo color</span></label>
        <div style="display:flex;align-items:center;gap:8px;">
          <input type="color" id="custom-accent-color" value="#16A085" style="cursor:pointer;height:32px;width:46px;border:none;background:none;">
          <button type="button" class="s-btn" id="apply-accent-btn">Set Accent</button>
        </div>
      </div>

      <div class="s-row">
        <label><strong>Custom Background Color</strong></label>
        <div style="display:flex;align-items:center;gap:8px;">
          <input type="color" id="custom-bg-color" value="#0d0d0f" style="cursor:pointer;height:32px;width:46px;border:none;background:none;">
          <button type="button" class="s-btn" id="apply-color-btn">Set BG</button>
        </div>
      </div>

      <p style="font-size:13px;color:#aaa;margin:12px 0 6px;">Quick Color Presets:</p>
      <div class="s-grid" id="theme-list"></div>

      <p style="font-size:13px;color:#aaa;margin:14px 0 6px;">Custom Wallpaper Image URL:</p>
      <div class="s-row">
        <input type="text" class="s-input" id="custom-wall-url" placeholder="https://example.com">
        <button type="button" class="s-btn" id="apply-wall-btn">Apply</button>
      </div>
      <button type="button" class="s-tab" id="clear-wall-btn" style="width:100%;margin-top:4px;">Remove Wallpaper Image</button>
    </div>

    <!-- 2. CLOAKING -->
    <div id="panel-cloaking" class="s-panel">
      <div class="s-row">
        <label><strong>Auto about:blank Cloak</strong><br><span style="font-size:11px;color:#888;">Automatically open site in about:blank on load</span></label>
        <input type="checkbox" id="toggle-autoblank" style="width:18px;height:18px;cursor:pointer;">
      </div>

      <div class="s-row">
        <label><strong>Cloak When Tab Is Inactive</strong><br><span style="font-size:11px;color:#888;">Show chosen cloak icon & title when you switch tabs</span></label>
        <input type="checkbox" id="toggle-offtab" style="width:18px;height:18px;cursor:pointer;">
      </div>

      <p style="font-size:13px;color:#aaa;margin:12px 0 6px;">Select Tab Cloak:</p>
      <div class="s-grid" id="cloak-list"></div>
    </div>

    <!-- 3. SHORTCUTS -->
    <div id="panel-shortcuts" class="s-panel">
      <div class="s-row">
        <label><strong>Panic Key</strong> (instant redirect)</label>
        <input type="text" class="s-input" id="panic-key-input" maxlength="1" style="width:55px;text-align:center;" placeholder="\`">
      </div>
      <div class="s-row">
        <label><strong>Panic Redirect URL</strong></label>

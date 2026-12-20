// ==========================================
// 1. CLOAK PRESETS & WALLPAPER THEMES
// ==========================================
const CLOAK_PRESETS = [
  {
    id: "default",
    name: "Default (Stream Hub)",
    title: "Stream Hub",
    icon: "data:image/svg+xml,<svg xmlns='http://w3.org' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎬</text></svg>"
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
  { name: "Default Dark", bg: "#111111", accent: "#16A085" },
  { name: "Midnight Blue", bg: "#0b132b", accent: "#3a86ff" },
  { name: "Deep Purple", bg: "#160c28", accent: "#9b5de5" },
  { name: "Crimson Dark", bg: "#1a090d", accent: "#e63946" },
  { name: "Emerald Forest", bg: "#081c15", accent: "#2d6a4f" },
  { name: "Cyber Amber", bg: "#14110f", accent: "#f77f00" }
];

// ==========================================
// 2. INJECT SETTINGS MODAL STYLES & HTML
// ==========================================
const settingsStyle = document.createElement("style");
settingsStyle.textContent = `
  #settings-modal {
    display: none; position: fixed; inset: 0;
    background: rgba(0, 0, 0, 0.8); z-index: 10000;
    align-items: center; justify-content: center; padding: 16px;
  }
  #settings-modal.open { display: flex; }
  .s-box {
    background: #181818; border: 1px solid #333; border-radius: 10px;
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

const modalWrap = document.createElement("div");
modalWrap.id = "settings-modal";
modalWrap.innerHTML = `
  <div class="s-box">
    <div class="s-header">
      <h3>⚙️ Settings</h3>
      <button type="button" class="s-close" id="s-close-btn">✕</button>
    </div>

    <div class="s-tabs">
      <button type="button" class="s-tab active" data-panel="panel-wallpaper">🎨 Wallpaper</button>
      <button type="button" class="s-tab" data-panel="panel-cloaking">🕵️ Cloaking</button>
      <button type="button" class="s-tab" data-panel="panel-shortcuts">⌨️ Shortcuts</button>
      <button type="button" class="s-tab" data-panel="panel-about">ℹ️ About</button>
    </div>

    <!-- 1. WALLPAPER PANEL -->
    <div id="panel-wallpaper" class="s-panel active">
      <p style="font-size:13px;color:#bbb;margin-top:0;">Preset Color Themes:</p>
      <div class="s-grid" id="theme-list"></div>

      <p style="font-size:13px;color:#bbb;margin:14px 0 6px;">Custom Background Color:</p>
      <div class="s-row">
        <input type="color" id="custom-bg-color" value="#111111" style="cursor:pointer;height:32px;width:60px;border:none;background:none;">
        <button type="button" class="s-btn" id="apply-color-btn">Apply Color</button>
      </div>

      <p style="font-size:13px;color:#bbb;margin:14px 0 6px;">Custom Wallpaper Image URL:</p>
      <div class="s-row">
        <input type="text" class="s-input" id="custom-wall-url" placeholder="https://example.com">
        <button type="button" class="s-btn" id="apply-wall-btn">Apply</button>
      </div>
      <button type="button" class="s-tab" id="clear-wall-btn" style="width:100%;margin-top:4px;">Remove Wallpaper Image</button>
    </div>

    <!-- 2. CLOAKING PANEL -->
    <div id="panel-cloaking" class="s-panel">
      <div class="s-row">
        <label><strong>Auto about:blank Cloak</strong><br><span style="font-size:11px;color:#999;">Automatically open site in about:blank on load</span></label>
        <input type="checkbox" id="toggle-autoblank" style="width:18px;height:18px;cursor:pointer;">
      </div>

      <div class="s-row">
        <label><strong>Cloak When Tab Is Inactive</strong><br><span style="font-size:11px;color:#999;">Show chosen cloak icon & title when you switch tabs</span></label>
        <input type="checkbox" id="toggle-offtab" style="width:18px;height:18px;cursor:pointer;">
      </div>

      <p style="font-size:13px;color:#bbb;margin:12px 0 6px;">Select Tab Cloak:</p>
      <div class="s-grid" id="cloak-list"></div>
    </div>

    <!-- 3. SHORTCUTS PANEL -->
    <div id="panel-shortcuts" class="s-panel">
      <div class="s-row">
        <label><strong>Panic Key</strong> (instant redirect)</label>
        <input type="text" class="s-input" id="panic-key-input" maxlength="1" style="width:55px;text-align:center;" placeholder="\`">
      </div>
      <div class="s-row">
        <label><strong>Panic Redirect URL</strong></label>
        <input type="text" class="s-input" id="panic-url-input" style="max-width:240px;" value="https://google.com">
      </div>
      <button type="button" class="s-btn" id="save-panic-btn" style="width:100%;margin-bottom:14px;">Save Panic Shortcut</button>

      <div style="font-size:12px;color:#aaa;line-height:1.7;background:#222;padding:10px;border-radius:6px;">
        <strong>Built-in Keyboard Shortcuts:</strong><br>
        • <b>/</b> — Focus Movie/TV Search Bar<br>
        • <b>Esc</b> — Close Settings Menu<br>
        • <b>Panic Key</b> — Immediately leave page to Panic URL
      </div>
    </div>

    <!-- 4. ABOUT PANEL -->
    <div id="panel-about" class="s-panel">
      <div style="font-size:13px;color:#ccc;line-height:1.6;background:#222;padding:14px;border-radius:6px;">
        <h4 style="margin:0 0 8px;color:var(--accent,#16A085);">Stream Hub v2.0</h4>
        <p style="margin:0 0 10px;">Multi-server movie & TV streaming hub powered by TMDB metadata, integrated music player, and tab cloaking tools.</p>
        <button type="button" class="s-tab" id="reset-all-btn" style="background:#7f1d1d;border-color:#991b1b;color:#fff;">Reset All Settings</button>
      </div>
    </div>
  </div>
`;
document.body.appendChild(modalWrap);

// ==========================================
// 3. CORE FUNCTIONS (WALLPAPER, CLOAK, PANIC)
// ==========================================
function setFaviconAndTitle(title, iconUrl) {
  document.title = title;
  let link = document.getElementById("dynamic-favicon") || document.querySelector("link[rel*='icon']");
  const newLink = document.createElement("link");
  newLink.id = "dynamic-favicon";
  newLink.rel = "icon";
  newLink.href = iconUrl;
  if (link) link.replaceWith(newLink);
  else document.head.appendChild(newLink);
}

function getSelectedCloak() {
  const id = localStorage.getItem("selectedCloak") || "default";
  return CLOAK_PRESETS.find(c => c.id === id) || CLOAK_PRESETS[0];
}

function updateCloakDisplay() {
  const offTabOnly = localStorage.getItem("cloakOffTab") === "true";
  const chosen = getSelectedCloak();
  const def = CLOAK_PRESETS[0];

  if (offTabOnly) {
    // Only show cloak when tab is hidden/unfocused
    if (document.hidden) setFaviconAndTitle(chosen.title, chosen.icon);
    else setFaviconAndTitle(def.title, def.icon);
  } else {
    // Always show chosen cloak
    setFaviconAndTitle(chosen.title, chosen.icon);
  }

  document.querySelectorAll("#cloak-list .s-card-btn").forEach(b => {
    b.classList.toggle("selected", b.dataset.cloak === chosen.id);
  });
}

function applyWallpaper() {
  const bg = localStorage.getItem("themeBg") || "#111111";
  const accent = localStorage.getItem("themeAccent") || "#16A085";
  const wallImg = localStorage.getItem("wallImage") || "";



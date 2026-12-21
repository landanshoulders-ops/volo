// ==========================================
// 1. AUTO-SAVE WHEN PLAYING MOVIES OR TV
// ==========================================
(function recordWatchHistory() {
  const path = window.location.pathname.toLowerCase();
  const isMovie = path.includes("movies.html");
  const isTv = path.includes("tv.html");
  if (!isMovie && !isTv) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) return;

  const s = params.get("s") || 1;
  const e = params.get("e") || 1;
  const rawTitle = params.get("title") || (isMovie ? `Movie #${id}` : `TV Show #${id}`);
  const subtitle = isMovie ? "Movie" : `Season ${s} • Episode ${e}`;
  const url = `${isMovie ? "movies.html" : "tv.html"}${window.location.search}`;

  let history = JSON.parse(localStorage.getItem("volo_continue_watching") || "[]");

  // Remove duplicate of the same show/movie so the latest episode moves to the front
  history = history.filter(item => !(item.id === id && item.type === (isMovie ? "movie" : "tv")));

  history.unshift({
    id,
    type: isMovie ? "movie" : "tv",
    title: rawTitle,
    subtitle,
    url,
    updatedAt: Date.now()
  });

  // Keep only the 10 most recent items
  localStorage.setItem("volo_continue_watching", JSON.stringify(history.slice(0, 10)));
})();

// ==========================================
// 2. AUTO-INJECT & RENDER CONTINUE WATCHING
// ==========================================
function renderContinueWatching() {
  const homeHero = document.querySelector(".home-hero") || document.getElementById("home-view");
  if (!homeHero) return;

  let container = document.getElementById("continue-watching-wrap");

  // Automatically create and attach the section if it doesn't exist yet
  if (!container) {
    container = document.createElement("div");
    container.id = "continue-watching-wrap";
    container.style.cssText = "display:none; margin-top: 38px; text-align: left;";
    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:16px;border-left:4px solid var(--accent, #16A085);padding-left:10px;">
          ⏯ Continue Watching
        </h3>
        <button type="button" id="clear-cw-btn" class="nav-btn" style="padding:4px 10px;font-size:12px;">
          Clear
        </button>
      </div>
      <div id="continue-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;"></div>
    `;
    homeHero.appendChild(container);

    document.getElementById("clear-cw-btn").onclick = () => {
      localStorage.removeItem("volo_continue_watching");
      renderContinueWatching();
    };
  }

  const grid = document.getElementById("continue-grid");
  const history = JSON.parse(localStorage.getItem("volo_continue_watching") || "[]");

  if (history.length === 0) {
    container.style.display = "none";
    return;
  }

  container.style.display = "block";
  grid.innerHTML = "";

  history.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.cssText = "padding: 12px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; text-align: left;";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:start;gap:6px;">
        <a href="${item.url}" style="text-decoration:none;color:inherit;flex:1;">
          <div style="font-size:14px;font-weight:bold;margin-bottom:3px;">▶ ${item.title}</div>
          <div style="font-size:12px;color:#a1a1aa;">${item.subtitle}</div>
        </a>
        <button type="button" data-remove-cw="${index}" title="Remove" style="background:none;border:none;color:#71717a;cursor:pointer;font-size:14px;">✕</button>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll("[data-remove-cw]").forEach(btn => {
    btn.onclick = () => {
      history.splice(parseInt(btn.dataset.removeCw, 10), 1);
      localStorage.setItem("volo_continue_watching", JSON.stringify(history));
      renderContinueWatching();
    };
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderContinueWatching);
} else {
  renderContinueWatching();
}

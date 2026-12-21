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
  // Use passed title if available, otherwise fallback to ID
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
// 2. RENDER CONTINUE WATCHING BAR ON HOME
// ==========================================
function renderContinueWatching() {
  const container = document.getElementById("continue-watching-wrap");
  const grid = document.getElementById("continue-grid");
  if (!container || !grid) return;

  const history = JSON.parse(localStorage.getItem("volo_continue_watching") || "[]");
  if (history.length === 0) {
    container.style.display = "none";
    return;
  }

  container.style.display = "block";
  grid.innerHTML = "";

  history.forEach((item, index) => {
    const card = document.createElement("div");
    card.style.cssText = `
      background: #18181b; border: 1px solid #27272a; border-radius: 10px;
      padding: 12px; display: flex; flex-direction: column; justify-content: space-between;
      gap: 8px; text-align: left; position: relative;
    `;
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

document.addEventListener("DOMContentLoaded", renderContinueWatching);

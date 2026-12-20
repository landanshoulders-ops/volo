let ALL_ITEMS = [...MEDIA_ITEMS]; // Combines servers.js items + thousands of fetched games
let currentCategory = "all";
let visibleLimit = 48;

/* ================= BULK GAME FEED LOADER ================= */
async function loadBulkGames() {
  try {
    // Fetches a live catalog of HTML5/browser-ready games via CORS-friendly JSON feed
    const response = await fetch("https://gamemonetize.com");
    const gamesData = await response.json();

    const formattedGames = gamesData.map((g, index) => ({
      id: 10000 + index,
      title: g.title,
      year: g.category || "HTML5",
      category: "games",
      poster: g.thumb,
      servers: [
        { name: "Server 1 (Primary)", url: g.url },
        { name: "Server 2 (Backup)", url: g.url }
      ]
    }));

    ALL_ITEMS = [...ALL_ITEMS, ...formattedGames];
    renderCards();
  } catch (err) {
    console.warn("External game feed unavailable, loading local catalog only:", err);
  }
}

/* ================= CATEGORY & PAGINATED GRID ================= */
function setCategory(cat, btn) {
  currentCategory = cat;
  document.querySelectorAll(".nav-group button:not(.accent-btn)").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderCards(true);
}

function renderCards(resetLimit = true) {
  if (resetLimit) visibleLimit = 48;

  const query = document.getElementById("searchInput").value.toLowerCase().trim();
  const grid = document.getElementById("mediaGrid");
  grid.innerHTML = "";

  const filtered = ALL_ITEMS.filter(item => {
    const matchesCat = currentCategory === "all" || item.category === currentCategory;
    const matchesSearch = item.title.toLowerCase().includes(query) || String(item.year).toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;">No results found for "${query}".</p>`;
    return;
  }

  // Render 48 cards at a time so thousands of games never lag the browser
  const slice = filtered.slice(0, visibleLimit);

  slice.forEach(item => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img class="poster" src="${item.poster}" alt="${item.title}" loading="lazy" />
      <div class="card-body">
        <div>
          <div class="meta"><span class="tag">${item.category}</span><span>${item.year}</span></div>
          <div class="card-title">${item.title}</div>
        </div>
        <button class="watch-btn" onclick="openPlayer(${item.id})">▶ ${item.category === "games" ? "Play Now" : "Watch Now"}</button>
      </div>
    `;
    grid.appendChild(card);
  });

  // Load More button for remaining items
  if (filtered.length > visibleLimit) {
    const moreBtn = document.createElement("button");
    moreBtn.className = "accent-btn";
    moreBtn.style.cssText = "grid-column: 1 / -1; margin: 16px auto; padding: 12px 28px;";
    moreBtn.textContent = `Load More (${filtered.length - visibleLimit} remaining)`;
    moreBtn.onclick = () => {
      visibleLimit += 48;
      renderCards(false);
    };
    grid.appendChild(moreBtn);
  }
}

/* ================= WATCH / PLAY MODAL & 6-SERVER SWITCHER ================= */
function openPlayer(itemId) {
  const item = ALL_ITEMS.find(m => m.id === itemId);
  if (!item) return;

  document.getElementById("playerTitle").textContent = item.title;
  const serverBar = document.getElementById("serverBar");
  serverBar.innerHTML = `<span class="server-label">Servers:</span>`;

  item.servers.forEach((srv, index) => {
    const btn = document.createElement("button");
    btn.className = "server-btn" + (index === 0 ? " active" : "");
    btn.textContent = srv.name;
    btn.onclick = () => {
      document.querySelectorAll(".server-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("videoFrame").src = srv.url;
    };
    serverBar.appendChild(btn);
  });

  document.getElementById("videoFrame").src = item.servers[0].url;
  toggleModal("playerModal", true);
}

function closePlayer() {
  document.getElementById("videoFrame").src = "";
  toggleModal("playerModal", false);
}

/* ================= TAB CLOAK PRESETS ================= */
const CLOAK_PRESETS = [
  { name: "StudyChase", title: "StudyChase - Social Studies Math Science Language Arts Spanish French & More", domain: "khanacademy.org" },
  { name: "Clever", title: "Clever | Portal", domain: "clever.com" },
  { name: "Google", title: "Google", domain: "google.com" },
  { name: "McGraw Hill", title: "McGraw Hill", domain: "mheducation.com" },
  { name: "IXL", title: "IXL | Math, Language Arts, Science, Social Studies, and Spanish", domain: "ixl.com" },
  { name: "Flocabulary", title: "Flocabulary - Educational Hip-Hop", domain: "flocabulary.com" },
  { name: "Google Docs", title: "Google Docs", domain: "https://google.com" },
  { name: "Google Drive", title: "My Drive - Google Drive", domain: "https://google.com" },
  { name: "Canvas", title: "Dashboard", domain: "instructure.com" },
  { name: "Wikipedia", title: "Wikipedia", domain: "wikipedia.org" }
];

function getFavicon(domain) {
  return `https://google.com{domain}&sz=64`;
}

const presetList = document.getElementById("presetList");
CLOAK_PRESETS.forEach(p => {
  const btn = document.createElement("button");
  btn.className = "preset-item";
  btn.innerHTML = `<img src="${getFavicon(p.domain)}" alt=""><span>${p.name}</span>`;
  btn.onclick = () => {
    document.title = p.title;
    document.getElementById("favicon").href = getFavicon(p.domain);
    localStorage.setItem("volo_cloak", JSON.stringify(p));
    toggleModal("cloakModal", false);
  };
  presetList.appendChild(btn);
});

const savedCloak = JSON.parse(localStorage.getItem("volo_cloak") || "null");
if (savedCloak) {
  document.title = savedCloak.title;
  document.getElementById("favicon").href = getFavicon(savedCloak.domain);
}

function toggleModal(id, show) {
  document.getElementById(id).classList.toggle("open", show);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "`") window.location.replace("https://google.com");
});

// Render your local catalog immediately, then fetch bulk games in the background
renderCards();
loadBulkGames();


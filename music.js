const musicStyle = document.createElement("style");
musicStyle.textContent = `
  #music-card {
    background: #18181b;
    border: 1px solid #27272a;
    border-radius: 12px;
    color: #fff;
    font-family: sans-serif;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .music-top-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  #music-search {
    flex: 1;
    min-width: 180px;
    background: #111;
    border: 1px solid #3f3f46;
    color: #fff;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 14px;
  }
  .music-btn {
    background: #262626;
    border: 1px solid #444;
    color: #fff;
    padding: 10px 14px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
  }
  .music-btn:hover {
    background: var(--accent, #16A085);
    border-color: var(--accent, #16A085);
  }
  /* Now Playing Cover + Info */
  .now-playing-box {
    display: flex;
    align-items: center;
    gap: 16px;
    background: #121215;
    border: 1px solid #27272a;
    padding: 14px;
    border-radius: 10px;
    flex-wrap: wrap;
  }
  #now-playing-cover {
    width: 96px;
    height: 96px;
    border-radius: 8px;
    object-fit: cover;
    background: #222;
    flex-shrink: 0;
  }
  .now-playing-meta {
    flex: 1;
    min-width: 180px;
  }
  #now-playing-title {
    font-size: 16px;
    font-weight: bold;
    margin: 0 0 4px;
    color: #fff;
  }
  #now-playing-artist {
    font-size: 13px;
    color: #a1a1aa;
    margin: 0;
  }
  .music-controls-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .music-progress {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
  }
  #music-seek, #music-vol {
    accent-color: var(--accent, #16A085);
    cursor: pointer;
  }
  #music-seek { flex: 1; }
  #music-vol { width: 90px; }
  #music-status { font-size: 12px; color: #a1a1aa; }

  /* Clickable Cover Grid */
  .music-cover-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(135px, 1fr));
    gap: 12px;
    margin-top: 8px;
  }
  .music-cover-item {
    background: #121215;
    border: 1px solid #27272a;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.2s, border-color 0.2s;
  }
  .music-cover-item:hover, .music-cover-item.active {
    transform: translateY(-3px);
    border-color: var(--accent, #16A085);
  }
  .music-cover-item img {
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
    display: block;
    background: #222;
  }
  .music-cover-info {
    padding: 8px;
  }
  .music-cover-title {
    font-size: 12px;
    font-weight: bold;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .music-cover-author {
    font-size: 11px;
    color: #a1a1aa;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-top: 2px;
  }
`;
document.head.appendChild(musicStyle);

const mount = document.getElementById("top-music-mount");
if (mount) {
  const DEFAULT_COVER = "data:image/svg+xml,<svg xmlns='http://w3.org' viewBox='0 0 100 100'><rect width='100' height='100' fill='%2318181b'/><text x='50' y='62' font-size='48' text-anchor='middle'>🎵</text></svg>";

  const musicCard = document.createElement("div");
  musicCard.id = "music-card";
  musicCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <h2 style="margin:0;border-left:4px solid var(--accent,#16A085);padding-left:10px;">🎵 VOLO Music</h2>
      <span id="music-status">Connecting to Invidious...</span>
    </div>

    <div class="music-top-row">
      <input type="text" id="music-search" placeholder="Search songs, artists, or albums...">
      <button type="button" class="music-btn" id="music-search-btn">Search</button>
    </div>

    <!-- Active Track Cover + Controls -->
    <div class="now-playing-box">
      <img id="now-playing-cover" src="${DEFAULT_COVER}" alt="Album Cover">
      <div class="now-playing-meta">
        <div id="now-playing-title">Select a track to play</div>
        <div id="now-playing-artist">Invidious Audio</div>
      </div>
    </div>

    <div class="music-progress">
      <span id="current-time">0:00</span>
      <input type="range" id="music-seek" value="0" min="0" max="100">
      <span id="total-time">0:00</span>
    </div>

    <div class="music-controls-row">
      <button type="button" class="music-btn" id="prev-track">⏮ Prev</button>
      <button type="button" class="music-btn" id="play-pause" style="padding:10px 22px;">▶ Play</button>
      <button type="button" class="music-btn" id="next-track">Next ⏭</button>
      <span style="margin-left:10px;">🔊</span>
      <input type="range" id="music-vol" min="0" max="1" step="0.05" value="0.5">
    </div>

    <!-- Search Results Cover Grid -->
    <div id="music-cover-grid" class="music-cover-grid"></div>
  `;
  mount.appendChild(musicCard);

  const INVIDIOUS_INSTANCES = [
    "https://" + "inv.nadeko.net",
    "https://" + "invidious.nerdvpn.de",
    "https://" + "yewtu.be",
    "https://" + "https://privacyredirect.com"
  ];

  const audio = new Audio();
  let activeInstance = INVIDIOUS_INSTANCES[0];
  let playlist = [];
  let trackIndex = 0;

  const playBtn = document.getElementById("play-pause");
  const coverImg = document.getElementById("now-playing-cover");
  const titleEl = document.getElementById("now-playing-title");
  const artistEl = document.getElementById("now-playing-artist");
  const coverGrid = document.getElementById("music-cover-grid");
  const seekEl = document.getElementById("music-seek");
  const curTimeEl = document.getElementById("current-time");
  const totTimeEl = document.getElementById("total-time");
  const statusEl = document.getElementById("music-status");

  async function fetchFromInvidious(path) {
    for (const host of INVIDIOUS_INSTANCES) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(host + path, { signal: controller.signal });
        clearTimeout(timer);
        if (res.ok) {
          activeInstance = host;
          statusEl.textContent = "Server: " + host.replace("https://", "");
          return await res.json();
        }
      } catch (e) {}
    }
    throw new Error("All Invidious instances busy");
  }

  function renderCoverGrid() {
    coverGrid.innerHTML = "";
    playlist.forEach((track, i) => {
      const card = document.createElement("div");
      card.className = "music-cover-item" + (i === trackIndex ? " active" : "");
      card.innerHTML = `
        <img src="${track.cover}" alt="${track.title}" loading="lazy" onerror="this.src='${DEFAULT_COVER}'">
        <div class="music-cover-info">
          <div class="music-cover-title">${track.title}</div>
          <div class="music-cover-author">${track.author}</div>
        </div>
      `;
      card.onclick = () => loadTrack(i, true);
      coverGrid.appendChild(card);
    });
  }

  async function searchInvidious(query = "lofi hip hop radio") {
    statusEl.textContent = "Searching Invidious...";
    try {
      const results = await fetchFromInvidious("/api/v1/search?q=" + encodeURIComponent(query) + "&type=video");
      playlist = (results || []).slice(0, 16).map(v => {
        // Grab high-quality thumbnail from Invidious API or fallback to instance thumbnail proxy
        const thumbObj = (v.videoThumbnails || []).find(t => t.quality === "high" || t.quality === "medium") || (v.videoThumbnails || [])[0];
        const coverUrl = thumbObj ? thumbObj.url : (activeInstance + "/vi/" + v.videoId + "/hqdefault.jpg");

        return {
          id: v.videoId,
          title: v.title,
          author: v.author || "Unknown Artist",
          cover: coverUrl
        };
      });

      renderCoverGrid();
      if (playlist.length > 0) loadTrack(0, query !== "lofi hip hop radio");
    } catch (err) {
      statusEl.textContent = "Invidious API unreachable — try again";
    }
  }

  async function loadTrack(index, autoPlay = false) {
    if (playlist.length === 0) return;
    trackIndex = (index + playlist.length) % playlist.length;
    const track = playlist[trackIndex];

    // Update Now Playing Cover & Text immediately
    coverImg.src = track.cover;
    coverImg.onerror = () => { coverImg.src = DEFAULT_COVER; };
    titleEl.textContent = track.title;
    artistEl.textContent = track.author;
    renderCoverGrid();

    statusEl.textContent = "Fetching audio stream...";

    try {
      const data = await fetchFromInvidious("/api/v1/videos/" + track.id);
      const audioFormats = (data.adaptiveFormats || []).filter(f => f.type && f.type.startsWith("audio/"));
      const bestAudio = audioFormats.find(f => f.container === "m4a") || audioFormats[0];

      if (bestAudio && bestAudio.url) {
        audio.src = bestAudio.url;
      } else {
        audio.src = activeInstance + "/latest_version?id=" + track.id + "&itag=140&local=true";
      }

      if (autoPlay) {
        await audio.play();
        playBtn.textContent = "⏸ Pause";
      } else {
        playBtn.textContent = "▶ Play";
      }
    } catch (err) {
      statusEl.textContent = "Stream blocked on this track — click another cover";
      playBtn.textContent = "▶ Play";
    }
  }

  playBtn.onclick = () => {
    if (!audio.src && playlist.length > 0) {
      loadTrack(trackIndex, true);
      return;
    }
    if (audio.paused) {
      audio.play();
      playBtn.textContent = "⏸ Pause";
    } else {
      audio.pause();
      playBtn.textContent = "▶ Play";
    }
  };

  document.getElementById("prev-track").onclick = () => loadTrack(trackIndex - 1, true);
  document.getElementById("next-track").onclick = () => loadTrack(trackIndex + 1, true);
  audio.onended = () => loadTrack(trackIndex + 1, true);


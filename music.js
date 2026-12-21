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
  #track-select {
    width: 100%;
    background: #111;
    color: var(--accent, #16A085);
    border: 1px solid #3f3f46;
    padding: 10px;
    border-radius: 8px;
    font-weight: bold;
    font-size: 14px;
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
`;
document.head.appendChild(musicStyle);

const mount = document.getElementById("top-music-mount");
if (mount) {
  const musicCard = document.createElement("div");
  musicCard.id = "music-card";
  musicCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <h2 style="margin:0;border-left:4px solid var(--accent,#16A085);padding-left:10px;">🎵 VOLO Music (Invidious)</h2>
      <span id="music-status">Connecting to Invidious...</span>
    </div>
    <div class="music-top-row">
      <input type="text" id="music-search" placeholder="Search songs, artists, or albums on Invidious...">
      <button type="button" class="music-btn" id="music-search-btn">Search</button>
    </div>
    <select id="track-select"><option>Loading music...</option></select>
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
  `;
  mount.appendChild(musicCard);

  // Public Invidious API instances (automatically rotates if one is down)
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
  const trackSelect = document.getElementById("track-select");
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
      } catch (e) {
        // Try next instance
      }
    }
    throw new Error("All Invidious instances busy");
  }

  async function searchInvidious(query = "lofi hip hop radio") {
    statusEl.textContent = "Searching Invidious...";
    try {
      const results = await fetchFromInvidious("/api/v1/search?q=" + encodeURIComponent(query) + "&type=video");
      playlist = (results || []).slice(0, 25).map(v => ({
        id: v.videoId,
        title: v.title + " — " + (v.author || "Unknown")
      }));

      trackSelect.innerHTML = "";
      playlist.forEach((track, i) => {
        const opt = document.createElement("option");
        opt.value = i;
        opt.textContent = track.title;
        trackSelect.appendChild(opt);
      });

      if (playlist.length > 0) loadTrack(0, query !== "lofi hip hop radio");
    } catch (err) {
      statusEl.textContent = "Invidious API unreachable — try again";
      trackSelect.innerHTML = "<option>No tracks loaded</option>";
    }
  }

  async function loadTrack(index, autoPlay = false) {
    if (playlist.length === 0) return;
    trackIndex = (index + playlist.length) % playlist.length;
    const track = playlist[trackIndex];
    trackSelect.value = trackIndex;
    statusEl.textContent = "Fetching audio stream...";

    try {
      // Fetch direct audio-only stream from Invidious video endpoint
      const data = await fetchFromInvidious("/api/v1/videos/" + track.id);
      const audioFormats = (data.adaptiveFormats || []).filter(f => f.type && f.type.startsWith("audio/"));
      // Pick highest bitrate M4A/MP4 audio for best browser compatibility
      const bestAudio = audioFormats.find(f => f.container === "m4a") || audioFormats[0];

      if (bestAudio && bestAudio.url) {
        audio.src = bestAudio.url;
      } else {
        // Fallback to Invidious local proxy stream
        audio.src = activeInstance + "/latest_version?id=" + track.id + "&itag=140&local=true";
      }

      if (autoPlay) {
        await audio.play();
        playBtn.textContent = "⏸ Pause";
      } else {
        playBtn.textContent = "▶ Play";
      }
    } catch (err) {
      statusEl.textContent = "Stream blocked on this track — try Next";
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
  trackSelect.onchange = () => loadTrack(parseInt(trackSelect.value, 10), true);
  audio.onended = () => loadTrack(trackIndex + 1, true);

  document.getElementById("music-search-btn").onclick = () => {
    const q = document.getElementById("music-search").value.trim();
    if (q) searchInvidious(q);
  };
  document.getElementById("music-search").onkeypress = (e) => {
    if (e.key === "Enter") document.getElementById("music-search-btn").click();
  };

  audio.ontimeupdate = () => {
    const fmt = s => isNaN(s) ? "0:00" : Math.floor(s / 60) + ":" + Math.floor(s % 60).toString().padStart(2, "0");
    curTimeEl.textContent = fmt(audio.currentTime);
    totTimeEl.textContent = fmt(audio.duration);
    if (audio.duration) seekEl.value = (audio.currentTime / audio.duration) * 100;
  };
  seekEl.oninput = () => {
    if (audio.duration) audio.currentTime = (seekEl.value / 100) * audio.duration;
  };
  document.getElementById("music-vol").oninput = e => {
    audio.volume = e.target.value;
  };

  audio.volume = 0.5;
  searchInvidious();
}

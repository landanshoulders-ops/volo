const musicStyle = document.createElement("style");
musicStyle.textContent = `
  body { padding-bottom: 80px !important; }
  #music-bar {
    position: fixed; bottom: 0; left: 0; width: 100%;
    background: #181818; border-top: 1px solid #333; color: #fff;
    font-family: sans-serif; font-size: 13px;
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 16px; box-sizing: border-box; z-index: 9999; gap: 10px; flex-wrap: wrap;
  }
  .music-group { display: flex; align-items: center; gap: 6px; }
  .music-btn {
    background: #262626; border: 1px solid #444; color: #fff;
    padding: 6px 10px; border-radius: 4px; cursor: pointer;
  }
  .music-btn:hover { background: #16A085; border-color: #16A085; }
  #music-search {
    background: #262626; border: 1px solid #444; color: #fff;
    padding: 6px 8px; border-radius: 4px; width: 150px;
  }
  #track-select {
    background: #262626; color: #16A085; border: 1px solid #444;
    padding: 6px; border-radius: 4px; font-weight: bold; max-width: 200px;
  }
  .music-progress { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 160px; max-width: 360px; }
  #music-seek, #music-vol { accent-color: #16A085; cursor: pointer; }
  #music-seek { flex: 1; }
  #music-vol { width: 65px; }
`;
document.head.appendChild(musicStyle);

const musicBar = document.createElement("div");
musicBar.id = "music-bar";
musicBar.innerHTML = `
  <div class="music-group">
    <button class="music-btn" id="prev-track">⏮</button>
    <button class="music-btn" id="play-pause">▶</button>
    <button class="music-btn" id="next-track">⏭</button>
    <select id="track-select"><option>Loading tracks...</option></select>
  </div>
  <div class="music-group">
    <input type="text" id="music-search" placeholder="Search 1000s of songs...">
    <button class="music-btn" id="music-search-btn">🔍</button>
  </div>
  <div class="music-progress">
    <span id="current-time">0:00</span>
    <input type="range" id="music-seek" value="0" min="0" max="100">
    <span id="total-time">0:00</span>
  </div>
  <div class="music-group">
    <span>🔊</span>
    <input type="range" id="music-vol" min="0" max="1" step="0.05" value="0.5">
  </div>
`;
document.body.appendChild(musicBar);

const audio = new Audio();
const HOST = "https://audius.co";
let playlist = [];
let trackIndex = 0;

const playBtn = document.getElementById("play-pause");
const trackSelect = document.getElementById("track-select");
const seekEl = document.getElementById("music-seek");
const curTimeEl = document.getElementById("current-time");
const totTimeEl = document.getElementById("total-time");

async function fetchSongs(query = "") {
  const endpoint = query
    ? `${HOST}/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=StreamHub`
    : `${HOST}/v1/tracks/trending?app_name=StreamHub`;

  const res = await fetch(endpoint);
  const json = await res.json();

  playlist = json.data.map(t => ({
    title: `${t.title} - ${t.user.name}`,
    src: `${HOST}/v1/tracks/${t.id}/stream?app_name=StreamHub`
  }));

  trackSelect.innerHTML = "";
  playlist.forEach((track, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = track.title;
    trackSelect.appendChild(opt);
  });

  if (playlist.length > 0) loadTrack(0, !!query);
}

function loadTrack(index, autoPlay = false) {
  trackIndex = (index + playlist.length) % playlist.length;
  audio.src = playlist[trackIndex].src;
  trackSelect.value = trackIndex;
  if (autoPlay) {
    audio.play();
    playBtn.textContent = "⏸";
  } else {
    playBtn.textContent = "▶";
  }
}

playBtn.onclick = () => {
  if (audio.paused) { audio.play(); playBtn.textContent = "⏸"; }
  else { audio.pause(); playBtn.textContent = "▶"; }
};

document.getElementById("prev-track").onclick = () => loadTrack(trackIndex - 1, true);
document.getElementById("next-track").onclick = () => loadTrack(trackIndex + 1, true);
trackSelect.onchange = () => loadTrack(parseInt(trackSelect.value, 10), true);
audio.onended = () => loadTrack(trackIndex + 1, true);

document.getElementById("music-search-btn").onclick = () => {
  const q = document.getElementById("music-search").value.trim();
  if (q) fetchSongs(q);
};
document.getElementById("music-search").onkeypress = (e) => {
  if (e.key === "Enter") document.getElementById("music-search-btn").click();
};

audio.ontimeupdate = () => {
  const fmt = s => isNaN(s) ? "0:00" : `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`;
  curTimeEl.textContent = fmt(audio.currentTime);
  totTimeEl.textContent = fmt(audio.duration);
  if (audio.duration) seekEl.value = (audio.currentTime / audio.duration) * 100;
};
seekEl.oninput = () => { if (audio.duration) audio.currentTime = (seekEl.value / 100) * audio.duration; };
document.getElementById("music-vol").oninput = e => { audio.volume = e.target.value; };

audio.volume = 0.5;
fetchSongs();


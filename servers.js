// Inject styling for server buttons, status dots, and active state
const style = document.createElement("style");
style.textContent = `
  .server-btn {
    margin: 4px;
    padding: 8px 14px;
    cursor: pointer;
    border: 1px solid #444;
    border-radius: 6px;
    background-color: #1c1c1c;
    color: #fff;
    font-family: sans-serif;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: background-color 0.2s, border-color 0.2s;
  }
  .server-btn:hover {
    background-color: #2b2b2b;
  }
  .server-btn.active {
    background-color: var(--accent, #16A085);
    border-color: var(--accent, #16A085);
    font-weight: bold;
  }
  .srv-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #888;
    display: inline-block;
  }
  .srv-dot.online { background: #2ecc71; box-shadow: 0 0 6px #2ecc71; }
  .srv-dot.offline { background: #e74c3c; }
  #server-status-msg {
    font-family: sans-serif;
    font-size: 13px;
    color: #aaa;
    margin: 0 0 8px 4px;
  }
`;
document.head.appendChild(style);

// List of primary (VidFast) + 6 backup servers
const SERVERS = [
  {
    name: "Server 1 (VidFast)",
    domain: "https://vidfast.vc",
    movie: (id) => `https://vidfast.vc{id}`,
    tv: (id, s, e) => `https://vidfast.vc{id}/${s}/${e}`
  },
  {
    name: "Server 2 (VidLink)",
    domain: "https://vidlink.pro",
    movie: (id) => `https://vidlink.pro{id}`,
    tv: (id, s, e) => `https://vidlink.pro{id}/${s}/${e}`
  },
  {
    name: "Server 3 (VidSrc.to)",
    domain: "https://vidsrc.to",
    movie: (id) => `https://vidsrc.to{id}`,
    tv: (id, s, e) => `https://vidsrc.to{id}/${s}/${e}`
  },
  {
    name: "Server 4 (VidSrc.cc)",
    domain: "https://vidsrc.cc",
    movie: (id) => `https://vidsrc.cc{id}`,
    tv: (id, s, e) => `https://vidsrc.cc{id}/${s}/${e}`
  },
  {
    name: "Server 5 (VidSrc.pm)",
    domain: "https://vidsrc.pm",
    movie: (id) => `https://vidsrc.pm{id}`,
    tv: (id, s, e) => `https://vidsrc.pm{id}/${s}/${e}`
  },
  {
    name: "Server 6 (2Embed)",
    domain: "https://2embed.cc",
    movie: (id) => `https://2embed.cc{id}`,
    tv: (id, s, e) => `https://2embed.cc{id}&s=${s}&e=${e}`
  },
  {
    name: "Server 7 (AutoEmbed)",
    domain: "https://autoembed.cc",
    movie: (id) => `https://autoembed.cc{id}`,
    tv: (id, s, e) => `https://autoembed.cc{id}/${s}/${e}`
  }
];

async function checkServerReachable(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(url, { mode: "no-cors", cache: "no-store", signal: controller.signal });
    clearTimeout(timer);
    return true;
  } catch (err) {
    clearTimeout(timer);
    return false;
  }
}

async function initPlayer(type) {
  const params = new URLSearchParams(window.location.search);
  const tmdbId = params.get("id");
  const season = params.get("s") || 1;
  const episode = params.get("e") || 1;

  const btnContainer = document.getElementById("server-buttons");
  const iframe = document.getElementById("video-player");

  if (!tmdbId) {
    btnContainer.innerHTML = "<p style='color:#f66;'>Missing TMDB ID in URL (e.g., ?id=550)</p>";
    return;
  }

  btnContainer.innerHTML = `<div id="server-status-msg">Testing servers for this title...</div>`;
  const statusMsg = document.getElementById("server-status-msg");

  let firstWorkingSelected = false;

  SERVERS.forEach(async (server, index) => {
    const embedUrl = type === "movie"
      ? server.movie(tmdbId)
      : server.tv(tmdbId, season, episode);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "server-btn";
    btn.innerHTML = `<span class="srv-dot"></span><span>${server.name}</span>`;

    btn.onclick = () => {
      document.querySelectorAll(".server-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      iframe.src = embedUrl;
      statusMsg.textContent = `Playing on ${server.name}`;
    };

    btnContainer.appendChild(btn);

    // Load Server 1 immediately while testing all servers in the background
    if (index === 0) {
      btn.classList.add("active");
      iframe.src = embedUrl;
    }

    // Test if the server responds
    const dot = btn.querySelector(".srv-dot");
    const isUp = await checkServerReachable(server.domain);

    if (isUp) {
      dot.classList.add("online");
      // If Server 1 was down and this is the first working backup, auto-switch to it
      if (!firstWorkingSelected) {
        firstWorkingSelected = true;
        if (index !== 0 && !document.querySelector(".server-btn.active .srv-dot.online")) {
          document.querySelectorAll(".server-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          iframe.src = embedUrl;
          statusMsg.textContent = `Auto-switched to working server: ${server.name}`;
        } else {
          statusMsg.textContent = `Ready — Green dot = online, Red dot = offline`;
        }
      }
    } else {
      dot.classList.add("offline");
    }
  });
}

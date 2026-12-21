const style = document.createElement("style");
style.textContent = `
  .server-btn {
    margin: 4px;
    padding: 8px 14px;
    cursor: pointer;
    border: 1px solid #3f3f46;
    border-radius: 8px;
    background-color: #18181b;
    color: #fff;
    font-family: sans-serif;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: background-color 0.2s, border-color 0.2s;
  }
  .server-btn:hover {
    background-color: #27272a;
  }
  .server-btn.active {
    background-color: var(--accent, #16A085);
    border-color: var(--accent, #16A085);
    font-weight: bold;
  }
`;
document.head.appendChild(style);

const SERVERS = [
  {
    name: "Server 1 (VidFast)",
    movie: (id) => "https://vidfast.vc" + id,
    tv: (id, s, e) => "https://vidfast.vc" + id + "/" + s + "/" + e
  },
  {
    name: "Server 2 (VidLink)",
    movie: (id) => "https://vidlink.pro" + id,
    tv: (id, s, e) => "https://vidlink.pro" + id + "/" + s + "/" + e
  },
  {
    name: "Server 3 (VidSrc.to)",
    movie: (id) => "https://vidsrc.to" + id,
    tv: (id, s, e) => "https://vidsrc.to" + id + "/" + s + "/" + e
  },
  {
    name: "Server 4 (VidSrc.cc)",
    movie: (id) => "https://vidsrc.cc" + id,
    tv: (id, s, e) => "https://vidsrc.cc" + id + "/" + s + "/" + e
  },
  {
    name: "Server 5 (VidSrc.pm)",
    movie: (id) => "https://vidsrc.pm" + id,
    tv: (id, s, e) => "https://vidsrc.pm" + id + "/" + s + "/" + e
  },
  {
    name: "Server 6 (2Embed)",
    movie: (id) => "https://2embed.cc" + id,
    tv: (id, s, e) => "https://2embed.cc" + id + "&s=" + s + "&e=" + e
  },
  {
    name: "Server 7 (AutoEmbed)",
    movie: (id) => "https://autoembed.cc" + id,
    tv: (id, s, e) => "https://autoembed.cc" + id + "/" + s + "/" + e
  }
];

function initPlayer(type) {
  const params = new URLSearchParams(window.location.search);
  const tmdbId = params.get("id");
  const season = params.get("s") || 1;
  const episode = params.get("e") || 1;

  const btnContainer = document.getElementById("server-buttons");
  const iframe = document.getElementById("video-player");

  if (!tmdbId) {
    btnContainer.innerHTML = "<p style='color:#f66;'>Missing TMDB ID in URL.</p>";
    return;
  }

  btnContainer.innerHTML = "";

  SERVERS.forEach((server, index) => {
    const url = type === "movie"
      ? server.movie(tmdbId)
      : server.tv(tmdbId, season, episode);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = server.name;
    btn.className = "server-btn";

    btn.onclick = () => {
      document.querySelectorAll(".server-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      iframe.src = url;
    };

    btnContainer.appendChild(btn);

    if (index === 0) {
      btn.classList.add("active");
      iframe.src = url;
    }
  });
}

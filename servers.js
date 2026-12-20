// List of primary (VidFast) + 6 backup servers
const SERVERS = [
  {
    name: "Server 1 (VidFast)",
    movie: (id) => `https://vidfast.vc{id}`,
    tv: (id, s, e) => `https://vidfast.vc{id}/${s}/${e}`
  },
  {
    name: "Server 2 (VidLink)",
    movie: (id) => `https://vidlink.pro{id}`,
    tv: (id, s, e) => `https://vidlink.pro{id}/${s}/${e}`
  },
  {
    name: "Server 3 (VidSrc.to)",
    movie: (id) => `https://vidsrc.to{id}`,
    tv: (id, s, e) => `https://vidsrc.to{id}/${s}/${e}`
  },
  {
    name: "Server 4 (VidSrc.cc)",
    movie: (id) => `https://vidsrc.cc{id}`,
    tv: (id, s, e) => `https://vidsrc.cc{id}/${s}/${e}`
  },
  {
    name: "Server 5 (VidSrc.pm)",
    movie: (id) => `https://vidsrc.pm{id}`,
    tv: (id, s, e) => `https://vidsrc.pm{id}/${s}/${e}`
  },
  {
    name: "Server 6 (2Embed)",
    movie: (id) => `https://2embed.cc{id}`,
    tv: (id, s, e) => `https://2embed.cc{id}&s=${s}&e=${e}`
  },
  {
    name: "Server 7 (AutoEmbed)",
    movie: (id) => `https://autoembed.cc{id}`,
    tv: (id, s, e) => `https://autoembed.cc{id}/${s}/${e}`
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
    btnContainer.innerHTML = "<p>Missing TMDB ID in URL (e.g., ?id=550)</p>";
    return;
  }

  SERVERS.forEach((server, index) => {
    const url = type === "movie" 
      ? server.movie(tmdbId) 
      : server.tv(tmdbId, season, episode);

    const btn = document.createElement("button");
    btn.textContent = server.name;
    btn.style.margin = "4px";
    btn.style.padding = "8px 12px";
    btn.style.cursor = "pointer";

    btn.onclick = () => {
      iframe.src = url;
    };

    btnContainer.appendChild(btn);

    // Load Server 1 (VidFast) by default
    if (index === 0) {
      iframe.src = url;
    }
  });
}


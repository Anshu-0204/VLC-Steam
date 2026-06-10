// ============================================================
//  APP LOGIC
// ============================================================

let currentUser = "";

// --- Persistence (localStorage) ---
function savedUser() {
  return localStorage.getItem("vlc_user") || "";
}
function saveUser(name) {
  localStorage.setItem("vlc_user", name);
}
function clearUser() {
  localStorage.removeItem("vlc_user");
}

// --- Auto-login on page load ---
window.addEventListener("DOMContentLoaded", () => {
  const stored = savedUser();
  if (stored) {
    currentUser = stored;
    goToLibrary();
  }
});

// --- Device detection ---
function isDesktop() {
  return !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

// --- Helpers ---
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => {
    s.classList.remove("active");
    s.classList.add("fade-out");
  });
  const el = document.getElementById(id);
  el.classList.remove("fade-out");
  el.classList.add("active");
}

function isTiya(name) {
  return name.replace(/\s+/g, "").toLowerCase() === "tiya";
}

// --- Name check ---
function checkName() {
  const raw = document.getElementById("nameInput").value.trim();
  if (!raw) return;
  currentUser = raw;

  saveUser(raw);

  if (isTiya(raw)) {
    spawnHearts();
    showScreen("screen-tiya");
    // Animate welcome card entrance
    setTimeout(() => {
      document.getElementById("welcomeCard").classList.add("card-in");
    }, 100);
  } else {
    document.getElementById("genericName").textContent = raw;
    showScreen("screen-generic");
  }
}

document.getElementById("nameInput").addEventListener("keydown", e => {
  if (e.key === "Enter") checkName();
});

// --- Hearts animation ---
function spawnHearts() {
  const container = document.getElementById("hearts");
  container.innerHTML = "";
  const symbols = ["💕", "🌸", "💖", "✨", "🌷", "💗", "🥰", "💝"];
  for (let i = 0; i < 18; i++) {
    const h = document.createElement("span");
    h.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    h.className = "heart";
    h.style.left = Math.random() * 100 + "vw";
    h.style.animationDelay = Math.random() * 3 + "s";
    h.style.fontSize = (14 + Math.random() * 22) + "px";
    h.style.animationDuration = (4 + Math.random() * 4) + "s";
    container.appendChild(h);
  }
}

// --- Navigate to library ---
function goToLibrary() {
  buildLibrary();
  showScreen("screen-library");
}

function goBack() {
  clearUser();
  currentUser = "";
  showScreen("screen-name");
  document.getElementById("nameInput").value = "";
}

// --- Build library grid ---
function buildLibrary() {
  const greeting = document.getElementById("libGreeting");
  if (isTiya(currentUser)) {
    greeting.innerHTML = `<span class="greet-emoji">🌸</span> Hey Tiya, what are we watching today? 💕`;
  } else {
    greeting.innerHTML = `<span class="greet-emoji">👋</span> Welcome back, ${currentUser}!`;
  }

  const grid = document.getElementById("seriesGrid");
  grid.innerHTML = "";

  seriesData.forEach((series, i) => {
    const card = document.createElement("div");
    card.className = "series-card";
    card.style.setProperty("--card-gradient", series.gradient);
    card.style.animationDelay = (i * 0.1) + "s";
    card.innerHTML = `
      <div class="card-thumb" style="background: ${series.gradient}">
        <span class="card-emoji">${series.emoji}</span>
        <div class="card-shine"></div>
      </div>
      <div class="card-info">
        <h3 class="card-name">${series.name}</h3>
        <p class="card-desc">${series.description}</p>
        <span class="card-eps">${series.episodes.length} episode${series.episodes.length !== 1 ? "s" : ""}</span>
      </div>
    `;
    card.addEventListener("click", () => openSeries(series));
    grid.appendChild(card);
  });
}

// --- Open series episode list ---
function openSeries(series) {
  document.getElementById("epTitle").textContent = series.name;
  const banner = document.getElementById("epBanner");
  banner.style.background = series.gradient;
  banner.innerHTML = `<span style="font-size:64px">${series.emoji}</span><h2>${series.name}</h2>`;

  const list = document.getElementById("epList");
  list.innerHTML = "";

  const desktop = isDesktop();

  series.episodes.forEach(ep => {
    const item = document.createElement("div");
    item.className = "ep-item";

    const hasLink = ep.link && ep.link !== "PASTE_LINK_HERE";

    const vlcHref = `vlc://${ep.link.replace(/^https?:\/\//, "")}`;

    item.innerHTML = `
      <div class="ep-num">EP ${String(ep.number).padStart(2, "0")}</div>
      <div class="ep-meta">
        <span class="ep-name">${ep.title || "Episode " + ep.number}</span>
        ${!hasLink ? '<span class="ep-coming">Coming soon</span>' : ''}
      </div>
      <div class="ep-actions">
        ${hasLink ? `
          <button class="ep-btn ep-copy" onclick="copyLink('${ep.link}', this)" title="Copy stream link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
            Copy Link
          </button>
          ${desktop ? `
          <a class="ep-btn ep-vlc" href="${vlcHref}" title="Open directly in VLC">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Open in VLC
          </a>` : ""}
        ` : `<span class="ep-locked">🔒</span>`}
      </div>
    `;
    list.appendChild(item);
  });

  // Update the hint banner based on device
  const hintInner = document.querySelector(".vlc-hint-inner");
  if (hintInner) {
    if (desktop) {
      hintInner.innerHTML = `
        <span>💻</span>
        <div>
          <strong>On PC / Mac:</strong>
          Click <em>"Open in VLC"</em> — VLC will launch and start playing automatically. Make sure VLC is installed.
          <br/><span style="opacity:0.7;font-size:0.85em">If it doesn't open, copy the link and use <em>Media → Open Network Stream</em> in VLC.</span>
        </div>
      `;
    } else {
      hintInner.innerHTML = `
        <span>📱</span>
        <div>
          <strong>How to stream on iPhone/Android:</strong>
          Copy link → Open VLC → Tap "More" (•••) → "Open Network Stream" → Paste & Play
        </div>
      `;
    }
  }

  showScreen("screen-episodes");
}

function copyLink(link, btn) {
  navigator.clipboard.writeText(link).then(() => {
    const orig = btn.innerHTML;
    btn.innerHTML = "✓ Copied!";
    btn.style.background = "#22c55e";
    btn.style.color = "#fff";
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.style.background = "";
      btn.style.color = "";
    }, 2000);
  }).catch(() => {
    // fallback for older iOS
    const ta = document.createElement("textarea");
    ta.value = link;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    btn.innerHTML = "✓ Copied!";
    setTimeout(() => btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy Link`, 2000);
  });
}
            Open in VLC
          </a>` : ""}
        ` : `<span class="ep-locked">🔒</span>`}
      </div>
    `;
    list.appendChild(item);
  });

  // Update the hint banner based on device
  const hintInner = document.querySelector(".vlc-hint-inner");
  if (hintInner) {
    if (desktop) {
      hintInner.innerHTML = `
        <span>💻</span>
        <div>
          <strong>On PC / Mac:</strong>
          Click <em>"Open in VLC"</em> — VLC will launch and start playing automatically. Make sure VLC is installed.
          <br/><span style="opacity:0.7;font-size:0.85em">If it doesn't open, copy the link and use <em>Media → Open Network Stream</em> in VLC.</span>
        </div>
      `;
    } else {
      hintInner.innerHTML = `
        <span>📱</span>
        <div>
          <strong>How to stream on iPhone/Android:</strong>
          Copy link → Open VLC → Tap "More" (•••) → "Open Network Stream" → Paste & Play
        </div>
      `;
    }
  }

  showScreen("screen-episodes");
}

function copyLink(link, btn) {
  navigator.clipboard.writeText(link).then(() => {
    const orig = btn.innerHTML;
    btn.innerHTML = "✓ Copied!";
    btn.style.background = "#22c55e";
    btn.style.color = "#fff";
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.style.background = "";
      btn.style.color = "";
    }, 2000);
  }).catch(() => {
    // fallback for older iOS
    const ta = document.createElement("textarea");
    ta.value = link;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    btn.innerHTML = "✓ Copied!";
    setTimeout(() => btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy Link`, 2000);
  });
}

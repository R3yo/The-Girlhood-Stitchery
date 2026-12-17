// 画图和小工具（两个页面共用）
(function () {
  const CFG = window.JAR_CONFIG;
  const INK = "#574760";
  const PALETTE = ["#f4a7c8", "#9fd3ea", "#f3cf7a", "#c8b5e6", "#f7c6a8", "#b9e2c8"];

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "style") n.setAttribute("style", v);
      else n.setAttribute(k, v);
    }
    kids.flat().forEach((k) => {
      if (k == null || k === false) return;
      n.appendChild(typeof k === "string" ? document.createTextNode(k) : k);
    });
    return n;
  }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function yarnBall(cx, cy, r, color, extra) {
    return `<g ${extra || ""}>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="${INK}" stroke-width="2"/>
      <path d="M${cx - r * 0.75} ${cy - r * 0.35} Q${cx} ${cy - r * 0.95} ${cx + r * 0.8} ${cy - r * 0.1}" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/>
      <path d="M${cx - r * 0.85} ${cy + r * 0.15} Q${cx} ${cy - r * 0.4} ${cx + r * 0.9} ${cy + r * 0.35}" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/>
      <path d="M${cx - r * 0.6} ${cy + r * 0.6} Q${cx} ${cy + r * 0.15} ${cx + r * 0.6} ${cy + r * 0.75}" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/>
      <circle cx="${cx - r * 0.35}" cy="${cy - r * 0.4}" r="${r * 0.18}" fill="#fff" opacity=".6"/>
    </g>`;
  }

  // 罐子：最多画 25 团毛线
  function jarSVG(count, dropLast) {
    const n = Math.min(count, 25);
    const balls = [];
    const perRow = 5, r = 13;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow), col = i % perRow;
      const off = row % 2 ? 12 : 0;
      const cx = 52 + col * 24 + off - (row % 2 ? 6 : 0) + ((i * 7) % 5) - 2;
      const cy = 222 - row * 22 + ((i * 3) % 4) - 2;
      const color = PALETTE[(i * 5 + row) % PALETTE.length];
      const isLast = dropLast && i === n - 1;
      balls.push(yarnBall(cx, cy, r, color, isLast ? 'class="yarn-drop" style="transform-box:fill-box"' : ""));
    }
    return `
      <defs>
        <clipPath id="jarInside"><path d="M48 62 Q34 70 34 92 L34 214 Q34 238 58 238 L142 238 Q166 238 166 214 L166 92 Q166 70 152 62 Z"/></clipPath>
      </defs>
      <!-- 罐身 -->
      <path d="M48 62 Q34 70 34 92 L34 214 Q34 238 58 238 L142 238 Q166 238 166 214 L166 92 Q166 70 152 62 Z"
            fill="rgba(255,255,255,.55)" stroke="${INK}" stroke-width="3" filter="url(#wobble)"/>
      <g clip-path="url(#jarInside)">${balls.join("")}</g>
      <path d="M48 96 Q46 150 52 196" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>
      <!-- 瓶口 -->
      <rect x="52" y="48" width="96" height="16" rx="6" fill="rgba(255,255,255,.7)" stroke="${INK}" stroke-width="3"/>
      <!-- 毛线织的盖子 -->
      <path d="M44 20 Q100 8 156 20 L158 46 Q100 54 42 46 Z" fill="#c8b5e6" stroke="${INK}" stroke-width="3" filter="url(#wobble)"/>
      ${Array.from({ length: 10 }, (_, i) => {
        const x = 52 + i * 10.5;
        return `<path d="M${x} 19 L${x} 47" stroke="${INK}" stroke-width="1.2" opacity=".35"/>`;
      }).join("")}
      <path d="M100 12 Q112 -6 126 4" fill="none" stroke="${INK}" stroke-width="2"/>
      <circle cx="128" cy="5" r="5" fill="#f4a7c8" stroke="${INK}" stroke-width="2"/>
      <!-- 标签 -->
      <rect x="64" y="128" width="72" height="34" rx="6" fill="#fbf3c8" stroke="${INK}" stroke-width="2.5" transform="rotate(-3 100 145)"/>
      <text x="100" y="151" text-anchor="middle" font-size="15" font-family="LXGW WenKai, KaiTi, serif" fill="${INK}" transform="rotate(-3 100 145)">情绪罐</text>
    `;
  }

  // 便签上方探头的毛线球小家伙（原创通用形象）
  function peekerSVG(color, i) {
    const tilt = [-6, 0, 6][i] || 0;
    return `<svg viewBox="0 0 80 72" aria-hidden="true"><g transform="rotate(${tilt} 40 60)">
      <ellipse cx="40" cy="58" rx="34" ry="30" fill="${color}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M12 50 Q40 28 68 50" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".45"/>
      <path d="M16 40 Q40 18 64 40" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".45"/>
      <circle cx="30" cy="56" r="3" fill="${INK}"/><circle cx="50" cy="56" r="3" fill="${INK}"/>
      <ellipse cx="22" cy="63" rx="5" ry="3" fill="#fff" opacity=".45"/>
      <ellipse cx="58" cy="63" rx="5" ry="3" fill="#fff" opacity=".45"/>
      ${i === 1 ? `<path d="M36 63 Q40 67 44 63" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` : ""}
      ${i === 0 ? `<path d="M36 65 L44 65" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` : ""}
      ${i === 2 ? `<path d="M35 62 Q40 68 45 62" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` : ""}
    </g></svg>`;
  }

  // 角色头像：有 assets/pink.png（blue.png / yellow.png）就用图，没有就用 emoji
  function avatar(key, emoji) {
    const wrap = el("span", { class: "avatar-wrap" }, emoji || "");
    const img = new Image();
    img.className = "avatar"; img.alt = "";
    img.onload = () => { wrap.textContent = ""; wrap.appendChild(img); wrap.classList.add("has-img"); };
    img.src = "assets/" + key + ".png";
    return wrap;
  }

  function fmtDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  }

  function letterCard(r, opts) {
    opts = opts || {};
    const c = r.replier && CFG.CHARACTERS[r.replier];
    const card = el("article", { class: "letter" + (r.reply ? "" : " waiting") });

    const meta = el("div", { class: "meta" },
      (r.nickname ? r.nickname : "匿名委托人") + " · " + fmtDate(r.created_at) + " ");
    if (r.moods && r.moods.length) {
      const tags = el("span", { class: "tags" });
      r.moods.forEach((m) => tags.appendChild(el("span", { class: "tag" }, m)));
      meta.appendChild(tags);
    }
    card.appendChild(el("div", { class: "q" }, meta, r.content || ""));

    if (r.reply && c) {
      const a = el("div", { class: "a", style: "--c:" + c.color });
      a.appendChild(el("div", { class: "who" },
        el("span", { class: "dot" }, avatar(r.replier, c.emoji)), c.name + " · " + c.role + " 回信"));
      a.appendChild(document.createTextNode(r.reply));
      if (c.sign) a.appendChild(el("div", { class: "sign" }, "—— " + c.sign));
      card.appendChild(a);
    } else if (opts.showWaiting) {
      card.appendChild(el("div", { class: "a" }, "🧶 还在织……过几天再来看看吧！"));
    }
    return card;
  }

  window.JarUI = { el, toast, jarSVG, yarnBall, peekerSVG, letterCard, fmtDate, avatar };
})();

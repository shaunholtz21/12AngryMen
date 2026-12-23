// Playoff Picture page (playoff edition): renders playoffs/2026.json
document.addEventListener("DOMContentLoaded", async () => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = v => v >= 0.995 ? "100%" : v < 0.005 ? "<1%" : Math.round(v * 100) + "%";

  let d;
  try {
    d = await (await fetch("2026.json", { cache: "no-store" })).json();
  } catch (err) {
    $("po-asof").textContent = "Couldn't load the playoff data.";
    console.error(err);
    return;
  }

  const info = {};
  d.seeds.forEach(s => (info[s.team] = s));
  const seedOf = n => (info[n] ? info[n].seed : "");

  $("po-asof").textContent = `${d.season} Season · ${d.asOf}`;
  $("po-headline").textContent = d.headline || "";

  // ---------- Round 1 ----------
  const side = (name, prob, fav) => {
    const t = info[name];
    return `<div class="po-r1-team ${fav ? "fav" : ""}">
      <div class="po-r1-seed">#${t.seed}</div>
      <div class="po-r1-name">${esc(name)}</div>
      <div class="po-r1-stats">${t.record} · ${t.avg.toFixed(1)} avg</div>
      <div class="po-r1-prob">${Math.round(prob * 100)}%</div>
    </div>`;
  };
  $("po-r1").innerHTML = d.round1.map(m => {
    const g = m.game;
    const pHome = g.winner === g.home ? g.winProb : 1 - g.winProb;
    return `<div class="po-r1-tile">
      <div class="po-stakes">${esc(m.label)}</div>
      <div class="po-r1-teams">
        ${side(g.home, pHome, g.winner === g.home)}
        <div class="po-r1-vs">vs</div>
        ${side(g.away, 1 - pHome, g.winner === g.away)}
      </div>
      <div class="po-meter"><span style="width:${Math.round(pHome * 100)}%"></span></div>
      <p class="po-r1-note">${esc(m.note)}</p>
      <p class="po-r1-h2h"><b>This season:</b> ${esc(m.h2h)}</p>
    </div>`;
  }).join("");
  $("po-byes").innerHTML = d.byes.map(b => `
    <div class="po-bye"><span class="po-seed-num">${b.seed}</span>
      <div><b>${esc(b.team)}</b> · Bye<br><span>${esc(b.note)}</span></div></div>`).join("");

  // ---------- Summary ----------
  $("po-summary").innerHTML = (d.summary || []).map(p => `<p>${esc(p)}</p>`).join("");

  // ---------- Last week ----------
  if (d.lastWeek) {
    $("po-lw-title").textContent = d.lastWeek.title;
    $("po-lw").innerHTML = d.lastWeek.items.map(i => `
      <li class="${i.hit ? "hit" : "miss"}"><span class="po-lw-mark">${i.hit ? "✓" : "✗"}</span>
        <div><b>${esc(i.call)}</b><span>${esc(i.result)}</span></div></li>`).join("");
  }

  // ---------- Seeds ----------
  $("po-seeds").innerHTML = d.seeds.map(s => `
    <li><span class="po-seed-num">${s.seed}</span>
      <span><div>${esc(s.team)}</div><div class="po-how">${esc(s.how)} · ${s.record}</div></span>
      <span class="po-lock">${s.seed <= 2 ? "Bye" : "Round 1"}</span></li>`).join("");
  if (d.consolation) {
    $("po-consol").innerHTML = `<div class="po-how">Consolation bracket: ` +
      d.consolation.map(c => `#${c.seed} ${esc(c.team)} (${c.record})`).join(" · ") + `</div>`;
  }

  // ---------- Odds ----------
  const bar = (v, cls, max) => `<span class="po-bar ${cls}" style="width:${Math.round(v * max)}px"></span>`;
  $("po-odds").innerHTML = `<thead><tr><th class="num">Seed</th><th>Team</th><th class="num">W-L</th><th class="num">Avg</th><th class="num">High</th><th class="num">Low</th><th class="num">Semis</th><th class="num">Final</th><th class="num">Title</th></tr></thead><tbody>` +
    [...d.odds].sort((a, b) => b.title - a.title).map(o => {
      const t = info[o.team];
      return `<tr><td class="num">#${o.seed}</td><td>${esc(o.team)}</td><td class="num">${t.record}</td>
        <td class="num">${t.avg.toFixed(1)}</td><td class="num">${t.high.toFixed(1)}</td><td class="num">${t.low.toFixed(1)}</td>
        <td class="num">${o.semis >= 0.995 ? "Bye" : pct(o.semis)}</td>
        <td class="num">${pct(o.final)}</td>
        <td class="num">${bar(o.title, "gold", 80)}${pct(o.title)}</td></tr>`;
    }).join("") + `</tbody>`;

  // ---------- Bracket ----------
  const row = (name, win, prob) => `
    <div class="po-team ${win ? "win" : ""}">
      <span class="po-sd">#${seedOf(name)}</span>
      <span class="po-nm">${esc(name)}</span>
      ${win ? `<span class="po-pct">${Math.round(prob * 100)}%</span>` : ""}
    </div>`;
  const game = g => `<div class="po-game">${row(g.home, g.winner === g.home, g.winProb)}${row(g.away, g.winner === g.away, g.winProb)}</div>`;
  const bye = name => `<div class="po-game"><div class="po-team win"><span class="po-sd">#${seedOf(name)}</span><span class="po-nm">${esc(name)}</span></div><div class="po-team bye"><span class="po-sd"></span><span class="po-nm">Bye</span></div></div>`;
  const b = d.bracket;
  const champ = (d.odds.find(o => o.team === b.final.winner) || {}).title || 0;
  $("po-bracket").innerHTML = `
    <div class="po-round"><div class="po-round-label">Week 15 · Round 1</div>${bye(d.seeds[0].team)}${game(b.round1[0])}${game(b.round1[1])}${bye(d.seeds[1].team)}</div>
    <div class="po-round"><div class="po-round-label">Week 16 · Semifinals</div>${game(b.semis[0])}${game(b.semis[1])}</div>
    <div class="po-round"><div class="po-round-label">Week 17 · Angry Bowl</div>${game(b.final)}</div>
    <div class="po-round"><div class="po-champ">
      <div class="po-trophy">🏆</div>
      <div class="po-champ-sub">Projected Champion</div>
      <div class="po-champ-name">${esc(b.final.winner)}</div>
      <div class="po-champ-sub">${Math.round(champ * 100)}% to win it all</div>
    </div></div>`;

  $("po-method").textContent = d.method || "";
});

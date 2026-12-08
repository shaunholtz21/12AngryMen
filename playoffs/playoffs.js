// Playoff Picture page: renders playoffs/<season>.json
document.addEventListener("DOMContentLoaded", async () => {
  const $ = id => document.getElementById(id);
  const pct = v => v >= 0.995 ? "Lock" : v < 0.005 ? (v > 0 ? "<1%" : "—") : Math.round(v * 100) + "%";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  let d;
  try {
    d = await (await fetch("2026.json", { cache: "no-store" })).json();
  } catch (err) {
    $("po-asof").textContent = "Couldn't load the playoff data.";
    console.error(err);
    return;
  }

  const seedOf = {};
  d.projectedSeeds.forEach(s => (seedOf[s.team] = s.seed));

  $("po-asof").textContent = `${d.season} Season · ${d.asOf}`;
  $("po-headline").textContent = d.headline || "";
  $("po-bracket-meta").textContent = `Most likely field · ${Math.round(d.bracketOdds * 100)}% of sims`;

  // ---------- Bracket ----------
  const teamRow = (name, win, prob) => `
    <div class="po-team ${win ? "win" : ""}">
      <span class="po-sd">#${seedOf[name] ?? ""}</span>
      <span class="po-nm">${esc(name)}</span>
      ${win ? `<span class="po-pct">${Math.round(prob * 100)}%</span>` : ""}
    </div>`;
  const game = g => `<div class="po-game">${teamRow(g.home, g.winner === g.home, g.winProb)}${teamRow(g.away, g.winner === g.away, g.winProb)}</div>`;
  const bye = name => `<div class="po-game"><div class="po-team win"><span class="po-sd">#${seedOf[name]}</span><span class="po-nm">${esc(name)}</span></div><div class="po-team bye"><span class="po-sd"></span><span class="po-nm">Bye</span></div></div>`;
  const b = d.bracket;
  const s1 = d.projectedSeeds[0].team, s2 = d.projectedSeeds[1].team;
  const champOdds = (d.standings.find(t => t.team === b.final.winner) || {}).titleOdds || 0;
  $("po-bracket").innerHTML = `
    <div class="po-round"><div class="po-round-label">Week 15 · Round 1</div>${bye(s1)}${game(b.round1[0])}${game(b.round1[1])}${bye(s2)}</div>
    <div class="po-round"><div class="po-round-label">Week 16 · Semifinals</div>${game(b.semis[0])}${game(b.semis[1])}</div>
    <div class="po-round"><div class="po-round-label">Week 17 · Angry Bowl</div>${game(b.final)}</div>
    <div class="po-round"><div class="po-champ">
      <div class="po-trophy">🏆</div>
      <div class="po-champ-sub">Projected Champion</div>
      <div class="po-champ-name">${esc(b.final.winner)}</div>
      <div class="po-champ-sub">${Math.round(champOdds * 100)}% to win it all</div>
    </div></div>`;

  // ---------- Summary ----------
  $("po-summary").innerHTML = (d.summary || []).map(p => `<p>${esc(p)}</p>`).join("");

  // ---------- Seeds ----------
  $("po-seeds").innerHTML = d.projectedSeeds.map(s => `
    <li><span class="po-seed-num">${s.seed}</span>
      <span><div>${esc(s.team)}</div><div class="po-how">${esc(s.how)}</div></span>
      <span class="po-lock">${s.odds >= 0.995 ? "🔒 Locked" : Math.round(s.odds * 100) + "% for this seed"}</span></li>`).join("");

  // ---------- Odds table ----------
  const ranked = [...d.standings].sort((x, y) => y.playoffOdds - x.playoffOdds || y.titleOdds - x.titleOdds);
  const rows = ranked.map((t, i) => {
    const cut = i === 6;
    const out = t.playoffOdds === 0;
    return `<tr class="${cut ? "po-cut" : ""} ${out ? "po-out" : ""}">
      <td>${esc(t.team)}</td>
      <td>${t.division}</td>
      <td class="num">${t.record}</td>
      <td class="num">${t.divRecord}</td>
      <td class="num">${(t.avg ?? t.last3).toFixed(1)}</td>
      <td class="num"><span class="po-bar" style="width:${Math.round(t.playoffOdds * 24)}px"></span>${out ? "Out" : (t.playoffOdds >= 0.9995 ? "Clinched" : pct(t.playoffOdds))}</td>
      <td class="num"><span class="po-bar gold" style="width:${Math.round(t.titleOdds * 60)}px"></span>${out ? "—" : pct(t.titleOdds)}</td>
    </tr>`;
  }).join("");
  $("po-odds").innerHTML = `<thead><tr><th>Team</th><th>Div</th><th class="num">W-L</th><th class="num">Div W-L</th><th class="num">Avg</th><th class="num">Playoffs</th><th class="num">Title</th></tr></thead><tbody>${rows}</tbody>`;

  // ---------- Week 13 ----------
  if (d.week13 && d.week13.length) {
    $("po-wk13").innerHTML = d.week13.map(g => {
      const row = t => `<div class="po-live-row ${t.winner ? "lead" : ""}">
        <span class="po-nm">${esc(t.name)}</span><span class="po-score">${Number(t.score).toFixed(2)}</span><span class="po-pct">${t.winner ? "W" : "L"}</span></div>`;
      return `<div class="po-live">${row(g.teams[0])}${row(g.teams[1])}</div>`;
    }).join("");
  } else {
    $("po-wk13-card").remove();
  }

  // ---------- Watch list ----------
  $("po-watch").innerHTML = (d.watch || []).map(w => `<div class="po-watch-item"><strong>${esc(w.game)}</strong><span>${esc(w.why)}</span></div>`).join("");

  $("po-method").textContent = d.method || "";
  if (d.oddsNote) $("po-odds-meta").textContent = d.oddsNote;
});

// Giochi per LYKYOU (spec §38): Memory, Quiz LYKN, Che membro sei?, Collega la foto concept.
// Tutto nel browser (R-GAME-3): nessun dato inviato, il record personale resta in localStorage ("games").
import { T, pageLang } from "../lib/i18n.js";

const lang = pageLang();
const t = T(lang);
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const uniq = (a) => [...new Set(a)];
const mmss = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- record personale (R-GAME-3) ----
const BEST = "games";
const bests = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch { return {}; } };
/** Salva se migliore. better(a, b) = true se a batte b. Restituisce true se è un nuovo record. */
function saveBest(key, value, better) {
  const all = bests();
  if (all[key] !== undefined && !better(value, all[key])) return false;
  all[key] = value;
  try { localStorage.setItem(BEST, JSON.stringify(all)); } catch {}
  return true;
}

let D, stage, body, live, titleEl, cleanup = () => {};
const say = (msg) => { live.textContent = ""; setTimeout(() => (live.textContent = msg), 30); };

// ---- condivisione (R-GAME-4) ----
async function share(text, btn) {
  const url = location.href;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ text, url }); return; } catch (e) { if (e?.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(`${text} ${url}`); } catch {}
  btn.insertAdjacentHTML("afterend", `<span class="muted game-copied" role="status">${esc(t("g.copied"))}</span>`);
}
/** Schermata finale comune: titolo, riga, record, Gioca ancora, Condividi. */
function finish({ head, line = "", isBest, shareText, again, extra = "" }) {
  body.innerHTML = `<div class="game-end">
    <p class="game-big">${esc(head)}</p>${line ? `<p>${esc(line)}</p>` : ""}${isBest ? `<p class="game-newbest">✦ ${esc(t("g.newBest"))}</p>` : ""}${extra}
    <p class="game-actions"><button type="button" class="btn" data-again>${esc(t("g.again"))}</button>
    <button type="button" class="btn ghost" data-share>${esc(t("g.share"))}</button></p></div>`;
  $("[data-again]", body).onclick = again;
  $("[data-share]", body).onclick = (e) => share(shareText, e.currentTarget);
  $("[data-again]", body).focus();
  say(head);
}

// ---------- Memory (R-GAME-7/8/9) ----------
const LEVELS = [["easy", 12], ["medium", 16], ["hard", 24]];
function memory() {
  const max = D.memory.length * 2;
  body.innerHTML = `<p>${esc(t("g.mem.sub"))}</p><div class="game-levels" role="group" aria-label="${esc(t("g.mem.level"))}">${LEVELS.map(([k, n]) =>
    `<button type="button" class="btn ${n > max ? "ghost" : ""}" data-level="${k}" ${n > max ? "disabled" : ""}>${esc(t("g.mem." + k))} <small>${esc(t("g.mem.cards", { n }))}</small></button>`).join("")}</div>`;
  body.querySelectorAll("[data-level]").forEach((b) => (b.onclick = () => memoryPlay(b.dataset.level)));
  $("[data-level]:not([disabled])", body)?.focus();
}
function memoryPlay(level) {
  const n = LEVELS.find(([k]) => k === level)[1];
  // coppie: foto diverse, alternando i membri perché ci siano tutti
  const byP = {};
  for (const m of shuffle(D.memory)) (byP[m.person] ||= []).push(m);
  const pool = [];
  while (pool.length < n / 2 && Object.values(byP).some((l) => l.length)) for (const l of Object.values(byP)) if (l.length && pool.length < n / 2) pool.push(l.pop());
  const cards = shuffle([...pool, ...pool].map((m, i) => ({ ...m, k: pool.indexOf(m), i })));
  let open = [], done = 0, moves = 0, t0 = 0, busy = false, timer;
  body.innerHTML = `<p class="game-hud"><span data-moves>${esc(t("g.mem.moves", { n: 0 }))}</span> · <span data-time>${esc(t("g.mem.time", { t: "0:00" }))}</span></p>
    <ul class="mem-grid mem-${n}">${cards.map((c, i) => `<li><button type="button" class="mem-card" data-i="${i}" aria-label="${esc(t("g.mem.card", { i: i + 1 }))}">
      <span class="mem-back" aria-hidden="true"></span><img class="mem-front" src="${esc(c.url)}" alt="" loading="lazy" decoding="async"></button></li>`).join("")}</ul>`;
  const btns = [...body.querySelectorAll(".mem-card")];
  const hud = () => { $("[data-moves]", body).textContent = t("g.mem.moves", { n: moves }); $("[data-time]", body).textContent = t("g.mem.time", { t: mmss(t0 ? Date.now() - t0 : 0) }); };
  cleanup = () => clearInterval(timer);
  const flip = (b, on) => {
    const i = +b.dataset.i;
    b.classList.toggle("open", on);
    b.setAttribute("aria-label", on ? t("g.mem.cardOpen", { i: i + 1, name: cards[i].name }) : t("g.mem.card", { i: i + 1 }));
    $(".mem-front", b).alt = "";
  };
  btns.forEach((b) => (b.onclick = () => {
    if (busy || b.classList.contains("open")) return;
    if (!t0) { t0 = Date.now(); timer = setInterval(hud, 1000); }
    flip(b, true);
    open.push(b);
    if (open.length < 2) return say(cards[+b.dataset.i].name);
    moves++; hud();
    const [a, c] = open.map((x) => cards[+x.dataset.i]);
    if (a.k === c.k) {
      open.forEach((x) => { x.classList.add("found"); x.setAttribute("aria-disabled", "true"); });
      open[1].closest("li").insertAdjacentHTML("beforeend", `<span class="mem-name">${esc(a.name)}</span>`); // R-GAME-9
      open = [];
      say(t("g.mem.found", { name: a.name }));
      if (++done === n / 2) {
        clearInterval(timer);
        const ms = Date.now() - t0, time = mmss(ms), lv = t("g.mem." + level);
        const isBest = saveBest("memory-" + level, { moves, ms }, (x, y) => x.moves < y.moves || (x.moves === y.moves && x.ms < y.ms));
        setTimeout(() => finish({ head: t("g.mem.done", { moves, time }), isBest, again: () => memoryPlay(level),
          shareText: t("g.mem.share", { moves, time, level: lv.toLowerCase(), site: D.site }) }), reduced() ? 0 : 700);
      }
    } else {
      busy = true;
      say(`${c.name}. ${t("g.mem.miss")}`);
      setTimeout(() => { open.forEach((x) => flip(x, false)); open = []; busy = false; }, 1000);
    }
  }));
  btns[0].focus();
}

// ---------- Domande a scelta (Quiz) ----------
/** Mostra una domanda; onAnswer(ok, i) viene chiamata una volta. */
function askQuestion(box, q, onAnswer) {
  box.innerHTML = `<p class="quiz-q">${esc(q.q)}</p><ul class="quiz-a">${q.answers.map((a, i) => `<li><button type="button" class="btn ghost" data-a="${i}">${esc(a)}</button></li>`).join("")}</ul><div class="quiz-fb" data-fb></div>`;
  const bs = [...box.querySelectorAll("[data-a]")];
  bs.forEach((b) => (b.onclick = () => {
    const i = +b.dataset.a, ok = i === q.correct;
    bs.forEach((x, k) => { x.disabled = true; if (k === q.correct) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    onAnswer(ok, i, $("[data-fb]", box));
  }));
  return bs;
}

// ---------- Quiz LYKN (R-GAME-10/11/12) ----------
const yearsAround = (y, pool) => {
  const near = uniq(pool.filter((x) => x && x !== y));
  const out = sample(near, 3);
  for (let d = 1; out.length < 3; d++) for (const x of [y - d, y + d]) if (out.length < 3 && !out.includes(x)) out.push(x);
  return out;
};
const choice = (q, right, wrong) => { const answers = shuffle([right, ...wrong].map(String)); return { q, answers, correct: answers.indexOf(String(right)) }; };
function autoQuestions() {
  const out = [];
  const years = D.rel.map((r) => r.year).concat(D.tl.map((x) => x.year), D.aw.map((a) => a.year));
  const titles = uniq(D.rel.map((r) => r.title));
  // un titolo che compare una sola volta (stesso titolo = più uscite)
  const single = D.rel.filter((r) => D.rel.filter((x) => x.title === r.title).length === 1);
  for (const r of single) if (r.year) out.push(choice(t("g.aq.year", { t: r.title }), r.year, yearsAround(r.year, years)));
  const ths = uniq(D.rel.map((r) => r.th).filter(Boolean));
  for (const r of single) if (r.th && ths.length >= 4) out.push(choice(t("g.aq.thai", { t: r.title }), r.th, sample(ths.filter((x) => x !== r.th), 3)));
  const names = uniq(D.rel.map((r) => r.artist).filter(Boolean));
  for (const r of single) if (r.artist && names.length >= 3) out.push(choice(t("g.aq.solo", { t: r.title }), r.artist, sample(names.filter((x) => x !== r.artist), 3)));
  const types = ["album", "ep", "single"];
  for (const r of single) if (types.includes(r.type)) out.push(choice(t("g.aq.type", { t: r.title }), t("g.type." + r.type), types.filter((x) => x !== r.type).map((x) => t("g.type." + x))));
  for (const x of D.tl) if (D.tl.filter((y) => y.title === x.title).length === 1) out.push(choice(t("g.aq.tl", { t: x.title }), x.year, yearsAround(x.year, years)));
  for (const a of D.aw) if (D.aw.filter((y) => y.title === a.title).length === 1) out.push(choice(t(a.won ? "g.aq.won" : "g.aq.nom", { t: a.title }), a.year, yearsAround(a.year, years)));
  if (titles.length < 4) return out.filter((q) => !q.q.includes("thai"));
  return out;
}
function quiz() {
  // metà circa scritte da te, il resto automatiche; sempre 10 se ce ne sono abbastanza
  const mine = shuffle(D.quiz), auto = shuffle(autoQuestions());
  const take = Math.min(10, mine.length + auto.length);
  const fromMine = Math.min(mine.length, Math.max(take - auto.length, Math.ceil(take / 2)));
  const qs = shuffle([...mine.slice(0, fromMine).map((q) => { const order = shuffle(q.answers.map((a, i) => i)); return { ...q, answers: order.map((i) => q.answers[i]), correct: order.indexOf(q.correct) }; }), ...auto.slice(0, take - fromMine)]);
  let i = 0, score = 0;
  const step = () => {
    body.innerHTML = `<p class="game-hud">${esc(t("g.of", { i: i + 1, n: qs.length }))} · ${esc(t("g.points", { n: score }))}</p><div data-q></div>`;
    const bs = askQuestion($("[data-q]", body), qs[i], (ok, _k, fb) => {
      if (ok) score++;
      const q = qs[i];
      fb.innerHTML = `<p class="${ok ? "fb-ok" : "fb-no"}">${esc(ok ? t("g.right") : t("g.wrong", { a: q.answers[q.correct] }))}</p>${q.exp ? `<p class="muted">${esc(q.exp)}</p>` : ""}
        <button type="button" class="btn" data-next>${esc(t("g.next"))}</button>`;
      say(ok ? t("g.right") : t("g.wrong", { a: q.answers[q.correct] }));
      const nx = $("[data-next]", fb);
      nx.onclick = () => (++i < qs.length ? step() : end());
      nx.focus();
    });
    bs[0].focus();
  };
  const end = () => {
    const isBest = saveBest("quiz", score / qs.length, (a, b) => a > b);
    finish({ head: t("g.score", { n: score, tot: qs.length }), isBest, again: quiz, shareText: t("g.quiz.share", { n: score, tot: qs.length, site: D.site }) });
  };
  step();
}

// ---------- Che membro sei? (R-GAME-16/17/18) ----------
function persona() {
  const qs = D.persona;
  const score = {}, strong = {};
  let i = 0;
  const step = () => {
    const q = qs[i];
    body.innerHTML = `<p class="game-hud">${esc(t("g.of", { i: i + 1, n: qs.length }))}</p><p class="quiz-q">${esc(q.q)}</p>
      <ul class="quiz-a">${q.answers.map((a, k) => `<li><button type="button" class="btn ghost" data-a="${k}">${esc(a.t)}</button></li>`).join("")}</ul>`;
    body.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => {
      const who = q.answers[+b.dataset.a].who;
      for (const p of who) { score[p] = (score[p] || 0) + (who.length === 1 ? 2 : 1); if (who.length === 1) strong[p] = (strong[p] || 0) + 1; }
      ++i < qs.length ? step() : end();
    }));
    $("[data-a]", body).focus();
  };
  const end = () => {
    const ids = Object.keys(D.results);
    const top = Math.max(0, ...ids.map((p) => score[p] || 0));
    let tied = ids.filter((p) => (score[p] || 0) === top);
    const topStrong = Math.max(...tied.map((p) => strong[p] || 0));
    tied = tied.filter((p) => (strong[p] || 0) === topStrong);
    const r = D.results[tied[Math.floor(Math.random() * tied.length)]];
    const extra = `<div class="per-res">${r.img ? `<img src="${esc(r.img)}" alt="${esc(r.alt)}" loading="lazy">` : ""}<p>${esc(r.text)}</p>
      ${r.song ? `<p><a class="btn ghost" href="${esc(r.song.href)}">♪ ${esc(t("g.per.listen", { song: r.song.title }))}</a></p>` : ""}</div>`;
    finish({ head: t("g.per.res", { name: r.name }), extra, again: persona, shareText: t("g.per.share", { name: r.name, site: D.site }) });
  };
  step();
}

// ---------- Collega la foto concept (R-GAME-19/20/21) ----------
function concept() {
  const per = Math.min(5, D.concepts.length);
  const nRounds = Math.min(3, Math.max(1, Math.floor(D.concepts.length / per)));
  let round = 0, firstTry = 0, total = 0;
  const step = () => {
    const rels = sample(D.concepts, per);
    const photos = shuffle(rels.map((r, k) => ({ ...r.photos[Math.floor(Math.random() * r.photos.length)], k })));
    const names = shuffle(rels.map((r, k) => ({ title: r.title, k })));
    let picked = null, left = per;
    const tries = {};
    body.innerHTML = `<p class="game-hud">${esc(t("g.con.round", { i: round + 1, n: nRounds }))} · ${esc(t("g.points", { n: firstTry }))}</p><p class="muted">${esc(t("g.con.help"))}</p>
      <div class="con-board"><ul class="con-photos">${photos.map((p, i) => `<li><button type="button" class="con-photo" draggable="true" data-p="${i}" aria-pressed="false" aria-label="${esc(t("g.con.photo", { i: i + 1 }))}${p.alt ? `: ${esc(p.alt)}` : ""}"><img src="${esc(p.url)}" alt="" loading="lazy" decoding="async"></button></li>`).join("")}</ul>
      <ul class="con-titles">${names.map((n) => `<li><button type="button" class="btn ghost con-title" data-k="${n.k}">${esc(n.title)}</button></li>`).join("")}</ul></div>`;
    const pbs = [...body.querySelectorAll(".con-photo")];
    const select = (b) => { picked = b; pbs.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); say(t("g.con.pick", { i: +b.dataset.p + 1 })); };
    const tryMatch = (pb, tb) => {
      if (!pb || pb.disabled) return;
      const p = photos[+pb.dataset.p], k = +tb.dataset.k;
      if (p.k === k) {
        if (!tries[p.k]) firstTry++;
        total++;
        pb.disabled = tb.disabled = true; pb.classList.add("done"); tb.classList.add("right");
        pb.closest("li").insertAdjacentHTML("beforeend", `<span class="con-label">${esc(names.find((n) => n.k === k).title)}</span>`);
        pb.setAttribute("aria-pressed", "false"); picked = null;
        say(t("g.con.ok", { t: names.find((n) => n.k === k).title }));
        if (--left === 0) setTimeout(() => (++round < nRounds ? step() : end()), reduced() ? 300 : 900);
        else body.querySelector(".con-photo:not([disabled])")?.focus();
      } else {
        tries[p.k] = (tries[p.k] || 0) + 1;
        tb.classList.add("shake"); setTimeout(() => tb.classList.remove("shake"), 500);
        say(t("g.con.no"));
      }
    };
    pbs.forEach((b) => {
      b.onclick = () => select(b);
      b.ondragstart = (e) => { select(b); e.dataTransfer.setData("text/plain", b.dataset.p); };
    });
    body.querySelectorAll(".con-title").forEach((tb) => {
      tb.onclick = () => (picked ? tryMatch(picked, tb) : say(t("g.con.help")));
      tb.ondragover = (e) => e.preventDefault();
      tb.ondrop = (e) => { e.preventDefault(); tryMatch(pbs[+e.dataTransfer.getData("text/plain")], tb); };
    });
    pbs[0].focus();
  };
  const end = () => {
    const isBest = saveBest("concept", firstTry / total, (a, b) => a > b);
    finish({ head: t("g.score", { n: firstTry, tot: total }), isBest, again: concept, shareText: t("g.con.share", { n: firstTry, tot: total, site: D.site }) });
  };
  step();
}

// ---------- pagina ----------
const GAMES = { memory: ["mem", memory], quiz: ["quiz", quiz], persona: ["per", persona], concept: ["con", concept] };
function bestText(id) {
  const b = bests();
  if (id === "memory") {
    const l = ["easy", "medium", "hard"].filter((k) => b["memory-" + k]).pop();
    return l ? t("g.mem.bestTxt", { l: t("g.mem." + l), n: b["memory-" + l].moves, t: mmss(b["memory-" + l].ms) }) : "";
  }
  if (b[id] === undefined) return "";
  return `${Math.round(b[id] * 100)}%`;
}
function route() {
  cleanup(); cleanup = () => {};
  const id = location.hash.slice(1);
  const list = $("[data-game-list]");
  if (!GAMES[id] || !D.games.includes(id)) {
    stage.hidden = true; list.hidden = false;
    list.querySelectorAll("[data-best]").forEach((p) => { const v = bestText(p.dataset.best); p.textContent = v ? t("g.best", { v }) : ""; });
    return;
  }
  list.hidden = true; stage.hidden = false;
  titleEl.textContent = t(`g.${GAMES[id][0]}.name`);
  GAMES[id][1]();
  if (!body.contains(document.activeElement)) titleEl.focus();
  stage.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
}

export function start() {
  const root = $("[data-games]");
  if (!root) return;
  D = JSON.parse($("#games-data").textContent);
  stage = $("[data-stage]", root); body = $("[data-body]", stage); live = $("[data-live]", stage); titleEl = $("[data-title]", stage);
  $("[data-back]", stage).onclick = (e) => { e.preventDefault(); history.pushState(null, "", location.pathname); route(); $("[data-game-list] a")?.focus(); };
  addEventListener("hashchange", route);
  route();
}

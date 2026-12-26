(() => {
  const W = window.WEDDING, $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // fill content from config
  W.monogram = W.groom.name[0] + " & " + W.bride.name[0];
  W.short = W.groom.name + " & " + W.bride.name;
  $$("[data-c]").forEach(el => el.textContent = el.dataset.c.split(".").reduce((o, k) => o[k], W));
  document.title = W.short + " | Wedding Invitation";
  $("#map").href = W.mapUrl;
  $$("[data-photo]").forEach(el => {
    const p = W[el.dataset.photo];
    if (p.photo) { const i = new Image(); i.src = p.photo; i.alt = p.name; el.append(i); }
    else el.innerHTML = `<div class="ph">${p.name[0]}<small>Photo</small></div>`;
  });
  $("#track").innerHTML = W.events.map(e => `<article class="card" style="--a:${e.colors[0]};--b:${e.colors[1]}">
    <svg><use href="#mandala"/></svg><h3>${e.name}</h3>
    <p class="when">${e.day} · ${e.time}</p><p>${e.place}</p><em>${e.note}</em></article>`).join("");

  // countdown
  const tick = () => {
    let s = Math.max(0, (new Date(W.date) - Date.now()) / 1000 | 0);
    $("#cd").textContent = s / 86400 | 0; $("#ch").textContent = s / 3600 % 24 | 0;
    $("#cm").textContent = s / 60 % 60 | 0; $("#cs").textContent = s % 60;
  };
  tick(); setInterval(tick, 1000);

  // vertical scroll -> sideways travel
  const journey = $("#journey"), stick = $(".stick"), track = $("#track");
  let dist = 0, queued = false;
  const move = () => {
    queued = false;
    const p = Math.min(1, Math.max(0, -journey.getBoundingClientRect().top / dist));
    stick.style.setProperty("--p", p.toFixed(4));
    track.style.transform = `translate3d(${-p * dist}px,0,0)`;
  };
  const measure = () => {
    dist = Math.max(1, track.scrollWidth - stick.clientWidth);
    journey.style.height = dist + stick.clientHeight + "px";
    move();
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
  addEventListener("resize", measure);
  measure(); document.fonts.ready.then(measure);

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); io.unobserve(e.target);
    if (e.target.tagName === "H2") fireworks();
  }), { threshold: .5 });
  $$(".reveal").forEach(el => io.observe(el));

  // particles: falling petals, bursts, fireworks
  const cv = $("#fx"), cx = cv.getContext("2d");
  let w, h, parts = [];
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0);
  };
  size(); addEventListener("resize", size);
  const sprites = ["#ff9f1c", "#ffbf3c", "#e63956", "#ff6b81", "#ffe08a"].map(c => {
    const s = document.createElement("canvas"); s.width = s.height = 32;
    const g = s.getContext("2d"); g.fillStyle = c; g.beginPath(); g.moveTo(16, 2);
    g.bezierCurveTo(32, 8, 28, 28, 16, 30); g.bezierCurveTo(4, 28, 0, 8, 16, 2); g.fill();
    return s;
  });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const add = (x, y, vx, vy, g, life, s) => parts.push({ x, y, vx, vy, g, life, s,
    r: rnd(0, 6), vr: rnd(-.05, .05), img: sprites[Math.random() * sprites.length | 0] });
  const petal = y => add(rnd(0, w), y, rnd(-.4, .4), rnd(.5, 1.4), 0, 1e9, rnd(9, 18));
  const burst = (x, y, n, power) => {
    if (calm) return;
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(1, power);
      add(x, y, Math.cos(a) * v, Math.sin(a) * v - 2, .09, rnd(60, 130), rnd(7, 15)); }
  };
  function fireworks() {
    [0, 350, 700].forEach(t => setTimeout(() => burst(rnd(w * .2, w * .8), rnd(h * .15, h * .45), 50, 7), t));
  }
  let last = 0;
  const frame = t => {
    const k = Math.min(3, (t - last) / 16.7 || 1); last = t;
    cx.clearRect(0, 0, w, h);
    parts = parts.filter(p => {
      p.vy += p.g * k; p.x += (p.vx + Math.sin(p.r) * .4) * k; p.y += p.vy * k; p.r += p.vr * k; p.life -= k;
      if (p.g) p.vx *= .985;
      else if (p.y > h + 20) { p.y = -20; p.x = rnd(0, w); }
      if (p.life <= 0 || p.y > h + 40) return false;
      cx.save(); cx.globalAlpha = Math.min(1, p.life / 40) * .9; cx.translate(p.x, p.y); cx.rotate(p.r);
      cx.scale(Math.cos(p.r * 1.7) * .6 + .4, 1); cx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s); cx.restore();
      return true;
    });
    requestAnimationFrame(frame);
  };
  if (!calm) { for (let i = 0; i < (innerWidth < 700 ? 24 : 45); i++) petal(rnd(-innerHeight, innerHeight)); requestAnimationFrame(frame); }

  // open the doors
  history.scrollRestoration = "manual"; scrollTo(0, 0);
  $("#open").addEventListener("click", () => {
    $("#gate").classList.add("opened");
    navigator.vibrate?.(30);
    burst(w / 2, h / 2, 110, 11);
    setTimeout(() => { document.body.classList.remove("locked"); document.body.classList.add("ready"); measure(); }, 500);
    setTimeout(() => $("#gate").classList.add("gone"), 2200);
  }, { once: true });
  addEventListener("pointerdown", e => { if (document.body.classList.contains("ready") && !e.target.closest("a")) burst(e.clientX, e.clientY, 8, 3); });
})();

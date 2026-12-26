/* Hundred Eyes: the Verification Engine, an interactive simulation.
   Interviews travel through seven checks. Turn a check off to see what would reach your data without it. */
(function () {
  'use strict';
  var cv = document.getElementById('engine');
  if (!cv || !window.THREE) return;
  var T = THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  var lin = function (c) { return new T.Color(c).convertSRGBToLinear(); };
  var C = { ink: 0x1B1A16, deck: 0x2A2822, ivory: 0xF6F1E7, gold: 0xD3A04A, green: 0x3F8F62, red: 0xC2573A, sand: 0xCFC3A8 };
  var mat = function (c) { return new T.MeshLambertMaterial({ color: lin(c), flatShading: true }); };
  var S = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, -100, 200);
  cam.position.set(14, 12, 16); cam.lookAt(0, 0, 0);
  S.add(new T.HemisphereLight(lin(0xFFF8EC), lin(0x3A362C), .85));
  var sun = new T.DirectionalLight(lin(0xFFF3DD), .7); sun.position.set(-8, 18, 10); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12 }); S.add(sun);
  var add = function (g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; S.add(o); return o; };
  add(new T.BoxGeometry(22, .3, 4.2), mat(C.deck), 0, -.15, 0);
  add(new T.BoxGeometry(22, .32, 1.1), mat(0x34312A), 0, -.13, 0);
  var bin = add(new T.BoxGeometry(22, .18, 2.2), mat(0x221F1A), 0, -.9, 3.4);
  var GATES = window.HE_GATES || [];
  var gx = GATES.map(function (_, i) { return -7.5 + i * 2.35; });
  var gates = GATES.map(function (g, i) {
    var grp = new T.Group(), m = mat(i === GATES.length - 1 ? C.gold : C.sand);
    [[-1.6], [1.6]].forEach(function (p) { var post = new T.Mesh(new T.BoxGeometry(.18, 2.2, .18), m); post.position.set(0, 1.1, p[0]); post.castShadow = true; grp.add(post); });
    var beam = new T.Mesh(new T.BoxGeometry(.18, .18, 3.38), m); beam.position.y = 2.2; beam.castShadow = true; grp.add(beam);
    var scan = new T.Mesh(new T.PlaneGeometry(3.2, 2.1), new T.MeshBasicMaterial({ color: lin(i === GATES.length - 1 ? C.gold : 0x9FD3B4), transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false }));
    scan.rotation.y = Math.PI / 2; scan.position.y = 1.08; grp.add(scan);
    grp.position.x = gx[i]; S.add(grp); return { grp: grp, scan: scan, m: m, on: true };
  });
  // the verified dataset: a block that fills as interviews arrive
  var SLOTS = 48, slot = [], store = new T.Group(); store.position.set(10.1, 0, 0); S.add(store);
  for (var k = 0; k < SLOTS; k++) { var c = new T.Mesh(new T.BoxGeometry(.4, .4, .4), mat(C.ivory)); c.position.set((k % 4) * .44 - .66, .2 + Math.floor(k / 16) * .44, (Math.floor(k / 4) % 4) * .44 - .66); c.visible = false; c.castShadow = true; store.add(c); slot.push(c); }
  var NI = 44, items = [], geoI = new T.BoxGeometry(.36, .36, .36);
  var rnd = function (i, s) { var q = Math.sin(i * 91.7 + s * 47.3) * 4375.85; return q - Math.floor(q); };
  var cycle = 0;
  function fate(i) { // which check this interview would fail, or -1. Back-check (last) flags some for confirmation.
    var r = rnd(i + cycle * 101, 3); var n = GATES.length - 1;
    if (r < .26) return Math.floor(rnd(i + cycle * 37, 5) * n);
    return -1;
  }
  for (var i = 0; i < NI; i++) {
    var o = new T.Mesh(geoI, new T.MeshLambertMaterial({ color: lin(C.ivory), flatShading: true })); o.castShadow = true; S.add(o);
    items.push({ o: o, x: -11 - i * .55, z: (rnd(i, 1) - .5) * .5, f: fate(i), st: 0, vy: 0, call: rnd(i, 7) < .25 });
  }
  var stats = { passed: 0, caught: 0, slipped: 0 }, filled = 0;
  var elP = document.getElementById('eng-passed'), elC = document.getElementById('eng-caught'), elS = document.getElementById('eng-slipped');
  function show() { if (elP) { elP.textContent = stats.passed; elC.textContent = stats.caught; elS.textContent = stats.slipped; } }
  document.querySelectorAll('[data-gate]').forEach(function (b) {
    b.addEventListener('click', function () {
      var g = gates[+b.dataset.gate]; g.on = !g.on; b.setAttribute('aria-pressed', g.on ? 'true' : 'false');
      g.grp.children.forEach(function (ch) { if (ch.material) ch.material.opacity !== undefined; });
      g.m.color.copy(lin(g.on ? (+b.dataset.gate === GATES.length - 1 ? C.gold : C.sand) : 0x5A564C));
      g.scan.visible = g.on;
    });
  });
  var reset = document.getElementById('eng-reset');
  if (reset) reset.addEventListener('click', function () { stats = { passed: 0, caught: 0, slipped: 0 }; filled = 0; slot.forEach(function (s) { s.visible = false; }); show(); });
  var W = 0, H = 0;
  function size() { W = cv.clientWidth; H = cv.clientHeight; R.setSize(W, H, false); var a = W / H, v = a < 1.2 ? 9.5 : 6.6; cam.left = -v * a; cam.right = v * a; cam.top = v; cam.bottom = -v; cam.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  var vis = true; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(cv);
  var last = 0;
  function step(dt, t) {
    items.forEach(function (it, i) {
      var o = it.o;
      if (it.st === 0) {
        var prev = it.x; it.x += dt * 2.4;
        for (var g = 0; g < gates.length; g++) {
          if (prev < gx[g] && it.x >= gx[g]) {
            if (g === it.f) { if (gates[g].on) { it.st = 1; it.vy = 0; o.material.color.copy(lin(C.red)); stats.caught++; show(); } else { it.slipped = true; } }
            if (g === gates.length - 1 && gates[g].on && it.call && it.st === 0) { o.material.color.copy(lin(C.gold)); }
          }
        }
        if (it.st === 0 && it.x > 9.2) {
          it.st = 2; if (it.slipped) { stats.slipped++; } else { stats.passed++; } show();
          if (filled < SLOTS) { slot[filled].material.color.copy(lin(it.slipped ? C.red : C.ivory)); slot[filled].visible = true; filled++; }
          else { filled = 0; slot.forEach(function (s) { s.visible = false; }); }
        }
        o.position.set(it.x, .2 + Math.abs(Math.sin(it.x * 3)) * .04, it.z);
      } else if (it.st === 1) {
        it.vy -= dt * 9; o.position.y += it.vy * dt; o.position.z += dt * 2.6; o.rotation.x += dt * 4;
        if (o.position.y < -.6) { o.position.y = -.6; o.position.z = Math.min(o.position.z, 4.2); it.st = 3; it.t = t; }
      } else if (it.st === 2 || (it.st === 3 && t - it.t > 2.5)) {
        // recycle at the start of the line with a new fate
        var minx = Math.min.apply(null, items.filter(function (j) { return j.st === 0; }).map(function (j) { return j.x; }).concat([-11]));
        it.x = Math.min(-11, minx - .55); it.st = 0; it.slipped = false; cycle++; it.f = fate(i); it.call = rnd(i + cycle, 7) < .25;
        o.rotation.set(0, 0, 0); o.material.color.copy(lin(C.ivory));
      }
    });
    gates.forEach(function (g, i) { g.scan.material.opacity = g.on ? .08 + Math.max(0, Math.sin(t * 2 + i)) * .07 : 0; });
  }
  (function loop(ms) {
    var t = (ms || 0) / 1000, dt = Math.min(.05, t - last); last = t;
    if (vis) { if (!calm) step(dt, t); R.render(S, cam); }
    requestAnimationFrame(loop);
  })(0);
  if (calm) { for (var s = 0; s < 400; s++) step(.05, s * .05); show(); }
})();

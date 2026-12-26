/* Hundred Eyes: an explorable field. Move across the plots to see what a verified record holds. Illustration only. */
(function () {
  'use strict';
  var cv = document.getElementById('terrain');
  if (!cv || !window.THREE) return;
  var T = THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  var lin = function (c) { return new T.Color(c).convertSRGBToLinear(); };
  var P = { green: 0x1F4A35, green2: 0x2F6B47, sage: 0x9DB59A, sage2: 0xBFCDB3, gold: 0xC9963A, ivory: 0xF6F1E7, stone: 0xE2D9C6 };
  var M = function (c) { return new T.MeshLambertMaterial({ color: lin(c), flatShading: true }); };
  var S = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, -100, 200);
  S.add(new T.HemisphereLight(lin(0xFFFBF2), lin(0xBDB39E), .78));
  var d = new T.DirectionalLight(lin(0xFFF6E8), .6); d.position.set(-14, 26, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); S.add(d);
  var world = new T.Group(); S.add(world);
  var rnd = function (i, s) { var q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
  var hgt = function (x, z) { return Math.sin(x * .32 + .6) * .45 + Math.sin(z * .38 + x * .15) * .4; };
  var cols = [P.green2, P.sage, P.sage2, P.green2, P.sage, P.sage2, P.green, P.sage, P.green2, P.stone];
  var crops = ['Onion', 'Pomegranate', 'Sugarcane', 'Soybean', 'Tomato', 'Jowar', 'Grapes', 'Cotton', 'Fallow'];
  var n = 8, cell = 1.7, o0 = -(n - 1) * cell / 2, plots = [];
  var base = new T.Mesh(new T.BoxGeometry(n * cell + .5, .7, n * cell + .5), M(P.stone)); base.position.y = -1.35; base.receiveShadow = true; world.add(base);
  for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
    var x = o0 + i * cell, z = o0 + j * cell, k = Math.floor(rnd(i * 7 + j, 3) * cols.length), c = cols[k];
    var h = .35 + hgt(x, z) * .5 + 1;
    var m = new T.Mesh(new T.BoxGeometry(cell * .92, h, cell * .92), M(c)); m.position.set(x, h / 2 - 1, z); m.castShadow = m.receiveShadow = true;
    m.userData = { id: i * n + j + 1, crop: c === P.stone ? 'Fallow' : crops[Math.floor(rnd(i, j + 4) * 8)], top: h - 1, base: c };
    world.add(m); plots.push(m);
    if (c !== P.stone && rnd(i, j) < .55) {
      var dir = rnd(j, i) < .5;
      for (var r = 0; r < 4; r++) { var off = -cell * .3 + r * cell * .2; var g = dir ? new T.BoxGeometry(cell * .8, .06, .07) : new T.BoxGeometry(.07, .06, cell * .8);
        var row = new T.Mesh(g, M(c === P.green2 || c === P.green ? P.sage : P.green2)); row.position.set(x + (dir ? 0 : off), h - 1 + .03, z + (dir ? off : 0)); world.add(row); }
    }
  }
  function pin(x, z, s, c) {
    var top = 0; plots.forEach(function (p) { if (Math.abs(p.position.x - x) < .1 && Math.abs(p.position.z - z) < .1) top = p.userData.top; });
    var g = new T.Group(); var cone = new T.Mesh(new T.ConeGeometry(.28, .8, 8), M(c)); cone.rotation.x = Math.PI; cone.position.y = .4; cone.castShadow = true; g.add(cone);
    var hd = new T.Mesh(new T.IcosahedronGeometry(.42, 0), M(c)); hd.position.y = 1.05; hd.castShadow = true; g.add(hd);
    g.position.set(x, top, z); g.scale.setScalar(s); world.add(g); return g;
  }
  var pins = [pin(o0 + 2 * cell, o0 + 5 * cell, 1.3, P.gold), pin(o0 + 5 * cell, o0 + 2 * cell, 1.15, P.gold), pin(o0 + 6 * cell, o0 + 6 * cell, 1.05, P.green)];
  var hl = new T.Mesh(new T.BoxGeometry(cell * .98, .08, cell * .98), new T.MeshBasicMaterial({ color: lin(P.gold), transparent: true, opacity: .85 })); hl.visible = false; world.add(hl);
  var tip = document.getElementById('terrain-tip'), ray = new T.Raycaster(), mouse = new T.Vector2(), hover = null;
  var W = 0, H = 0, aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  function size() { W = cv.clientWidth; H = cv.clientHeight; R.setSize(W, H, false); var a = W / H, v = a < 1 ? 13 : 9.4; cam.left = -v * a; cam.right = v * a; cam.top = v; cam.bottom = -v; cam.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  cv.addEventListener('pointermove', function (e) {
    var b = cv.getBoundingClientRect(); mouse.x = (e.clientX - b.left) / b.width * 2 - 1; mouse.y = -(e.clientY - b.top) / b.height * 2 + 1;
    aim.x = mouse.x * .35; aim.y = mouse.y * .15;
    ray.setFromCamera(mouse, cam); var hit = ray.intersectObjects(plots)[0];
    if (hit) {
      var p = hit.object; hover = p; hl.visible = true; hl.position.set(p.position.x, p.userData.top + .05, p.position.z);
      if (tip) {
        tip.hidden = false; tip.style.left = Math.min(b.width - 230, e.clientX - b.left + 16) + 'px'; tip.style.top = Math.max(0, e.clientY - b.top - 20) + 'px';
        tip.querySelector('[data-k=id]').textContent = 'Plot ' + p.userData.id;
        tip.querySelector('[data-k=crop]').textContent = p.userData.crop;
      }
    } else { hover = null; hl.visible = false; if (tip) tip.hidden = true; }
  });
  cv.addEventListener('pointerleave', function () { hover = null; hl.visible = false; aim.x = aim.y = 0; if (tip) tip.hidden = true; });
  var vis = true; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(cv);
  var drawn = false;
  (function loop(ms) {
    var t = (ms || 0) / 1000;
    if (vis && !(calm && drawn)) {
      cur.x += (aim.x - cur.x) * .06; cur.y += (aim.y - cur.y) * .06;
      var ang = Math.PI / 4 + (calm ? 0 : Math.sin(t * .15) * .12) + cur.x;
      cam.position.set(Math.sin(ang) * 26, 20 + cur.y * 6, Math.cos(ang) * 26); cam.lookAt(0, -.6, 0);
      if (!calm) pins.forEach(function (p, i) { p.children.forEach(function (c) { }); p.position.y += Math.sin(t * 2 + i) * .002; });
      R.render(S, cam); drawn = true;
    }
    requestAnimationFrame(loop);
  })(0);
})();

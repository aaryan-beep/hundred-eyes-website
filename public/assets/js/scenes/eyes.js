/* Hundred Eyes: the hero sphere of a hundred eyes. Drag to turn it; the eyes follow the pointer. */
(function () {
  'use strict';
  var cv = document.getElementById('eyes');
  if (!cv || !window.THREE) return;
  var T = THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  var S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100), N = 100;
  var geo = new T.SphereGeometry(1, 40, 28);
  var aG = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2),
      aB = new T.InstancedBufferAttribute(new Float32Array(N), 1),
      aK = new T.InstancedBufferAttribute(new Float32Array(N), 1);
  geo.setAttribute('gaze', aG); geo.setAttribute('open', aB); geo.setAttribute('gild', aK);
  var mat = new T.ShaderMaterial({ vertexShader: `attribute vec2 gaze;attribute float open,gild;varying vec3 p,n,v;varying vec2 g;varying float o,k;
void main(){p=position;g=gaze;o=open;k=gild;mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);n=normalize(mat3(m)*position);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `varying vec3 p,n,v;varying vec2 g;varying float o,k;
void main(){vec3 N=normalize(n),V=normalize(v),L=normalize(vec3(-.45,.8,.65)),H=normalize(L+V);
float df=max(dot(N,L),0.),sp=max(dot(N,H),0.),rim=pow(1.-max(dot(N,V),0.),2.6);
vec3 lid=mix(vec3(.105,.093,.07),vec3(.70,.44,.13),k);
vec3 lc=lid*(.35+df*1.15)+mix(vec3(.5,.44,.34),vec3(1.,.82,.5),k)*pow(sp,28.)*.8+rim*mix(vec3(.62,.43,.2),vec3(1.,.78,.42),k)*(.35+.65*max(N.y*.5+.6,0.));
float ax=1.-pow(abs(p.x)/.9,2.);float e=o*.62*max(ax,0.);float a=fwidth(p.y)*1.3+.002;
float in_=smoothstep(a,-a,abs(p.y)-e)*step(0.,p.z)*step(abs(p.x),.9);
vec3 gz=normalize(vec3(g,sqrt(max(1.-dot(g,g),.05))));float d=acos(clamp(dot(normalize(p),gz),-1.,1.));
float an=atan(p.y-gz.y,p.x-gz.x);float fib=.75+.25*sin(an*34.+sin(an*9.)*3.);
vec3 scl=vec3(.975,.95,.89)*(.5+.62*df);vec3 iris=mix(vec3(.74,.49,.17),vec3(.25,.15,.05),k)*fib*(.55+.75*df)*mix(1.25,.55,smoothstep(.2,.47,d));
float w=fwidth(d)*1.2+.004;vec3 ey=mix(iris,scl,smoothstep(.47-w,.47+w,d));ey=mix(vec3(.03,.028,.022),ey,smoothstep(.215-w,.215+w,d));
ey*=mix(.45,1.,smoothstep(0.,.17,e-p.y));ey+=vec3(1.)*pow(sp,160.)*1.1;
gl_FragColor=vec4(pow(mix(lc,ey,in_),vec3(.92)),1.);}`, extensions: { derivatives: true } });
  var M = new T.InstancedMesh(geo, mat, N); M.frustumCulled = false; S.add(M);
  var base = [], rnd = function (i, s) { var q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
  for (var i = 0; i < N; i++) {
    var y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    base.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(2.15));
    aK.setX(i, i === 44 ? 1 : 0);
  }
  var ptr = { x: 0, y: 0, tx: 0, ty: 0, on: -1e9 }, rot = { x: .25, y: 3.4, vx: 0, vy: 0 }, drag = null;
  var host = cv.parentElement;
  addEventListener('pointermove', function (e) {
    ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = 1 - e.clientY / innerHeight * 2; ptr.on = performance.now();
    if (drag) { rot.vy = (e.clientX - drag.x) * .006; rot.vx = (e.clientY - drag.y) * .004; rot.y += rot.vy; rot.x = Math.max(-.9, Math.min(.9, rot.x + rot.vx)); drag = { x: e.clientX, y: e.clientY }; }
  }, { passive: true });
  host.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button')) return; drag = { x: e.clientX, y: e.clientY }; host.classList.add('dragging'); });
  addEventListener('pointerup', function () { drag = null; host.classList.remove('dragging'); });
  var W = 0, H = 0, wide = true;
  function size() { W = cv.clientWidth; H = cv.clientHeight; wide = W > 900; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  var vis = true; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv);
  var Z = new T.Vector3(0, 0, 1), E = new T.Euler(), q = new T.Quaternion(), qi = new T.Quaternion(), pos = new T.Vector3(),
      dir = new T.Vector3(), tg = new T.Vector3(), mt = new T.Matrix4(), one = new T.Vector3();
  function draw(ms) {
    var t = calm ? 2 : ms / 1000;
    if (!calm && ms - ptr.on > 2600) { ptr.tx = Math.sin(t * .7) * .75; ptr.ty = Math.sin(t * .43) * .55; }
    ptr.x += (ptr.tx - ptr.x) * .07; ptr.y += (ptr.ty - ptr.y) * .07;
    if (!drag) { rot.vy *= .95; rot.y += rot.vy + (calm ? 0 : .0016); rot.vx *= .9; rot.x += (.25 - rot.x) * .02; }
    var fit = wide ? Math.max(1, 1.5 / (W / H)) : Math.max(1, .75 / (W / H));
    cam.position.set(ptr.x * .35, ptr.y * .25, 9.8 * fit); cam.lookAt(0, 0, 0);
    cam.setViewOffset(W, H, wide ? -W * .29 : 0, wide ? 0 : H * .2, W, H);
    tg.set(ptr.x * 5 + (wide ? -1.5 : 0), ptr.y * 3.4, 7);
    E.set(rot.x, rot.y, 0);
    for (var i = 0; i < N; i++) {
      pos.copy(base[i]).applyEuler(E);
      dir.copy(pos).normalize(); dir.z += .75; q.setFromUnitVectors(Z, dir.normalize());
      var s = i === 44 ? .38 : .335; one.set(s, s, s); mt.compose(pos, q, one); M.setMatrixAt(i, mt);
      qi.copy(q).invert(); dir.copy(tg).sub(pos).normalize().applyQuaternion(qi);
      var b = dir.z < 0 ? .3 : 1;
      aG.setXY(i, T.MathUtils.clamp(dir.x * .5, -.42, .42) * b, T.MathUtils.clamp(dir.y * .45, -.24, .24) * b);
      var cyc = (t * .24 + rnd(i, 9) * 1.7) % 1.7; aB.setX(i, calm ? 1 : (cyc < .045 ? Math.abs(cyc / .0225 - 1) : 1));
    }
    M.instanceMatrix.needsUpdate = aG.needsUpdate = aB.needsUpdate = true; aK.needsUpdate = true;
    R.render(S, cam);
  }
  var drawn = false;
  (function loop(ms) { if (vis && !(calm && drawn && !drag)) { draw(ms || 0); drawn = true; } requestAnimationFrame(loop); })(0);
})();

/* =========================================================
   Three.js: летящий пух на главной и созвездие Бугу-Эне
   ========================================================= */
(function () {
  'use strict';
  if (!window.THREE) return;
  const THREE = window.THREE;
  const PR = Math.min(window.devicePixelRatio || 1, 2);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = e.clientX / innerWidth - 0.5;
    mouse.ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  function renderer(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    r.setPixelRatio(PR);
    r.setClearColor(0x000000, 0);
    return r;
  }

  function watch(el, cb) {
    new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { threshold: 0 }).observe(el);
  }

  /* ---------------- 1. Тополиный пух над озером ---------------- */
  (function hero() {
    const canvas = document.getElementById('hero-particles');
    if (!canvas) return;
    const R = renderer(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 1, 1000);
    camera.position.z = 120;

    const COUNT = innerWidth < 700 ? 140 : 320;
    const pos = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT), size = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 340;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 220;
      pos[i * 3 + 2] = -160 + Math.random() * 210;
      seed[i] = Math.random() * 100;
      size[i] = 1.5 + Math.pow(Math.random(), 2) * 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uPR: { value: PR }, uScale: { value: 1 } },
      vertexShader: `
        attribute float aSeed; attribute float aSize;
        uniform float uTime; uniform float uPR; uniform float uScale;
        varying float vAlpha;
        void main(){
          vec3 p = position;
          p.y = mod(p.y - uTime*(1.2 + fract(aSeed)*2.5) + 110.0, 220.0) - 110.0;
          p.x = mod(p.x + uTime*(2.5 + fract(aSeed*7.0)*3.0) + sin(uTime*0.35 + aSeed)*7.0 + 170.0, 340.0) - 170.0;
          p.z += sin(uTime*0.2 + aSeed*3.0)*6.0;
          vec4 mv = modelViewMatrix * vec4(p,1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPR * uScale * (120.0 / -mv.z);
          vAlpha = 0.45 + 0.4*sin(uTime*0.9 + aSeed);
        }`,
      fragmentShader: `
        varying float vAlpha;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          float a = smoothstep(0.5, 0.0, d);
          a = pow(a, 1.6);
          gl_FragColor = vec4(1.0, 0.99, 0.96, a * vAlpha);
        }`
    });
    scene.add(new THREE.Points(geo, mat));

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      R.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      mat.uniforms.uScale.value = h / 900;
    }
    resize();
    window.addEventListener('resize', resize);

    let visible = true;
    watch(canvas, (v) => (visible = v));
    const clock = new THREE.Clock();
    (function loop() {
      requestAnimationFrame(loop);
      if (!visible) return;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      mat.uniforms.uTime.value = clock.getElapsedTime();
      camera.position.x = mouse.x * 18;
      camera.position.y = -mouse.y * 10;
      camera.lookAt(0, 0, 0);
      R.render(scene, camera);
    })();
  })();

  /* ---------------- 2. Мүйүздүү Бугу-Эне ---------------- */
  function drawDeer(ctx) {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const ell = (x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill(); };
    const poly = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); };
    const line = (pts, w) => { ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };

    // туловище
    ell(445, 402, 122, 56, -0.05);
    ell(548, 396, 60, 62);
    ell(336, 408, 62, 64);
    ell(445, 428, 96, 30);
    // шея
    poly([[282, 392], [366, 366], [316, 232], [266, 220], [250, 256]]);
    // голова
    ell(252, 218, 48, 24, 0.42);
    ell(216, 242, 20, 14, 0.5);
    // уши
    ell(290, 194, 22, 8, -0.65);
    // хвост
    ell(612, 366, 12, 7, -0.4);
    // ноги (бедро толще, голень тоньше)
    line([[306, 440], [300, 552]], 15); line([[300, 552], [304, 652]], 8);
    line([[350, 446], [356, 552]], 13); line([[356, 552], [352, 652]], 7);
    line([[528, 420], [562, 530]], 22); line([[562, 530], [546, 652]], 8);
    line([[572, 420], [602, 524]], 18); line([[602, 524], [592, 652]], 7);
    // копыта
    [[304, 656], [352, 656], [546, 656], [592, 656]].forEach(([x, y]) => ell(x, y, 7, 5));

    // рога
    function antler(x, y, ang, len, w, side) {
      for (let k = 0; k < 6; k++) {
        const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
        line([[x, y], [nx, ny]], w);
        if (k >= 1 && k <= 4) {
          const ta = ang - 0.95 - side * 0.1;
          const tl = len * (k === 1 ? 1.15 : 0.95);
          const tx = nx + Math.cos(ta) * tl, ty = ny + Math.sin(ta) * tl;
          const mx = nx + Math.cos(ta + 0.25) * tl * 0.5, my = ny + Math.sin(ta + 0.25) * tl * 0.5;
          line([[nx, ny], [mx, my], [tx, ty]], w * 0.6);
        }
        x = nx; y = ny;
        ang += k < 3 ? 0.1 : -0.18;
        len *= 0.93; w *= 0.84;
      }
      // короона на конце
      line([[x, y], [x + Math.cos(ang - 0.6) * 22, y + Math.sin(ang - 0.6) * 22]], w);
      line([[x, y], [x + Math.cos(ang + 0.4) * 20, y + Math.sin(ang + 0.4) * 20]], w);
    }
    antler(282, 190, -1.35, 46, 9, 0);
    ctx.globalAlpha = 0.85;
    antler(300, 196, -1.2, 44, 8, 1);
    ctx.globalAlpha = 1;
  }

  (function deer() {
    const canvas = document.getElementById('deer-canvas');
    if (!canvas) return;
    const R = renderer(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 1, 2000);
    camera.position.z = 220;

    // сэмплирование силуэта
    const W = 800, H = 720;
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const ctx = off.getContext('2d');
    drawDeer(ctx);
    const data = ctx.getImageData(0, 0, W, H).data;
    const pts = [], edge = [];
    const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : data[(y * W + x) * 4 + 3];
    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        if (A(x, y) > 120) {
          pts.push(x, y);
          if (A(x - 3, y) < 120 || A(x + 3, y) < 120 || A(x, y - 3) < 120 || A(x, y + 3) < 120) edge.push(x, y);
        }
      }
    }
    const COUNT = innerWidth < 700 ? 3500 : 7000;
    const target = new Float32Array(COUNT * 3), start = new Float32Array(COUNT * 3), rnd = new Float32Array(COUNT * 3);
    const S = 4.6, CX = 430, CY = 420;
    for (let i = 0; i < COUNT; i++) {
      const src = Math.random() < 0.45 ? edge : pts;
      const k = Math.floor(Math.random() * (src.length / 2));
      target[i * 3] = (src[k * 2] - CX + Math.random() * 2) / S;
      target[i * 3 + 1] = -(src[k * 2 + 1] - CY + Math.random() * 2) / S;
      target[i * 3 + 2] = (Math.random() - 0.5) * 6;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), rr = 120 + Math.random() * 160;
      start[i * 3] = rr * Math.sin(ph) * Math.cos(th);
      start[i * 3 + 1] = rr * Math.sin(ph) * Math.sin(th);
      start[i * 3 + 2] = rr * Math.cos(ph) - 60;
      rnd[i * 3] = Math.random(); rnd[i * 3 + 1] = Math.random(); rnd[i * 3 + 2] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(target, 3));
    geo.setAttribute('aStart', new THREE.BufferAttribute(start, 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 3));

    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uProgress: { value: 0 }, uPR: { value: PR }, uScale: { value: 1 } },
      vertexShader: `
        attribute vec3 aStart; attribute vec3 aRand;
        uniform float uTime; uniform float uProgress; uniform float uPR; uniform float uScale;
        varying vec3 vColor; varying float vAlpha;
        void main(){
          float d = aRand.x * 0.45;
          float k = clamp((uProgress - d) / 0.55, 0.0, 1.0);
          k = k*k*(3.0 - 2.0*k);
          vec3 p = mix(aStart, position, k);
          float amp = 0.25 + (1.0 - k) * 5.0;
          p += vec3(sin(uTime*0.7 + aRand.y*20.0), cos(uTime*0.6 + aRand.z*20.0), sin(uTime*0.5 + aRand.x*30.0)) * amp;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.1 + aRand.y * aRand.y * 3.2) * uPR * uScale * (220.0 / -mv.z);
          vColor = mix(vec3(1.0, 0.80, 0.52), vec3(0.92, 0.95, 1.0), aRand.z);
          vAlpha = (0.6 + 0.4 * sin(uTime * 1.6 + aRand.x * 40.0)) * (0.35 + 0.65 * k);
        }`,
      fragmentShader: `
        varying vec3 vColor; varying float vAlpha;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vColor, pow(a, 1.8) * vAlpha);
        }`
    });
    const group = new THREE.Group();
    group.add(new THREE.Points(geo, mat));
    scene.add(group);

    // звёзды
    const SC = 900;
    const sp = new Float32Array(SC * 3), ss = new Float32Array(SC);
    for (let i = 0; i < SC; i++) {
      sp[i * 3] = (Math.random() - 0.5) * 900;
      sp[i * 3 + 1] = (Math.random() - 0.2) * 500;
      sp[i * 3 + 2] = -300 - Math.random() * 300;
      ss[i] = Math.random();
    }
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    sgeo.setAttribute('aRand', new THREE.BufferAttribute(ss, 1));
    const smat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPR: { value: PR } },
      vertexShader: `
        attribute float aRand; uniform float uTime; uniform float uPR; varying float vA;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (0.8 + aRand*2.2) * uPR;
          vA = 0.3 + 0.7 * (0.5 + 0.5*sin(uTime*(0.5+aRand*2.0) + aRand*60.0));
        }`,
      fragmentShader: `
        varying float vA;
        void main(){ float d = length(gl_PointCoord-0.5); gl_FragColor = vec4(0.9,0.94,1.0, smoothstep(0.5,0.0,d)*vA); }`
    });
    scene.add(new THREE.Points(sgeo, smat));

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      R.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const vw = vh * camera.aspect;
      const wide = camera.aspect > 1.15;
      const s = Math.min(vh * (wide ? 0.5 : 0.42) / 137, (wide ? vw * 0.3 : vw * 0.8) / 95);
      group.scale.setScalar(s);
      group.position.x = wide ? vw * 0.27 : 0;
      group.position.y = -vh * (wide ? 0.17 : 0.1) + 52 * s;
      mat.uniforms.uScale.value = Math.max(0.6, s);
    }
    resize();
    window.addEventListener('resize', resize);

    let visible = false, target01 = 0;
    watch(canvas, (v) => { visible = v; if (v) target01 = 1; });
    const clock = new THREE.Clock();
    let prog = 0;
    (function loop() {
      requestAnimationFrame(loop);
      if (!visible) return;
      const t = clock.getElapsedTime();
      prog += (target01 - prog) * 0.012;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uProgress.value = prog * 1.05;
      smat.uniforms.uTime.value = t;
      group.rotation.y = mouse.x * 0.3 + Math.sin(t * 0.25) * 0.08;
      group.rotation.x = mouse.y * 0.18;
      R.render(scene, camera);
    })();
  })();
})();

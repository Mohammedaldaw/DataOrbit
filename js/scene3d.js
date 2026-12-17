/* 3D scene engine (Three.js + GSAP) for lessons with view: 'iso'.
   Same lesson format and step actions as js/iso.js (which stays as the 2.5D fallback):
   nodes {gx, gy, label, sub, icon, tone, size, info, hidden}, edges {from, to, route, tone, label, dashed},
   zones {gx, gy, gw, gh, label, tone}, tables {dock, title, cols, rows}, step actions show/hide/focus/note/flow/rows/metric/state/label/edgeLabel.
   Blocks are real 3D meshes with lighting and soft shadows; labels, tables and notes are crisp HTML over the canvas.
   Drag to turn the camera, scroll to zoom, double-click to reset. */
(function () {
  'use strict';
  const THREE = window.THREE, gsap = window.gsap;
  if (!THREE || !gsap) return;

  const TILE = 6;
  // Default camera turn: a three-quarter front view, so the left-to-right flow (gx) runs across the wide stage
  // and nodes stacked on gy separate vertically instead of piling up on a diagonal.
  const YAW0 = -0.42;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
  const TONES = { src: '--t-src', store: '--t-store', proc: '--t-proc', serve: '--t-serve', user: '--t-user', stream: '--t-stream' };
  const FLOW = { write: '--c-write', read: '--c-read', ok: '--c-ok', err: '--c-err', warn: '--c-warn', muted: '--c-muted', base: '--c-base' };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function webglOK() {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  }

  function roundedRect(w, d, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  // Icon tile texture: rounded panel with the lesson's line icon, drawn from the shared SVG icon set.
  const iconCache = {};
  function iconTexture(name, color, bg) {
    const key = name + color + bg;
    if (iconCache[key]) return iconCache[key];
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, 240, 240, 48); g.fill();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="150" height="150" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${(window.DEIcons || {})[name] || ''}</svg>`;
    const img = new Image();
    img.onload = () => { g.drawImage(img, 53, 53, 150, 150); tex.needsUpdate = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    iconCache[key] = tex;
    return tex;
  }

  let glowTex = null;
  function glowTexture() {
    if (glowTex) return glowTex;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,255,255,.45)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    glowTex = new THREE.CanvasTexture(c);
    return glowTex;
  }

  class Scene3D {
    constructor(container, overlay) {
      this.container = container;
      this.overlay = overlay;
      this.gen = 0;
      this.timers = [];
      this.tweens = [];
      this.lang = 'en';
      this.T = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v.en || '') : (v == null ? '' : v);
      this.is3D = true;
    }

    static supported() { return !!(THREE && gsap) && webglOK(); }

    /* ---------- build ---------- */
    load(L) {
      this.dispose(true);
      this.L = L;
      this.items = {};
      const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
      this.dark = dark;

      const W = this.container.clientWidth || 900, H = this.container.clientHeight || 520;
      const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      r.setSize(W, H);
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
      r.outputColorSpace = THREE.SRGBColorSpace;
      r.domElement.className = 'scene3d';
      this.container.appendChild(r.domElement);

      const scene = this.scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xffffff, dark ? 0x202028 : 0xd8d2c4, dark ? 0.85 : 1.05));
      const sun = this.sun = new THREE.DirectionalLight(0xffffff, dark ? 1.3 : 1.6);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.radius = 6;
      scene.add(sun);
      scene.add(sun.target);

      this.camera = new THREE.PerspectiveCamera(26, W / H, 0.5, 2000);

      // HTML layers: labels follow 3D positions; cards, notes and pop-ups like the 2.5D engine.
      this.overlay.innerHTML = '<div class="l3"></div><div class="iso-tables"></div><div class="iso-notes"></div><div class="iso-pop" hidden></div>';
      this.labelsEl = this.overlay.querySelector('.l3');
      this.tablesEl = this.overlay.querySelector('.iso-tables');
      this.notesEl = this.overlay.querySelector('.iso-notes');
      this.popEl = this.overlay.querySelector('.iso-pop');
      this.anchors = [];   // {el, pos: Vector3, dx, dy}

      const nodes = (L.nodes || []);
      nodes.forEach(n => { n._x = n.gx * TILE; n._z = n.gy * TILE; n._w = 3.0 * (n.size || 1); n._h = 1.05 * (n.size || 1); });
      this.makeGround(nodes);
      (L.zones || []).forEach(z => this.makeZone(z));
      nodes.forEach(n => this.makeNode(n));
      (L.edges || []).forEach(e => this.makeEdge(e));
      (L.tables || []).forEach(t => this.makeTable(t));
      this.packets = new THREE.Group(); scene.add(this.packets);

      this.fitCamera();
      this.bindInput();
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.container);
      this.reset();
      const loop = () => { this.raf = requestAnimationFrame(loop); this.render(); };
      loop();
    }

    makeGround(nodes) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      nodes.forEach(n => { x0 = Math.min(x0, n._x); x1 = Math.max(x1, n._x); z0 = Math.min(z0, n._z); z1 = Math.max(z1, n._z); });
      (this.L.zones || []).forEach(z => { x0 = Math.min(x0, (z.gx - 0.5) * TILE); z0 = Math.min(z0, (z.gy - 0.5) * TILE); x1 = Math.max(x1, (z.gx - 0.5 + z.gw) * TILE); z1 = Math.max(z1, (z.gy - 0.5 + z.gh) * TILE); });
      if (!isFinite(x0)) { x0 = z0 = -5; x1 = z1 = 5; }
      this.bounds = { x0: x0 - TILE * 0.6, x1: x1 + TILE * 0.6, z0: z0 - TILE * 0.6, z1: z1 + TILE * 0.6 };
      const b = this.bounds, w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      this.center = new THREE.Vector3(cx, 0, cz);
      // platform
      const plat = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(w + 2, d + 2, 1.2), { depth: 0.35, bevelEnabled: false }),
        new THREE.MeshStandardMaterial({ color: this.dark ? 0x23211c : 0xfbf8f2, roughness: 0.95 }));
      plat.rotation.x = -Math.PI / 2; plat.position.set(cx, -0.35, cz); plat.receiveShadow = true;
      this.scene.add(plat);
      // grid lines
      const grid = new THREE.GridHelper(Math.max(w, d) + 2, Math.round((Math.max(w, d) + 2) / (TILE / 3)), this.dark ? 0x3a372f : 0xe6e0d4, this.dark ? 0x302d27 : 0xeee9df);
      grid.position.set(cx, 0.005, cz);
      grid.material.transparent = true; grid.material.opacity = 0.55;
      this.scene.add(grid);
      // shadow catcher
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(w + 30, d + 30), new THREE.ShadowMaterial({ opacity: this.dark ? 0.35 : 0.16 }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(cx, 0.01, cz); sh.receiveShadow = true;
      this.scene.add(sh);
      // sun placement covers the whole board
      this.sun.position.set(cx + 18, 40, cz + 10);
      this.sun.target.position.set(cx, 0, cz);
      const span = Math.max(w, d) * 0.8 + 10, cam = this.sun.shadow.camera;
      cam.left = -span; cam.right = span; cam.top = span; cam.bottom = -span; cam.near = 1; cam.far = 120; cam.updateProjectionMatrix();
    }

    addAnchor(el, pos, dx, dy) { const a = { el, pos, dx: dx || 0, dy: dy || 0 }; this.anchors.push(a); this.labelsEl.appendChild(el); return a; }

    makeZone(z) {
      const x0 = (z.gx - 0.5) * TILE, z0 = (z.gy - 0.5) * TILE, w = z.gw * TILE, d = z.gh * TILE;
      const color = new THREE.Color(css({ bronze: '--z-bronze', silver: '--z-silver', gold: '--z-gold' }[z.tone] || TONES[z.tone] || '--ink-3'));
      const g = new THREE.Group();
      const fill = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(w, d, 1)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.09, depthWrite: false }));
      fill.rotation.x = -Math.PI / 2; fill.position.set(x0 + w / 2, 0.02, z0 + d / 2);
      const pts = roundedRect(w, d, 1).getPoints(40).map(p => new THREE.Vector3(x0 + w / 2 + p.x, 0.03, z0 + d / 2 - p.y));
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: 0.6, gapSize: 0.45, transparent: true, opacity: 0.8 }));
      line.computeLineDistances();
      g.add(fill, line);
      this.scene.add(g);
      const lab = document.createElement('div'); lab.className = 'z3-label'; lab.style.color = '#' + color.getHexString(); lab.textContent = this.T(z.label);
      this.addAnchor(lab, new THREE.Vector3(x0 + 0.6, 0, z0 + 0.6), 0, -14);
      this.items[z.id] = { type: 'zone', data: z, group: g, mats: [fill.material, line.material], baseOp: [0.09, 0.8], labels: [lab] };
    }

    makeNode(n) {
      const color = new THREE.Color(css(TONES[n.tone] || TONES.proc));
      const g = new THREE.Group(); g.position.set(n._x, 0, n._z);
      const body = new THREE.Group(); g.add(body);
      const geo = new THREE.ExtrudeGeometry(roundedRect(n._w, n._w, 0.45), { depth: n._h, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3, curveSegments: 6 });
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({ color: color.clone().lerp(new THREE.Color(this.dark ? 0x1f1d19 : 0xffffff), this.dark ? 0.35 : 0.55), roughness: 0.5, metalness: 0.05, emissive: color, emissiveIntensity: 0 });
      const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.nodeId = n.id;
      body.add(mesh);
      // coloured base band
      const band = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(n._w + 0.02, n._w + 0.02, 0.47), { depth: 0.28, bevelEnabled: false }).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
      band.position.y = 0.02; body.add(band);
      // icon tile on top
      const icon = new THREE.Mesh(new THREE.PlaneGeometry(n._w * 0.56, n._w * 0.56),
        new THREE.MeshBasicMaterial({ map: iconTexture(n.icon || 'server', '#' + color.getHexString(), this.dark ? '#1f1d19' : '#ffffff'), transparent: true }));
      icon.rotation.x = -Math.PI / 2; icon.position.y = n._h + 0.14; body.add(icon);
      // status ring
      const ring = new THREE.Mesh(new THREE.RingGeometry(n._w * 0.78, n._w * 0.92, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; g.add(ring);
      this.scene.add(g);

      const lab = document.createElement('div'); lab.className = 'n3-label';
      lab.innerHTML = '<b></b><span></span>';
      const a = this.addAnchor(lab, new THREE.Vector3(n._x, 0, n._z), 0, 0);
      a.below = n;   // placed under the block's front corner each frame
      this.items[n.id] = { type: 'node', data: n, group: g, body, mesh, ring, mats: [mat, band.material, icon.material], baseOp: [1, 1, 1], labels: [lab], lab };
      this.setNodeText(n.id, n.label, n.sub);
    }

    setNodeText(id, label, sub) {
      const it = this.items[id];
      it.lab.querySelector('b').textContent = this.T(label);
      it.lab.querySelector('span').textContent = this.T(sub);
    }

    makeEdge(e) {
      const a = this.items[e.from].data, b = this.items[e.to].data;
      const route = e.route || ((a._x !== b._x && a._z !== b._z) ? 'xy' : 'direct');
      let pts;
      if (route === 'xy') pts = [[a._x, a._z], [b._x, a._z], [b._x, b._z]];
      else if (route === 'yx') pts = [[a._x, a._z], [a._x, b._z], [b._x, b._z]];
      else pts = [[a._x, a._z], [b._x, b._z]];
      const trim = (p, q, dd) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1; return [p[0] + dx / L * dd, p[1] + dz / L * dd]; };
      pts[0] = trim(pts[0], pts[1], a._w / 2 + 0.7);
      const n = pts.length; pts[n - 1] = trim(pts[n - 1], pts[n - 2], b._w / 2 + 1.1);
      const y = 0.22;
      const path = new THREE.CurvePath();
      for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(pts[i][0], y, pts[i][1]), new THREE.Vector3(pts[i + 1][0], y, pts[i + 1][1])));
      const tone = e.tone || 'base';
      const color = new THREE.Color(css(FLOW[tone] || FLOW.base));
      const g = new THREE.Group();
      const tubeMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(8, pts.length * 24), e.dashed ? 0.05 : 0.08, 6, false), tubeMat);
      g.add(tube);
      // arrow head
      const end = new THREE.Vector3(pts[n - 1][0], y, pts[n - 1][1]), prev = new THREE.Vector3(pts[n - 2][0], y, pts[n - 2][1]);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 16), tubeMat);
      cone.position.copy(end); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(prev).normalize());
      g.add(cone);
      if (e.both) {
        const start = new THREE.Vector3(pts[0][0], y, pts[0][1]), nxt = new THREE.Vector3(pts[1][0], y, pts[1][1]);
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 16), tubeMat);
        c2.position.copy(start); c2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), start.clone().sub(nxt).normalize()); g.add(c2);
      }
      this.scene.add(g);
      const lab = document.createElement('div'); lab.className = 'e3-label';
      this.addAnchor(lab, path.getPointAt(0.5), 0, -10);
      this.items[e.id] = { type: 'edge', data: e, group: g, path, mats: [tubeMat], baseOp: [0.55], labels: [lab], lab, color };
      this.setEdgeLabel(e.id, e.label);
    }

    setEdgeLabel(id, text) {
      const it = this.items[id]; text = this.T(text);
      it.lab.textContent = text || '';
      it.lab.style.display = text ? '' : 'none';
    }

    makeTable(t) {
      const div = document.createElement('div');
      div.className = `iso-card dock-${t.dock || 'tr'}`;
      this.tablesEl.appendChild(div);
      this.items[t.id] = { type: 'table', data: t, div, g: div };
    }
    setRows(id, rows, mark) { return window.DEIsoScene.prototype.setRows.call(this, id, rows, mark); }
    ambientFlows(step) { return window.DEIsoScene.prototype.ambientFlows.call(this, step); }
    setMetric(id, v, tone) { return window.DEIsoScene.prototype.setMetric.call(this, id, v, tone); }

    /* ---------- visibility, focus, state ---------- */
    setOpacity(it, f, dur) {
      it.mats.forEach((m, k) => {
        m.transparent = true;
        const to = it.baseOp[k] * f;
        if (dur) this.tw(gsap.to(m, { opacity: to, duration: dur, ease: 'power2.inOut', overwrite: 'auto' })); else m.opacity = to;
      });
      it.labels.forEach(l => { l.style.opacity = f < 0.5 ? (f > 0.01 ? 0.3 : 0) : 1; });
    }

    setVisible(id, on, animate) {
      const it = this.items[id]; if (!it) return;
      if (it.type === 'table') { it.div.classList.toggle('is-hidden', !on); return; }
      it.visible = on;
      it.labels.forEach(l => l.classList.toggle('is-hidden', !on));
      if (it.type === 'node') {
        gsap.killTweensOf(it.group.scale);
        if (on && animate && !reduce()) { it.group.visible = true; it.group.scale.setScalar(0.01); this.tw(gsap.to(it.group.scale, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'power3.inOut' })); }
        else { it.group.visible = on; it.group.scale.setScalar(1); }
      } else {
        it.group.visible = on;
        if (on && animate && !reduce()) { this.setOpacity(it, 0); this.setOpacity(it, 1, 0.6); } else this.setOpacity(it, 1);
      }
    }

    applyState(it, s) {
      if (!it || it.type !== 'node') return;
      it.state = s || '';
      gsap.killTweensOf(it.ring.material); gsap.killTweensOf(it.mesh.material);
      const col = s === 'ok' ? css('--c-ok') : s === 'warn' ? css('--c-warn') : s === 'err' ? css('--c-err') : css(TONES[it.data.tone] || TONES.proc);
      it.ring.material.color.set(col);
      it.mesh.material.emissive.set(s === 'err' ? css('--c-err') : col);
      if (!s) { it.ring.material.opacity = 0; it.mesh.material.emissiveIntensity = 0; return; }
      it.ring.material.opacity = 0.75;
      it.mesh.material.emissiveIntensity = s === 'err' ? 0.35 : 0.12;
      it.labels.forEach(l => l.dataset.state = s);
      if ((s === 'err' || s === 'hot') && !reduce()) this.tw(gsap.to(it.ring.material, { opacity: 0.2, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
    }

    reset() {
      for (const id in this.items) {
        const it = this.items[id];
        if (it.type === 'node') { this.setNodeText(id, it.data.label, it.data.sub); this.applyState(it, ''); it.labels.forEach(l => delete l.dataset.state); }
        if (it.type === 'edge') this.setEdgeLabel(id, it.data.label);
        if (it.type === 'table') this.setRows(id, it.data.rows || [], []);
        if (it.type !== 'table') { this.setVisible(id, !it.data.hidden, false); this.setOpacity(it, 1); }
        else this.setVisible(id, !it.data.hidden, false);
      }
      (this.L.metrics || []).forEach(m => {
        const e = this.overlay.parentNode.querySelector(`[data-metric="${m.id}"]`);
        if (e) { e.querySelector('.m-val').textContent = this.T(m.v); e.className = 'metric'; }
      });
      this.overlay.classList.remove('dimmed');
    }

    tw(t) { this.tweens.push(t); return t; }

    clearStepFx() {
      this.gen++;
      this.timers.forEach(clearTimeout); this.timers = [];
      this.tweens.forEach(t => t.kill()); this.tweens = [];
      if (this.packets) { this.packets.children.slice().forEach(p => { this.packets.remove(p); }); }
      this.anchors = (this.anchors || []).filter(a => { if (a.packet) { a.el.remove(); return false; } return true; });
      if (this.notesEl) this.notesEl.innerHTML = '';
      this.overlay.classList.remove('dimmed');
      this.focusSet = null;
    }

    // A held action fires on its cue word: shows pop in, focus re-eases.
    cue(a) {
      const t = this.apply(a, true, new Set(a.show || [])) || 0;
      if (a.focus) this.applyFocus();
      return t;
    }

    // hold: indices of this step's actions that wait for their cue word (fired later through cue()).
    goTo(steps, i, animate, hold) {
      this.clearStepFx();
      // remember how everything looked, so the change to the new step can be eased instead of snapped
      const prevVisible = {}, prevOp = {};
      for (const id in this.items) {
        const it = this.items[id];
        prevVisible[id] = it.visible;
        if (it.mats) prevOp[id] = it.mats.map(m => m.opacity);
      }
      this.reset();
      this.hidePop();
      for (let k = 0; k < i; k++) (steps[k].do || []).forEach(a => this.apply(a, false));
      // things that appear in this step pop in; things already on screen stay put
      const shown = new Set();
      const held = n => hold && hold.has(n);
      (steps[i].do || []).forEach((a, n) => { if (!held(n)) (a.show || []).forEach(id => { if (!prevVisible[id] && !this.items[id]?.visible) shown.add(id); }); });
      let t = 0;
      const live = animate !== false;
      (steps[i].do || []).forEach((a, n) => { if (!held(n)) t = Math.max(t, this.apply(a, live, shown) || 0); });
      if (live && !(hold && hold.size)) this.ambientFlows(steps[i]);
      if (!live || reduce()) { if (this.focusSet) this.applyFocus(); return t; }
      // Ease every block from its old look to its new one: dimming, un-dimming, and fading out what left.
      const f = this.focusSet;
      this.overlay.classList.toggle('dimmed', !!f);
      for (const id in this.items) {
        const it = this.items[id];
        if (it.type === 'table') { if (f) it.div.classList.toggle('focus', f.has(id)); continue; }
        if (!it.visible) { if (prevVisible[id] && prevOp[id]) this.fadeOut(it, prevOp[id]); continue; }
        const target = f && !f.has(id) ? 0.22 : 1;
        if (shown.has(id)) { if (target < 1) this.setOpacity(it, target, 0.6); continue; }
        if (prevVisible[id] && prevOp[id]) it.mats.forEach((m, k) => { m.opacity = prevOp[id][k]; });
        this.setOpacity(it, target, 0.6);
      }
      return t;
    }

    // A block that is no longer part of the story fades and shrinks away, then hides.
    fadeOut(it, fromOp) {
      it.group.visible = true;
      it.mats.forEach((m, k) => { m.transparent = true; m.opacity = fromOp[k]; this.tw(gsap.to(m, { opacity: 0, duration: 0.45, ease: 'power2.inOut', overwrite: 'auto' })); });
      const done = () => { it.group.visible = false; it.group.scale.setScalar(1); it.mats.forEach((m, k) => { m.opacity = it.baseOp[k]; }); };
      if (it.type === 'node') this.tw(gsap.to(it.group.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 0.45, ease: 'power2.inOut', onComplete: done }));
      else this.tw(gsap.delayedCall(0.46, done));
    }

    apply(a, live, shown) {
      if (a.flow) return live ? this.flow(a) : 0;
      if (a.note) { if (live) this.timers.push(setTimeout(() => this.note(a), 60)); return 0; }
      if (a.show) { a.show.forEach(id => this.setVisible(id, true, live && shown && shown.has(id))); return 0; }
      if (a.hide) { a.hide.forEach(id => this.setVisible(id, false)); return 0; }
      if (a.rows) { this.setRows(a.rows, a.set, live ? a.mark : []); return 0; }
      if (a.metric) { this.setMetric(a.metric, a.v, a.tone); return 0; }
      if (a.state) { this.applyState(this.items[a.state], a.s); return 0; }
      if (a.label) { const it = this.items[a.label]; if (it) this.setNodeText(a.label, a.text != null ? a.text : it.data.label, a.sub != null ? a.sub : it.data.sub); return 0; }
      if (a.edgeLabel) { this.setEdgeLabel(a.edgeLabel, a.text); return 0; }
      if (a.focus && live) { this.focusSet = new Set(a.focus); }
      return 0;
    }

    applyFocus() {
      const f = this.focusSet;
      this.overlay.classList.add('dimmed');
      for (const id in this.items) {
        const it = this.items[id];
        if (it.type === 'table') { it.div.classList.toggle('focus', f.has(id)); continue; }
        if (!it.visible) continue;
        this.setOpacity(it, f.has(id) ? 1 : 0.22, 0.4);
      }
    }

    /* ---------- projection and overlays ---------- */
    project(v) {
      const p = v.clone().project(this.camera);
      const w = this.renderer.domElement.clientWidth, h = this.renderer.domElement.clientHeight;
      const cr = this.renderer.domElement.getBoundingClientRect(), orr = this.overlay.getBoundingClientRect();
      return { x: (p.x + 1) / 2 * w + (cr.left - orr.left), y: (1 - p.y) / 2 * h + (cr.top - orr.top), behind: p.z > 1 };
    }

    nodeTop(n) { return new THREE.Vector3(n._x, n._h + 0.9, n._z); }

    note(a) {
      const it = this.items[a.note];
      if (!it || !this.notesEl) return;
      let pos;
      if (it.type === 'node') pos = this.project(this.nodeTop(it.data));
      else if (it.type === 'table') { const r = it.div.getBoundingClientRect(), o = this.overlay.getBoundingClientRect(); pos = { x: r.left - o.left + r.width / 2, y: r.bottom - o.top + 70 }; }
      else return;
      const d = document.createElement('div');
      d.className = 'iso-note' + (it.type === 'table' ? ' below' : '');
      d.textContent = this.T(a.text);
      d.style.left = pos.x + 'px'; d.style.top = pos.y + 'px';
      this.notesEl.appendChild(d);
      const r = d.getBoundingClientRect(), o = this.overlay.getBoundingClientRect();
      if (r.left < o.left + 8) d.style.left = (pos.x + (o.left + 8 - r.left)) + 'px';
      if (r.right > o.right - 8) d.style.left = (pos.x - (r.right - o.right + 8)) + 'px';
      if (r.top < o.top + 56) { d.classList.add('below'); d.style.top = (pos.y + 80) + 'px'; }
      if (!reduce()) gsap.from(d, { y: 8, opacity: 0, duration: 0.35 });
    }

    showInfo(n) {
      const info = this.T(n.info) || this.T(n.sub);
      const pos = this.project(this.nodeTop(n));
      this.popEl.hidden = false;
      this.popEl.innerHTML = `<button class="pop-x" aria-label="Close">×</button><b>${esc(this.T(n.label))}</b><p>${esc(info)}</p>`;
      this.popEl.style.left = pos.x + 'px'; this.popEl.style.top = pos.y + 'px';
      this.popEl.querySelector('.pop-x').onclick = () => this.hidePop();
      const r = this.popEl.getBoundingClientRect(), o = this.overlay.getBoundingClientRect();
      if (r.left < o.left + 8) this.popEl.style.left = (pos.x + (o.left + 8 - r.left)) + 'px';
      if (r.right > o.right - 8) this.popEl.style.left = (pos.x - (r.right - o.right + 8)) + 'px';
      if (r.top < o.top + 8) this.popEl.style.top = (pos.y + (o.top + 8 - r.top)) + 'px';
    }
    hidePop() { if (this.popEl) this.popEl.hidden = true; }

    /* ---------- packets ---------- */
    flow(a) {
      const it = this.items[a.flow];
      if (!it) return 0;
      const rm = reduce();
      // Packets always loop, even with "reduce motion": the moving packet IS the explanation, and a learner who
      // missed it must be able to see it again. Reduced motion only makes it calmer (one packet, slower).
      const loop = a.loop !== false;
      const count = rm ? 1 : (a.count || 1), gap = a.gap || 420, dur = rm ? 2200 : (a.dur || 1700), delay = a.delay || 0;
      const tone = a.tone || it.data.tone || 'write';
      const color = new THREE.Color(css(FLOW[tone] || FLOW.write));
      const gen = this.gen, path = it.path, label = this.T(a.label);
      const target = this.items[a.reverse ? it.data.from : it.data.to];
      this.timers.push(setTimeout(() => { if (gen === this.gen) { it.active = true; it.mats[0].opacity = 1; } }, delay));
      const spawn = () => {
        if (gen !== this.gen) return;
        const g = new THREE.Group();
        g.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), new THREE.MeshBasicMaterial({ color })));
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        glow.scale.setScalar(2.2); g.add(glow);
        this.packets.add(g);
        let chip = null, anchor = null;
        if (label) {
          chip = document.createElement('div'); chip.className = 'p3-chip'; chip.textContent = label; chip.style.background = '#' + color.getHexString();
          anchor = this.addAnchor(chip, g.position, 0, -22); anchor.packet = true;
        }
        const o = { t: 0 };
        const tween = gsap.to(o, {
          t: 1, duration: dur / 1000, ease: 'power1.inOut',
          onUpdate: () => {
            const p = path.getPointAt(a.reverse ? 1 - o.t : o.t);
            g.position.set(p.x, p.y + 0.35, p.z);
            const fade = o.t < 0.08 ? o.t / 0.08 : (o.t > 0.92 ? (1 - o.t) / 0.08 : 1);
            glow.material.opacity = fade; if (chip) chip.style.opacity = fade;
          },
          onComplete: () => {
            this.packets.remove(g);
            if (anchor) { anchor.el.remove(); this.anchors = this.anchors.filter(x => x !== anchor); }
            if (target && target.type === 'node' && !rm) this.tw(gsap.fromTo(target.body.position, { y: 0 }, { y: 0.45, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }));
          }
        });
        this.tw(tween);
      };
      const burst = () => {
        if (gen !== this.gen) return;
        for (let i = 0; i < count; i++) this.timers.push(setTimeout(spawn, i * gap));
        if (loop) this.timers.push(setTimeout(burst, (count - 1) * gap + dur + 500 + (a.pause || 0)));
      };
      this.timers.push(setTimeout(burst, delay));
      return delay + (count - 1) * gap + dur;
    }

    /* ---------- camera, input, render ---------- */
    fitCamera() {
      const b = this.bounds, c = this.center;
      this.view = this.view || { yaw: YAW0, zoom: 1 };
      const cam = this.camera, W = this.container.clientWidth || 900, H = this.container.clientHeight || 520;
      cam.aspect = W / H; cam.updateProjectionMatrix();
      const corners = [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]].flatMap(([x, z]) => [new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 2.2, z)]);
      const dir = new THREE.Vector3(1, 0.95, 1).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), this.view.yaw);
      // Safe area in NDC: keep room for node labels (wide, and hanging below blocks) and the corner buttons.
      const sx0 = -1 + 2 * 70 / W, sx1 = 1 - 2 * 70 / W, sy0 = -1 + 2 * 46 / H, sy1 = 1 - 2 * 40 / H;
      const span = () => {
        cam.updateMatrixWorld();
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
        corners.forEach(v => { const p = v.clone().project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
        return { x0, x1, y0, y1 };
      };
      cam.clearViewOffset();
      // grow the distance until the content's projected size fits the safe area
      let dist = 20;
      for (let k = 0; k < 60; k++) {
        cam.position.copy(c).addScaledVector(dir, dist); cam.lookAt(c);
        const s = span();
        if (s.x1 - s.x0 < sx1 - sx0 && s.y1 - s.y0 < sy1 - sy0) break;
        dist *= 1.06;
      }
      this.baseDist = dist;
      cam.position.copy(c).addScaledVector(dir, dist / this.view.zoom); cam.lookAt(c);
      // then shift the view so the content sits in the middle of the safe area
      const s = span();
      const offX = ((s.x0 + s.x1) / 2 - (sx0 + sx1) / 2) * W / 2, offY = -((s.y0 + s.y1) / 2 - (sy0 + sy1) / 2) * H / 2;
      cam.setViewOffset(W, H, offX, offY, W, H);
    }

    bindInput() {
      const el = this.renderer.domElement, ray = new THREE.Raycaster(), m = new THREE.Vector2();
      let drag = null, hover = null;
      const pick = ev => {
        const r = el.getBoundingClientRect();
        m.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(m, this.camera);
        const meshes = Object.values(this.items).filter(it => it.type === 'node' && it.visible).map(it => it.mesh);
        const hit = ray.intersectObjects(meshes, false)[0];
        return hit ? this.items[hit.object.userData.nodeId] : null;
      };
      el.addEventListener('pointerdown', ev => { drag = { x: ev.clientX, yaw: this.view.yaw, moved: false }; el.setPointerCapture(ev.pointerId); });
      el.addEventListener('pointermove', ev => {
        if (drag) {
          const dx = ev.clientX - drag.x;
          if (Math.abs(dx) > 3) drag.moved = true;
          this.view.yaw = Math.max(YAW0 - 0.75, Math.min(YAW0 + 0.75, drag.yaw - dx * 0.005));
          this.fitCamera();
          return;
        }
        const it = pick(ev);
        if (it !== hover) {
          if (hover) gsap.to(hover.body.position, { y: 0, duration: 0.25 });
          if (it) gsap.to(it.body.position, { y: 0.35, duration: 0.25 });
          hover = it; el.style.cursor = it ? 'pointer' : 'grab';
        }
      });
      el.addEventListener('pointerup', ev => {
        if (drag && !drag.moved) { const it = pick(ev); if (it) this.showInfo(it.data); else this.hidePop(); }
        drag = null;
      });
      el.addEventListener('wheel', ev => { ev.preventDefault(); this.view.zoom = Math.max(0.8, Math.min(2.2, this.view.zoom * (ev.deltaY < 0 ? 1.08 : 0.93))); this.fitCamera(); }, { passive: false });
      el.addEventListener('dblclick', () => { gsap.to(this.view, { yaw: YAW0, zoom: 1, duration: 0.6, onUpdate: () => this.fitCamera() }); });
      el.setAttribute('aria-label', 'Interactive 3D diagram. Drag to turn, scroll to zoom, click a block for details.');
    }

    resize() {
      if (!this.renderer) return;
      const W = this.container.clientWidth, H = this.container.clientHeight;
      if (!W || !H) return;
      this.renderer.setSize(W, H);
      this.fitCamera();
      if (this.notesEl) this.notesEl.innerHTML = '';
    }

    render() {
      if (!this.renderer) return;
      this.renderer.render(this.scene, this.camera);
      for (const a of this.anchors) {
        let v = a.pos;
        if (a.below) { const n = a.below, w = n._w / 2; v = new THREE.Vector3(n._x + w, 0, n._z + w); }
        const p = this.project(v);
        a.el.style.transform = `translate(-50%, 0) translate(${(p.x + a.dx).toFixed(1)}px, ${(p.y + a.dy + (a.below ? 10 : 0)).toFixed(1)}px)`;
      }
    }

    dispose(keepOverlay) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
      (this.timers || []).forEach(clearTimeout); this.timers = [];
      (this.tweens || []).forEach(t => t.kill()); this.tweens = [];
      if (this.ro) this.ro.disconnect();
      if (this.renderer) {
        this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); });
        this.renderer.dispose();
        this.renderer.domElement.remove();
        this.renderer = null;
      }
      if (!keepOverlay && this.overlay) this.overlay.innerHTML = '';
    }
  }

  window.DEScene3D = Scene3D;
})();

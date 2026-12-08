// ============================================
// WIREFRAME SPIRAL BACKGROUND — Full page, scroll-reactive
// Inspired by SITCON 2026 spiral animation
// Works on desktop, tablet and mobile
// ============================================
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ---- Device detection for performance tuning ----
  const isMobile = window.innerWidth <= 768;
  const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;

  // Create canvas — fixed fullscreen behind everything
  const canvas = document.createElement('canvas');
  canvas.id = 'wireframe-bg';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');
  let W, H;
  // Lower DPR on mobile for performance
  const MAX_DPR = isMobile ? 1.5 : 2;
  let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // ---- 3D Math ----
  function rotateX(p, a) {
    const cos = Math.cos(a), sin = Math.sin(a);
    return [p[0], p[1] * cos - p[2] * sin, p[1] * sin + p[2] * cos];
  }
  function rotateY(p, a) {
    const cos = Math.cos(a), sin = Math.sin(a);
    return [p[0] * cos + p[2] * sin, p[1], -p[0] * sin + p[2] * cos];
  }
  function rotateZ(p, a) {
    const cos = Math.cos(a), sin = Math.sin(a);
    return [p[0] * cos - p[1] * sin, p[0] * sin + p[1] * cos, p[2]];
  }

  const CAM_Z = isMobile ? 500 : 600;
  function project(x, y, z) {
    const scale = CAM_Z / (CAM_Z + z);
    // Center horizontally on mobile/tablet, offset right on desktop
    const cx = isMobile ? 0.5 : isTablet ? 0.55 : 0.62;
    return {
      x: x * scale + W * cx,
      y: y * scale + H * 0.45,
      scale: scale
    };
  }

  // ---- Wireframe Shapes ----
  function createTorus(R, r, segU, segV) {
    const verts = [], edges = [];
    for (let i = 0; i < segU; i++) {
      for (let j = 0; j < segV; j++) {
        const u = (i / segU) * Math.PI * 2;
        const v = (j / segV) * Math.PI * 2;
        verts.push([
          (R + r * Math.cos(v)) * Math.cos(u),
          (R + r * Math.cos(v)) * Math.sin(u),
          r * Math.sin(v)
        ]);
        const idx = i * segV + j;
        edges.push([idx, ((i + 1) % segU) * segV + j]);
        edges.push([idx, i * segV + ((j + 1) % segV)]);
      }
    }
    return { verts, edges };
  }

  function createOctahedron(s) {
    return {
      verts: [[0,s,0],[0,-s,0],[s,0,0],[-s,0,0],[0,0,s],[0,0,-s]],
      edges: [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]]
    };
  }

  function createIcosahedron(size) {
    const t = (1 + Math.sqrt(5)) / 2, s = size / Math.sqrt(1 + t * t);
    return {
      verts: [
        [-s,t*s,0],[s,t*s,0],[-s,-t*s,0],[s,-t*s,0],
        [0,-s,t*s],[0,s,t*s],[0,-s,-t*s],[0,s,-t*s],
        [t*s,0,-s],[t*s,0,s],[-t*s,0,-s],[-t*s,0,s]
      ],
      edges: [
        [0,1],[0,5],[0,7],[0,10],[0,11],[1,5],[1,7],[1,8],[1,9],
        [2,3],[2,4],[2,6],[2,10],[2,11],[3,4],[3,6],[3,8],[3,9],
        [4,5],[4,9],[4,11],[5,9],[5,11],[6,7],[6,8],[6,10],[7,8],[7,10],[8,9],[10,11]
      ]
    };
  }

  // ---- Spiral Layout (adaptive counts) ----
  const SPIRAL_SHAPES = [];
  const NUM_SHAPES = isMobile ? 10 : 14;
  const SPIRAL_TURNS = 2.5;
  const SPIRAL_HEIGHT = isMobile ? 600 : 800;
  const BASE_RADIUS = isMobile ? 50 : 80;
  const TOP_RADIUS = isMobile ? 180 : 280;
  // Torus segments reduced on mobile
  const TORUS_SEG_U = isMobile ? 8 : 10;
  const TORUS_SEG_V = isMobile ? 5 : 6;

  for (let i = 0; i < NUM_SHAPES; i++) {
    const t = i / (NUM_SHAPES - 1);
    const type = i % 3;
    let shape, size;
    if (type === 0) {
      size = (isMobile ? 14 : 18) + t * (isMobile ? 16 : 22);
      shape = createTorus(size, size * 0.35, TORUS_SEG_U, TORUS_SEG_V);
    }
    else if (type === 1) { size = (isMobile ? 10 : 14) + t * (isMobile ? 14 : 18); shape = createOctahedron(size); }
    else { size = (isMobile ? 8 : 12) + t * (isMobile ? 12 : 16); shape = createIcosahedron(size); }

    SPIRAL_SHAPES.push({
      shape, spiralT: t,
      spiralAngle: t * SPIRAL_TURNS * Math.PI * 2,
      spiralRadius: BASE_RADIUS + (TOP_RADIUS - BASE_RADIUS) * t,
      spiralY: (t - 0.5) * SPIRAL_HEIGHT,
      selfRotSpeed: (0.3 + Math.random() * 0.5) * (Math.random() > 0.5 ? 1 : -1),
      selfRotAxis: Math.floor(Math.random() * 3),
      size, type,
      color: type === 0 ? {r:201,g:168,b:76} : type === 1 ? {r:230,g:197,b:94} : {r:180,g:150,b:70}
    });
  }

  const HELIX_POINTS = isMobile ? 70 : 120;
  const NUM_PARTICLES = isMobile ? 15 : 30;

  // ---- Scroll ----
  let scrollY = 0, scrollVelocity = 0, prevScrollY = 0, spinAccumulator = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  // ---- Mouse / Touch parallax ----
  let mouseNX = 0.5, mouseNY = 0.5;
  document.addEventListener('mousemove', (e) => {
    mouseNX = e.clientX / W;
    mouseNY = e.clientY / H;
  }, { passive: true });

  // Touch-based parallax for mobile (using device orientation as fallback)
  if ('DeviceOrientationEvent' in window && isMobile) {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma !== null && e.beta !== null) {
        mouseNX = 0.5 + (e.gamma / 90) * 0.3; // tilt left/right
        mouseNY = 0.5 + ((e.beta - 45) / 90) * 0.3; // tilt forward/back
      }
    }, { passive: true });
  }

  // ---- Visibility ----
  let isVisible = true;
  document.addEventListener('visibilitychange', () => { isVisible = !document.hidden; });

  // ---- Render Loop (Native 60fps+ with delta time) ----
  let lastTime = performance.now();

  function animate(time) {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    // Calculate time elapsed (dt) in seconds, capped to prevent leaps
    const dt = Math.min((time - lastTime) * 0.001, 0.1);
    lastTime = time;

    const t = time * 0.001;

    // Frame-rate independent physics damping
    const dampScroll = 1 - Math.exp(-8 * dt);
    prevScrollY += (scrollY - prevScrollY) * dampScroll;

    // Smooth scroll velocity tracking
    const currentVelocity = scrollY - prevScrollY;
    scrollVelocity = scrollVelocity + (currentVelocity - scrollVelocity) * (1 - Math.exp(-6 * dt));

    // Spin accumulation decays exponentially
    spinAccumulator += scrollVelocity * 0.0006 * dt * 60;
    spinAccumulator *= Math.exp(-1.8 * dt);

    const globalRotY = t * 0.15 + spinAccumulator;
    const globalRotX = -0.25 + (mouseNY - 0.5) * 0.15;
    const globalRotZ = (mouseNX - 0.5) * 0.08;
    const scrollOffset = scrollY * 0.15;
    const scrollFade = Math.max(0.15, 1 - scrollY / (document.documentElement.scrollHeight * 0.6));

    ctx.clearRect(0, 0, W, H);

    // ---- Helix backbone ----
    const hp1 = [], hp2 = [];
    for (let i = 0; i < HELIX_POINTS; i++) {
      const ht = i / (HELIX_POINTS - 1);
      const angle1 = ht * SPIRAL_TURNS * Math.PI * 2 + globalRotY;
      const angle2 = angle1 + Math.PI;
      const radius = BASE_RADIUS + (TOP_RADIUS - BASE_RADIUS) * ht;
      const y = (ht - 0.5) * SPIRAL_HEIGHT - scrollOffset;

      let p1 = rotateZ(rotateX([Math.cos(angle1)*radius, y, Math.sin(angle1)*radius], globalRotX), globalRotZ);
      let p2 = rotateZ(rotateX([Math.cos(angle2)*radius*0.7, y, Math.sin(angle2)*radius*0.7], globalRotX), globalRotZ);

      hp1.push({ ...project(p1[0],p1[1],p1[2]), depth: p1[2] });
      hp2.push({ ...project(p2[0],p2[1],p2[2]), depth: p2[2] });
    }

    // Draw helix 1
    for (let i = 0; i < hp1.length - 1; i++) {
      const a = hp1[i], b = hp1[i+1];
      ctx.strokeStyle = `rgba(201,168,76,${Math.max(0.03, Math.min(0.25, (a.scale-0.3)*0.5)) * scrollFade})`;
      ctx.lineWidth = Math.max(0.3, a.scale * 0.8);
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    }
    // Draw helix 2
    for (let i = 0; i < hp2.length - 1; i++) {
      const a = hp2[i], b = hp2[i+1];
      ctx.strokeStyle = `rgba(180,150,70,${Math.max(0.02, Math.min(0.15, (a.scale-0.3)*0.35)) * scrollFade})`;
      ctx.lineWidth = Math.max(0.2, a.scale * 0.5);
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    }
    // Cross-links
    const crossStep = isMobile ? 8 : 6;
    for (let i = 0; i < HELIX_POINTS; i += crossStep) {
      const a = hp1[i], b = hp2[i];
      const alpha = Math.max(0.02, Math.min(0.1, ((a.scale+b.scale)/2 - 0.3)*0.2)) * scrollFade;
      ctx.strokeStyle = `rgba(201,168,76,${alpha})`;
      ctx.lineWidth = 0.3;
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    }

    // ---- Wireframe Shapes ----
    const toDraw = [];
    SPIRAL_SHAPES.forEach(item => {
      const angle = item.spiralAngle + globalRotY;
      let center = rotateZ(rotateX([
        Math.cos(angle)*item.spiralRadius,
        item.spiralY - scrollOffset,
        Math.sin(angle)*item.spiralRadius
      ], globalRotX), globalRotZ);

      const selfRot = t * item.selfRotSpeed + spinAccumulator * 2;
      const projVerts = item.shape.verts.map(v => {
        let p = [...v];
        if (item.selfRotAxis===0) p=rotateX(p,selfRot);
        else if (item.selfRotAxis===1) p=rotateY(p,selfRot);
        else p=rotateZ(p,selfRot);
        p = rotateY(p, selfRot*0.3);
        return project(p[0]+center[0], p[1]+center[1], p[2]+center[2]);
      });

      toDraw.push({
        projVerts, edges: item.shape.edges, color: item.color,
        depth: center[2], scale: CAM_Z/(CAM_Z+center[2]), type: item.type
      });
    });

    toDraw.sort((a,b) => b.depth - a.depth);

    toDraw.forEach(({ projVerts, edges, color, scale, type }) => {
      const alpha = Math.max(0.05, Math.min(0.5, (scale-0.25)*0.8)) * scrollFade;
      ctx.strokeStyle = `rgba(${color.r},${color.g},${color.b},${alpha})`;
      ctx.lineWidth = Math.max(0.4, scale*1.2);
      edges.forEach(([a,b]) => {
        const va=projVerts[a], vb=projVerts[b];
        if(va&&vb){ ctx.beginPath(); ctx.moveTo(va.x,va.y); ctx.lineTo(vb.x,vb.y); ctx.stroke(); }
      });
      if (scale > 0.6 && type !== 0) {
        projVerts.forEach(v => {
          ctx.beginPath(); ctx.arc(v.x,v.y, Math.max(1,scale*2), 0, Math.PI*2);
          ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},${alpha*0.8})`;
          ctx.fill();
        });
      }
    });

    // ---- Particles ----
    for (let i = 0; i < NUM_PARTICLES; i++) {
      const pt = ((i/NUM_PARTICLES) + t*0.05 + spinAccumulator*0.1) % 1;
      const angle = pt * SPIRAL_TURNS * Math.PI*2 + globalRotY;
      const radius = BASE_RADIUS + (TOP_RADIUS-BASE_RADIUS)*pt;
      const wobble = Math.sin(t*2+i*1.7)*8;
      let p = rotateZ(rotateX([
        Math.cos(angle)*radius+wobble,
        (pt-0.5)*SPIRAL_HEIGHT - scrollOffset + Math.sin(t*1.5+i)*5,
        Math.sin(angle)*radius+wobble
      ], globalRotX), globalRotZ);

      const proj = project(p[0],p[1],p[2]);
      const pA = Math.max(0.05, Math.min(0.4, (proj.scale-0.3)*0.6)) * scrollFade;
      const pS = Math.max(0.5, proj.scale*2.5);

      // Skip expensive radial gradients on mobile
      if (!isMobile) {
        const g = ctx.createRadialGradient(proj.x,proj.y,0, proj.x,proj.y, pS*4);
        g.addColorStop(0, `rgba(201,168,76,${pA})`);
        g.addColorStop(1, `rgba(201,168,76,0)`);
        ctx.beginPath(); ctx.arc(proj.x,proj.y, pS*4, 0, Math.PI*2); ctx.fillStyle=g; ctx.fill();
      }

      ctx.beginPath(); ctx.arc(proj.x,proj.y, pS, 0, Math.PI*2);
      ctx.fillStyle = `rgba(230,197,94,${pA*1.5})`; ctx.fill();
    }
  }

  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => requestAnimationFrame(animate), { timeout: 300 });
  } else {
    setTimeout(() => requestAnimationFrame(animate), 120);
  }
})();

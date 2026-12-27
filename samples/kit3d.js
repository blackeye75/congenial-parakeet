// Studio set-up shared by the 3D object samples: renderer, softbox light, shadow floor and a few shape builders. Needs three.js and kit.js.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const studio = (cv, { fov = 26, shadow = 9, max = 2 } = {}) => {
  let r;
  try {
    r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  r.toneMapping = THREE.NeutralToneMapping;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setClearColor(0, 0);
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 200),
    key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-5, 11, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 7;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  const c = key.shadow.camera;
  c.left = c.bottom = -shadow;
  c.right = c.top = shadow;
  c.near = 1;
  c.far = 40;
  scene.add(key, key.target);
  // the room the object reflects: a coloured box with three softboxes
  const pm = new THREE.PMREMGenerator(r);
  let old;
  const room = (hex, { wall = 1, top = 9, side = 6, back = 3 } = {}) => {
    const s = new THREE.Scene(),
      add = (g, m, p) => {
        const o = new THREE.Mesh(g, m);
        o.position.set(...p);
        o.lookAt(0, 0, 0);
        s.add(o);
      },
      lit = (k, tint = 0xffffff) =>
        new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide });
    s.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(30, 32, 16),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(wall), side: THREE.BackSide }),
      ),
    );
    add(new THREE.PlaneGeometry(16, 9), lit(top), [-3, 16, 5]);
    add(new THREE.PlaneGeometry(4, 15), lit(side), [-17, 4, 5]);
    add(new THREE.PlaneGeometry(2.4, 13), lit(side * 0.8), [16, 5, 8]);
    add(new THREE.PlaneGeometry(14, 3), lit(back), [2, 7, -16]);
    const t = pm.fromScene(s, 0.02).texture;
    scene.environment = t;
    old?.dispose();
    old = t;
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const size = () => {
    const w = cv.clientWidth,
      h = cv.clientHeight,
      d = Math.min(devicePixelRatio || 1, max);
    if (r.w !== w || r.h !== h) {
      r.w = w;
      r.h = h;
      r.setPixelRatio(d);
      r.setSize(w, h, false);
    }
    return [w, h];
  };
  // aim the camera; shift moves the picture, in half-screens, without changing its perspective
  const aim = (eye, look, [sx, sy] = [0, 0]) => {
    const [w, h] = size();
    cam.aspect = w / h;
    const base = cam.fov;
    if (rush) [eye, cam.fov] = lean(eye, look, base);
    cam.position.set(...eye);
    cam.lookAt(...look);
    cam.setViewOffset(w, h, (-sx * w) / 2, (sy * h) / 2, w, h);
    cam.fov = base;
    cam.updateMatrixWorld();
  };
  const at = (o, p = [0, 0, 0]) => {
    const v = V(...p)
      .applyMatrix4(o.matrixWorld)
      .project(cam);
    return [((v.x + 1) / 2) * r.w, ((1 - v.y) / 2) * r.h];
  };
  return { r, scene, cam, key, floor, room, aim, at, size, draw: () => r.render(scene, cam) };
};
// Phones: the shots were set up on a screen 844 px high. On a shorter one the first picture steps back until it fits beside the first words, and returns once the tour is under way. Gives [distance ×, shift +]
const stepBack = (p) => {
  const h = innerHeight;
  if (p > 0.2 || h >= 844) return [1, 0];
  const s = document.querySelector('.say'),
    a = s.offsetTop,
    b = a + s.offsetHeight,
    low = h - b < a - 64,
    H = low ? h - a : b - 64,
    room = (h) => Math.max(60, h - 64 - H),
    mid = (h) => (low ? 64 + room(h) / 2 : h - room(h) / 2) / h,
    k = 1 - smooth(0.08, 0.2, p);
  return [lerp(1, Math.max(1, (room(844) * h) / (844 * (room(h) - 12))), k), 2 * (mid(844) - mid(h)) * k];
};
const mesh = (g, m, p = [0, 0, 0], rot = [0, 0, 0]) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(...p);
  o.rotation.set(...rot);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const group = (...kids) => {
  const g = new THREE.Group();
  g.add(...kids);
  return g;
};
const lathe = (pts, seg = 96) =>
  new THREE.LatheGeometry(
    pts.map((p) => new THREE.Vector2(...p)),
    seg,
  );
// a turned disc or tube with small rounded edges, standing on y = 0
const disc = (r, h, b = 0.03, inner = 0, seg = 96) =>
  lathe(
    [
      [inner, 0],
      [r - b, 0],
      [r - b * 0.3, b * 0.3],
      [r, b],
      [r, h - b],
      [r - b * 0.3, h - b * 0.3],
      [r - b, h],
      [inner, h],
      ...(inner ? [[inner, 0]] : []),
    ],
    seg,
  );
const rrect = (w, h, r, S = THREE.Shape) => {
  const s = new S(),
    x = w / 2,
    y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
const ring = (r, S = THREE.Path) => {
  const s = new S();
  s.absarc(0, 0, r, 0, Math.PI * 2);
  return s;
};
const plateOf = (shape, d, b = 0.04, holes = []) => {
  shape.holes.push(...holes);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: d - b * 2,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelOffset: -b,
    bevelSegments: 4,
    curveSegments: 32,
  });
  g.translate(0, 0, b);
  return g;
};
const knurl = (r, h, n, dip = 0.035, b = 0.03, holes = []) => {
  const s = new THREE.Shape();
  for (let i = 0; i <= n * 4; i++) {
    const a = (i / (n * 4)) * Math.PI * 2,
      k = i % 4 < 2 ? r : r - dip;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k);
  }
  return plateOf(s, h, b, holes);
};
const paint = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
// camera path through [[p, [eye x y z, look x y z, …]], …] on arcs: angle and distance are blended, not position, so nothing swells as the camera goes round it, and it closes in at a steady rate
const orbit = (p, shots) => {
  let was = 0;
  const c = keys(
    p,
    shots.map(([q, [ex, ey, ez, lx, ly, lz, ...r]]) => {
      const x = ex - lx,
        y = ey - ly,
        z = ez - lz,
        d = Math.hypot(x, y, z),
        a = Math.atan2(x, z);
      was = a - Math.round((a - was) / (2 * Math.PI)) * 2 * Math.PI;
      return [q, [Math.log(d), was, Math.asin(y / d), lx, ly, lz, ...r]];
    }),
  );
  const d = Math.exp(c[0]),
    h = Math.cos(c[2]) * d;
  return [c[3] + Math.sin(c[1]) * h, c[4] + Math.sin(c[2]) * d, c[5] + Math.cos(c[1]) * h, ...c.slice(3)];
};

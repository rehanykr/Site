// Scene kit for the sample renders: sky, light, ground, a parametric gable house, simple planting.
import * as THREE from 'three';
import * as T from './textures.js';

export const deg = (d) => (d * Math.PI) / 180;

export function makeRenderer(w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);
  return renderer;
}

/** Gradient sky dome with a soft sun glow. */
export function sky({ top = '#8fa3b5', horizon = '#e8dccb', sunDir = new THREE.Vector3(1, 0.2, 0), sunGlow = '#ffd9a8', glow = 0.6 } = {}) {
  const geo = new THREE.SphereGeometry(900, 48, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      top: { value: new THREE.Color(top) },
      horizon: { value: new THREE.Color(horizon) },
      glowC: { value: new THREE.Color(sunGlow) },
      sunDir: { value: sunDir.clone().normalize() },
      glow: { value: glow }
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 glowC; uniform vec3 sunDir; uniform float glow; varying vec3 vDir;
      void main(){ float t = clamp(vDir.y*1.6, 0.0, 1.0); vec3 c = mix(horizon, top, pow(t, 0.7));
      float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0); c += glowC * (pow(s, 12.0)*0.45 + pow(s, 3.0)*0.18) * glow;
      if (vDir.y < 0.0) c = horizon * 0.92; gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'sky';
  return mesh;
}

export function environment(scene, renderer, o = {}) {
  const {
    sunElev = 14,
    sunAz = 60,
    sunColor = '#ffd8ae',
    sunIntensity = 3.2,
    hemiSky = '#c9d3dc',
    hemiGround = '#8b7f6c',
    hemiIntensity = 0.9,
    top,
    horizon,
    glow = 0.6,
    fog = null,
    shadowBox = 18,
    shadowCenter = new THREE.Vector3(0, 0, 0),
    groundMat = null
  } = o;
  const dir = new THREE.Vector3(
    Math.cos(deg(sunElev)) * Math.sin(deg(sunAz)),
    Math.sin(deg(sunElev)),
    Math.cos(deg(sunElev)) * Math.cos(deg(sunAz))
  );
  const skyMesh = sky({ top, horizon, sunDir: dir, glow });
  scene.add(skyMesh);

  // environment reflections from the sky itself
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(sky({ top, horizon, sunDir: dir, glow: glow * 2 }));
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;
  scene.environmentIntensity = 0.55;

  const sun = new THREE.DirectionalLight(sunColor, sunIntensity);
  sun.position.copy(dir.clone().multiplyScalar(60).add(shadowCenter));
  sun.target.position.copy(shadowCenter);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  const cam = sun.shadow.camera;
  cam.left = cam.bottom = -shadowBox;
  cam.right = cam.top = shadowBox;
  cam.near = 1;
  cam.far = 160;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(hemiSky, hemiGround, hemiIntensity));

  if (fog) scene.fog = new THREE.Fog(fog.color, fog.near, fog.far);

  const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), groundMat || T.sized(T.grass(), 400, 400));
  g.rotation.x = -Math.PI / 2;
  g.receiveShadow = true;
  scene.add(g);
  return { sun, dir };
}

const mat = (color, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function add(group, geo, material, pos, rot = [0, 0, 0], { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = receive;
  group.add(m);
  return m;
}

/**
 * Parametric gable house. Ridge runs along X. Front wall faces +Z.
 * windows: [{ wall:'front'|'back'|'left'|'right', x, y, w, h }]  (x along wall from centre, y from ground to sill)
 */
export function gableHouse(o = {}) {
  const {
    w = 10,
    d = 8,
    h = 5.6,
    pitch = 40,
    overhang = 0.35,
    verge = 0.25,
    roof = T.slate(),
    wall = T.render(),
    gableWall = null,
    trim = '#f1ede6',
    frame = '#2a2a2a',
    glass = '#3a4148',
    windows = [],
    doors = [],
    chimney = null,
    ridgeColor = '#2b2c2e',
    gutters = true,
    plinth = '#6d6a64',
    roofThickness = 0.09
  } = o;
  const group = new THREE.Group();
  const rise = (d / 2) * Math.tan(deg(pitch));

  // walls
  const wallMatFront = T.sized(wall, w, h);
  const wallMatSide = T.sized(wall, d, h);
  add(group, new THREE.BoxGeometry(w, h, d), [wallMatSide, wallMatSide, wallMatFront, wallMatFront, wallMatFront, wallMatFront], [0, h / 2, 0]);
  add(group, new THREE.BoxGeometry(w + 0.06, 0.35, d + 0.06), mat(plinth, 0.9), [0, 0.175, 0]);

  // gable triangles
  const tri = new THREE.Shape();
  tri.moveTo(-d / 2, 0);
  tri.lineTo(d / 2, 0);
  tri.lineTo(0, rise);
  tri.closePath();
  const gm = T.sized(gableWall || wall, d, rise);
  for (const sx of [-1, 1]) {
    const geo = new THREE.ExtrudeGeometry(tri, { depth: 0.2, bevelEnabled: false });
    // planar UVs for the gable
    const uv = geo.attributes.uv;
    const pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + d / 2) / d, pos.getY(i) / rise);
    add(group, geo, gm, [sx > 0 ? w / 2 - 0.2 : -w / 2 + 0.2, h, 0], [0, deg(90 * sx), 0]);
  }

  // roof slopes
  const slopeL = (d / 2 + overhang) / Math.cos(deg(pitch)) + 0.04;
  const roofLen = w + verge * 2;
  for (const side of [-1, 1]) {
    const m = T.sized(roof, roofLen, slopeL, side > 0 ? 0 : Math.PI);
    const geo = new THREE.BoxGeometry(roofLen, roofThickness, slopeL);
    const mesh = add(group, geo, [mat('#2a2826'), mat('#2a2826'), m, mat('#2a2826'), mat('#2a2826'), mat('#2a2826')], [0, 0, 0]);
    const midRun = (slopeL / 2) * Math.cos(deg(pitch));
    const midRise = (slopeL / 2) * Math.sin(deg(pitch));
    mesh.rotation.x = side * deg(pitch);
    mesh.position.set(0, h + rise - midRise + roofThickness * 0.5 + 0.02, side * midRun);
    // fascia + gutter along the eave
    const eaveZ = side * (d / 2 + overhang);
    const eaveY = h + rise - slopeL * Math.sin(deg(pitch)) + 0.02;
    add(group, new THREE.BoxGeometry(roofLen, 0.22, 0.04), mat(trim, 0.6), [0, eaveY - 0.08, eaveZ]);
    if (gutters) {
      add(group, new THREE.BoxGeometry(roofLen, 0.14, 0.16), mat('#2c2d2f', 0.45, 0.3), [0, eaveY - 0.17, eaveZ + side * 0.1]);
      add(group, new THREE.BoxGeometry(roofLen, 0.02, 0.18), mat('#3a3b3d', 0.4, 0.3), [0, eaveY - 0.095, eaveZ + side * 0.1]);
      add(group, new THREE.CylinderGeometry(0.04, 0.04, eaveY - 0.1, 10), mat('#2c2d2f', 0.5, 0.3), [w / 2 - 0.25, (eaveY - 0.1) / 2, eaveZ + side * 0.06]);
    }
  }
  // barge boards along the verges
  for (const sx of [-1, 1]) {
    for (const side of [-1, 1]) {
      const geo = new THREE.BoxGeometry(0.04, 0.2, slopeL);
      const midRun = (slopeL / 2) * Math.cos(deg(pitch));
      const midRise = (slopeL / 2) * Math.sin(deg(pitch));
      const b = add(group, geo, mat(trim, 0.6), [sx * (roofLen / 2), h + rise - midRise - 0.04, side * midRun]);
      b.rotation.x = side * deg(pitch);
    }
  }
  // ridge cap
  const ridge = new THREE.Shape();
  ridge.moveTo(-0.17, -0.02);
  ridge.lineTo(0, 0.12);
  ridge.lineTo(0.17, -0.02);
  ridge.lineTo(0.15, -0.05);
  ridge.lineTo(0, 0.07);
  ridge.lineTo(-0.15, -0.05);
  ridge.closePath();
  const rgeo = new THREE.ExtrudeGeometry(ridge, { depth: roofLen, bevelEnabled: false });
  add(group, rgeo, mat(ridgeColor, 0.7), [-roofLen / 2, h + rise + roofThickness + 0.02, 0], [0, deg(90), 0]);

  // openings
  const wallPos = {
    front: (x, y, ww, hh) => [[x, y + hh / 2, d / 2], [0, 0, 0]],
    back: (x, y, ww, hh) => [[x, y + hh / 2, -d / 2], [0, Math.PI, 0]],
    left: (x, y, ww, hh) => [[-w / 2, y + hh / 2, x], [0, -Math.PI / 2, 0]],
    right: (x, y, ww, hh) => [[w / 2, y + hh / 2, x], [0, Math.PI / 2, 0]],
    gable: (x, y, ww, hh) => [[w / 2, y + hh / 2, x], [0, Math.PI / 2, 0]]
  };
  const glassMat = new THREE.MeshStandardMaterial({ color: glass, roughness: 0.06, metalness: 0.2, envMapIntensity: 1.4 });
  const frameMat = mat(frame, 0.5);
  const placeOpening = (win, isDoor) => {
    const [p, r] = wallPos[win.wall || 'front'](win.x, win.y, win.w, win.h);
    const g = new THREE.Group();
    g.position.set(...p);
    g.rotation.set(...r);
    const fw = 0.06;
    // reveal: dark recess
    add(g, new THREE.BoxGeometry(win.w, win.h, 0.02), isDoor ? mat(win.color || '#2f3a36', 0.6) : glassMat, [0, 0, 0.015]);
    // shadowed reveal around the opening
    add(g, new THREE.BoxGeometry(win.w + fw * 2 + 0.02, win.h + fw * 2 + 0.02, 0.012), mat('#2a2a28', 1), [0, 0, 0.006], [0, 0, 0], { cast: false });
    // frame
    add(g, new THREE.BoxGeometry(win.w + fw * 2, fw, 0.07), frameMat, [0, win.h / 2, 0.035]);
    add(g, new THREE.BoxGeometry(win.w + fw * 2, fw, 0.07), frameMat, [0, -win.h / 2, 0.035]);
    add(g, new THREE.BoxGeometry(fw, win.h, 0.07), frameMat, [win.w / 2, 0, 0.035]);
    add(g, new THREE.BoxGeometry(fw, win.h, 0.07), frameMat, [-win.w / 2, 0, 0.035]);
    if (!isDoor && win.mullions)
      for (let i = 1; i < win.mullions; i++) add(g, new THREE.BoxGeometry(0.045, win.h, 0.05), frameMat, [-win.w / 2 + (win.w / win.mullions) * i, 0, 0.03]);
    if (!isDoor && win.transom) add(g, new THREE.BoxGeometry(win.w, 0.045, 0.05), frameMat, [0, win.h / 2 - win.transom, 0.03]);
    if (!isDoor) add(g, new THREE.BoxGeometry(win.w + 0.2, 0.06, 0.16), mat(win.sill || '#cfc8bc', 0.8), [0, -win.h / 2 - 0.04, 0.08]);
    group.add(g);
  };
  windows.forEach((wn) => placeOpening(wn, false));
  doors.forEach((dr) => placeOpening(dr, true));

  if (chimney) {
    const { x = w * 0.25, z = -d * 0.15, cw = 0.7, cd = 0.6, ch = 1.4, mat: cm = T.brick() } = chimney;
    const baseY = h + rise - Math.abs(z) * Math.tan(deg(pitch)) - 0.4;
    const top = h + rise + ch;
    add(group, new THREE.BoxGeometry(cw, top - baseY, cd), T.sized(cm, cw, top - baseY), [x, (top + baseY) / 2, z]);
    add(group, new THREE.BoxGeometry(cw + 0.1, 0.08, cd + 0.1), mat('#5f5b55', 0.9), [x, top + 0.04, z]);
    for (const dx of [-0.13, 0.13]) add(group, new THREE.CylinderGeometry(0.08, 0.1, 0.32, 14), mat('#a4583a', 0.85), [x + dx, top + 0.24, z]);
    group.userData.chimney = { x, z, cw, cd, baseY, top };
  }
  group.userData = { ...group.userData, w, d, h, rise, pitch, slopeL };
  return group;
}

/** An organic tree: clusters of smoothly displaced spheres (no faceting). */
export function tree({ seed = 1, height = 7, spread = 3.2, colour = '#59613f', trunk = '#4a4036', clusters = 14 } = {}) {
  const r = T.rng(seed);
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.1, 0.2, height * 0.6, 10), mat(trunk, 1), [0, height * 0.3, 0]);
  const base = new THREE.Color(colour);
  for (let i = 0; i < clusters; i++) {
    const rad = spread * (0.28 + r() * 0.22);
    const geo = new THREE.SphereGeometry(rad, 28, 20);
    const p = geo.attributes.position;
    const ph = r() * 10;
    for (let k = 0; k < p.count; k++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, k);
      const n = Math.sin(v.x * 3.1 + ph) * Math.sin(v.y * 2.7 + ph * 0.7) * Math.sin(v.z * 3.3 + ph * 1.3);
      const n2 = Math.sin(v.x * 9 + ph) * Math.sin(v.y * 8 - ph) * Math.sin(v.z * 9.5);
      v.multiplyScalar(1 + n * 0.16 + n2 * 0.05);
      p.setXYZ(k, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const c = new THREE.MeshStandardMaterial({ color: base.clone().offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.05, (r() - 0.5) * 0.06), roughness: 1 });
    const a = r() * Math.PI * 2;
    const rr = r() * spread * 0.55;
    add(g, geo, c, [Math.cos(a) * rr, height * (0.5 + r() * 0.42), Math.sin(a) * rr]);
  }
  return g;
}

export function hedge({ len = 6, h = 1.1, d = 0.9, colour = '#4f573a', seed = 2 } = {}) {
  const r = T.rng(seed);
  const geo = new THREE.BoxGeometry(len, h, d, Math.ceil(len * 6), 8, 6);
  const p = geo.attributes.position;
  for (let k = 0; k < p.count; k++) {
    p.setXYZ(k, p.getX(k) + (r() - 0.5) * 0.06, p.getY(k) + (r() - 0.5) * 0.08, p.getZ(k) + (r() - 0.5) * 0.08);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colour, roughness: 1 }));
  m.castShadow = m.receiveShadow = true;
  m.position.y = h / 2;
  return m;
}

export function box(w, h, d, material, pos, rot) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof material === 'string' ? mat(material) : material);
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** A soft line of trees far away, for depth. */
export function treeLine(scene, { z = -70, from = -120, to = 120, seed = 40, colour = '#6b6f52', minH = 8, maxH = 14 } = {}) {
  const r = T.rng(seed);
  for (let x = from; x < to; x += 6 + r() * 8) {
    const t = tree({ seed: Math.floor(r() * 1000), height: minH + r() * (maxH - minH), spread: 4 + r() * 3, colour, clusters: 8 });
    t.position.set(x, 0, z + (r() - 0.5) * 20);
    scene.add(t);
  }
}

export { mat, add };

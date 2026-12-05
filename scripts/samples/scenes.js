// Sample image scenes (art direction: Appendix C). Each returns { scene, camera, post }.
import * as THREE from 'three';
import * as T from './textures.js';
import { environment, gableHouse, tree, hedge, box, deg, mat, treeLine } from './kit.js';

const camera = (w, h, mm, pos, target) => {
  const c = new THREE.PerspectiveCamera(50, w / h, 0.1, 2000);
  c.filmGauge = 36;
  c.setFocalLength(mm); // filmGauge applies to the long side, so portrait frames use the long side vertically
  c.position.set(...pos);
  c.lookAt(new THREE.Vector3(...target));
  return c;
};

function street(scene, { roadZ = 9, width = 7 } = {}) {
  const road = box(200, 0.02, width, T.sized(T.asphalt(), 200, width), [0, 0.01, roadZ]);
  road.receiveShadow = true;
  road.castShadow = false;
  scene.add(road);
  scene.add(box(200, 0.14, 0.18, '#a49d92', [0, 0.07, roadZ - width / 2 - 0.09]));
  scene.add(box(200, 0.14, 0.18, '#a49d92', [0, 0.07, roadZ + width / 2 + 0.09]));
  scene.add(box(200, 0.12, 2, T.sized(T.paving({ light: 66 }), 200, 2), [0, 0.06, roadZ - width / 2 - 1.18]));
}

export const scenes = {
  /* ---------- Hero 4:5: detached modern home, new charcoal slate, low raking sun ---------- */
  hero(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, {
      sunElev: 10, sunAz: -80, sunIntensity: 3.6, sunColor: '#ffcc98',
      top: '#c3c8c9', horizon: '#eee0cb', glow: 0.7, hemiIntensity: 0.95, hemiSky: '#d9dde0',
      fog: { color: '#e3d8c8', near: 60, far: 260 }, shadowBox: 22
    });
    const house = gableHouse({
      w: 11.5, d: 8.6, h: 5.5, pitch: 38,
      roof: T.slate({ hue: 214, sat: 7, light: 21 }),
      wall: T.render({ light: 86, hue: 38, sat: 14 }),
      frame: '#26282a', trim: '#2a2b2d', ridgeColor: '#26272a',
      windows: [
        { wall: 'front', x: -3.2, y: 0.55, w: 3.0, h: 2.3, mullions: 3 },
        { wall: 'front', x: -3.4, y: 3.25, w: 1.4, h: 1.5, mullions: 1 },
        { wall: 'front', x: 0.4, y: 3.25, w: 1.4, h: 1.5, mullions: 1 },
        { wall: 'front', x: 3.6, y: 3.25, w: 1.4, h: 1.5, mullions: 1 },
        { wall: 'front', x: 3.4, y: 0.55, w: 1.8, h: 2.3, mullions: 2 },
        { wall: 'left', x: 1.6, y: 3.25, w: 1.1, h: 1.4 },
        { wall: 'left', x: -1.8, y: 0.6, w: 1.1, h: 1.8 }
      ],
      doors: [{ wall: 'front', x: 0.4, y: 0.35, w: 1.05, h: 2.25, color: '#2d3330' }],
      chimney: { x: 3.2, z: -1.4, cw: 0.75, ch: 1.5, mat: T.brick({ light: 34 }) }
    });
    scene.add(house);
    // garden: lawn, path, hedge line, a couple of trees behind
    scene.add(box(1.3, 0.04, 6.5, T.sized(T.paving({ light: 70 }), 1.3, 6.5), [0.4, 0.02, 7.4]));
    const hl = hedge({ len: 9, h: 0.95, d: 0.8, seed: 4 });
    hl.position.set(-6, 0.47, 10.4);
    scene.add(hl);
    const hr = hedge({ len: 9, h: 0.95, d: 0.8, seed: 9 });
    hr.position.set(7.1, 0.47, 10.4);
    scene.add(hr);
    for (const [x, z, s, ht] of [[-12, -9, 3, 1], [11, -11, 6, 2], [-20, -16, 8, 3], [18, -20, 11, 4], [3, -16, 12, 5]]) {
      const t = tree({ seed: s, height: 7 + ht * 1.4, spread: 3 + ht * 0.4, colour: ht % 2 ? '#5d6442' : '#666b48' });
      t.position.set(x, 0, z);
      scene.add(t);
    }
    // neighbours and a distant tree line for depth
    const n1 = gableHouse({ w: 9, d: 8, h: 5.2, pitch: 40, roof: T.slate({ seed: 8, hue: 210, light: 26 }), wall: T.brick({ light: 40 }), windows: [{ wall: 'front', x: -2, y: 3.1, w: 1.2, h: 1.4 }, { wall: 'front', x: 2, y: 3.1, w: 1.2, h: 1.4 }, { wall: 'front', x: -2, y: 0.7, w: 1.4, h: 1.6 }], trim: '#efebe4' });
    n1.position.set(19, 0, -6);
    scene.add(n1);
    treeLine(scene, { z: -55, seed: 41 });
    treeLine(scene, { z: -95, seed: 42, colour: '#7d7f66', minH: 10, maxH: 16 });
    street(scene, { roadZ: 15.5 });
    const cam = camera(w, h, 50, [-15.5, 1.6, 27], [0.6, 5.2, 0]);
    return { scene, camera: cam, post: { grain: 0.035, vignette: 0.22, warmth: 0.03, lift: 0.04 } };
  },

  /* ---------- Hero 16:9: row of homes, new dark grey roofs, golden hour, slight drone elevation ---------- */
  heroWide(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, {
      sunElev: 8, sunAz: -70, sunIntensity: 3.8, sunColor: '#ffc48a',
      top: '#c5c9c8', horizon: '#f0dcc0', glow: 0.9, hemiIntensity: 0.85,
      fog: { color: '#e8d9c3', near: 70, far: 320 }, shadowBox: 40, shadowCenter: new THREE.Vector3(0, 0, 0)
    });
    const walls = [T.render({ light: 86 }), T.brick({ light: 38, seed: 3 }), T.render({ light: 80, hue: 30, sat: 18, seed: 4 }), T.brick({ light: 33, seed: 5, hue: 18 })];
    for (let i = 0; i < 5; i++) {
      const house = gableHouse({
        w: 9, d: 8, h: 5.4, pitch: 38 + (i % 2) * 4,
        roof: T.slate({ seed: 10 + i, hue: 212, light: 20 + (i % 3) * 2 }),
        wall: walls[i % walls.length], trim: '#efebe4', frame: i % 2 ? '#efebe4' : '#2a2b2d',
        windows: [
          { wall: 'front', x: -2.2, y: 3.1, w: 1.3, h: 1.4, mullions: 1 },
          { wall: 'front', x: 2.2, y: 3.1, w: 1.3, h: 1.4, mullions: 1 },
          { wall: 'front', x: -2.2, y: 0.7, w: 1.8, h: 1.7, mullions: 2 }
        ],
        doors: [{ wall: 'front', x: 2.2, y: 0.35, w: 1, h: 2.2, color: ['#2f3a36', '#5b2b26', '#2b3442'][i % 3] }],
        chimney: i % 2 ? null : { x: 2.4, z: -1.2, cw: 0.7, ch: 1.3 }
      });
      house.position.set((i - 2) * 12.5, 0, (i % 2) * 0.6);
      scene.add(house);
      const hd = hedge({ len: 10, h: 0.8, d: 0.7, seed: 30 + i });
      hd.position.set((i - 2) * 12.5, 0.4, 8.4);
      scene.add(hd);
    }
    treeLine(scene, { z: -30, seed: 51, minH: 9, maxH: 15 });
    treeLine(scene, { z: -80, seed: 52, colour: '#7f8167', minH: 12, maxH: 18 });
    street(scene, { roadZ: 13 });
    const cam = camera(w, h, 40, [-6, 9.5, 36], [2, 4.5, 0]);
    return { scene, camera: cam, post: { grain: 0.03, vignette: 0.2, warmth: 0.035, lift: 0.04 } };
  },

  /* ---------- Project: standing-seam metal on a barn-style house, overcast, drone at 45° ---------- */
  projMetal(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, {
      sunElev: 35, sunAz: 30, sunIntensity: 0.9, sunColor: '#f2efe9',
      top: '#c8cdd0', horizon: '#e2e2dc', glow: 0.1, hemiIntensity: 1.6, hemiSky: '#e3e6e8', hemiGround: '#7d7a68',
      fog: { color: '#dcddd6', near: 50, far: 220 }, shadowBox: 20
    });
    const house = gableHouse({
      w: 14, d: 7.5, h: 3.4, pitch: 45, overhang: 0.2, verge: 0.15,
      roof: T.standingSeam({ hue: 210, sat: 3, light: 30 }),
      wall: T.cladding({ light: 15 }), trim: '#1e1f20', frame: '#1e1f20', ridgeColor: '#43474a', gutters: false,
      windows: [
        { wall: 'front', x: -3.5, y: 0.3, w: 3.2, h: 2.6, mullions: 2 },
        { wall: 'front', x: 2.8, y: 0.6, w: 1.6, h: 2.1, mullions: 1 },
        { wall: 'right', x: 0, y: 0.3, w: 2.6, h: 2.6, mullions: 2 }
      ]
    });
    scene.add(house);
    scene.add(box(18, 0.03, 4, T.sized(T.paving({ light: 64 }), 18, 4), [1, 0.02, 6]));
    for (const [x, z, sd] of [[-14, -6, 2], [12, -12, 4], [-6, -16, 6], [18, 4, 8]]) {
      const t = tree({ seed: sd, height: 9, spread: 4, colour: '#566043' });
      t.position.set(x, 0, z);
      scene.add(t);
    }
    treeLine(scene, { z: -50, seed: 61 });
    const cam = camera(w, h, 45, [16, 17, 19], [0.5, 2.6, 0]);
    return { scene, camera: cam, post: { grain: 0.03, vignette: 0.16, warmth: 0, lift: 0.05, contrast: 0.92 } };
  },

  /* ---------- Project: terracotta clay tile on a white rendered house, Mediterranean light ---------- */
  projClay(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, {
      sunElev: 48, sunAz: -40, sunIntensity: 4.2, sunColor: '#fff1dc',
      top: '#8fb0cc', horizon: '#e6e2d6', glow: 0.25, hemiIntensity: 1.0, hemiSky: '#c6d6e4', hemiGround: '#b9a88c',
      fog: { color: '#e2ddd0', near: 60, far: 300 }, shadowBox: 18,
      groundMat: T.sized(T.paving({ light: 72, seed: 5 }), 400, 400)
    });
    const house = gableHouse({
      w: 10, d: 7, h: 5.2, pitch: 24, overhang: 0.45, verge: 0.3,
      roof: T.clayTile(), wall: T.render({ light: 93, hue: 40, sat: 10 }),
      trim: '#f4f1ea', frame: '#3d5a4f', glass: '#30383d', ridgeColor: '#a4512f', gutters: false, plinth: '#d9d2c4',
      windows: [
        { wall: 'front', x: -2.6, y: 3.2, w: 1.1, h: 1.4, mullions: 1, sill: '#ece6da' },
        { wall: 'front', x: 0.2, y: 3.2, w: 1.1, h: 1.4, mullions: 1, sill: '#ece6da' },
        { wall: 'front', x: 2.9, y: 3.2, w: 1.1, h: 1.4, mullions: 1, sill: '#ece6da' },
        { wall: 'front', x: -2.6, y: 0.8, w: 1.1, h: 1.6, mullions: 1, sill: '#ece6da' },
        { wall: 'left', x: 0.5, y: 3.2, w: 1, h: 1.3 }
      ],
      doors: [{ wall: 'front', x: 1.6, y: 0.35, w: 1.4, h: 2.4, color: '#3d5a4f' }]
    });
    scene.add(house);
    for (const [x, z, sd, c] of [[-9, -4, 3, '#5d6b3e'], [10, -7, 5, '#62703f'], [-15, -14, 7, '#6b7448']]) {
      const t = tree({ seed: sd, height: 8, spread: 3.4, colour: c });
      t.position.set(x, 0, z);
      scene.add(t);
    }
    treeLine(scene, { z: -60, seed: 71, colour: '#6f7550' });
    const cam = camera(w, h, 42, [-12, 3.2, 17], [0.4, 4.4, 0]);
    return { scene, camera: cam, post: { grain: 0.03, vignette: 0.16, warmth: 0.02, lift: 0.04 } };
  },

  /* ---------- Project: flat commercial roof, fresh grey membrane, skylights, top-down drone ---------- */
  projFlat(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, {
      sunElev: 42, sunAz: -55, sunIntensity: 3.2, sunColor: '#fff0dd',
      top: '#b9c4cc', horizon: '#e5e1d8', glow: 0.1, hemiIntensity: 1.1,
      shadowBox: 30, groundMat: T.sized(T.asphalt({ light: 36 }), 400, 400)
    });
    const B = { w: 34, d: 24, h: 7 };
    scene.add(box(B.w, B.h, B.d, T.sized(T.render({ light: 70, hue: 30, sat: 6 }), B.w, B.h), [0, B.h / 2, 0]));
    scene.add(box(B.w - 0.6, 0.06, B.d - 0.6, T.sized(T.membrane({ light: 60 }), B.w, B.d), [0, B.h + 0.03, 0]));
    // parapet with metal coping
    for (const [pw, pd, x, z] of [[B.w, 0.3, 0, B.d / 2 - 0.15], [B.w, 0.3, 0, -B.d / 2 + 0.15], [0.3, B.d, B.w / 2 - 0.15, 0], [0.3, B.d, -B.w / 2 + 0.15, 0]]) {
      scene.add(box(pw, 0.6, pd, T.sized(T.render({ light: 70, hue: 30, sat: 6 }), Math.max(pw, pd), 0.6), [x, B.h + 0.3, z]));
      scene.add(box(pw + 0.06, 0.05, pd + 0.06, mat('#8d9195', 0.4, 0.6), [x, B.h + 0.62, z]));
    }
    // rows of skylights
    const glass = new THREE.MeshStandardMaterial({ color: '#46525c', roughness: 0.08, metalness: 0.3 });
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        const x = -10.5 + i * 7;
        const z = -4.5 + j * 9;
        scene.add(box(3.2, 0.45, 2, mat('#c9c6c0', 0.7), [x, B.h + 0.25, z]));
        scene.add(box(2.9, 0.06, 1.7, glass, [x, B.h + 0.5, z]));
      }
    // plant units and a walkway
    scene.add(box(2.6, 1.3, 1.6, mat('#b2b4b4', 0.5, 0.4), [12.5, B.h + 0.65, -8]));
    scene.add(box(2.6, 1.3, 1.6, mat('#b2b4b4', 0.5, 0.4), [12.5, B.h + 0.65, -5.6]));
    scene.add(box(0.8, 0.03, 18, mat('#77797b', 0.9), [14, B.h + 0.07, 1]));
    // car park lines
    for (let i = 0; i < 12; i++) scene.add(box(0.12, 0.01, 5, mat('#e7e3da', 0.9), [-20 + i * 3, 0.01, 17]));
    const cam = camera(w, h, 35, [-6, 46, 22], [0, 6, 0]);
    return { scene, camera: cam, post: { grain: 0.028, vignette: 0.14, warmth: 0.01, lift: 0.05 } };
  },

  /* ---------- Project: copper flashing around a brick chimney on slate ---------- */
  projChimney(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, {
      sunElev: 18, sunAz: -70, sunIntensity: 3.6, sunColor: '#ffd3a3',
      top: '#b8c3c9', horizon: '#ecdfcc', glow: 0.5, hemiIntensity: 0.9, shadowBox: 8, shadowCenter: new THREE.Vector3(0, 8, 0)
    });
    const house = gableHouse({ w: 14, d: 9, h: 5.5, pitch: 38, roof: T.slate({ seed: 21, light: 23, courses: 14 }), wall: T.brick({ light: 36 }), chimney: null });
    scene.add(house);
    const { rise } = house.userData;
    const z = 1.4;
    const yRoof = 5.5 + rise - z * Math.tan(deg(38)) + 0.12;
    const ch = { w: 1.1, d: 0.8, top: yRoof + 1.7 };
    scene.add(box(ch.w, ch.top - yRoof + 0.6, ch.d, T.sized(T.brick({ light: 34, courses: 22 }), ch.w * 1.4, 1.6), [0.5, (ch.top + yRoof - 0.6) / 2, z]));
    scene.add(box(ch.w + 0.14, 0.1, ch.d + 0.14, mat('#6a655e', 0.85), [0.5, ch.top + 0.05, z]));
    for (const dx of [-0.22, 0.22]) scene.add(box(0.2, 0.38, 0.2, mat('#a4583a', 0.85), [0.5 + dx, ch.top + 0.29, z]));
    // copper: apron (downslope), back gutter (upslope) and stepped side flashings
    const copper = new THREE.MeshStandardMaterial({ color: '#b5713f', roughness: 0.34, metalness: 0.85 });
    const t = Math.tan(deg(38));
    scene.add(box(ch.w + 0.3, 0.32, 0.03, copper, [0.5, yRoof - 0.02 - (ch.d / 2) * t * 0.5 + 0.12, z + ch.d / 2 + 0.016]));
    scene.add(box(ch.w + 0.3, 0.03, 0.42, copper, [0.5, yRoof - (ch.d / 2 + 0.2) * t + 0.02, z + ch.d / 2 + 0.2], [deg(38), 0, 0]));
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const zz = z - ch.d / 2 + (k + 0.5) * (ch.d / 4);
        const yy = yRoof - (zz - z) * t + 0.06;
        scene.add(box(0.03, 0.26, ch.d / 4 + 0.02, copper, [0.5 + sx * (ch.w / 2 + 0.016), yy + 0.1, zz]));
        scene.add(box(0.16, 0.025, ch.d / 4 + 0.02, copper, [0.5 + sx * (ch.w / 2 + 0.08), yy - 0.02, zz], [deg(38), 0, 0]));
      }
    }
    const cam = camera(w, h, 70, [-4.2, yRoof + 2.1, z + 6.2], [0.5, yRoof + 0.35, z]);
    return { scene, camera: cam, post: { grain: 0.032, vignette: 0.2, warmth: 0.03, lift: 0.035 } };
  },

  /* ---------- Project: architectural asphalt shingles on a suburban home, golden hour ---------- */
  projShingle(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, {
      sunElev: 9, sunAz: 70, sunIntensity: 3.8, sunColor: '#ffbf85',
      top: '#c2c4c4', horizon: '#f2d9b8', glow: 1.2, hemiIntensity: 0.8,
      fog: { color: '#ead6bb', near: 60, far: 260 }, shadowBox: 22
    });
    const house = gableHouse({
      w: 13, d: 9, h: 5.4, pitch: 32, overhang: 0.45,
      roof: T.shingle({ hue: 28, sat: 7, light: 24 }), wall: T.cladding({ light: 74, hue: 40, boards: 1, seed: 3 }),
      gableWall: T.cladding({ light: 74, hue: 40, seed: 4 }), trim: '#f3efe8', frame: '#f3efe8', ridgeColor: '#3a3633',
      windows: [
        { wall: 'front', x: -4, y: 3.1, w: 1.2, h: 1.5, mullions: 1 },
        { wall: 'front', x: -1.2, y: 3.1, w: 1.2, h: 1.5, mullions: 1 },
        { wall: 'front', x: 3.8, y: 3.1, w: 1.2, h: 1.5, mullions: 1 },
        { wall: 'front', x: -3.4, y: 0.7, w: 2.6, h: 1.7, mullions: 3 },
        { wall: 'right', x: 0, y: 3.1, w: 1, h: 1.3 }
      ],
      doors: [{ wall: 'front', x: 1.4, y: 0.35, w: 1.05, h: 2.25, color: '#2b3442' }]
    });
    scene.add(house);
    const gar = gableHouse({ w: 6.2, d: 7, h: 3, pitch: 30, roof: T.shingle({ hue: 28, sat: 7, light: 24, seed: 8 }), wall: T.cladding({ light: 74, hue: 40, seed: 5 }), trim: '#f3efe8',
      doors: [{ wall: 'front', x: 0, y: 0.1, w: 4.6, h: 2.3, color: '#e9e4dc' }] });
    gar.position.set(9.9, 0, 0.6);
    scene.add(gar);
    scene.add(box(5.2, 0.03, 10, T.sized(T.paving({ light: 60 }), 5.2, 10), [9.9, 0.015, 9]));
    for (const [x, z, sd] of [[-12, -3, 3], [-9, -14, 5], [18, -10, 7]]) {
      const t = tree({ seed: sd, height: 10, spread: 4.6, colour: '#5e6440' });
      t.position.set(x, 0, z);
      scene.add(t);
    }
    treeLine(scene, { z: -55, seed: 81 });
    street(scene, { roadZ: 17 });
    const cam = camera(w, h, 45, [-12, 2.2, 24], [2.2, 4.2, 0]);
    return { scene, camera: cam, post: { grain: 0.032, vignette: 0.2, warmth: 0.04, lift: 0.04 } };
  },

  /* ---------- Project: newly hung natural slate, close and low along the roof plane ---------- */
  projSlate(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, { sunElev: 12, sunAz: -84, sunIntensity: 3.8, sunColor: '#ffcf9c', top: '#bfc7cb', horizon: '#eddfca', glow: 0.8, shadowBox: 9, shadowCenter: new THREE.Vector3(-5, 7, 0) });
    const house = gableHouse({ w: 12, d: 9, h: 5.5, pitch: 40, roof: T.slate({ seed: 33, light: 24, courses: 12, n: 2048 }), wall: T.render({ light: 84 }), trim: '#2a2b2d', ridgeColor: '#2a2b2e' });
    scene.add(house);
    treeLine(scene, { z: -45, seed: 91 });
    const { rise } = house.userData;
    const cam = camera(w, h, 70, [-9.2, 5.5 + rise + 1.4, 6.2], [-4.2, 5.5 + rise - 0.9, 0.6]);
    return { scene, camera: cam, post: { grain: 0.032, vignette: 0.2, warmth: 0.03, lift: 0.04 } };
  },

  /* ---------- Services (4:5 details) ---------- */
  svcReplacement(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, { sunElev: 9, sunAz: -84, sunIntensity: 3.8, sunColor: '#ffc994', top: '#c2c8ca', horizon: '#eedcc4', glow: 1, shadowBox: 12, shadowCenter: new THREE.Vector3(0, 8, 0) });
    const house = gableHouse({ w: 16, d: 9, h: 5.5, pitch: 40, roof: T.slate({ seed: 41, light: 22, n: 2048 }), wall: T.render({ light: 84 }), trim: '#2a2b2d', ridgeColor: '#2a2b2e' });
    scene.add(house);
    treeLine(scene, { z: -50, seed: 92 });
    const { rise } = house.userData;
    const top = 5.5 + rise;
    const cam = camera(w, h, 50, [-10.5, top + 0.55, 2.4], [2, top - 0.4, 0]);
    return { scene, camera: cam, post: { grain: 0.032, vignette: 0.2, warmth: 0.035, lift: 0.04 } };
  },
  svcRepairs(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, { sunElev: 20, sunAz: -60, sunIntensity: 3.4, sunColor: '#ffd4a6', top: '#bcc5ca', horizon: '#eadfcf', glow: 0.5, shadowBox: 14, shadowCenter: new THREE.Vector3(2, 6, 3) });
    const roof = T.slate({ seed: 52, light: 23 });
    const a = gableHouse({ w: 14, d: 8, h: 5, pitch: 40, roof, wall: T.brick({ light: 37 }), trim: '#2a2b2d' });
    scene.add(a);
    const b = gableHouse({ w: 9, d: 7, h: 5, pitch: 40, roof, wall: T.brick({ light: 37 }), trim: '#2a2b2d' });
    b.rotation.y = Math.PI / 2;
    b.position.set(2, 0, 6.6);
    scene.add(b);
    treeLine(scene, { z: -40, seed: 93 });
    const cam = camera(w, h, 45, [-5.5, 11.5, 13], [1.6, 6.6, 4.2]);
    return { scene, camera: cam, post: { grain: 0.03, vignette: 0.2, warmth: 0.025, lift: 0.04 } };
  },
  svcFlat(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, { sunElev: 16, sunAz: -80, sunIntensity: 3.4, sunColor: '#ffd9b0', top: '#c1c8cc', horizon: '#e9dfd2', glow: 0.5, shadowBox: 8, groundMat: T.sized(T.membrane({ light: 60, size: 3, seed: 14 }), 400, 400) });
    scene.add(box(6, 0.5, 0.25, mat('#8d9195', 0.4, 0.6), [0, 0.25, -3]));
    scene.add(box(0.4, 0.4, 0.4, mat('#9a9c9c', 0.6, 0.3), [1.5, 0.2, -1.2]));
    scene.add(new THREE.Mesh());
    const cam = camera(w, h, 50, [-0.8, 1.4, 2.6], [0.3, 0, -1.4]);
    return { scene, camera: cam, post: { grain: 0.03, vignette: 0.18, warmth: 0.02, lift: 0.04 } };
  },
  svcInspection(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, { sunElev: 24, sunAz: -60, sunIntensity: 3.2, sunColor: '#ffe0bd', top: '#bcc6cc', horizon: '#ebe0d0', glow: 0.4, shadowBox: 6, shadowCenter: new THREE.Vector3(0, 0.5, 0), groundMat: T.sized(T.slate({ seed: 61, light: 25, n: 2048 }), 400, 400) });
    // a tablet and a folding rule resting on the slates
    const tablet = box(0.25, 0.012, 0.18, mat('#1f2022', 0.35, 0.2), [0, 0.03, 0], [0, deg(18), 0]);
    scene.add(tablet);
    scene.add(box(0.226, 0.002, 0.156, new THREE.MeshStandardMaterial({ color: '#2c3238', roughness: 0.05, metalness: 0.4 }), [0, 0.037, 0], [0, deg(18), 0]));
    scene.add(box(0.6, 0.006, 0.018, mat('#e3c247', 0.5), [0.12, 0.03, 0.22], [0, deg(-24), 0]));
    scene.add(box(0.06, 0.02, 0.04, mat('#2a2a2a', 0.6), [-0.22, 0.03, 0.12], [0, deg(30), 0]));
    const cam = camera(w, h, 55, [-0.25, 0.75, 0.62], [0.02, 0, 0.02]);
    return { scene, camera: cam, post: { grain: 0.03, vignette: 0.2, warmth: 0.02, lift: 0.04 } };
  },
  svcGutters(renderer, w, h) {
    const scene = new THREE.Scene();
    environment(scene, renderer, { sunElev: 18, sunAz: -50, sunIntensity: 3.4, sunColor: '#ffd8ad', top: '#bcc5ca', horizon: '#eadfcf', glow: 0.5, shadowBox: 12, shadowCenter: new THREE.Vector3(-4, 5, 4) });
    const house = gableHouse({ w: 16, d: 9, h: 5.5, pitch: 38, roof: T.slate({ seed: 71, light: 23 }), wall: T.render({ light: 86 }), trim: '#f0ece5',
      windows: [{ wall: 'front', x: -5.6, y: 3.2, w: 1.2, h: 1.4, mullions: 1 }] });
    scene.add(house);
    const cam = camera(w, h, 45, [-12.2, 3.1, 9.6], [-6.4, 5.4, 4.6]);
    return { scene, camera: cam, post: { grain: 0.03, vignette: 0.18, warmth: 0.025, lift: 0.04 } };
  },

  /* ---------- Materials: macro textures laid flat on warm stone, soft daylight ---------- */
  matShingles: (r, w, h) => flatLay(r, w, h, T.shingle({ hue: 28, sat: 7, light: 26, n: 2048, size: 1.2 })),
  matTile: (r, w, h) => flatLay(r, w, h, T.clayTile({ n: 2048, size: 1.3 })),
  matSlate: (r, w, h) => flatLay(r, w, h, T.slate({ seed: 91, light: 25, n: 2048, size: 1.2 })),
  matMetal: (r, w, h) => flatLay(r, w, h, T.standingSeam({ light: 46, n: 2048, size: 1.4, seams: 3 })),
  matMembrane: (r, w, h) => flatLay(r, w, h, T.membrane({ light: 60, n: 2048, size: 1.6 }))
};

/** A close detail of a roof plane, optionally with the ridge in frame. */
function roofDetail(renderer, w, h, { roof, cam: cp, target, mm = 55, ridge = false, sunAz = -72 }) {
  const scene = new THREE.Scene();
  environment(scene, renderer, { sunElev: 14, sunAz, sunIntensity: 3.6, sunColor: '#ffd2a0', top: '#bcc5ca', horizon: '#ecdfcc', glow: 0.8, shadowBox: 8, shadowCenter: new THREE.Vector3(0, 0, 0) });
  const g = new THREE.Group();
  const plane = box(10, 0.06, 6, T.sized(roof, 10, 6), [0, 0, 0]);
  g.add(plane);
  if (ridge) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.18, -0.02); shape.lineTo(0, 0.13); shape.lineTo(0.18, -0.02); shape.lineTo(0.16, -0.05); shape.lineTo(0, 0.08); shape.lineTo(-0.16, -0.05); shape.closePath();
    const rg = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 10, bevelEnabled: false }), mat('#2c2d30', 0.65));
    rg.rotation.set(0, deg(90), 0);
    rg.position.set(-5, 0.04, -3);
    rg.rotation.x = deg(-38);
    rg.castShadow = rg.receiveShadow = true;
    g.add(rg);
    const back = box(10, 0.06, 6, T.sized(roof, 10, 6), [0, 0, 0]);
    back.position.set(0, 0, -3 - 3 * Math.cos(deg(76)));
    back.rotation.x = deg(76);
    back.position.y = 3 * Math.sin(deg(76)) * -1 + 0.02;
    g.add(back);
  }
  g.rotation.x = deg(38);
  g.position.y = 1;
  scene.add(g);
  const c = camera(w, h, mm, cp, target);
  return { scene, camera: c, post: { grain: 0.032, vignette: 0.2, warmth: 0.03, lift: 0.04 } };
}

/** Material swatch laid flat, raking soft daylight. */
function flatLay(renderer, w, h, material) {
  const scene = new THREE.Scene();
  environment(scene, renderer, { sunElev: 13, sunAz: -70, sunIntensity: 3.2, sunColor: '#fff0dc', top: '#d6d6d2', horizon: '#ece6dc', glow: 0, hemiIntensity: 1.1, shadowBox: 3, groundMat: T.sized(T.render({ light: 82, hue: 36, sat: 14, size: 2 }), 400, 400) });
  scene.add(box(1.6, 0.03, 2.4, T.sized(material, 1.6, 2.4), [0, 0.03, 0]));
  const c = camera(w, h, 50, [0, 2.1, 0.9], [0, 0, 0.05]);
  return { scene, camera: c, post: { grain: 0.03, vignette: 0.12, warmth: 0.01, lift: 0.035 } };
}

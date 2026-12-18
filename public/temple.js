/* Horanadu Annapoorneshwari temple: hand-built 3D model.
   Units are metres. +x = east, +y = up, +z = south. Origin = 13.2767224 N, 75.3438381 E.
   Footprints are traced by eye from satellite view and OpenStreetMap; heights are estimates from photos. */
(function (root) {
const ORIGIN = { lat: 13.2767224, lng: 75.3438381, elevation: 831 };
const T = 3; // temple terrace height above the road-side plaza

// Every tour stop. at = pin position; cam = camera position; map = live-map camera
const STOPS = [
  { id: 'valley', name: 'The valley', at: [0, 34, 4], cam: [196, 50, 112], look: [40, 17, 4], map: { zoom: 17, pitch: 66, bearing: -52 },
    text: 'The temple sits in a bowl of forested Western Ghats hills in Kalasa taluk, Chikkamagaluru, about 831 m above sea level.' },
  { id: 'gopuram', name: 'Gopuram', at: [60, 14.5, 4], cam: [92, 7, 13], look: [60, 6.4, 4], map: { zoom: 20, pitch: 74, bearing: -74 },
    text: 'The blue and gold gateway. Annapoorneshwari stands in the centre niche, with Lakshmi and Saraswati seated on either side.' },
  { id: 'steps', name: 'Lions and steps', at: [53, 4.5, 4], cam: [74, 3.4, 1.5], look: [52, 3.2, 4], map: { zoom: 20.6, pitch: 78, bearing: -96 },
    text: 'Two large lions flank the opening. From here a flight of steps climbs to the temple terrace.' },
  { id: 'entrance', name: 'Main entrance', at: [43, 10.5, 4], cam: [61.5, 12.5, -13], look: [41, 6, 4], map: { zoom: 20.3, pitch: 66, bearing: -130 },
    text: 'A pillared porch under the temple name board. The long wings on both sides carry sloping red tile roofs, the usual Malnad answer to heavy rain.' },
  { id: 'sanctum', name: 'Sanctum', at: [-11, 10, 5], cam: [17, 23, 27], look: [-8, 3, 4], open: true, map: { zoom: 19.8, pitch: 50, bearing: -42 },
    text: 'Roofs lifted. The sanctum stands in a courtyard with a pillared verandah on three sides. The golden, four-armed image of the goddess is shown standing. Interior layout is approximate.' },
  { id: 'tank', name: 'Temple tank', at: [113, 5, -29], cam: [146, 22, 2], look: [112, 0, -29], map: { zoom: 19.5, pitch: 62, bearing: -45 },
    text: 'A square stepped tank just north-east of the plaza, beside the road that leaves for the hills.' },
  { id: 'arrive', name: 'Bus stand and parking', at: [66, 6, 72], cam: [118, 34, 118], look: [52, 2, 58], map: { zoom: 18.6, pitch: 62, bearing: -42 },
    text: 'State Highway 106 from Kalasa ends up here. The bus stand, parking and Bhaktha Nivasa lodging are all a short walk south of the gopuram.' },
];

const ROAD = [[-175,264],[-128,202],[-80,226],[-32,250],[-8,252],[5,246],[22,190],[39,130],[50,86],[60,40],[68,13],[82,-7],[100,-12],[144,-21],[188,-33],[205,2],[246,31],[300,40]];
const LANE = [[-128,202],[-141,174],[-128,101],[-134,78],[-155,45],[-200,2],[-250,-40]];
// small shops and houses: x, z, width, depth, height, rotation (radians)
const HOUSES = [[30,132,10,14,5,-.27],[18,150,8,16,6,-.27],[8,166,8,10,4,-.27],[2,186,8,12,5,-.27],[-8,214,12,26,6,-.27],[60,124,6,14,4,-.27],[50,154,6,14,4,-.27],[-40,236,28,7,5,.46],[-72,220,12,7,4,.46],[-100,206,20,8,5,.46],[-124,196,18,7,4,.46],[-150,205,9,11,4,.5],[-165,228,9,11,4,.5],[-125,26,30,16,5,0],[-88,20,12,20,5,0],[-70,50,12,10,4,.2],[226,-2,16,15,6,.6]];

function build(THREE, opts) {
  opts = opts || {};
  const G = new THREE.Group(), roofs = new THREE.Group(), sheets = new THREE.Group();
  G.add(roofs, sheets);

  // ---------- textures ----------
  function canvasTex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
    if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const tiles = (a, b, c) => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
      g.fillStyle = (r * 3 + i * 5) % 4 ? b : c; g.fillRect(i * 32 + 2, r * 32 + 5, 28, 27);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(i * 32 + 22, r * 32 + 5, 8, 27);
    } }, true);
  const scales = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#1f6f9f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0f4469'; g.lineWidth = 5;
    for (let i = -128; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); } }, true);
  const paving = canvasTex(128, 128, (g) => { g.fillStyle = '#8f877a'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 16; i++) { g.fillStyle = ['#cfc5b3', '#c7bcaa', '#d5ccbb', '#cbc1b0'][(i * 7 + (i >> 2)) % 4]; g.fillRect((i % 4) * 32 + 1, (i >> 2) * 32 + 1, 30, 30); } }, true);
  const sheet = canvasTex(64, 64, (g) => { g.fillStyle = '#a9aeaa'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#868c89'; for (let i = 0; i < 64; i += 16) g.fillRect(i, 0, 6, 64); }, true);
  const drawSign = (g, w, h) => {
    g.fillStyle = '#1c8fd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9c460'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd766'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const f = '"Anek Kannada","Noto Sans Kannada","Kannada Sangam MN","Nirmala UI",sans-serif';
    g.font = '700 74px ' + f; g.fillText('ಆದಿಶಕ್ತ್ಯಾತ್ಮಕ ಶ್ರೀ ಅನ್ನಪೂರ್ಣೇಶ್ವರೀ ಅಮ್ಮನವರ ದೇವಸ್ಥಾನ', w / 2, 88, w - 60);
    g.font = '600 52px ' + f; g.fillText('ಶ್ರೀ ಕ್ಷೇತ್ರ ಹೊರನಾಡು', w / 2, 188, w - 60);
  };
  const signTex = canvasTex(2048, 256, drawSign);
  if (document.fonts && document.fonts.load) document.fonts.load('700 74px "Anek Kannada"', 'ಹೊರನಾಡು').then(() => { drawSign(signTex.image.getContext('2d'), 2048, 256); signTex.needsUpdate = true; if (opts.onChange) opts.onChange(); }).catch(() => {});

  // ---------- materials ----------
  const lin = c => new THREE.Color(c).convertSRGBToLinear();
  const std = (color, o) => { o = Object.assign({ color: lin(color), roughness: .8, side: THREE.DoubleSide }, o); if (o.emissive) o.emissive = lin(o.emissive); return new THREE.MeshStandardMaterial(o); };
  const M = {
    blue: std(0x2f8fc4, { roughness: .6 }), deep: std(0x15557f, { roughness: .65 }), pale: std(0x7cc3e3, { roughness: .6 }), niche: std(0x0c2c45),
    scale: std(0xffffff, { map: scales, roughness: .6 }),
    gold: std(0xf2b632, { roughness: .35, metalness: .25, emissive: 0x7a4a00, emissiveIntensity: .35 }),
    bronze: std(0xc4793a, { roughness: .5, metalness: .15 }),
    white: std(0xf1ece0), wall: std(0xe9d9b8), wood: std(0x5b2f23), stone: std(0x9c968b), step: std(0xb9b2a5), slab: std(0xcfc6b6),
    red: std(0xb5392c), cream: std(0xe0cfa8), tile: std(0xffffff, { map: tiles('#6e2a1b', '#b9512f', '#a54528') }), brown: std(0xffffff, { map: tiles('#3e2820', '#7a4f3b', '#6b4433') }),
    sheet: std(0xffffff, { map: sheet, metalness: .1 }), dark: std(0x2b2a2c), green: std(0x5f9a4e), pave: std(0xffffff, { map: paving }), water: std(0x2f6f5e, { roughness: .12, metalness: .2 }),
    glass: std(0x55616a, { emissive: 0xffb65c, emissiveIntensity: 0 }), sign: new THREE.MeshStandardMaterial({ map: signTex, roughness: .6, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: .12 }),
  };

  // ---------- geometry buckets: everything with one material becomes one draw call ----------
  const buckets = new Map(); let mtx = new THREE.Matrix4(), layer = G;
  function put(mat, geo, x, y, z, rx, ry, rz, sx, sy, sz) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || sx || 1, sz || sx || 1));
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m.premultiply(mtx));
    const key = mat.uuid + layer.uuid; if (!buckets.has(key)) buckets.set(key, { mat, layer, list: [] }); buckets.get(key).list.push(g);
  }
  function flush() {
    for (const { mat, layer, list } of buckets.values()) {
      const out = new THREE.BufferGeometry();
      for (const [name, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
        const a = new Float32Array(list.reduce((s, g) => s + g.attributes.position.count * n, 0)); let o = 0;
        for (const g of list) { if (g.attributes[name]) a.set(g.attributes[name].array, o); o += g.attributes.position.count * n; }
        out.setAttribute(name, new THREE.BufferAttribute(a, n));
      }
      const mesh = new THREE.Mesh(out, mat); mesh.castShadow = mesh.receiveShadow = true; layer.add(mesh);
    }
  }
  const at = (x, y, z, ry, fn) => { const old = mtx; mtx = old.clone().multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); fn(); mtx = old; };
  const on = (l, fn) => { const o = layer; layer = l; fn(); layer = o; };
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const box = (mat, x, y, z, w, h, d, ry) => put(mat, unit, x, y + h / 2, z, 0, ry || 0, 0, w, h, d); // y = bottom
  const cyl = (mat, x, y, z, r1, r2, h, n) => put(mat, new THREE.CylinderGeometry(r2, r1, h, n || 12), x, y + h / 2, z);
  const ball = (mat, x, y, z, r, sx, sy, sz) => put(mat, new THREE.SphereGeometry(r, 12, 9), x, y, z, 0, 0, 0, sx || 1, sy || 1, sz || 1);
  function quad(mat, a, b, c, d, u) { // a,b along the eave, c,d along the ridge
    const g = new THREE.BufferGeometry(), V = p => new THREE.Vector3(...p), [A, B, C, D] = [a, b, c, d].map(V), ax = B.clone().sub(A).normalize();
    const uv = p => { const q = p.clone().sub(A), s = q.dot(ax); return [s / u, q.addScaledVector(ax, -s).length() / u]; };
    const P = [A, B, C, A, C, D];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.flatMap(p => p.toArray())), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.flatMap(uv)), 2)); g.computeVertexNormals(); put(mat, g);
  }
  function hip(mat, x0, x1, z0, z1, y, h, o, u) { // hipped roof with overhang o
    x0 -= o; x1 += o; z0 -= o; z1 += o; u = u || 2.4; const w = x1 - x0, d = z1 - z0, i = Math.min(w, d) / 2, alongX = w >= d, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const p = alongX ? [x0 + i * .85, y + h, cz] : [cx, y + h, z0 + i * .85], q = alongX ? [x1 - i * .85, y + h, cz] : [cx, y + h, z1 - i * .85];
    const a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], e = [x0, y, z1];
    if (alongX) { quad(mat, b, a, p, q, u); quad(mat, e, c, q, p, u); quad(mat, c, b, q, q, u); quad(mat, a, e, p, p, u); }
    else { quad(mat, a, e, q, p, u); quad(mat, c, b, p, q, u); quad(mat, b, a, p, p, u); quad(mat, e, c, q, q, u); }
    box(M.wood, cx, y - .25, z0, w, .25, .15); box(M.wood, cx, y - .25, z1, w, .25, .15); box(M.wood, x0, y - .25, cz, .15, .25, d); box(M.wood, x1, y - .25, cz, .15, .25, d);
  }
  function windows(x0, x1, z0, z1, y, sides) {
    const n = (a, b) => Math.max(1, Math.floor((b - a) / 3.6));
    for (const s of sides) { const X = s === 'n' || s === 's', c = X ? n(x0, x1) : n(z0, z1);
      for (let i = 0; i < c; i++) { const k = (i + .5) / c, px = X ? x0 + (x1 - x0) * k : (s === 'e' ? x1 : x0), pz = X ? (s === 's' ? z1 : z0) : z0 + (z1 - z0) * k;
        box(M.white, px, y - .12, pz, X ? 1.7 : .14, 1.75, X ? .14 : 1.7); box(M.glass, px, y, pz, X ? 1.4 : .22, 1.5, X ? .22 : 1.4); } }
  }
  function house(x, z, w, d, h, ry, roof, wall, floors) {
    at(x, 0, z, ry, () => { box(wall || M.wall, 0, -5, 0, w, h + 5, d); for (let f = 0; f < (floors || 1); f++) windows(-w / 2, w / 2, -d / 2, d / 2, 1 + f * 3.1, 'nsew');
      if (roof === 'flat') { box(M.slab, 0, h, 0, w + .8, .3, d + .8); box(M.white, 0, h + .3, d / 2, w, .8, .2); box(M.white, 0, h + .3, -d / 2, w, .8, .2); box(M.white, w / 2, h + .3, 0, .2, .8, d); box(M.white, -w / 2, h + .3, 0, .2, .8, d); cyl(M.dark, w * .25, h + .3, -d * .2, .9, .9, 1.6); }
      else hip(roof || M.tile, -w / 2, w / 2, -d / 2, d / 2, h, Math.min(w, d) * .3, .8); });
  }

  // ---------- ornaments ----------
  const kalashaGeo = new THREE.LatheGeometry([[0, 0], [.32, .02], [.16, .16], [.4, .42], [.4, .58], [.14, .8], [.24, .9], [.08, 1.02], [.12, 1.12], [0, 1.5]].map(p => new THREE.Vector2(...p)), 12);
  const kalasha = (x, y, z, s) => put(M.gold, kalashaGeo, x, y, z, 0, 0, 0, s);
  function goddess(x, y, z, s, seated) { // simplified four-armed figure, faces +z
    at(x, y, z, 0, () => { const k = s; cyl(M.gold, 0, 0, 0, .5 * k, .42 * k, .18 * k);
      const hip = seated ? .42 * k : 1.0 * k;
      if (seated) ball(M.gold, 0, .34 * k, .08 * k, .5 * k, 1, .42, .7); else put(M.gold, new THREE.CylinderGeometry(.2 * k, .34 * k, .95 * k, 12), 0, .62 * k, 0);
      put(M.gold, new THREE.CylinderGeometry(.25 * k, .17 * k, .55 * k, 12), 0, hip + .3 * k, 0); ball(M.gold, 0, hip + .78 * k, 0, .17 * k);
      put(M.gold, new THREE.ConeGeometry(.17 * k, .42 * k, 12), 0, hip + 1.08 * k, 0); put(M.gold, new THREE.TorusGeometry(.3 * k, .03 * k, 6, 20), 0, hip + .82 * k, -.1 * k);
      for (const e of [-1, 1]) { put(M.gold, new THREE.CylinderGeometry(.06 * k, .07 * k, .5 * k, 8), e * .38 * k, hip + .52 * k, .02 * k, 0, 0, -e * 2.3); ball(M.gold, e * .56 * k, hip + .74 * k, .02 * k, .09 * k);
        put(M.gold, new THREE.CylinderGeometry(.06 * k, .07 * k, .5 * k, 8), e * .34 * k, hip + .2 * k, .12 * k, -.4, 0, e * .6); ball(M.gold, e * .46 * k, hip + .02 * k, .26 * k, .08 * k); } });
  }
  function lion(x, y, z, s, dir, mat) { // rearing lion over a scroll
    at(x, y, z, 0, () => { const sp = []; for (let i = 0; i < 26; i++) { const a = i * .42, r = (.06 + i * .027) * s; sp.push(new THREE.Vector3(dir * (.1 * s + Math.cos(a) * r), .8 * s - Math.sin(a) * r, 0)); } put(mat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 70, .13 * s, 8)); for (const e of [-1, 1]) { ball(M.dark, dir * .1 * s + e * .17 * s, 2.98 * s, .64 * s, .055 * s); ball(mat, dir * .1 * s + e * .34 * s, 3.3 * s, .12 * s, .13 * s); } box(M.dark, dir * .1 * s, 2.72 * s, .8 * s, .22 * s, .05 * s, .1 * s);
      put(mat, new THREE.SphereGeometry(.42 * s, 12, 10), dir * .1 * s, 2.05 * s, .1 * s, .2, 0, 0, 1, 1.7, 1); ball(mat, dir * .1 * s, 2.9 * s, .28 * s, .46 * s, 1, 1.05, .85); ball(mat, dir * .1 * s, 2.82 * s, .62 * s, .24 * s);
      put(mat, new THREE.TorusGeometry(.42 * s, .13 * s, 8, 14), dir * .1 * s, 2.9 * s, .24 * s);
      for (const e of [-1, 1]) { put(mat, new THREE.CylinderGeometry(.1 * s, .13 * s, .9 * s, 8), dir * .1 * s + e * .24 * s, 2.0 * s, .55 * s, 1.0); ball(mat, dir * .1 * s + e * .24 * s, 1.78 * s, .92 * s, .16 * s); ball(mat, dir * .1 * s + e * .2 * s, 1.35 * s, .3 * s, .26 * s); } });
  }
  function nicheFace(x, y, z, w, h, seated) { // arched niche with its figure, faces +z
    const r = w / 2; box(M.niche, x, y, z, w, h - r, .12); put(M.niche, new THREE.CylinderGeometry(r, r, .12, 24, 1, false, -Math.PI / 2, Math.PI), x, y + h - r, z, Math.PI / 2, 0, 0, 1, 1, -1);
    put(M.pale, new THREE.TorusGeometry(r + .06, .11, 8, 24, Math.PI), x, y + h - r, z + .06); put(M.blue, new THREE.TorusGeometry(r + .28, .12, 8, 24, Math.PI), x, y + h - r, z + .02);
    for (const e of [-1, 1]) { box(M.pale, x + e * (r + .06), y, z + .06, .2, h - r, .2); ball(M.gold, x + e * (r + .28), y + h - r, z + .1, .13); }
    ball(M.gold, x, y + h + .42, z + .04, .2); goddess(x, y + .02, z + .34, seated ? w * .62 : h * .42, seated);
  }

  // ---------- gopuram: built facing +z, then turned to face east ----------
  at(60, 0, 4, Math.PI / 2, () => {
    for (const e of [-1, 1]) {
      box(M.deep, e * 4.9, -4, 0, 2.5, 4.5, 3.6); box(M.blue, e * 4.9, .5, 0, 2.2, .3, 3.3);
      for (const f of [-1, 1]) { const px = e * 4.9, pz = f * 1.05;
        box(M.blue, px, .8, pz, 1.35, 3.9, 1.1); for (const [y, g] of [[.8, .3], [1.5, .12], [2.5, .18], [3.4, .12], [4.2, .28], [4.6, .5]]) box(y === 2.5 ? M.pale : M.deep, px, y, pz, 1.35 + g, .16, 1.1 + g);
        box(M.niche, px, 1.75, pz + f * .56, .7, .65, .04); box(M.pale, px, 2.9, pz + f * .56, .5, .4, .06); }
      box(M.deep, e * 4.9, .8, 0, .9, 4, 1.2);
      for (const f of [0, Math.PI]) at(0, 0, 0, f, () => lion(e * 3.45, .5, 1.25, 1.12, -e * .6, M.bronze)); // both faces
      box(M.deep, e * 3.45, 0, 0, 1.2, .5, 3.4);
    }
    box(M.blue, 0, 4.9, 0, 12, .5, 3.3); for (const f of [-1, 1]) for (let i = -14; i <= 14; i++) ball(M.pale, i * .46, 4.92, f * 2.95, .19);
    const s = [7.1, 3.0, 5.15], t = [6.0, 1.45, 6.9];
    const c = (p, i, j) => [i * p[0], p[2], j * p[1]];
    quad(M.scale, c(s, -1, 1), c(s, 1, 1), c(t, 1, 1), c(t, -1, 1), 1.3); quad(M.scale, c(s, 1, -1), c(s, -1, -1), c(t, -1, -1), c(t, 1, -1), 1.3);
    quad(M.scale, c(s, 1, 1), c(s, 1, -1), c(t, 1, -1), c(t, 1, 1), 1.3); quad(M.scale, c(s, -1, -1), c(s, -1, 1), c(t, -1, 1), c(t, -1, -1), 1.3);
    box(M.deep, 0, 4.98, 0, 14.2, .18, 6);
    for (const i of [-1, 1]) for (const j of [-1, 1]) { put(M.pale, new THREE.TorusGeometry(.42, .12, 8, 14, 4.4), i * 7.15, 5.5, j * 3.0, 0, i > 0 ? -.7 * j : Math.PI + .7 * j, -.6); }
    box(M.blue, 0, 6.8, 0, 12.2, .35, 3); box(M.pale, 0, 7.15, 0, 11.8, .12, 2.7);
    const B = 7.27;
    box(M.blue, 0, B, 0, 11.2, 1.5, 1.8);
    for (const e of [-1, 1]) { // side pavilions and corner towers
      box(M.blue, e * 3.75, B, 0, 2.5, 2.3, 2.3); for (const [y, w] of [[2.0, 2.9], [2.3, 2.6], [2.6, 2.9]]) box(y === 2.3 ? M.pale : M.deep, e * 3.75, B + y, 0, w, .2, w * .9);
      put(M.blue, new THREE.CylinderGeometry(.75, .75, 2.3, 16, 1, false, 0, Math.PI), e * 3.75, B + 2.8, 0, 0, 0, Math.PI / 2); for (let i = -3; i <= 3; i++) kalasha(e * 3.75 + i * .33, B + 3.52, 0, .34);
      box(M.blue, e * 5.5, B, 0, .95, 1.5, 1.9); box(M.pale, e * 5.5, B + 1.5, 0, 1.2, .16, 2.1); box(M.blue, e * 5.5, B + 1.66, 0, .8, .5, 1.5); put(M.deep, new THREE.SphereGeometry(.55, 12, 8, 0, 7, 0, 1.6), e * 5.5, B + 2.15, 0, 0, 0, 0, 1, 1.1, 1.4); ball(M.pale, e * 5.5, B + 2.85, 0, .17);
    }
    box(M.blue, 0, B, 0, 3.7, 3.2, 2.7); // centre tower
    for (const [y, w, h, m] of [[3.0, 4.2, .22, 'deep'], [3.22, 3.9, .22, 'pale'], [3.44, 4.5, .26, 'blue'], [3.7, 4.0, .4, 'deep'], [4.1, 4.5, .18, 'pale'], [4.28, 3.8, .35, 'blue']]) box(M[m], 0, B + y, 0, w, h, w * .62);
    for (const e of [-1, 1]) for (const f of [-1, 1]) { ball(M.pale, e * 2.0, B + 4.05, f * 1.2, .26); ball(M.deep, e * 1.4, B + 3.95, f * 1.3, .22); }
    const y = B + 4.6; // barrel-vaulted crown
    put(M.blue, new THREE.SphereGeometry(1, 20, 14), 0, y + .55, 0, 0, 0, 0, .01, .01, .01);
    for (let i = -8; i <= 8; i++) put(i % 2 ? M.blue : M.deep, new THREE.TorusGeometry(.98, i % 2 ? .13 : .17, 8, 20), i * .2, y + .62, 0, 0, Math.PI / 2, 0, 1, .95, 1);
    put(M.blue, new THREE.CylinderGeometry(.98, .98, 3.4, 20), 0, y + .62, 0, 0, 0, Math.PI / 2, .95, 1, 1); box(M.pale, 0, y + 1.5, 0, 3.6, .16, .5);
    for (let i = -3; i <= 3; i++) kalasha(i * .5, y + 1.64, 0, .62);
    for (const e of [-1, 1]) { put(M.pale, new THREE.TorusGeometry(1.0, .16, 8, 24), e * 1.82, y + .66, 0, 0, Math.PI / 2, 0); for (let i = 0; i < 6; i++) ball(M.blue, e * (1.85 + i * .07), y + 1.6 + i * .16, 0, .24 - i * .032); ball(M.gold, e * 1.95, y + .6, 0, .42); }
    for (const f of [0, Math.PI]) at(0, 0, 0, f, () => {
      nicheFace(0, B + .05, 1.38, 1.9, 2.75, false); nicheFace(-3.75, B + .05, 1.18, 1.45, 1.75, true); nicheFace(3.75, B + .05, 1.18, 1.45, 1.75, true);
      for (const e of [-1, 1]) { lion(e * 2.15, B, 1.25, .46, 0, M.gold); kalasha(e * 1.5, B + 3.44, 1.3, .4); goddess(e * 2.15, B + 3.65, .7, .55, true);
        cyl(M.gold, e * 1.18, B, 1.75, .05, .05, 1.3, 6); ball(M.gold, e * 1.18, B + 1.32, 1.75, .13); }
      put(M.pale, new THREE.SphereGeometry(.9, 14, 8), 0, 6.1, 2.3, .85, 0, 0, 1.3, 1, .25); // shell at the canopy centre
    });
  });

  // ---------- steps, balustrades, canopies ----------
  for (let i = 0; i < 16; i++) box(M.step, 56.6 - i * .62 - .31, -3, 4, .64, 3 + (i + 1) * T / 16, 10);
  for (const e of [-1, 1]) { const z = 4 + e * 5.3, slope = Math.atan(T / 10);
    box(M.white, 46, -3, z, 1.2, T + 4.3, 1); box(M.white, 57, -3, z, 1.2, 4.4, 1); put(M.white, unit, 51.6, 2.55, z, 0, 0, -slope, 10.6, .22, .5); put(M.white, unit, 51.6, 1.3, z, 0, 0, -slope, 10.6, .7, .5); put(M.white, unit, 51.6, -.6, z, 0, 0, -slope, 10.6, 3.4, .4);
    for (let i = 0; i < 22; i++) cyl(M.white, 56 - i * .42, 1.65 + i * .42 * T / 10 - .05, z, .1, .07, .85, 6);
    for (const x of [46, 57]) { const y0 = x < 50 ? T + 1.3 : 1.4; cyl(M.dark, x, y0, z, .06, .06, .6, 6); ball(M.glass, x, y0 + .75, z, .22); } }
  put(M.slab, unit, 51.6, 1.9, 4, 0, 0, -Math.atan(.3), 10.6, .05, .08); // centre handrail
  for (let i = 0; i < 6; i++) cyl(M.stone, 47 + i * 1.8, T - i * 1.8 * .3 - .2, 4, .04, .04, 1.1, 6);
  at(52, 0, 14.5, 0, () => { box(M.white, 0, -3, 0, 10, 6, 6); put(M.red, unit, 0, 5.2, -3.4, .32, 0, 0, 11, .1, 4); for (let i = 0; i < 4; i++) cyl(M.dark, -4.5 + i * 3, 3, -4.6, .06, .06, 1.6, 6); hip(M.tile, -5, 5, -2, 3, 5.4, 1.4, .5); });

  // ---------- temple terrace and wings ----------
  box(M.stone, 1.5, -8, 8, 89, 8 + T - .1, 84); box(M.slab, 1.5, T - .1, 8, 89.6, .12, 84.6);
  quad(M.pave, [-22, T + .05, 36], [24, T + .05, 36], [24, T + .05, -13], [-22, T + .05, -13], 5); quad(M.pave, [40, T + .05, 50], [46, T + .05, 50], [46, T + .05, -34], [40, T + .05, -34], 5);
  function wing(x0, x1, z0, z1, h, rh, sides, gaps) { // hollow hall: walls outside, roof can lift
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0; box(M.wood, cx, T, cz, w, .06, d);
    const wall = (x, z, a, b) => { box(M.white, x, T, z, a, h, b); box(M.red, x, T, z, a + .06, .9, b + .06); };
    if (sides.includes('n')) wall(cx, z0, w, .4); if (sides.includes('s')) wall(cx, z1, w, .4); if (sides.includes('w')) wall(x0, cz, .4, d);
    if (sides.includes('e')) { if (gaps) { wall(x1, (z0 + gaps[0]) / 2, .4, gaps[0] - z0); wall(x1, (z1 + gaps[1]) / 2, .4, z1 - gaps[1]); windows(x0, x1, z0, gaps[0], T + 1.5, 'e'); windows(x0, x1, gaps[1], z1, T + 1.5, 'e'); } else { wall(x1, cz, .4, d); windows(x0, x1, z0, z1, T + 1.5, 'e'); } }
    windows(x0, x1, z0, z1, T + 1.5, sides.filter(s => s !== 'e')); on(roofs, () => hip(M.tile, x0, x1, z0, z1, T + h, rh, 1.1));
  }
  wing(24, 40, -28, 36, 4.6, 4.4, ['e', 'n', 's'], [-1, 9]); wing(-22, 23, -28, -13, 4.2, 4, ['n']); wing(-38, -23, -8, 31, 4, 3.8, ['w', 'n', 's']);
  wing(10, 43, 37.5, 47, 3.8, 2.8, ['e', 's', 'n', 'w']);
  const pillar = (x, z, h) => { box(M.stone, x, T, z, .8, .5, .8); cyl(M.white, x, T + .5, z, .27, .25, h - 1.1, 10); for (const k of [.3, .55, .8]) put(M.white, new THREE.TorusGeometry(.29, .06, 6, 14), x, T + .5 + (h - 1.1) * k, z, Math.PI / 2); box(M.white, x, T + h - .6, z, .75, .25, .75); box(M.stone, x, T + h - .35, z, 1.2, .35, .6); };
  for (let z = -10; z <= 20; z += 5) { pillar(23.5, z, 4.2); pillar(-22.5, z, 4.2); } for (let x = -17.5; x <= 19; x += 5) pillar(x, -12.6, 4.2); // three-sided verandah
  // porch and name board
  box(M.slab, 42, T, 4, 4.6, .25, 12); for (const z of [-1.4, 1.2, 6.8, 9.4]) { pillar(43.6, z, 4.8); pillar(40.8, z, 4.8); } box(M.wood, 42.2, T + 4.7, 4, 5, .25, 13);
  put(M.cream, unit, 45.3, T + 5.05, 4, 0, 0, -.16, 2.6, .08, 15); box(M.deep, 43.7, T + 5.2, 4, .2, 2.35, 14.6); put(M.sign, new THREE.PlaneGeometry(14.3, 2.1), 43.83, T + 6.38, 4, 0, Math.PI / 2, 0); box(M.red, 43.6, T + 7.55, 4, .7, .12, 15);
  for (const e of [-1, 1]) at(41.4, T + .2, 4 + e * 2.4, Math.PI / 2, () => lion(0, 0, 0, .55, 0, M.gold));
  // sanctum
  at(-7, 0, 1, 0, () => {
  box(M.stone, -4, T, 4, 13, .7, 13); box(M.stone, -4, T + .7, 4, 11, .4, 11);
  box(M.stone, -8.9, T + 1.1, 4, .5, 3.8, 9.6); box(M.stone, -4, T + 1.1, -.8, 9.8, 3.8, .5); box(M.stone, -4, T + 1.1, 8.8, 9.8, 3.8, .5); box(M.gold, .9, T + 1.1, 1.2, .5, 3.8, 4.2); box(M.gold, .9, T + 1.1, 6.8, .5, 3.8, 4.2); box(M.gold, .9, T + 4.1, 4, .5, .8, 1.6);
  for (let i = 0; i < 4; i++) box(M.step, 1.8 + i * .4, T, 4, .4, 1.1 - i * .27, 3); box(M.dark, -6.6, T + 1.1, 4, 2.2, .9, 2.8); box(M.gold, -7.6, T + 1.1, 4, .2, 3.6, 3);
  at(-6.4, T + 2, 4, Math.PI / 2, () => goddess(0, 0, 0, 1.15, false)); for (const e of [-1, 1]) { cyl(M.gold, -4.8, T + 1.1, 4 + e * 1.8, .08, .06, 1.7, 8); put(M.gold, new THREE.CylinderGeometry(.35, .1, .15, 12), -4.8, T + 2.85, 4 + e * 1.8); ball(M.glass, -4.8, T + 3.05, 4 + e * 1.8, .12); }
  on(roofs, () => { hip(M.tile, -10, 2, -2, 10, T + 5.2, 2.6, 1.2); box(M.white, -4, T + 7.2, 4, 4.6, 1.2, 4.6); hip(M.tile, -6.3, -1.7, 1.7, 6.3, T + 8.4, 2, .7); for (const x of [-4.6, -4, -3.4]) kalasha(x, T + 10.3, 4, .8); });
  });
  // corrugated rain covers over the courtyard
  on(sheets, () => { for (const [z0, z1] of [[-11.5, -4], [12, 19.5], [22.5, 34]]) { const x0 = -21, x1 = 22.6, y = T + 4.6, m = (z0 + z1) / 2; quad(M.sheet, [x0, y, z1], [x1, y, z1], [x1, y + 1.2, m], [x0, y + 1.2, m], 1.2); quad(M.sheet, [x1, y, z0], [x0, y, z0], [x0, y + 1.2, m], [x1, y + 1.2, m], 1.2); }
    const y = T + 5; quad(M.sheet, [-3, y, 12], [22.6, y, 12], [22.6, y + 1.3, 4], [-3, y + 1.3, 4], 1.2); quad(M.sheet, [22.6, y, -4], [-3, y, -4], [-3, y + 1.3, 4], [22.6, y + 1.3, 4], 1.2); });

  // ---------- neighbours ----------
  house(8, -36, 44, 9, 5, 0, M.sheet); house(64, -50, 17, 13, 9, 0, 'flat', M.wall, 3); house(80, -22, 26, 12, 4.4, 0, M.brown, M.green); house(103, -54, 24, 17, 7, .08, M.tile, M.wall, 2);
  house(32, 80, 20, 52, 9.5, -.27, 'flat', M.wall, 3); house(46, 76, 8, 16, 6, -.27, M.brown, M.wall, 2);
  HOUSES.forEach((h, i) => house(...h.slice(0, 5).concat(h[5]), [M.tile, M.sheet, M.brown, 'flat'][i % 4], i % 3 ? M.wall : M.white, h[4] > 5 ? 2 : 1));
  at(113, .9, -29, .06, () => { for (const e of [-1, 1]) { box(M.white, 0, -.6, e * 11, 23, 1.6, .6); box(M.white, e * 11, -.6, 0, .6, 1.6, 22); for (let i = 0; i < 3; i++) { box(M.step, 0, -1, e * (9.6 - i), 20.2 - i * 2, 1.25 - i * .3, 1); box(M.step, e * (9.6 - i), -1, 0, 1, 1.25 - i * .3, 18.2 - i * 2); } } box(M.water, 0, -1, 0, 14.6, .5, 14.6); });
  // bus shelter, buses and cars
  at(72, 0, 37, -.27, () => { for (const z of [-7, 0, 7]) for (const x of [-2, 2]) cyl(M.dark, x, 0, z, .08, .08, 3.4, 6); put(M.red, unit, 0, 3.6, 0, 0, 0, .1, 6, .12, 17); box(M.slab, 0, 0, 0, 5, .2, 16); });
  const paint = [M.white, M.red, M.deep, M.dark, M.stone];
  const bus = (x, z, r, m) => at(x, 0, z, r, () => { box(m, 0, .6, 0, 2.5, 2.5, 10.5); box(M.dark, 0, 1.75, 0, 2.56, .85, 9.6); box(M.white, 0, 3.1, 0, 2.3, .15, 10); for (const i of [-3.4, 3.2]) put(M.dark, new THREE.CylinderGeometry(.5, .5, 2.6, 12), 0, .5, i, 0, 0, Math.PI / 2); });
  bus(80, 30, -.27, M.red); bus(84, 31, -.27, M.red); bus(88, 29, -.27, M.green);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { if ((i * 7 + r * 5) % 6 === 0) continue; const z = 50 + i * 3.2, x = 70 + r * 6.2 - (z - 50) * .27; at(x, 0, z, Math.PI / 2 - .27, () => { const m = paint[(i * 3 + r * 2) % 5]; box(m, 0, .35, 0, 1.75, .7, 4); box(M.dark, 0, 1.05, -.2, 1.55, .5, 2.2); box(m, 0, 1.5, -.2, 1.5, .08, 1.9); }); }
  flush();

  // ---------- evening lights ----------
  const lamps = []; for (const [x, y, z, i, d] of [[68, 5, 4, 1.5, 34], [52, 6, 4, 1.1, 26], [46, 7, 4, 1.1, 22], [-8, 8, 5, 1.4, 30], [84, 8, 24, .8, 50]]) { const l = new THREE.PointLight(0xffb45e, 0, d, 1.6); l.position.set(x, y, z); l.userData.i = i; G.add(l); lamps.push(l); }
  return { group: G, roofs, sheets, mats: M, openRoof(v) { roofs.visible = sheets.visible = !v; },
    setNight(v) { lamps.forEach(l => l.intensity = v ? l.userData.i * 1.6 : 0); M.glass.emissiveIntensity = v ? 1.3 : 0; M.gold.emissiveIntensity = v ? .6 : .35; M.sign.emissiveIntensity = v ? .7 : .12; } };
}
root.Horanadu = { ORIGIN, STOPS, ROAD, LANE, HOUSES, build };
})(window);

const SS3D = (function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- mesh builders: return {v:[[x,y,z]..], f:[[i,j,k]..]} ---------- */
  function sphere(r, seg, rings, opt) {
    const o = opt || {}, tl = o.tl == null ? TAU : o.tl, ts = o.ts || 0, pl = o.pl == null ? Math.PI : o.pl, ps = o.ps || 0;
    const v = [], f = [];
    for (let i = 0; i <= rings; i++) {
      const ph = ps + (pl * i) / rings, sp = Math.sin(ph), cp = Math.cos(ph);
      for (let j = 0; j <= seg; j++) {
        const th = ts + (tl * j) / seg;
        v.push([r * sp * Math.cos(th), r * cp, r * sp * Math.sin(th)]);
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + seg + 1;
      if (i !== 0 || ps !== 0) f.push([a, b, a + 1]);
      if (i !== rings - 1 || ps + pl !== Math.PI) f.push([a + 1, b, b + 1]);
    }
    return { v, f };
  }
  function box(w, h, d) {
    const x = w / 2, y = h / 2, z = d / 2;
    const v = [[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
    const f = [[0,3,2],[0,2,1],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]];
    return { v, f };
  }
  function cyl(rt, rb, h, seg, cap) {
    const v = [], f = [], y0 = -h / 2, y1 = h / 2;
    for (let j = 0; j <= seg; j++) {
      const th = (TAU * j) / seg, c = Math.cos(th), s = Math.sin(th);
      v.push([rt * c, y1, rt * s]); v.push([rb * c, y0, rb * s]);
    }
    for (let j = 0; j < seg; j++) {
      const a = j * 2, b = a + 1, c = a + 2, d = a + 3;
      f.push([a, b, d]); f.push([a, d, c]);
    }
    if (cap !== false) {
      const t = v.length; v.push([0, y1, 0]);
      for (let j = 0; j < seg; j++) f.push([t, j * 2, j * 2 + 2]);
      const btm = v.length; v.push([0, y0, 0]);
      for (let j = 0; j < seg; j++) f.push([btm, j * 2 + 3, j * 2 + 1]);
    }
    return { v, f };
  }
  function capsule(r, len, seg, rings) {
    const a = sphere(r, seg, rings, { pl: Math.PI / 2 }), b = sphere(r, seg, rings, { pl: Math.PI / 2, ps: Math.PI / 2 });
    const v = a.v.concat(b.v.map((p) => [p[0], p[1] + len, p[2]]));
    const f = a.f.concat(b.f.map((t) => [t[0] + a.v.length, t[1] + a.v.length, t[2] + a.v.length]));
    const off = a.v.length;
    for (let j = 0; j < seg; j++) {
      const ring = rings, a0 = (ring - 1) * (seg + 1) + j, a1 = a0 + 1;
      const b0 = off + j, b1 = off + j + 1;
      f.push([a0, b0, b1]); f.push([a0, b1, a1]);
    }
    const mid = cyl(r, r, len, seg, false);
    const mv = v.length;
    mid.v.forEach((p) => v.push([p[0], p[1] + len / 2, p[2]]));
    mid.f.forEach((t) => f.push([t[0] + mv, t[1] + mv, t[2] + mv]));
    return { v, f };
  }
  function halfTorus(R, r, segT, segR) {
    const v = [], f = [];
    for (let i = 0; i <= segT; i++) {
      const u = (Math.PI * i) / segT, cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j <= segR; j++) {
        const w = (TAU * j) / segR, cw = Math.cos(w);
        const rr = R + r * cw;
        v.push([rr * cu, r * Math.sin(w), rr * su]);
      }
    }
    for (let i = 0; i < segT; i++) for (let j = 0; j < segR; j++) {
      const a = i * (segR + 1) + j, b = a + segR + 1;
      f.push([a, b, a + 1]); f.push([a + 1, b, b + 1]);
    }
    return { v, f };
  }
  function capsuleD(r, len, seg, rings) {
    const c = capsule(r, len, seg, rings);
    c.v = c.v.map((p) => [p[0], -p[1], p[2]]);
    return c;
  }
  function octa(r) {
    const v = [[0, r, 0], [0, -r, 0], [r, 0, 0], [-r, 0, 0], [0, 0, r], [0, 0, -r]];
    const f = [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]];
    return { v, f };
  }
  function cone(r, h, seg) { return cyl(0.0001, r, h, seg, true); }

  /* ---------- math (row-major 4x4) ---------- */
  function ident() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
  function mul(a, b) {
    const o = new Array(16);
    for (let i = 0; i < 4; i++) {
      const a0 = a[i*4], a1 = a[i*4+1], a2 = a[i*4+2], a3 = a[i*4+3];
      o[i*4]   = a0*b[0]  + a1*b[4]  + a2*b[8]  + a3*b[12];
      o[i*4+1] = a0*b[1]  + a1*b[5]  + a2*b[9]  + a3*b[13];
      o[i*4+2] = a0*b[2]  + a1*b[6]  + a2*b[10] + a3*b[14];
      o[i*4+3] = a0*b[3]  + a1*b[7]  + a2*b[11] + a3*b[15];
    }
    return o;
  }
  function trs(t, r, s) {
    const cx = Math.cos(r[0]), sx = Math.sin(r[0]), cy = Math.cos(r[1]), sy = Math.sin(r[1]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
    const R = [
      cy*cz + sy*sx*sz, cz*sy*sx - cy*sz, cx*sy,
      cx*sz, cx*cz, -sx,
      -cz*sy + cy*sx*sz, cy*cz*sx + sy*sz, cx*cy
    ];
    return [
      R[0]*s[0], R[1]*s[1], R[2]*s[2], t[0],
      R[3]*s[0], R[4]*s[1], R[5]*s[2], t[1],
      R[6]*s[0], R[7]*s[1], R[8]*s[2], t[2],
      0, 0, 0, 1
    ];
  }
  function xf(m, p) {
    return [
      m[0]*p[0] + m[1]*p[1] + m[2]*p[2] + m[3],
      m[4]*p[0] + m[5]*p[1] + m[6]*p[2] + m[7],
      m[8]*p[0] + m[9]*p[1] + m[10]*p[2] + m[11]
    ];
  }
  function rotOnly(m, p) {
    return [m[0]*p[0] + m[1]*p[1] + m[2]*p[2], m[4]*p[0] + m[5]*p[1] + m[6]*p[2], m[8]*p[0] + m[9]*p[1] + m[10]*p[2]];
  }
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const len = (a) => Math.sqrt(a[0]*a[0] + a[1]*a[1] + a[2]*a[2]);
  const nrm = (a) => { const l = len(a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };

  /* ---------- materials (low-poly ref match) ---------- */
  const MAT = {
    bone:  { col: [232, 220, 192], shin: 22, rim: [255, 214, 140], rimK: 0.4, amb: 0.36 },
    bone2: { col: [210, 196, 168], shin: 16, rim: [255, 214, 140], rimK: 0.32, amb: 0.34 },
    dark:  { col: [22, 18, 30], shin: 6, rim: [90, 60, 90], rimK: 0.35, amb: 0.55 },
    cav:   { col: [14, 12, 20], shin: 4, rim: [60, 40, 70], rimK: 0.3, amb: 0.6 },
    eye:   { col: [150, 244, 255], shin: 70, rim: [190, 250, 255], rimK: 0.9, amb: 1.0, emis: [70, 200, 240] },
    teal:  { col: [30, 84, 96], shin: 12, rim: [214, 90, 140], rimK: 0.5, amb: 0.34 },
    teal2: { col: [22, 66, 78], shin: 10, rim: [214, 90, 140], rimK: 0.4, amb: 0.32 },
    pink:  { col: [196, 74, 122], shin: 26, rim: [255, 150, 190], rimK: 0.6, amb: 0.4 },
    pinkG: { col: [214, 74, 150], shin: 60, rim: [255, 160, 210], rimK: 0.9, amb: 0.6, emis: [120, 20, 80] },
    gold:  { col: [226, 140, 60], shin: 60, rim: [255, 210, 140], rimK: 0.8, amb: 0.45 },
    wood:  { col: [58, 44, 44], shin: 8, rim: [200, 120, 80], rimK: 0.35, amb: 0.36 },
    paper: { col: [238, 232, 214], shin: 8, rim: [200, 220, 255], rimK: 0.3, amb: 0.42 },
    rock:  { col: [58, 84, 138], shin: 10, rim: [120, 200, 255], rimK: 0.5, amb: 0.34 },
    rock2: { col: [44, 66, 112], shin: 8, rim: [120, 200, 255], rimK: 0.42, amb: 0.32 },
    plate: { col: [228, 224, 210], shin: 24, rim: [160, 220, 255], rimK: 0.5, amb: 0.4 },
    ice:   { col: [70, 200, 246], shin: 90, rim: [190, 245, 255], rimK: 1.0, amb: 0.7, emis: [30, 150, 210] },
    ice2:  { col: [120, 224, 252], shin: 90, rim: [220, 250, 255], rimK: 1.0, amb: 0.8, emis: [60, 180, 230] },
    spike: { col: [226, 176, 120], shin: 14, rim: [255, 220, 170], rimK: 0.5, amb: 0.4 }
  };
  function torusFull(R, r, segT, segR) {
    const v = [], f = [];
    for (let i = 0; i < segT; i++) {
      const u = (TAU * i) / segT, cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j < segR; j++) {
        const w = (TAU * j) / segR;
        const rr = R + r * Math.cos(w);
        v.push([rr * cu, r * Math.sin(w), rr * su]);
      }
    }
    for (let i = 0; i < segT; i++) for (let j = 0; j < segR; j++) {
      const a = i * segR + j, b = ((i + 1) % segT) * segR + j, c = ((i + 1) % segT) * segR + (j + 1) % segR, d = i * segR + (j + 1) % segR;
      f.push([a, b, c]); f.push([a, c, d]);
    }
    return { v, f };
  }
  const fingers = (P, add, parent, side, y, z, mat) => {
    for (let i = 0; i < 3; i++) {
      add(parent + "f" + i, cone(0.016, 0.085, 5), mat, [(i - 1) * 0.032 * side, y, z + 0.02], [0.5, 0, (i - 1) * 0.22 * side], null, parent, parent);
    }
  };

  /* ---------- SKELLY: hooded skeleton mage (ref 1) ---------- */
  function skellyParts() {
    const P = [];
    const add = (name, mesh, mat, pos, rot, scl, parent, hint) => P.push({ name, mesh, mat, pos: pos || [0,0,0], rot: rot || [0,0,0], scl: scl || [1,1,1], parent: parent || null, base: { pos: (pos || [0,0,0]).slice(), rot: (rot || [0,0,0]).slice() }, hint: hint || name });
    add("root", box(0.2, 0.14, 0.14), "bone2", [0, 0.8, 0], null, null, null, "pelvis");
    add("gown", cyl(0.3, 0.55, 1.5, 7, true), "teal", [0, 0, 0], null, null, "root", "body");
    add("gownHem", cyl(0.56, 0.58, 0.07, 7, false), "pink", [0, -0.72, 0], null, null, "gown", "body");
    add("panelL", box(0.045, 1.34, 0.03), "pink", [-0.34, -0.06, 0.3], [0, 0.62, 0.1], null, "gown", "body");
    add("panelR", box(0.045, 1.34, 0.03), "pink", [0.34, -0.06, 0.3], [0, -0.62, -0.1], null, "gown", "body");
    add("panelC", box(0.075, 1.15, 0.03), "pink", [0, -0.16, 0.52], null, null, "gown", "body");
    add("cavity", box(0.28, 0.4, 0.1), "cav", [0, 0.48, 0.24], null, null, "gown", "body");
    for (let i = 0; i < 4; i++) {
      const y = 0.56 - i * 0.095, s2 = 1 - i * 0.09;
      add("ribL" + i, halfTorus(0.135 * s2, 0.018, 7, 3), "bone", [0, y, 0.29], null, [s2, 1, 0.8], "gown", "body");
      add("ribR" + i, halfTorus(0.135 * s2, 0.018, 7, 3), "bone", [0, y, 0.29], [0, Math.PI, 0], [s2, 1, 0.8], "gown", "body");
    }
    add("sternum", box(0.04, 0.26, 0.03), "bone", [0, 0.5, 0.35], null, null, "gown", "body");
    add("brooch", octa(0.06), "gold", [0, 0.7, 0.32], null, [1, 1.2, 0.6], "gown", "body");
    add("broochGem", octa(0.035), "pinkG", [0, 0.7, 0.36], null, [1, 1.2, 0.6], "gown", "body");
    add("belt", cyl(0.34, 0.37, 0.09, 7, false), "gold", [0, -0.02, 0], null, null, "gown", "body");
    add("beltGem", octa(0.075), "pinkG", [0, -0.02, 0.4], null, [1, 1.25, 0.55], "gown", "body");
    add("beltFrame", octa(0.105), "gold", [0, -0.02, 0.37], null, [1, 1.25, 0.4], "gown", "body");
    add("neck", capsule(0.035, 0.1, 6, 3), "bone", [0, 0.78, 0.02], null, null, "gown", "neck");
    add("skull", sphere(0.165, 10, 7), "bone", [0, 0.14, 0.14], null, [1, 1.06, 1], "neck", "head");
    add("brow", box(0.17, 0.026, 0.05), "bone2", [0, 0.055, 0.115], null, null, "skull", "head");
    add("sockL", sphere(0.05, 8, 6), "cav", [-0.058, 0.012, 0.115], null, [1, 1.1, 0.6], "skull", "head");
    add("sockR", sphere(0.05, 8, 6), "cav", [0.058, 0.012, 0.115], null, [1, 1.1, 0.6], "skull", "head");
    add("pupL", sphere(0.016, 6, 4), "eye", [-0.058, 0.012, 0.145], null, null, "skull", "head");
    add("pupR", sphere(0.016, 6, 4), "eye", [0.058, 0.012, 0.145], null, null, "skull", "head");
    add("lidL", sphere(0.052, 8, 4, { pl: Math.PI / 2 }), "bone", [-0.058, 0.012, 0.115], null, [1, 1, 0.65], "skull", "lid");
    add("lidR", sphere(0.052, 8, 4, { pl: Math.PI / 2 }), "bone", [0.058, 0.012, 0.115], null, [1, 1, 0.65], "skull", "lid");
    add("nose", box(0.026, 0.04, 0.03), "cav", [0, -0.038, 0.14], null, null, "skull", "head");
    add("jaw", box(0.13, 0.045, 0.11), "bone", [0, -0.095, 0.04], null, null, "skull", "jaw");
    add("teethU", box(0.115, 0.02, 0.022), "paper", [0, -0.07, 0.108], null, null, "skull", "jaw");
    add("teethL", box(0.105, 0.018, 0.02), "paper", [0, -0.012, 0.045], null, null, "jaw", "jaw");
    add("hood", cyl(0.03, 0.34, 0.72, 6, true), "teal", [0, 0.46, -0.1], null, null, "neck", "head");
    add("hoodTip", cone(0.075, 0.42, 6), "teal", [0.03, 0.4, -0.06], [0, 0, 0.9], null, "hood", "head");
    add("hoodRim", cyl(0.3, 0.345, 0.06, 6, false), "pink", [0, -0.34, 0.06], null, null, "hood", "head");
    add("archL", box(0.04, 0.4, 0.04), "pink", [-0.21, -0.3, 0.1], [0.1, 0, 0.22], null, "hood", "head");
    add("archR", box(0.04, 0.4, 0.04), "pink", [0.21, -0.3, 0.1], [0.1, 0, -0.22], null, "hood", "head");
    add("shL", sphere(0.05, 7, 5), "bone2", [-0.37, 0.58, 0.14], null, null, "gown", "armL");
    add("shR", sphere(0.05, 7, 5), "bone2", [0.37, 0.58, 0.14], null, null, "gown", "armR");
    add("slvL", cyl(0.11, 0.21, 0.34, 6, false), "teal", [0, -0.15, 0], [0, 0, 0.26], null, "shL", "armL");
    add("slvR", cyl(0.11, 0.21, 0.34, 6, false), "teal", [0, -0.15, 0], [0, 0, -0.26], null, "shR", "armR");
    add("slvLtrim", cyl(0.2, 0.22, 0.06, 6, false), "pink", [0, -0.31, 0], [0, 0, 0.26], null, "shL", "armL");
    add("slvRtrim", cyl(0.2, 0.22, 0.06, 6, false), "pink", [0, -0.31, 0], [0, 0, -0.26], null, "shR", "armR");
    add("upL", capsuleD(0.028, 0.2, 6, 3), "bone", [0, -0.3, 0], [0, 0, -0.14], null, "shL", "armL");
    add("upR", capsuleD(0.028, 0.2, 6, 3), "bone", [0, -0.3, 0], [0, 0, 0.14], null, "shR", "armR");
    add("elL", sphere(0.032, 6, 4), "bone2", [0, -0.21, 0], null, null, "upL", "armL");
    add("elR", sphere(0.032, 6, 4), "bone2", [0, -0.21, 0], null, null, "upR", "armR");
    add("foL", capsuleD(0.024, 0.18, 6, 3), "bone", [0, -0.01, 0], [0.2, 0, -0.06], null, "elL", "armL");
    add("foR", capsuleD(0.024, 0.18, 6, 3), "bone", [0, -0.01, 0], [0.2, 0, 0.06], null, "elR", "armR");
    add("haL", box(0.055, 0.07, 0.028), "bone", [0, -0.2, 0], null, null, "foL", "handL");
    add("haR", box(0.055, 0.07, 0.028), "bone", [0, -0.2, 0], null, null, "foR", "handR");
    fingers(P, add, "haL", 1, -0.06, 0.01, "bone");
    fingers(P, add, "haR", 1, -0.06, 0.01, "bone");
    add("staff", cyl(0.024, 0.03, 1.5, 6, true), "wood", [0.02, 0.1, 0.02], null, null, "haR", "handR");
    add("grip1", cyl(0.045, 0.05, 0.07, 6, false), "gold", [0.02, -0.16, 0.02], null, null, "staff", "handR");
    add("grip2", cyl(0.04, 0.045, 0.06, 6, false), "gold", [0.02, 0.02, 0.02], null, null, "staff", "handR");
    add("ringHead", torusFull(0.15, 0.045, 8, 4), "bone", [0.02, 0.82, 0.02], [Math.PI / 2, 0, 0], null, "staff", "handR");
    add("ringGem", octa(0.05), "pinkG", [0.02, 0.66, 0.02], null, [1, 1.3, 1], "staff", "handR");
    add("legL", capsuleD(0.032, 0.24, 6, 3), "bone", [-0.15, -0.6, 0.44], null, null, "root", "legL");
    add("legR", capsuleD(0.032, 0.24, 6, 3), "bone", [0.15, -0.6, 0.44], null, null, "root", "legR");
    add("ftL", box(0.06, 0.035, 0.13), "bone2", [0, -0.2, 0.06], null, null, "legL", "legL");
    add("ftR", box(0.06, 0.035, 0.13), "bone2", [0, -0.2, 0.06], null, null, "legR", "legR");
    for (let i = 0; i < 3; i++) {
      add("toeL" + i, cone(0.014, 0.07, 4), "bone", [(i - 1) * 0.028, -0.21, 0.13], [1.35, 0, 0], null, "legL", "legL");
      add("toeR" + i, cone(0.014, 0.07, 4), "bone", [(i - 1) * 0.028, -0.21, 0.13], [1.35, 0, 0], null, "legR", "legR");
    }
    for (let i = 0; i < 5; i++) {
      const a = (TAU * i) / 5 + 0.5;
      add("spike" + i, cone(0.05, 0.2 + (i % 3) * 0.06, 5), "spike", [Math.cos(a) * 0.66, -0.7, Math.sin(a) * 0.52], null, null, "root", "spike");
    }
    for (let i = 0; i < 5; i++) {
      const a = (TAU * i) / 5;
      add("cry" + i, octa(0.05 + (i % 3) * 0.02), "pinkG", [Math.cos(a) * 0.52, 0.95, Math.sin(a) * 0.52], [a, a * 0.5, 0], [1, 1.6, 1], "gown", "crystal");
    }
    return P;
  }

  /* ---------- GURU: low-poly ice golem (ref 2) ---------- */
  function guruParts() {
    const P = [];
    const add = (name, mesh, mat, pos, rot, scl, parent, hint) => P.push({ name, mesh, mat, pos: pos || [0,0,0], rot: rot || [0,0,0], scl: scl || [1,1,1], parent: parent || null, base: { pos: (pos || [0,0,0]).slice(), rot: (rot || [0,0,0]).slice() }, hint: hint || name });
    add("torso", cyl(0.36, 0.46, 0.52, 7, true), "rock", [0, 0.76, 0], null, [1, 1, 0.86], null, "body");
    add("chestPlate", octa(0.16), "plate", [0, 0.02, 0.3], null, [1.15, 1.3, 0.42], "torso", "body");
    add("chestGem", octa(0.085), "ice", [0, 0.02, 0.36], null, [1, 1.35, 0.5], "torso", "body");
    add("glowL", box(0.03, 0.24, 0.02), "ice", [-0.28, 0.02, 0.24], [0, 0, 0.25], null, "torso", "body");
    add("glowR", box(0.03, 0.24, 0.02), "ice", [0.28, 0.02, 0.24], [0, 0, -0.25], null, "torso", "body");
    add("beltP", octa(0.13), "plate", [0, -0.26, 0.3], null, [1.2, 1.1, 0.4], "torso", "body");
    add("beltGem", octa(0.07), "ice", [0, -0.26, 0.35], null, [1, 1.2, 0.5], "torso", "body");
    add("head", box(0.46, 0.34, 0.4), "rock", [0, 0.42, 0], null, [1, 1, 0.92], "torso", "head");
    add("faceCav", box(0.34, 0.18, 0.06), "cav", [0, -0.03, 0.19], null, null, "head", "head");
    add("eyeL", box(0.11, 0.05, 0.03), "eye", [-0.09, -0.03, 0.22], [0, 0, 0.28], null, "head", "head");
    add("eyeR", box(0.11, 0.05, 0.03), "eye", [0.09, -0.03, 0.22], [0, 0, -0.28], null, "head", "head");
    add("lidL", box(0.12, 0.055, 0.035), "rock2", [-0.09, 0.015, 0.21], [0, 0, 0.28], null, "head", "lid");
    add("lidR", box(0.12, 0.055, 0.035), "rock2", [0.09, 0.015, 0.21], [0, 0, -0.28], null, "head", "lid");
    add("browL", box(0.16, 0.06, 0.07), "plate", [-0.1, 0.11, 0.16], [0, 0, 0.3], null, "head", "head");
    add("browR", box(0.16, 0.06, 0.07), "plate", [0.1, 0.11, 0.16], [0, 0, -0.3], null, "head", "head");
    add("cheekL", box(0.07, 0.12, 0.08), "plate", [-0.18, -0.08, 0.12], [0, 0, 0.12], null, "head", "head");
    add("cheekR", box(0.07, 0.12, 0.08), "plate", [0.18, -0.08, 0.12], [0, 0, -0.12], null, "head", "head");
    add("jawG", box(0.2, 0.07, 0.1), "rock2", [0, -0.15, 0.14], null, null, "head", "jaw");
    add("crysTop", cone(0.09, 0.34, 5), "ice2", [0, 0.26, -0.02], [0, 0, 0.06], null, "head", "shard");
    add("crysTopL", cone(0.06, 0.2, 5), "ice", [-0.13, 0.2, -0.04], [0, 0, 0.4], null, "head", "shard");
    add("crysTopR", cone(0.06, 0.2, 5), "ice", [0.13, 0.2, -0.04], [0, 0, -0.4], null, "head", "shard");
    add("shL", octa(0.2), "rock", [-0.46, 0.24, 0], null, [1.1, 0.9, 1], "torso", "armL");
    add("shR", octa(0.2), "rock", [0.46, 0.24, 0], null, [1.1, 0.9, 1], "torso", "armR");
    add("shPlateL", octa(0.1), "plate", [-0.08, 0.05, 0.08], null, [1, 0.8, 0.8], "shL", "armL");
    add("shPlateR", octa(0.1), "plate", [0.08, 0.05, 0.08], null, [1, 0.8, 0.8], "shR", "armR");
    add("shCryL", cone(0.07, 0.22, 5), "ice", [-0.05, 0.15, -0.02], [0, 0, 0.5], null, "shL", "armL");
    add("shCryR", cone(0.07, 0.22, 5), "ice", [0.05, 0.15, -0.02], [0, 0, -0.5], null, "shR", "armR");
    add("upL", cyl(0.12, 0.14, 0.3, 6, true), "rock2", [0, -0.16, 0], [0, 0, 0.16], null, "shL", "armL");
    add("upR", cyl(0.12, 0.14, 0.3, 6, true), "rock2", [0, -0.16, 0], [0, 0, -0.16], null, "shR", "armR");
    add("fistL", octa(0.19), "rock", [0, -0.4, 0.02], null, [1.05, 0.95, 1], "upL", "handL");
    add("fistR", octa(0.19), "rock", [0, -0.4, 0.02], null, [1.05, 0.95, 1], "upR", "handR");
    add("knuckL", octa(0.09), "plate", [0, -0.44, 0.16], null, [1, 0.8, 0.6], "upL", "handL");
    add("knuckR", octa(0.09), "plate", [0, -0.44, 0.16], null, [1, 0.8, 0.6], "upR", "handR");
    add("fistCryL", cone(0.075, 0.24, 5), "ice2", [-0.02, -0.28, 0.02], [0, 0, 0.35], null, "upL", "handL");
    add("fistCryR", cone(0.075, 0.24, 5), "ice2", [0.02, -0.28, 0.02], [0, 0, -0.35], null, "upR", "handR");
    add("legL", cyl(0.16, 0.2, 0.3, 6, true), "rock2", [-0.21, -0.38, 0], null, null, "torso", "legL");
    add("legR", cyl(0.16, 0.2, 0.3, 6, true), "rock2", [0.21, -0.38, 0], null, null, "torso", "legR");
    add("ftL", box(0.24, 0.14, 0.34), "rock", [0, -0.24, 0.06], null, null, "legL", "legL");
    add("ftR", box(0.24, 0.14, 0.34), "rock", [0, -0.24, 0.06], null, null, "legR", "legR");
    add("toeL", box(0.2, 0.1, 0.1), "plate", [0, -0.26, 0.26], null, null, "legL", "legL");
    add("toeR", box(0.2, 0.1, 0.1), "plate", [0, -0.26, 0.26], null, null, "legR", "legR");
    return P;
  }

  /* ---------- poses: target rot/pos deltas per state ---------- */
  const POSE = {
    idle:  {},
    think: { head: { rot: [0.16, 0.3, 0.12] }, armR: { rot: [0, 0, 0] }, handR: { rot: [-1.5, 0, 0.3] }, armL: { rot: [0, 0, 0] } },
    teach: { armR: { rot: [-1.15, 0, -0.25] }, handR: { rot: [-0.35, 0, 0] }, head: { rot: [-0.06, -0.12, 0] } },
    good:  { armL: { rot: [-1.85, 0, 0.6] }, armR: { rot: [-1.85, 0, -0.6] }, head: { rot: [-0.22, 0, 0] } },
    bad:   { head: { rot: [0.3, 0, 0.06] }, armL: { rot: [0.25, 0, 0.2] }, armR: { rot: [0.25, 0, -0.2] }, body: { rot: [0.14, 0, 0] } },
    done:  { armR: { rot: [-2.2, 0, -0.3] }, head: { rot: [-0.15, 0.2, 0] } },
    focus: { body: { rot: [0.05, 0, 0] }, head: { rot: [0.12, 0, 0] }, armL: { rot: [-0.5, 0, 0.3] }, armR: { rot: [-0.5, 0, -0.3] } },
    plan:  { armL: { rot: [-1.35, 0, 0.55] }, armR: { rot: [-1.35, 0, -0.55] }, head: { rot: [-0.1, 0, 0] } },
    level: { armL: { rot: [-2.0, 0, 0.65] }, armR: { rot: [-2.0, 0, -0.65] }, head: { rot: [-0.3, 0, 0] } }
  };
  const POSE_G = {
    idle: {}, think: { head: { rot: [0.18, 0.24, 0.1] }, armL: { rot: [0, 0, 0.15] } },
    teach: { armR: { rot: [-0.85, 0, -0.75] }, head: { rot: [-0.05, -0.15, 0] }, armL: { rot: [-0.45, 0, 0.25] } },
    good: { armL: { rot: [-1.8, 0, 0.62] }, armR: { rot: [-1.8, 0, -0.62] }, head: { rot: [-0.2, 0, 0] } },
    bad: { head: { rot: [0.26, 0, 0.05] }, armL: { rot: [0.2, 0, 0.15] }, armR: { rot: [0.2, 0, -0.15] }, body: { rot: [0.12, 0, 0] } },
    done: { armR: { rot: [-2.0, 0, -0.35] }, head: { rot: [-0.14, 0.18, 0] } },
    focus: { body: { rot: [0.06, 0, 0] }, head: { rot: [0.14, 0, 0] }, armL: { rot: [-0.55, 0, 0.25] }, armR: { rot: [-0.55, 0, -0.25] } },
    plan: { armL: { rot: [-1.2, 0, 0.5] }, armR: { rot: [-1.5, 0, -0.35] }, head: { rot: [-0.08, 0, 0] } },
    level: { armL: { rot: [-2.5, 0, 0.45] }, armR: { rot: [-2.5, 0, -0.45] }, head: { rot: [-0.28, 0, 0] } }
  };
  const LINES = {
    g: ["Arre! Gudgudi ho rahi hai!", "Dhyaan se padhate hain, chhedte nahi.", "Touch karke seekhna? Chalo 3 sawal karte hain.", "Barf pighal jayegi, aaram se!", "Haan haan, main yahin hoon — doubt batao."],
    s: ["Haddi mat todo bhai!", "Plan pe ungli mat phero, kaam karo.", "Manager hoon, khilona nahi!", "Tick kiya task? Pehle woh.", "Hehe, gudgudi ho rahi hai."]
  };

  /* ---------- instance ---------- */
  const instances = [];
  let looping = false;

  function build(who) {
    const parts = who === "g" ? guruParts() : skellyParts();
    const byName = {}, kids = {};
    parts.forEach((p) => { byName[p.name] = p; p.cur = { pos: p.base.pos.slice(), rot: p.base.rot.slice(), scl: p.scl.slice() }; p.m = ident(); });
    parts.forEach((p) => { if (p.parent) (kids[p.parent] = kids[p.parent] || []).push(p.name); });
    // group roots: parts whose parent is null OR whose parent chain hits a named group
    return { who, parts, byName, kids };
  }

  function mount(canvas, who, opts) {
    opts = opts || {};
    const ctx = opts.ctx || (canvas.getContext ? canvas.getContext("2d") : null);
    if (!ctx) {
      if (canvas && canvas.parentNode) {
        const img = document.createElement("img");
        img.src = who === "g" ? offlineArt.guru : offlineArt.manager;
        img.alt = who === "g" ? "Guru tutor" : "Skelly manager";
        img.style.cssText = "width:100%;height:auto;display:block";
        canvas.parentNode.replaceChild(img, canvas);
      }
      return null;
    }
    const M = build(who);
    const inst = {
      canvas, ctx, who, W: 0, H: 0, dpr: 1,
      yaw: who === "g" ? -0.3 : 0.3, pitch: -0.05, dist: 3.2,
      t: Math.random() * 10, state: "idle", speak: 0, blink: rnd(1.5, 4), blinkT: 0,
      look: [0, 0], pokeSquash: 0, pokePart: null, jump: 0, spin: 0, emote: 0, emoteT: rnd(6, 13),
      fps: opts.fps || 30, acc: 0, last: 0, particles: [], alive: true, reduce: opts.reduce || false,
      drawn: 0, model: M, poseSet: who === "g" ? POSE_G : POSE, scale: opts.scale || 1
    };
    fit(inst);
    sizeCanvas(inst);
    attach(inst);
    instances.push(inst);
    if (!looping) { looping = true; requestAnimationFrame(loop); }
    frame(inst, 0.016);
    return inst;
  }

  function fit(inst) {
    const M = inst.model;
    M.parts.forEach((p) => { p.cur.pos = p.base.pos.slice(); p.cur.rot = p.base.rot.slice(); p.cur.scl = p.scl.slice(); });
    M.parts.forEach((p) => {
      const local = trs(p.cur.pos, p.cur.rot, p.cur.scl);
      const par = p.parent ? M.byName[p.parent] : null;
      p.m = par ? mul(par.m, local) : local;
    });
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    M.parts.forEach((p) => p.mesh.v.forEach((v) => {
      const q = xf(p.m, v);
      for (let i = 0; i < 3; i++) { if (q[i] < mn[i]) mn[i] = q[i]; if (q[i] > mx[i]) mx[i] = q[i]; }
    }));
    inst.centerY = (mn[1] + mx[1]) / 2;
    inst.spanY = mx[1] - mn[1];
    inst.spanX = Math.max(mx[0] - mn[0], mx[2] - mn[2]);
    inst.fitDist = 1.5 * Math.max(inst.spanY / 0.86, inst.spanX / 0.8);
    inst.dist = inst.fitDist;
    inst.minD = inst.fitDist * 0.55; inst.maxD = inst.fitDist * 1.9;
  }
  function sizeCanvas(inst) {
    const c = inst.canvas;
    const rect = (c.getBoundingClientRect && c.getBoundingClientRect()) || { width: c.width || 200, height: c.height || 200 };
    const w = Math.max(80, Math.round(rect.width || c.width || 200));
    const h = Math.max(80, Math.round(rect.height || c.height || 200));
    inst.dpr = clamp(typeof window !== "undefined" && window.devicePixelRatio || 1, 1, 1.6);
    c.width = Math.round(w * inst.dpr); c.height = Math.round(h * inst.dpr);
    inst.W = w; inst.H = h;
  }

  const COLOR_CACHE = new Map();
  function rgb(r, g, b) {
    const k = (r << 16) | (g << 8) | b;
    let s = COLOR_CACHE.get(k);
    if (!s) { s = "rgb(" + r + "," + g + "," + b + ")"; if (COLOR_CACHE.size < 6000) COLOR_CACHE.set(k, s); }
    return s;
  }

  function poseTargets(inst, st) {
    const P = inst.poseSet[st] || {};
    return P;
  }

  function frame(inst, dt) {
    if (!inst.alive) return;
    if (inst.reduce) dt = 0.0001;
    inst.t += dt;
    const t = inst.t, M = inst.model, who = inst.who, g = who === "g";
    if (inst.speak > 0) inst.speak = Math.max(0, inst.speak - dt);
    if (inst.pokeSquash > 0) inst.pokeSquash = Math.max(0, inst.pokeSquash - dt * 2.6);
    if (inst.jump > 0) inst.jump = Math.max(0, inst.jump - dt * 1.7);
    if (inst.spin > 0) inst.spin = Math.max(0, inst.spin - dt * 1.1);
    inst.emoteT -= dt;
    if (inst.emoteT <= 0) { inst.emote = 1; inst.emoteT = rnd(7, 15); }
    if (inst.emote > 0) inst.emote = Math.max(0, inst.emote - dt * 1.4);
    // blink
    inst.blink -= dt;
    if (inst.blink <= 0) { inst.blinkT = 0.13; inst.blink = rnd(2.2, 5.5); }
    if (inst.blinkT > 0) inst.blinkT = Math.max(0, inst.blinkT - dt);

    const st = inst.state, PO = poseTargets(inst, st);
    const breath = Math.sin(t * (st === "focus" ? 1.1 : 2.0)) * (st === "focus" ? 0.028 : 0.016);
    const bob = Math.sin(t * 1.6) * (st === "focus" ? 0.012 : 0.03);
    const jumpY = inst.jump > 0 ? Math.abs(Math.sin(inst.jump * Math.PI * 2.2)) * 0.34 * inst.jump : 0;
    const shake = st === "bad" ? Math.sin(t * 16) * 0.05 : 0;
    const squash = inst.pokeSquash > 0 ? Math.sin(inst.pokeSquash * 9) * 0.13 * inst.pokeSquash : 0;

    M.parts.forEach((p) => {
      const grp = p.hint;
      const tgt = PO[grp] || {};
      const tr = tgt.rot || [0, 0, 0], tp = tgt.pos || [0, 0, 0];
      const k = 1 - Math.pow(0.0016, dt); // smooth spring
      let rx = p.base.rot[0] + tr[0], ry = p.base.rot[1] + tr[1], rz = p.base.rot[2] + tr[2];
      let px = p.base.pos[0] + tp[0], py = p.base.pos[1] + tp[1], pz = p.base.pos[2] + tp[2];
      // procedural layers
      if (grp === "body" || p.name === "robe" || p.name === "root" || p.name === "torso") {
        py += bob + jumpY; rx += breath * 0.5; rz += shake;
      }
      if (grp === "head") {
        rx += -inst.look[1] * 0.35 + Math.sin(t * 0.7) * 0.02;
        ry += inst.look[0] * 0.5 + Math.sin(t * 0.53) * 0.03;
      }
      if (grp === "jaw") {
        const open = inst.speak > 0 ? (0.5 + 0.5 * Math.sin(t * 15)) * 0.16 : (st === "good" || st === "level" ? 0.09 : 0);
        if (p.name === "jaw") rx += open * 1.5;
        if (p.name === "mouth") p.tmpScale = [1, 1 + open * 7, 1 + open * 2];
      }
      if (grp === "lid") {
        const bl = inst.blinkT > 0 ? 1 : 0;
        p.tmpScale = [1, Math.max(0.06, bl ? 1 : (st === "focus" ? 0.35 : 0.08)), 1];
      }
      if (grp === "crystal" && inst.who === "s") {
        const i = +p.name.slice(3), a = t * (st === "think" ? 1.7 : 0.6) + (TAU * i) / 5;
        px = Math.cos(a) * (0.6 + 0.05 * Math.sin(t * 2 + i));
        pz = Math.sin(a) * (0.6 + 0.05 * Math.sin(t * 2 + i));
        py = 0.05 + Math.sin(t * 1.3 + i * 1.7) * 0.16 + (inst.speak > 0 ? 0.06 : 0);
        rx = t * 1.2 + i; ry = t * 0.9;
      }
      if ((grp === "armL" || grp === "armR") && !PO[grp]) {
        rz += (grp === "armL" ? 1 : -1) * (0.06 + Math.sin(t * 1.5 + (grp === "armR" ? 1.2 : 0)) * 0.05);
        rx += Math.sin(t * 1.2 + (grp === "armR" ? 0.7 : 0)) * 0.05;
      }
      if (inst.emote > 0 && grp === "armR" && !PO[grp]) rz += (g ? -1 : 1) * Math.sin(inst.emote * Math.PI * 3) * 0.9 * inst.emote;
      if (grp === "legL" && (st === "good" || st === "level")) rx += Math.sin(t * 8) * 0.12;
      p.cur.rot[0] = lerp(p.cur.rot[0], rx, k);
      p.cur.rot[1] = lerp(p.cur.rot[1], ry, k);
      p.cur.rot[2] = lerp(p.cur.rot[2], rz, k);
      p.cur.pos[0] = lerp(p.cur.pos[0], px, k);
      p.cur.pos[1] = lerp(p.cur.pos[1], py, k);
      p.cur.pos[2] = lerp(p.cur.pos[2], pz, k);
    });

    // world matrices
    const order = [];
    (function walk(name) {
      order.push(name);
      (M.kids[name] || []).forEach(walk);
    })(M.parts[0].name);
    M.parts.forEach((p) => { if (order.indexOf(p.name) < 0) order.push(p.name); });
    order.forEach((nm) => {
      const p = M.byName[nm]; if (!p) return;
      const sc = p.tmpScale ? [p.cur.scl[0] * p.tmpScale[0], p.cur.scl[1] * p.tmpScale[1], p.cur.scl[2] * p.tmpScale[2]] : p.cur.scl;
      const sq = p.parent === null ? [1 + squash, 1 - squash, 1 + squash] : [1, 1, 1];
      const local = trs(p.cur.pos, p.cur.rot, [sc[0] * sq[0], sc[1] * sq[1], sc[2] * sq[2]]);
      const par = p.parent ? M.byName[p.parent] : null;
      p.m = par ? mul(par.m, local) : mul(inst.rootM || ident(), local);
      p.tmpScale = null;
    });
    if (inst.spin > 0) inst.yaw += dt * 7 * inst.spin;
    draw(inst);
  }

  function draw(inst) {
    const ctx = inst.ctx, W = inst.W, H = inst.H, dpr = inst.dpr, M = inst.model;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const f = H * 1.5 * inst.scale;
    const cy = Math.cos(inst.pitch), sy = Math.sin(inst.pitch);
    const cx = Math.cos(inst.yaw), sx = Math.sin(inst.yaw);
    const T = (x, y, z) => [1,0,0,x, 0,1,0,y, 0,0,1,z, 0,0,0,1];
    const Rx = [1,0,0,0, 0,cy,-sy,0, 0,sy,cy,0, 0,0,0,1];
    const Ry = [cx,0,sx,0, 0,1,0,0, -sx,0,cx,0, 0,0,0,1];
    // world -> centre model -> orbit -> pull back along +Z (right-most applies first)
    const V = mul(T(0, 0, -inst.dist), mul(Rx, mul(Ry, T(0, -inst.centerY, 0))));
    const L = nrm([-0.42, 0.72, 0.56]), L2 = nrm([0.7, -0.15, 0.5]);
    const faces = [];
    let drawn = 0;
    for (let pi = 0; pi < M.parts.length; pi++) {
      const p = M.parts[pi], mat = MAT[p.mat] || MAT.bone;
      const wmv = mul(V, p.m);
      const verts = p.mesh.v, fs = p.mesh.f;
      const pv = new Array(verts.length);
      const vv = new Array(verts.length);
      for (let i = 0; i < verts.length; i++) {
        const q = xf(wmv, verts[i]);
        vv[i] = q;
        const z = q[2];
        if (z > -0.15) { pv[i] = null; continue; }
        const s = f / -z;
        pv[i] = [W / 2 + q[0] * s, H / 2 - q[1] * s, s];
      }
      for (let i = 0; i < fs.length; i++) {
        const fa = fs[i], A = pv[fa[0]], B = pv[fa[1]], C = pv[fa[2]];
        if (!A || !B || !C) continue;
        const a3 = vv[fa[0]], b3 = vv[fa[1]], c3 = vv[fa[2]];
        const n = nrm(cross(sub(b3, a3), sub(c3, a3)));
        const toCam = nrm([-a3[0], -a3[1], -a3[2]]);
        const ndv = dot(n, toCam);
        if (ndv <= 0.02) continue;
        const ux = B[0] - A[0], uy = B[1] - A[1], vx = C[0] - A[0], vy = C[1] - A[1];
        const area = Math.abs(ux * vy - uy * vx);
        if (area < 0.35) continue;
        const ndl = Math.max(0, dot(n, L)), ndl2 = Math.max(0, dot(n, L2));
        const rim = Math.pow(1 - ndv, 2.6) * mat.rimK;
        const h = ndl > 0 && mat.shin > 0 ? Math.pow(ndl, mat.shin) * 0.55 : 0;
        let r = mat.col[0] * (mat.amb + 0.72 * ndl + 0.2 * ndl2) + mat.rim[0] * rim + 255 * h;
        let gg = mat.col[1] * (mat.amb + 0.72 * ndl + 0.2 * ndl2) + mat.rim[1] * rim + 255 * h;
        let b = mat.col[2] * (mat.amb + 0.72 * ndl + 0.2 * ndl2) + mat.rim[2] * rim + 255 * h;
        if (mat.emis) { const e = 0.55 + 0.45 * Math.sin(inst.t * 3 + pi); r += mat.emis[0] * e; gg += mat.emis[1] * e; b += mat.emis[2] * e; }
        faces.push({ z: (a3[2] + b3[2] + c3[2]) / 3, p: [A, B, C], c: rgb(clamp(Math.round(r), 0, 255), clamp(Math.round(gg), 0, 255), clamp(Math.round(b), 0, 255)) });
        drawn++;
      }
    }
    faces.sort((x, y) => x.z - y.z);
    for (let i = 0; i < faces.length; i++) {
      const fc = faces[i];
      ctx.fillStyle = fc.c;
      ctx.beginPath();
      ctx.moveTo(fc.p[0][0], fc.p[0][1]);
      ctx.lineTo(fc.p[1][0], fc.p[1][1]);
      ctx.lineTo(fc.p[2][0], fc.p[2][1]);
      ctx.closePath();
      ctx.fill();
    }
    // screen-space VFX particles
    if (inst.particles.length) {
      for (let i = inst.particles.length - 1; i >= 0; i--) {
        const q = inst.particles[i];
        q.life -= 0.016;
        if (q.life <= 0) { inst.particles.splice(i, 1); continue; }
        q.x += q.vx; q.y += q.vy; q.vy += 0.16; q.vx *= 0.99;
        ctx.globalAlpha = clamp(q.life * 1.4, 0, 1);
        ctx.fillStyle = q.c; ctx.strokeStyle = q.c; ctx.lineWidth = 1.7;
        const ps = q.s; q.r = (q.r || 0) + (q.vr || 0.12);
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.beginPath();
        if (q.g === "flake") { for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.moveTo(-ps / 2, 0); ctx.lineTo(ps / 2, 0); } ctx.stroke(); }
        else if (q.g === "spark") { ctx.moveTo(0, -ps / 2); ctx.lineTo(ps / 6, 0); ctx.lineTo(0, ps / 2); ctx.lineTo(-ps / 6, 0); ctx.closePath(); ctx.fill(); }
        else if (q.g === "gem") { ctx.moveTo(0, -ps / 2); ctx.lineTo(ps / 2, -ps / 6); ctx.lineTo(ps / 4, ps / 2); ctx.lineTo(-ps / 4, ps / 2); ctx.lineTo(-ps / 2, -ps / 6); ctx.closePath(); ctx.fill(); }
        else if (q.g === "bone") { ctx.moveTo(-ps / 3, 0); ctx.lineTo(ps / 3, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(-ps / 3, -ps / 7, ps / 6, 0, 7); ctx.arc(ps / 3, ps / 7, ps / 6, 0, 7); ctx.fill(); }
        else if (q.g === "cog") { ctx.arc(0, 0, ps / 3, 0, 7); ctx.stroke(); ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.moveTo(0, -ps / 3); ctx.lineTo(0, -ps / 2); } ctx.stroke(); }
        else if (q.g === "star") { for (let k = 0; k < 5; k++) { const a1 = (k * 2 * Math.PI) / 5 - Math.PI / 2, a2 = a1 + Math.PI / 5; ctx.lineTo(Math.cos(a1) * ps / 2, Math.sin(a1) * ps / 2); ctx.lineTo(Math.cos(a2) * ps / 5, Math.sin(a2) * ps / 5); } ctx.closePath(); ctx.fill(); }
        else if (q.g === "burst") { for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.moveTo(ps / 6, 0); ctx.lineTo(ps / 2, 0); } ctx.stroke(); }
        else { ctx.rect(-ps / 5, -ps / 3, ps / 2.5, ps / 1.6); ctx.fill(); }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    inst.drawn = drawn;
    inst.faces = faces.length;
  }

  function burst(inst, glyphs, colors, n) {
    for (let i = 0; i < n; i++) {
      inst.particles.push({
        x: inst.W / 2 + rnd(-inst.W * 0.16, inst.W * 0.16), y: inst.H * 0.45 + rnd(-10, 10),
        vx: rnd(-2.6, 2.6), vy: rnd(-4.6, -1.2), life: rnd(0.5, 1.1), s: rnd(9, 17),
        g: glyphs[(Math.random() * glyphs.length) | 0], c: colors[(Math.random() * colors.length) | 0]
      });
    }
  }

  /* ---------- interaction ---------- */
  function attach(inst) {
    const c = inst.canvas;
    if (!c.addEventListener) return;
    let down = null, moved = 0, pinch = 0;
    c.style.touchAction = "none";
    c.style.cursor = "grab";
    c.addEventListener("pointerdown", (e) => {
      down = { x: e.clientX, y: e.clientY, t: Date.now() }; moved = 0;
      c.style.cursor = "grabbing";
      if (c.setPointerCapture) { try { c.setPointerCapture(e.pointerId); } catch (err) { } }
    });
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      inst.look = [clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1), clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1)];
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      moved += Math.abs(dx) + Math.abs(dy);
      inst.yaw += dx * 0.011; inst.pitch = clamp(inst.pitch + dy * 0.008, -0.85, 0.75);
      down.x = e.clientX; down.y = e.clientY;
    });
    const up = (e) => {
      if (!down) return;
      const quick = Date.now() - down.t < 320 && moved < 14;
      down = null; c.style.cursor = "grab";
      if (quick) poke(inst, e);
    };
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", () => { down = null; });
    c.addEventListener("pointerleave", () => { inst.look = [0, 0]; });
    c.addEventListener("wheel", (e) => { e.preventDefault(); inst.dist = clamp(inst.dist + e.deltaY * 0.0016, inst.minD || 1.2, inst.maxD || 6); }, { passive: false });
    c.addEventListener("touchstart", (e) => { if (e.touches.length === 2) pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }, { passive: true });
    c.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2 && pinch) {
        const d0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        inst.dist = clamp(inst.dist * (pinch / (d0 || pinch)), inst.minD || 1.2, inst.maxD || 6);
        pinch = d0;
        e.preventDefault();
      }
    }, { passive: false });
    c.addEventListener("dblclick", () => { emote(inst, "spin"); });
  }

  function poke(inst, e) {
    const r = inst.canvas.getBoundingClientRect();
    const x = (e && e.clientX != null ? e.clientX - r.left : r.width / 2);
    const y = (e && e.clientY != null ? e.clientY - r.top : r.height / 2);
    inst.pokeSquash = 1;
    inst.speak = 1.6;
    inst.jump = Math.max(inst.jump, 0.55);
    const gl = inst.who === "g" ? ["flake", "spark", "flake", "gem"] : ["bone", "burst", "spark", "cog"];
    const co = inst.who === "g" ? ["#67e8f9", "#a78bfa", "#ffffff"] : ["#fbbf24", "#f8fafc", "#fb923c"];
    for (let i = 0; i < 12; i++) {
      inst.particles.push({
        x: x, y: y, vx: rnd(-4.2, 4.2), vy: rnd(-5.4, -1.4), life: rnd(0.4, 0.95), s: rnd(10, 19),
        g: gl[(Math.random() * gl.length) | 0], c: co[(Math.random() * co.length) | 0]
      });
    }
    const lines = LINES[inst.who];
    inst.line = lines[(Math.random() * lines.length) | 0];
    if (inst.onPoke) inst.onPoke(inst.line, null);
  }

  function emote(inst, kind) {
    if (kind === "spin") { inst.spin = 1; inst.jump = 1; inst.speak = 1.4; burst(inst, inst.who === "g" ? ["flake", "spark"] : ["bone", "spark"], inst.who === "g" ? ["#67e8f9", "#fff"] : ["#fbbf24", "#fff"], 16); }
    if (kind === "cheer") { inst.jump = 1; inst.speak = 1.2; burst(inst, ["spark", "confetti", "star"], ["#34d399", "#fbbf24", "#a78bfa"], 18); }
    if (kind === "sad") { inst.pokeSquash = 0.7; }
  }

  function loop(ts) {
    let alive = 0;
    for (let i = 0; i < instances.length; i++) {
      const inst = instances[i];
      if (!inst.alive) continue;
      alive++;
      if (typeof document !== "undefined" && document.hidden) continue;
      const dt = inst.last ? clamp((ts - inst.last) / 1000, 0.001, 0.05) : 0.016;
      inst.last = ts;
      inst.acc += dt;
      const step = 1 / inst.fps;
      if (inst.acc >= step) {
        if (inst.canvas.getBoundingClientRect) {
          const r = inst.canvas.getBoundingClientRect();
          if (r.width && (r.bottom < 0 || r.top > (window.innerHeight || 900) + 40)) { inst.acc = 0; continue; }
          if (Math.abs(r.width - inst.W) > 3) sizeCanvas(inst);
        }
        frame(inst, inst.acc);
        inst.acc = 0;
      }
    }
    if (alive) requestAnimationFrame(loop); else looping = false;
  }

  const api = {
    mount, frame, draw,
    setState(inst, st) { if (inst && POSE[st]) { inst.state = st; } },
    say(inst, ms) { if (inst) inst.speak = (ms || 1800) / 1000; },
    poke(inst) { if (inst) poke(inst, null); },
    emote,
    burst(inst, n) { if (inst) burst(inst, inst.who === "g" ? ["flake", "spark", "gem"] : ["bone", "spark", "star"], inst.who === "g" ? ["#67e8f9", "#a78bfa"] : ["#fbbf24", "#f8fafc"], n || 14); },
    destroy(inst) { if (inst) inst.alive = false; },
    clear() { instances.forEach((i) => { i.alive = false; }); instances.length = 0; looping = false; },
    list: instances,
    MAT, POSE, LINES
  };
  return api;
})();

/* ===== v35 glue: live 3D companions ===== */
let stages = {};
let ss3dOn = true;
try { ss3dOn = localStorage.getItem("ss-3d") !== "0"; } catch (e) { }
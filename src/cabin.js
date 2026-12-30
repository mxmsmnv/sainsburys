import * as T from 'three'
import { roundel, dashboard } from './panel.js'
import { Trimmer, fabrics, outline, padding, plate, sweep } from './upholstery.js'

// Right-hand-drive X5 interior. The driver faces -Z and sits at positive X.
const V = (...a) => new T.Vector3(...a),
  pi = Math.PI
const ramp = (t, a, b) => T.MathUtils.smoothstep(t, a, b)
const pleat = (t, count) => (1 - Math.abs(Math.sin((t * pi * count) / 2))) ** 3
const cylinder = (r, h, sides = 40, top = r) => new T.CylinderGeometry(top, r, h, sides)
const block = (w, h, d, r) => padding(w, h, d, r, [6, 6, 6]).geometry

function seat(trim, x, { width = 0.54, z = 0.13 } = {}) {
  const { cognac, insert, piping, satin, plastic, hide, red } = fabrics()
  // Cushion with raised bolsters and a rolled front edge.
  const cushion = (p, n) => {
    const side = Math.abs(n.x),
      top = ramp(n.y, 0, 1)
    p.y += top * (0.052 * ramp(side, 0.52, 0.86) - 0.012 * (1 - side * side))
    p.y += top * (0.026 * ramp(-n.z, -0.6, 0.55) - 0.045 * ramp(-n.z, 0.72, 1))
    p.x *= 1 - 0.07 * ramp(-n.z, 0.1, 1)
    if (side < 0.55) p.y -= top * 0.009 * pleat(n.z + 0.17, 6)
  }
  const at = [x, 0.672, z]
  const base = padding(width, 0.17, 0.56, 0.045, [30, 8, 46], cushion)
  trim.add(base.geometry, cognac, at)
  const pad = padding(width * 0.56, 0.17, 0.47, 0.012, [16, 2, 46], (p, n) =>
    cushion(p, V(n.x * 0.53, n.y, n.z * 0.84)),
  )
  trim.add(pad.geometry, insert, [x, 0.6745, z])
  for (const s of [-1, 1]) {
    const seam = []
    for (let i = 0; i <= 14; i++) seam.push(base.at(s * 0.58, 1, -0.86 + 0.123 * i))
    trim.tube(seam, 0.0032, piping, at)
  }
  // Backrest: narrow waist, broad shoulders and side support.
  const lean = [0.2, 0, 0],
    behind = [x, 1.005, z + 0.325]
  const back = (p, n) => {
    const side = Math.abs(n.x),
      front = ramp(-n.z, 0, 1)
    p.x *= 0.95 + 0.07 * ramp(n.y, -0.8, 0.15) - 0.27 * ramp(n.y, 0.35, 1.05)
    p.z -= front * 0.066 * ramp(side, 0.5, 0.86) * (1 - 0.72 * ramp(n.y, 0.1, 0.85))
    p.z -= front * (0.018 * Math.exp(-(((n.y + 0.45) / 0.35) ** 2)) - 0.006 * (1 - side))
    p.z += 0.02 * n.y * n.y
    if (side < 0.54) p.z += front * 0.009 * pleat(n.y + 0.1, 7)
  }
  const rest = padding(width, 0.65, 0.15, 0.05, [30, 52, 8], back)
  trim.add(rest.geometry, cognac, behind, lean)
  const panel = padding(width * 0.56, 0.5, 0.15, 0.012, [16, 52, 2], (p, n) =>
    back(p, V(n.x * 0.52, n.y * 0.8, n.z)),
  )
  trim.add(panel.geometry, insert, [x, 1.005, z + 0.3225], lean)
  for (const s of [-1, 1]) {
    const seam = []
    for (let i = 0; i <= 14; i++) seam.push(rest.at(s * 0.57, -0.9 + 0.124 * i, -1))
    trim.tube(seam, 0.0032, piping, behind, lean)
  }
  // Hard shell, map pocket, adjustable head restraint and seat controls.
  trim.add(block(width * 0.76, 0.48, 0.035, 0.016), hide, [x, 0.975, z + 0.403], lean)
  const head = padding(0.275, 0.185, 0.1, 0.042, [20, 16, 10], (p, n) => {
    p.z -= 0.026 * n.x * n.x * ramp(-n.z, -0.2, 1)
    p.x *= 1 - 0.12 * ramp(n.y, -0.1, 1)
  })
  trim.add(head.geometry, cognac, [x, 1.438, z + 0.392], [0.1, 0, 0])
  const seam = []
  for (let i = 0; i <= 12; i++) seam.push(head.at(-0.8 + (1.6 * i) / 12, -0.42, -1))
  trim.tube(seam, 0.0022, piping, [x, 1.438, z + 0.392], [0.1, 0, 0])
  for (const s of [-1, 1]) {
    trim.add(cylinder(0.0065, 0.16, 16), satin, [x + s * 0.062, 1.33, z + 0.386], [0.14, 0, 0])
    trim.add(block(0.03, 0.05, 0.62, 0.01), plastic, [x + s * 0.2, 0.578, z])
  }
  trim.add(block(0.022, 0.075, 0.4, 0.01), plastic, [x + (Math.sign(x) * width) / 2, 0.625, z + 0.03])
  // Belt buckle beside the console.
  const inner = x - (Math.sign(x) * width) / 2 - Math.sign(x) * 0.006
  trim.add(block(0.022, 0.1, 0.044, 0.007), plastic, [inner, 0.755, z + 0.2], [0.25, 0, 0])
  trim.add(block(0.014, 0.008, 0.024, 0.003), red, [inner, 0.807, z + 0.213], [0.25, 0, 0])
}

function rearBench(trim) {
  const { cognac, insert, piping, satin } = fabrics()
  const base = padding(1.36, 0.16, 0.42, 0.045, [60, 6, 20], (p, n) => {
    const seatX = Math.abs(Math.abs(n.x) - 0.56)
    p.y += ramp(n.y, 0, 1) * (0.024 * ramp(seatX, 0.22, 0.4) - 0.02 * ramp(-n.z, 0.7, 1))
  })
  trim.add(base.geometry, cognac, [0, 0.67, 0.86])
  const back = padding(1.34, 0.58, 0.13, 0.045, [60, 24, 6], (p, n) => {
    const seatX = Math.abs(Math.abs(n.x) - 0.56)
    p.z -= ramp(-n.z, 0, 1) * 0.03 * ramp(seatX, 0.22, 0.4) * (1 - 0.6 * ramp(n.y, 0.3, 1))
  })
  trim.add(back.geometry, cognac, [0, 0.99, 1.09], [0.16, 0, 0])
  for (const x of [-0.375, 0, 0.375]) {
    if (x) {
      const pad = padding(0.3, 0.44, 0.13, 0.012, [10, 44, 2], (p, n) => {
        p.z += ramp(-n.z, 0, 1) * 0.007 * pleat(n.y, 6)
      })
      trim.add(pad.geometry, insert, [x, 0.985, 1.086], [0.16, 0, 0])
      trim.add(padding(0.3, 0.16, 0.34, 0.012, [6, 2, 6]).geometry, insert, [x, 0.672, 0.86])
      for (const s of [-1, 1])
        trim.tube(
          [V(s * 0.154, -0.22, -0.069), V(s * 0.154, 0, -0.071), V(s * 0.154, 0.22, -0.067)],
          0.003,
          piping,
          [x, 0.985, 1.086],
          [0.16, 0, 0],
        )
    }
    const head = padding(x ? 0.25 : 0.2, 0.15, 0.085, 0.036, [14, 10, 8], (p, n) => {
      p.z -= 0.018 * n.x * n.x * ramp(-n.z, -0.2, 1)
    })
    trim.add(head.geometry, cognac, [x, 1.352, 1.146], [0.1, 0, 0])
    for (const s of [-1, 1])
      trim.add(cylinder(0.006, 0.09, 12), satin, [x + s * 0.052, 1.27, 1.137], [0.1, 0, 0])
  }
}

// The dash wraps gently towards both doors and drops at its outer corners.
const wrap = (x) => [-0.022 * Math.abs(x / 0.83) ** 5, 0.075 * Math.abs(x / 0.83) ** 3]
function fascia(trim) {
  const { hide, cognac, wood, satin, glow, plastic, rubber } = fabrics()
  const cowl = (x) => {
    const [y, z] = wrap(x)
    return [y + 0.012 * Math.exp(-(((x - 0.42) / 0.22) ** 4)), z]
  }
  const top = [
    [0.62, -1.165],
    [1.08, -1.165],
    [1.126, -1.145],
    [1.13, -1.05],
    [1.132, -0.9],
    [1.133, -0.76],
    [1.13, -0.69],
    [1.115, -0.662],
    [1.095, -0.668],
  ]
  trim.add(sweep(top, -0.83, 0.83, cowl, 64), hide)
  trim.add(
    sweep(
      [
        [1.095, -0.668],
        [1.02, -0.672],
        [0.93, -0.66],
        [0.9, -0.63],
        [0.891, -0.57],
        [0.883, -0.522],
        [0.873, -0.505],
      ],
      -0.83,
      0.83,
      cowl,
      64,
    ),
    hide,
  )
  // Open-pore walnut inlay between two satin blades.
  trim.add(
    sweep(
      [
        [0.869, -0.503],
        [0.83, -0.494],
        [0.79, -0.498],
      ],
      -0.83,
      0.83,
      wrap,
      64,
    ),
    wood,
  )
  trim.add(
    sweep(
      [
        [0.783, -0.5],
        [0.752, -0.494],
        [0.705, -0.512],
        [0.655, -0.565],
        [0.61, -0.66],
        [0.585, -0.8],
      ],
      -0.83,
      0.83,
      wrap,
      64,
    ),
    cognac,
  )
  const line = (y, z, a = -0.82, b = 0.82) =>
    Array.from({ length: 25 }, (_, i) => {
      const x = T.MathUtils.lerp(a, b, i / 24),
        [u, v] = wrap(x)
      return V(x, y + u, z + v)
    })
  trim.tube(line(0.871, -0.502), 0.0035, satin)
  trim.tube(line(0.786, -0.497), 0.0035, satin)
  trim.tube(line(0.8775, -0.5055), 0.0021, glow)
  const [seamA, seamB] = [line(1.1335, -0.708), line(0.742, -0.4925)]
  for (const p of seamA) p.y += cowl(p.x)[0] - wrap(p.x)[0]
  trim.stitches(seamA)
  trim.stitches(seamB)
  // Defroster slot and speaker grille.
  for (let i = -23; i <= 23; i++) {
    const [y, z] = wrap(i * 0.027)
    trim.add(new T.BoxGeometry(0.018, 0.006, 0.012), rubber, [i * 0.027, 1.1305 + y, -1.06 + z])
  }
  function vent(x, w) {
    const h = 0.068,
      [u, v] = wrap(x),
      at = [x, 0.828 + u, -0.4935 + v],
      turn = [0, -Math.atan(((0.225 / 0.83) * (Math.abs(x) / 0.83) ** 2) * Math.sign(x)), 0]
    const local = (px, py, pz) => {
      const p = V(px, py, pz).applyEuler(new T.Euler(...turn))
      return [at[0] + p.x, at[1] + p.y, at[2] + p.z]
    }
    const frame = outline(w, h, 0.014)
    frame.holes.push(outline(w - 0.013, h - 0.013, 0.009))
    trim.add(plate(frame, 0.014, 0.0025), satin, local(0, 0, 0), turn)
    trim.add(plate(outline(w - 0.01, h - 0.01, 0.009), 0.003, 0.0005), rubber, local(0, 0, -0.001), turn)
    for (let i = -1; i <= 1; i++)
      trim.add(
        block(w - 0.017, 0.0045, 0.014, 0.002),
        plastic,
        local(0, i * 0.0145, 0.006),
        [turn[0] + 0.32, turn[1], 0],
      )
    trim.add(block(0.02, 0.011, 0.012, 0.004), satin, local(0, 0, 0.012), turn)
  }
  vent(-0.7, 0.16)
  vent(-0.098, 0.178)
  vent(0.098, 0.178)
  vent(0.735, 0.13)
  // Climate keys below the centre outlets.
  trim.add(block(0.34, 0.024, 0.018, 0.006), fabrics().gloss, [0, 0.766, -0.484])
  for (let i = -4; i <= 4; i++)
    trim.add(
      new T.BoxGeometry(0.017, i ? 0.0022 : 0.007, 0.001),
      i ? fabrics().white : fabrics().red,
      [i * 0.034, 0.766, -0.4745],
    )
}

function centreConsole(trim) {
  const { cognac, hide, wood, gloss, satin, rubber, plastic, white, piping } = fabrics()
  const body = padding(0.32, 0.17, 1.0, 0.03, [8, 8, 24])
  trim.add(body.geometry, cognac, [0, 0.632, -0.08])
  for (const s of [-1, 1])
    trim.add(block(0.022, 0.1, 0.98, 0.008), cognac, [s * 0.141, 0.727, -0.08], [0, 0, s * 0.06])
  for (const s of [-1, 1])
    trim.tube([V(s * 0.146, 0.772, -0.5), V(s * 0.146, 0.774, -0.25), V(s * 0.146, 0.774, 0)], 0.003, satin)
  // Walnut deck with recessed cup holders and a charging tray.
  const deck = outline(0.272, 0.47, 0.022)
  const hole = (x, y, r) => {
    const path = new T.Path()
    path.absarc(x, y, r, 0, pi * 2, true)
    deck.holes.push(path)
  }
  const cups = [-0.063, 0.063]
  for (const x of cups) hole(x, 0.082, 0.044)
  const tray = outline(0.2, 0.092, 0.014)
  deck.holes.push(new T.Path(tray.getPoints(8).map((p) => p.clone().add(new T.Vector2(0, 0.178)))))
  const flat = [-pi / 2, 0, 0]
  trim.add(plate(deck, 0.012), wood, [0, 0.772, -0.252], flat)
  trim.add(new T.PlaneGeometry(0.24, 0.13), rubber, [0, 0.7762, -0.43], flat)
  for (let i = -4; i <= 4; i++) trim.add(block(0.004, 0.003, 0.072, 0.001), plastic, [i * 0.02, 0.777, -0.43])
  for (const x of cups) {
    const cup = new T.LatheGeometry(
      [
        [0.0001, 0],
        [0.035, 0],
        [0.0385, 0.004],
        [0.0425, 0.062],
        [0.0445, 0.0645],
        [0.0485, 0.0645],
        [0.0495, 0.062],
      ].map((p) => new T.Vector2(...p)),
      48,
    )
    // Lathe surfaces face away from their axis. Show the inside of the cup.
    const inside = cup.clone()
    inside.index.array.reverse()
    inside.computeVertexNormals()
    trim.add(inside, rubber, [x, 0.7205, -0.334])
    trim.add(new T.TorusGeometry(0.0465, 0.003, 10, 48), satin, [x, 0.785, -0.334], flat)
  }
  // Gear selector, rotary controller and drive-mode keys.
  trim.add(plate(outline(0.236, 0.17, 0.018), 0.005, 0.0015), gloss, [0, 0.784, -0.13], flat)
  trim.add(block(0.044, 0.012, 0.092, 0.005), satin, [0.066, 0.794, -0.14])
  const lever = padding(0.034, 0.05, 0.062, 0.014, [10, 10, 10], (p, n) => {
    p.z += 0.012 * n.y
    p.x *= 1 - 0.14 * n.y
  })
  trim.add(lever.geometry, gloss, [0.066, 0.82, -0.142])
  trim.add(block(0.022, 0.003, 0.02, 0.001), satin, [0.066, 0.846, -0.13])
  trim.add(cylinder(0.034, 0.008, 56), satin, [-0.052, 0.791, -0.142])
  trim.add(cylinder(0.0285, 0.026, 56, 0.0265), hide, [-0.052, 0.805, -0.142])
  for (let i = 0; i < 40; i++) {
    const a = (i * pi) / 20
    trim.add(
      new T.BoxGeometry(0.0018, 0.018, 0.0018),
      satin,
      [-0.052 + 0.0282 * Math.cos(a), 0.804, -0.142 + 0.0282 * Math.sin(a)],
      [0, -a, 0],
    )
  }
  trim.add(cylinder(0.0225, 0.003, 48), gloss, [-0.052, 0.8195, -0.142])
  for (const [x, z] of [
    [-0.095, -0.17],
    [-0.095, -0.142],
    [-0.095, -0.114],
    [-0.01, -0.17],
    [-0.01, -0.142],
    [-0.01, -0.114],
    [0.1, -0.165],
    [0.1, -0.135],
    [0.1, -0.105],
  ]) {
    trim.add(block(0.02, 0.005, 0.022, 0.0018), plastic, [x, 0.7905, z])
    trim.add(new T.BoxGeometry(0.008, 0.0006, 0.0016), white, [x, 0.7933, z])
  }
  // Two butterfly lids form the armrest.
  for (const s of [-1, 1]) {
    const lid = padding(0.148, 0.075, 0.4, 0.026, [12, 8, 24], (p, n) => {
      p.y += ramp(n.y, 0, 1) * (0.008 * (1 - n.z * n.z) - 0.004 * n.x * n.x)
    })
    trim.add(lid.geometry, cognac, [s * 0.0755, 0.803, 0.18])
    const seam = [],
      edge = []
    for (let i = 0; i <= 10; i++) {
      seam.push(lid.at(-s * 0.62, 1, -0.86 + 0.172 * i).add(V(0, 0.0004, 0)))
      edge.push(lid.at(s * 0.98, -0.1, -0.86 + 0.172 * i))
    }
    trim.stitches(seam, [s * 0.0755, 0.803, 0.18])
    trim.tube(edge, 0.0022, piping, [s * 0.0755, 0.803, 0.18])
  }
}

function footwells(trim) {
  const { carpet, mat, satin, rubber, plastic, hide } = fabrics()
  trim.add(
    sweep(
      [
        [0.553, 0.75],
        [0.553, 0.2],
        [0.553, -0.42],
        [0.575, -0.62],
        [0.68, -0.8],
        [0.78, -0.86],
      ],
      0.8,
      -0.8,
      () => [0, 0],
      8,
    ),
    carpet,
  )
  for (const x of [-0.46, 0.46]) {
    trim.add(plate(outline(0.47, 0.56, 0.05), 0.01, 0.003), mat, [x, 0.555, -0.22], [-pi / 2, 0, 0])
    const edge = outline(0.462, 0.552, 0.05)
      .getPoints(8)
      .slice(0, -1)
      .map((p) => V(p.x, 0.567, -0.22 - p.y))
    trim.tube(edge, 0.0035, hide, undefined, undefined, true)
  }
  // Brake, organ-type accelerator and footrest.
  const pedal = (x, y, z, w, h, tilt) => {
    trim.add(block(w, h, 0.012, 0.005), satin, [x, y, z], [tilt, 0, 0])
    const rows = Math.round(h / 0.018)
    for (let i = 0; i < rows; i++) {
      const p = V(0, (i - (rows - 1) / 2) * 0.017, 0.007).applyEuler(new T.Euler(tilt, 0, 0))
      trim.add(block(w - 0.016, 0.007, 0.004, 0.0015), rubber, [x, y + p.y, z + p.z], [tilt, 0, 0])
    }
  }
  pedal(0.41, 0.67, -0.63, 0.095, 0.06, -0.5)
  trim.add(block(0.018, 0.2, 0.016, 0.005), plastic, [0.41, 0.76, -0.68], [-0.35, 0, 0])
  pedal(0.545, 0.645, -0.625, 0.056, 0.15, -0.62)
  trim.add(block(0.08, 0.2, 0.03, 0.01), hide, [0.255, 0.63, -0.64], [-0.75, 0, 0])
}

function overhead(trim, root) {
  const { liner, visor, plastic, hide, gloss, lamp } = fabrics()
  const bow = (x) => [-0.048 * Math.abs(x / 0.66) ** 2.6, 0]
  trim.add(
    sweep(
      [
        [1.535, -0.49],
        [1.578, -0.4],
        [1.626, -0.22],
        [1.66, 0],
        [1.678, 0.4],
        [1.68, 0.9],
        [1.67, 1.3],
        [1.645, 1.66],
      ],
      0.66,
      -0.66,
      bow,
      20,
    ),
    liner,
  )
  for (const s of [-1, 1])
    trim.add(block(0.36, 0.012, 0.155, 0.005), visor, [s * 0.31, 1.579, -0.355], [-0.31, 0, -s * 0.03])
  trim.add(block(0.16, 0.026, 0.14, 0.011), visor, [0, 1.618, -0.21], [-0.24, 0, 0])
  for (const s of [-1, 1])
    trim.add(block(0.042, 0.004, 0.024, 0.0015), lamp, [s * 0.04, 1.609, -0.18], [-0.24, 0, 0])
  // Frameless mirror on a short stalk.
  trim.add(cylinder(0.008, 0.05, 16), plastic, [0, 1.497, -0.592], [-0.5, 0, 0])
  const shell = padding(0.262, 0.076, 0.034, 0.016, [18, 10, 6], (p, n) => {
    p.y *= 1 - 0.13 * n.x * n.x
    p.z -= 0.012 * (1 - n.x * n.x) * ramp(-n.z, 0, 1)
  })
  trim.add(shell.geometry, gloss, [0, 1.462, -0.565])
  trim.add(block(0.05, 0.05, 0.03, 0.01), hide, [0, 1.514, -0.6], [0.5, 0, 0])
  const mirror = new T.WebGLRenderTarget(512, 140)
  mirror.texture.repeat.x = -1
  mirror.texture.offset.x = 1
  const glass = new T.ShapeGeometry(outline(0.244, 0.062, 0.018), 16),
    { position, uv } = glass.attributes
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, position.getX(i) / 0.244 + 0.5, position.getY(i) / 0.062 + 0.5)
  const face = new T.Mesh(glass, new T.MeshBasicMaterial({ map: mirror.texture }))
  face.position.set(0, 1.462, -0.5475)
  root.add(face)
  return mirror
}

// Speaker grille, light blade and stitched seam on the imported door cards.
function doorCard(trim, side, [ox, oy, oz] = [0, 0, 0]) {
  const { satin, glow, rubber } = fabrics()
  const at = (x, y, z) => [side * x - ox, y - oy, z - oz],
    facing = [0, (-side * pi) / 2, 0]
  trim.add(new T.TorusGeometry(0.071, 0.0035, 10, 48), satin, at(0.823, 0.705, -0.56), facing)
  trim.add(cylinder(0.07, 0.008, 40), rubber, at(0.827, 0.705, -0.56), [0, 0, pi / 2])
  for (let ring = 1; ring < 6; ring++)
    trim.add(new T.TorusGeometry(ring * 0.0118, 0.0014, 5, 36), satin, at(0.8215, 0.705, -0.56), facing)
  const line = [
    [0.846, -0.42],
    [0.838, -0.3],
    [0.832, -0.15],
    [0.835, 0.05],
    [0.846, 0.18],
  ]
  trim.tube(line.map(([x, z]) => V(...at(x, 1.1, z))), 0.0022, glow)
}

export function steering(root) {
  const { grip, satin, gloss, plastic, white, hide, thread } = fabrics()
  const wheel = new T.Group()
  wheel.position.set(0.425, 0.883, -0.414)
  wheel.rotation.x = -0.245
  root.add(wheel)
  const trim = new Trimmer()
  // A slightly flattened rim with thumb rests at ten and two.
  const rim = new T.TorusGeometry(0.181, 0.0165, 20, 112),
    p = rim.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      a = Math.atan2(y, x),
      r = Math.hypot(x, y)
    const swell =
      1 + 0.2 * Math.exp(-((Math.abs(Math.abs(a - pi / 2) - 1.02) / 0.24) ** 2)) + 0.08 * Math.cos(2 * a)
    const k = 0.181 + (r - 0.181) * swell
    const drop = y < -0.12 ? 1 - 0.055 * ramp(-y, 0.12, 0.18) : 1
    p.setXYZ(i, k * Math.cos(a), k * Math.sin(a) * drop, p.getZ(i) * 1.12 * swell)
  }
  rim.computeVertexNormals()
  trim.add(rim, grip)
  const inner = []
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * pi * 2
    const y = 0.1655 * Math.sin(a)
    inner.push(V(0.1655 * Math.cos(a), y * (y < -0.12 ? 1 - 0.05 * ramp(-y, 0.12, 0.165) : 1), 0.009))
  }
  trim.stitches(inner, undefined, undefined, 0.0105)
  // Three sculpted spokes. The side pair carries the control pods.
  for (const s of [-1, 1]) {
    const spoke = new T.Shape()
    spoke.moveTo(s * 0.05, 0.034)
    spoke.quadraticCurveTo(s * 0.12, 0.034, s * 0.17, 0.018)
    spoke.lineTo(s * 0.17, -0.026)
    spoke.quadraticCurveTo(s * 0.11, -0.036, s * 0.05, -0.05)
    trim.add(plate(spoke, 0.02, 0.005), plastic, [0, 0, -0.012])
    const pod = new T.Shape()
    pod.moveTo(s * 0.074, 0.025)
    pod.quadraticCurveTo(s * 0.118, 0.026, s * 0.153, 0.013)
    pod.lineTo(s * 0.153, -0.019)
    pod.quadraticCurveTo(s * 0.112, -0.028, s * 0.074, -0.034)
    trim.add(plate(pod, 0.008, 0.003), gloss, [0, 0, 0.007])
    const spine = [V(s * 0.072, 0.031, 0.011), V(s * 0.118, 0.031, 0.01), V(s * 0.16, 0.0165, 0.006)]
    trim.tube(spine, 0.0024, satin)
    trim.tube(
      spine.map((v) => V(v.x, -v.y - 0.006 * (0.17 - Math.abs(v.x)) * 10, v.z)),
      0.0024,
      satin,
    )
    for (const [x, y, w] of [
      [0.092, 0.01, 0.01],
      [0.114, 0.009, 0.008],
      [0.136, 0.005, 0.01],
      [0.092, -0.016, 0.008],
      [0.114, -0.014, 0.012],
      [0.136, -0.009, 0.008],
    ])
      trim.add(block(w, 0.0022, 0.001, 0.0004), white, [s * x, y, 0.0155])
    // Shift paddle behind the spoke.
    trim.add(block(0.03, 0.105, 0.007, 0.003), satin, [s * 0.128, 0.026, -0.038], [0, 0, -s * 0.12])
    const leg = new T.Shape()
    leg.moveTo(s * 0.012, -0.045)
    leg.lineTo(s * 0.044, -0.045)
    leg.quadraticCurveTo(s * 0.036, -0.1, s * 0.046, -0.163)
    leg.lineTo(s * 0.02, -0.168)
    trim.add(plate(leg, 0.016, 0.004), satin, [0, 0, -0.008])
  }
  const boss = padding(0.158, 0.122, 0.056, 0.024, [22, 18, 8], (v, n) => {
    v.x *= 1 - 0.2 * ramp(-n.y, 0, 1)
    v.z += 0.008 * ramp(n.z, 0, 1) * (1 - n.x * n.x) * (1 - n.y * n.y)
  })
  trim.add(boss.geometry, hide, [0, -0.006, 0.004])
  trim.add(cylinder(0.042, 0.12, 32), plastic, [0, -0.01, -0.075], [pi / 2, 0, 0])
  for (const [s, w] of [
    [-1, 0.13],
    [1, 0.13],
  ]) {
    trim.add(block(w, 0.014, 0.014, 0.006), plastic, [s * 0.1, -0.012, -0.085], [0, s * 0.18, s * 0.1])
    trim.add(block(0.03, 0.021, 0.018, 0.007), hide, [s * 0.168, -0.007, -0.074], [0, s * 0.18, 0])
  }
  trim.finish(wheel)
  roundel(wheel, 0, 0, 0.0445, 0.046)
  return wheel
}

export function interior(root, door) {
  const trim = new Trimmer()
  for (const x of [-0.442, 0.442]) seat(trim, x)
  rearBench(trim)
  fascia(trim)
  centreConsole(trim)
  footwells(trim)
  const mirror = overhead(trim, root)
  // Backing for the curved glass display.
  const housing = padding(1.056, 0.216, 0.018, 0.008, [40, 4, 2], (p) => {
    p.z += 0.185 * (p.x - 0.21) ** 2
  })
  trim.add(housing.geometry, fabrics().gloss, [0.169, 1.006, -0.5995])
  trim.add(block(0.5, 0.05, 0.07, 0.012), fabrics().plastic, [0.169, 0.915, -0.635])
  doorCard(trim, -1)
  trim.finish(root)
  const hinged = new Trimmer()
  doorCard(hinged, 1, door.position.toArray())
  hinged.finish(door)
  const speed = dashboard(root)
  // Start button with a machined surround.
  const ring = new Trimmer(),
    at = [0.2, 0.828, -0.483]
  ring.add(cylinder(0.0235, 0.012, 48), fabrics().satin, at, [pi / 2, 0, 0])
  ring.add(cylinder(0.0195, 0.016, 48), fabrics().gloss, at, [pi / 2, 0, 0])
  ring.finish(root)
  const starter = new T.Mesh(
    new T.TorusGeometry(0.0175, 0.0013, 8, 40),
    new T.MeshBasicMaterial({ color: 0xff6a2b }),
  )
  starter.position.set(at[0], at[1], at[2] + 0.0085)
  starter.userData.moving = true
  root.add(starter)
  return { speed, starter, mirror, wheel: steering(root) }
}

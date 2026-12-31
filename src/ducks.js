import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// The Lennox Gardens mallard family. Each bird is one vertex-coloured mesh
// assembled from soft ellipsoids, so the extra detail stays cheap to draw.
const POND = { x: -64, z: 87, water: 0.221 }

const DRAKE = {
  body: 0xb9b3a6,
  breast: 0x6b3b25,
  belly: 0xd3cec0,
  back: 0x8d8677,
  wing: 0xa9a294,
  tip: 0x4a4338,
  speculum: 0x2c62b6,
  rim: 0xf0ede2,
  neck: 0x146b45,
  head: 0x16734a,
  bill: 0xd6bd35,
  billDark: 0xb59a22,
  nail: 0x2b2a1f,
  tail: 0x2a2723,
  curl: 0x161616,
  eye: 0x0c0c0c,
  shine: 0xfffdf2,
  feet: 0xd98a2e,
}

const HEN = {
  body: 0xa98a63,
  breast: 0xb08f66,
  belly: 0xcfb48c,
  back: 0x7c6143,
  wing: 0x94774f,
  tip: 0x5b4630,
  speculum: 0x375f9e,
  rim: 0xe9e2d0,
  neck: 0xb3956a,
  head: 0xb99a6e,
  crown: 0x4a3723,
  stripe: 0x4a3723,
  bill: 0xd5912f,
  billDark: 0xb5731f,
  nail: 0x3a2a1c,
  tail: 0x6a5237,
  eye: 0x0c0c0c,
  shine: 0xfffdf2,
  feet: 0xd98a2e,
}

const CHICK = {
  body: 0xf4d65c,
  breast: 0xfbdf78,
  belly: 0xffeaa1,
  back: 0xe9c84c,
  wing: 0xe8c54a,
  tip: 0xd9b455,
  neck: 0xf6d95f,
  head: 0xf6d95f,
  bill: 0xe08a3c,
  billDark: 0xc7722c,
  nail: 0x8f5a2c,
  tail: 0xe3bf45,
  eye: 0x101010,
  shine: 0xfffdf2,
  feet: 0xe0953f,
}

function paint(geometry, color) {
  const c = new T.Color(color),
    count = geometry.attributes.position.count,
    colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) colors.set([c.r, c.g, c.b], i * 3)
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  return geometry
}

// Blend colours up the sphere before it is scaled, so the back and belly
// fade into each other instead of meeting at a hard seam.
function shade(geometry, stops) {
  const position = geometry.attributes.position,
    count = position.count,
    colors = new Float32Array(count * 3),
    steps = stops.map(([at, color]) => [at, new T.Color(color)])
  for (let i = 0; i < count; i++) {
    const t = (position.getY(i) + 1) / 2
    let low = steps[0],
      high = steps.at(-1)
    for (let j = 1; j < steps.length; j++)
      if (t <= steps[j][0]) {
        low = steps[j - 1]
        high = steps[j]
        break
      }
    const c = low[1].clone().lerp(high[1], high[0] === low[0] ? 0 : (t - low[0]) / (high[0] - low[0]))
    colors.set([c.r, c.g, c.b], i * 3)
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
}

// Add an ellipsoid: centre (x,y,z), radii (rx,ry,rz) and an optional turn.
function add(list, color, x, y, z, rx, ry, rz, turn, detail = [18, 12]) {
  const g = new T.SphereGeometry(1, detail[0], detail[1])
  if (Array.isArray(color)) shade(g, color)
  else paint(g, color)
  g.scale(rx, ry, rz)
  if (turn) {
    if (turn[0]) g.rotateX(turn[0])
    if (turn[1]) g.rotateY(turn[1])
    if (turn[2]) g.rotateZ(turn[2])
  }
  g.translate(x, y, z)
  list.push(g)
}

function taper(list, color, top, bottom, height, x, y, tilt) {
  const g = new T.CylinderGeometry(top, bottom, height, 14, 1)
  g.rotateZ(tilt)
  g.translate(x, y, 0)
  list.push(paint(g, color))
}

function merge(parts) {
  const geometry = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return geometry
}

// Mallard drake (green head, white collar, chestnut breast) or hen.
function adult(p, drake) {
  const g = [],
    sides = [-1, 1]
  add(g, [[0, p.belly], [0.3, p.belly], [0.52, p.body], [0.75, p.back], [1, p.back]], 0, 0.165, 0, 0.5, 0.285, 0.25)
  add(g, p.breast, 0.28, 0.15, 0, 0.27, 0.29, 0.235)
  add(g, [[0, p.body], [0.55, p.body], [1, p.back]], -0.36, 0.2, 0, 0.22, 0.19, 0.185)
  add(g, p.tail, -0.55, 0.285, 0, 0.19, 0.07, 0.115, [0, 0, -0.32])
  add(g, p.tail, -0.68, 0.37, 0, 0.1, 0.04, 0.075, [0, 0, -0.5])
  for (const d of sides) {
    // Folded wing with darker primaries and the blue speculum patch.
    add(g, p.wing, -0.03, 0.19, d * 0.228, 0.32, 0.135, 0.05, [-d * 0.3, 0, 0])
    add(g, p.tip, -0.31, 0.21, d * 0.228, 0.17, 0.048, 0.03, [0, 0, -0.08])
    add(g, p.tip, -0.39, 0.235, d * 0.215, 0.15, 0.04, 0.028, [0, 0, -0.2])
    add(g, p.rim, -0.25, 0.205, d * 0.283, 0.16, 0.05, 0.009)
    add(g, p.speculum, -0.25, 0.205, d * 0.291, 0.136, 0.05, 0.008)
    // Tiny webbed feet at the waterline.
    add(g, p.feet, -0.02, 0.012, d * 0.1, 0.1, 0.012, 0.055, [0, d * 0.18, 0])
  }
  taper(g, p.neck, 0.095, 0.15, 0.24, 0.335, 0.4, -0.3)
  add(g, p.head, 0.43, 0.56, 0, 0.16, 0.15, 0.145)
  if (drake) {
    // White ring at the base of the green neck.
    const collar = new T.TorusGeometry(0.106, 0.017, 6, 22)
    collar.rotateX(Math.PI / 2)
    collar.rotateZ(-0.3)
    collar.translate(0.358, 0.487, 0)
    g.push(paint(collar, p.rim))
    // The drake's curled black tail feathers.
    for (const d of sides) {
      const curl = new T.TorusGeometry(0.036, 0.01, 5, 10, 4.3)
      curl.rotateY(d * 0.32)
      curl.rotateZ(-0.4)
      curl.translate(-0.72, 0.43, d * 0.035)
      g.push(paint(curl, p.curl))
    }
  } else {
    // Dark crown and eye stripe give the hen her mottled markings.
    add(g, p.crown, 0.42, 0.665, 0, 0.115, 0.04, 0.1)
    for (const d of sides) add(g, p.stripe, 0.465, 0.588, d * 0.118, 0.105, 0.018, 0.032)
  }
  // Bill: upper and lower mandibles, dark nail and nostrils.
  add(g, p.bill, 0.585, 0.532, 0, 0.155, 0.042, 0.098, [0, 0, -0.05])
  add(g, p.billDark, 0.575, 0.503, 0, 0.132, 0.026, 0.086, [0, 0, -0.05])
  add(g, p.nail, 0.728, 0.512, 0, 0.018, 0.018, 0.03)
  for (const d of sides) add(g, p.nail, 0.63, 0.566, d * 0.036, 0.014, 0.006, 0.009, undefined, [8, 6])
  // Eyes sit slightly proud of the head and carry a small highlight.
  for (const d of sides) {
    add(g, p.eye, 0.475, 0.595, d * 0.127, 0.028, 0.028, 0.028, undefined, [10, 8])
    add(g, p.shine, 0.487, 0.607, d * 0.147, 0.008, 0.008, 0.008, undefined, [6, 4])
  }
  return merge(g)
}

// Downy duckling: shorter body, oversized head and a small pink-orange bill.
function chick(p) {
  const g = [],
    sides = [-1, 1]
  add(g, [[0, p.belly], [0.3, p.belly], [0.52, p.body], [0.75, p.back], [1, p.back]], 0, 0.12, 0, 0.4, 0.24, 0.235)
  add(g, p.breast, 0.2, 0.11, 0, 0.22, 0.23, 0.22)
  add(g, [[0, p.body], [0.55, p.body], [1, p.back]], -0.3, 0.15, 0, 0.18, 0.16, 0.16)
  add(g, p.tail, -0.46, 0.22, 0, 0.13, 0.055, 0.085, [0, 0, -0.4])
  for (const d of sides) {
    add(g, p.wing, -0.02, 0.145, d * 0.21, 0.22, 0.1, 0.04, [-d * 0.3, 0, 0])
    add(g, p.tip, -0.24, 0.17, d * 0.21, 0.1, 0.04, 0.022, [0, 0, -0.15])
    add(g, p.feet, 0.02, 0.012, d * 0.09, 0.075, 0.012, 0.05, [0, d * 0.18, 0])
  }
  taper(g, p.neck, 0.095, 0.14, 0.16, 0.27, 0.32, -0.3)
  add(g, p.head, 0.35, 0.45, 0, 0.185, 0.17, 0.165)
  add(g, p.bill, 0.53, 0.42, 0, 0.095, 0.035, 0.068, [0, 0, -0.06])
  add(g, p.billDark, 0.52, 0.396, 0, 0.08, 0.022, 0.058, [0, 0, -0.06])
  add(g, p.nail, 0.622, 0.402, 0, 0.011, 0.011, 0.018)
  for (const d of sides) {
    add(g, p.eye, 0.4, 0.48, d * 0.148, 0.027, 0.027, 0.027, undefined, [10, 8])
    add(g, p.shine, 0.41, 0.49, d * 0.17, 0.008, 0.008, 0.008, undefined, [6, 4])
  }
  return merge(g)
}

export function duckFlock(scene) {
  const group = new T.Group()
  group.name = 'Lennox ducks'
  group.position.set(POND.x, POND.water, POND.z)
  scene.add(group)

  const shell = new T.MeshLambertMaterial({ vertexColors: true }),
    wake = new T.MeshBasicMaterial({
      color: 0xd9f3ef,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
    ring = new T.RingGeometry(0.64, 0.7, 26),
    drake = adult(DRAKE, true),
    hen = adult(HEN, false),
    down = chick(CHICK)

  const birds = []
  function bird(geometry, name, scale, radius, angle, speed) {
    const root = new T.Group(),
      body = new T.Mesh(geometry, shell),
      ripple = new T.Mesh(ring, wake)
    body.name = name
    body.scale.setScalar(scale)
    ripple.rotation.x = -Math.PI / 2
    ripple.position.y = 0.004
    ripple.scale.set(scale * 1.05, scale * 0.74, 1)
    root.add(body, ripple)
    group.add(root)
    birds.push({ root, ripple, scale, radius, angle, speed, phase: birds.length * 1.7 })
  }

  // A hen leads four ducklings around the basin; the drake keeps his own pace.
  bird(hen, 'Mallard hen', 0.82, 5, -1.16, 0.075)
  for (let i = 0; i < 4; i++)
    bird(down, 'Mallard duckling', 0.42, 4.9, -1.16 - 0.15 - i * 0.115, 0.075)
  bird(drake, 'Mallard drake', 0.82, 4.45, -1.76, 0.055)

  return (time, p) => {
    group.visible = Math.hypot(p.x - POND.x, p.z - POND.z) < 42
    if (!group.visible) return
    for (const b of birds) {
      const a = b.angle + b.speed * time,
        r = b.radius + Math.sin(a * 7 + b.phase) * 0.05
      b.root.position.set(
        Math.cos(a) * r,
        Math.sin(time * 0.9 + b.phase) * 0.012,
        Math.sin(a) * r,
      )
      b.root.rotation.set(
        Math.sin(time * 0.7 + b.phase) * 0.018,
        Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.sin(time * 0.5 + b.phase) * 0.06,
        Math.sin(time * 1.1 + b.phase) * 0.028,
      )
      const pulse = 1 + Math.sin(time * 1.3 + b.phase) * 0.035
      b.ripple.scale.set(b.scale * 1.05 * pulse, b.scale * 0.74 * pulse, 1)
    }
  }
}

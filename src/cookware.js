import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { appliance, pieces } from './appliances.js'

// The frying pan on the hob, the mug beside it, and what is cooking.
const pi = Math.PI
let seed = 5
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

function painted(size, draw) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d'), size)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}
const blot = (c, x, y, r, color) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

// Every dish is a group of real shapes lying in the pan. y = 0 is the floor of the pan.
const recipes = {
  'Herb skillet'(add, scatter) {
    for (const [x, z, a] of [[-0.035, -0.02, 0.4], [0.045, 0.03, 3.3]])
      for (const { geometry, material } of pieces('meat')) {
        const seared = material.clone()
        seared.color.set(0xb98a66)
        seared.roughness = 0.42
        const chop = add(geometry, seared, x, 0.004, z, a)
        chop.scale.set(0.66, 0.36, 0.66)
      }
    for (const [x, z] of [[0.07, -0.05], [0.045, -0.078], [-0.075, 0.055]])
      for (const { geometry, material } of pieces('tomato')) add(geometry, material, x, 0.002, z, x * 40).scale.setScalar(0.42)
    for (const [x, z] of [[-0.02, 0.085], [-0.055, 0.082], [0.004, -0.09]])
      for (const { geometry, material } of pieces('broccoli')) add(geometry, material, x, 0.012, z, x * 60, 1.1).scale.setScalar(0.26)
    const leaf = new T.SphereGeometry(1, 6, 4)
    scatter(leaf, new T.MeshStandardMaterial({ color: 0x3f6b2c, roughness: 0.7 }), 46, 0.09, 0.034, [0.0042, 0.0007, 0.0014])
  },
  'Golden toast'(add) {
    const crumb = painted(256, (c, s) => {
      c.fillStyle = '#e2ad62'
      c.fillRect(0, 0, s, s)
      for (let i = 0; i < 60; i++) blot(c, rnd() * s, rnd() * s, 14 + rnd() * 40, i % 3 ? '#b8702c55' : '#f4cf8c66')
      for (let i = 0; i < 1500; i++) {
        c.fillStyle = i % 2 ? '#7d431a40' : '#ffe9bb55'
        c.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 3, 1 + rnd() * 2)
      }
    })
    const outline = new T.Shape()
    outline.moveTo(-0.04, -0.045)
    outline.quadraticCurveTo(0, -0.049, 0.04, -0.045)
    outline.quadraticCurveTo(0.046, -0.043, 0.045, 0.012)
    outline.bezierCurveTo(0.062, 0.03, 0.044, 0.054, 0.02, 0.05)
    outline.quadraticCurveTo(0, 0.056, -0.02, 0.05)
    outline.bezierCurveTo(-0.044, 0.054, -0.062, 0.03, -0.045, 0.012)
    outline.quadraticCurveTo(-0.046, -0.043, -0.04, -0.045)
    const slice = new T.ExtrudeGeometry(outline, { depth: 0.01, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 10 }).rotateX(-pi / 2)
    const uv = slice.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 9 + 0.5, uv.getY(i) * 9 + 0.5)
    const face = new T.MeshStandardMaterial({ map: crumb, bumpMap: crumb, bumpScale: 0.6, roughness: 0.85 }),
      crust = new T.MeshStandardMaterial({ color: 0x8f5524, roughness: 0.8 })
    add(slice, [face, crust], -0.05, 0.003, 0.012, 0.25)
    add(slice, [face, crust], 0.055, 0.003, -0.012, -0.35)
    const butter = new T.MeshStandardMaterial({ color: 0xf6d97a, roughness: 0.22 })
    add(new RoundedBoxGeometry(0.022, 0.006, 0.02, 3, 0.002), butter, -0.046, 0.019, 0.01, 0.6)
    add(new T.SphereGeometry(1, 20, 8), butter, -0.046, 0.0155, 0.011).scale.set(0.022, 0.0012, 0.017)
  },
  'Pasta marinara'(add, scatter) {
    sauce(add, '#a92f17', '#d9552a', '#6f1a0c')
    const tube = new T.CylinderGeometry(0.0052, 0.0052, 0.036, 12, 1, true).rotateZ(pi / 2)
    scatter(tube, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, side: T.DoubleSide }), 74, 0.088, 0.017, [1, 1, 1], [0xefc06d, 0xf2cb80, 0xe5a955, 0xdc8a48], 0.02)
    const leaf = new T.SphereGeometry(1, 10, 6)
    scatter(leaf, new T.MeshStandardMaterial({ color: 0x3d7a2f, roughness: 0.5 }), 9, 0.06, 0.036, [0.013, 0.0012, 0.0075])
    for (const [x, z] of [[0.06, 0.05], [-0.07, 0.02], [0.01, -0.075]])
      for (const { geometry, material } of pieces('tomato')) add(geometry, material, x, 0.012, z, z * 40).scale.setScalar(0.36)
  },
  'Garden rice'(add, scatter) {
    const grain = new T.SphereGeometry(1, 6, 5)
    const bed = add(new T.SphereGeometry(1, 28, 10, 0, 2 * pi, 0, pi / 2), new T.MeshStandardMaterial({ color: 0xe6cf98, roughness: 0.8 }), 0, 0.002, 0)
    bed.scale.set(0.098, 0.017, 0.098)
    scatter(grain, new T.MeshStandardMaterial({ roughness: 0.6 }), 900, 0.1, 0.0175, [0.0042, 0.0013, 0.0013], [0xf3e3b6, 0xf7ebc8, 0xe9cf8d], 0.0035)
    scatter(grain, new T.MeshStandardMaterial({ color: 0x5d9b35, roughness: 0.4 }), 44, 0.092, 0.0195, [0.0042, 0.0042, 0.0042])
    scatter(new RoundedBoxGeometry(0.0095, 0.0085, 0.0095, 2, 0.0015), new T.MeshStandardMaterial({ roughness: 0.5 }), 46, 0.09, 0.0195, [1, 1, 1], [0xe8781f, 0xc9331f, 0xeeb93a])
  },
  'Breakfast bowl'(add, scatter) {
    const cream = new T.MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.35 })
    add(new T.LatheGeometry([[0, 0], [0.034, 0], [0.036, 0.006], [0.062, 0.03], [0.074, 0.058], [0.071, 0.058], [0.058, 0.03], [0, 0.01]].map(([x, y]) => new T.Vector2(x, y)), 48), new T.MeshStandardMaterial({ color: 0x6f8f97, roughness: 0.3, side: T.DoubleSide }), 0, 0, 0)
    add(new T.CylinderGeometry(0.066, 0.06, 0.004, 40), cream, 0, 0.045, 0)
    const lump = new T.IcosahedronGeometry(1, 0)
    scatter(lump, new T.MeshStandardMaterial({ roughness: 0.85 }), 120, 0.045, 0.05, [0.005, 0.0034, 0.004], [0xc58b45, 0xa8692f, 0xe0b56c], 0.004)
    const berry = new T.SphereGeometry(1, 12, 9)
    scatter(berry, new T.MeshStandardMaterial({ roughness: 0.4 }), 16, 0.048, 0.054, [0.0072, 0.0068, 0.0072], [0x35406e, 0x2b3159, 0xb3233a])
  },
}
function sauce(add, base, light, dark) {
  const map = painted(256, (c, s) => {
    c.fillStyle = base
    c.fillRect(0, 0, s, s)
    for (let i = 0; i < 130; i++) blot(c, rnd() * s, rnd() * s, 6 + rnd() * 24, (i % 2 ? light : dark) + '88')
  })
  const g = new T.CircleGeometry(0.112, 48, 0, 2 * pi).rotateX(-pi / 2)
  add(g, new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.4, roughness: 0.22 }), 0, 0.009, 0)
}

export function cookware(scene) {
  const pan = new T.Group()
  pan.position.set(0, 0.95, -3.55)
  scene.add(pan)
  const add = (geometry, material, parent = pan) => {
    const mesh = new T.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  // The handle points towards the cook and a little to the right.
  const turn = 0.62,
    skillet = appliance('pan')
  skillet.position.set(0.1045 * Math.sin(turn), -0.012, 0.1045 * Math.cos(turn))
  skillet.rotation.y = turn
  pan.add(skillet)
  const heat = add(new T.CylinderGeometry(0.118, 0.118, 0.003, 48), new T.MeshStandardMaterial({ color: 0x251c1b }))
  heat.position.y = -0.0145
  // A stoneware mug.
  const cup = new T.Group()
  cup.position.set(0.58, -0.02, 0)
  pan.add(cup)
  const glaze = new T.MeshStandardMaterial({ color: 0xb7cfcc, roughness: 0.3, side: T.DoubleSide })
  const turned = (points) => new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y)), 56)
  add(turned([[0, 0.006], [0.031, 0.006], [0.034, 0.008], [0.04, 0.016], [0.0415, 0.03], [0.0415, 0.092], [0.0405, 0.0945], [0.0385, 0.092], [0.038, 0.03], [0.034, 0.014], [0, 0.012]]), glaze, cup)
  const ear = add(new T.TorusGeometry(0.024, 0.0052, 10, 24, pi * 1.08), glaze, cup)
  ear.position.set(0.0395, 0.053, 0)
  ear.rotation.z = -pi * 0.54
  const drink = add(new T.CylinderGeometry(0.0384, 0.0384, 0.002, 32), new T.MeshStandardMaterial({ color: 0x703c26, roughness: 0.15 }), cup)
  drink.position.y = 0.082
  const spot = new T.Object3D()
  const dishes = {}
  for (const [name, cook] of Object.entries(recipes)) {
    const dish = (dishes[name] = new T.Group())
    dish.position.y = -0.002
    dish.visible = false
    pan.add(dish)
    const lay = (geometry, material, x, y, z, ry = 0, rx = 0) => {
      const m = add(geometry, material, dish)
      m.position.set(x, y, z)
      m.rotation.set(rx, ry, 0, 'YXZ')
      return m
    }
    const scatter = (geometry, material, n, radius, y, size, tones, pile = 0.002) => {
      const m = new T.InstancedMesh(geometry, material, n),
        tone = new T.Color()
      for (let i = 0; i < n; i++) {
        const r = radius * Math.sqrt((i + 0.5) / n),
          a = i * 2.39996
        // Food heaps up a little in the middle.
        spot.position.set(r * Math.cos(a), y - (y * 0.45 * r * r) / (radius * radius) + (rnd() - 0.3) * pile, r * Math.sin(a))
        spot.rotation.set((rnd() - 0.5) * 0.7, rnd() * 6.28, (rnd() - 0.5) * 0.5)
        spot.scale.set(...size)
        spot.updateMatrix()
        m.setMatrixAt(i, spot.matrix)
        if (tones) m.setColorAt(i, tone.set(tones[Math.floor(rnd() * tones.length)]))
      }
      m.castShadow = m.receiveShadow = true
      dish.add(m)
    }
    cook(lay, scatter)
  }
  // Soft puffs of steam that fade as they rise.
  const puff = painted(64, (c) => blot(c, 32, 32, 32, '#ffffffff'))
  const steam = []
  for (let i = 0; i < 9; i++) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, opacity: 0, depthWrite: false }))
    s.visible = false
    pan.add(s)
    steam.push(s)
  }
  return (dish, t) => {
    const cooking = !!dish && dish !== 'Drink'
    drink.visible = dish === 'Drink'
    for (const name in dishes) dishes[name].visible = name === dish
    skillet.visible = dish !== 'Breakfast bowl'
    const hot = cooking && t < 3.6 && dish !== 'Breakfast bowl'
    heat.material.emissive.setHex(hot ? 0xc72c09 : 0)
    steam.forEach((s, i) => {
      const v = (i / 9 + t * 0.42) % 1
      s.visible = hot
      s.position.set(0.05 * Math.sin(i * 2.1 + v * 2), 0.04 + v * 0.34, 0.05 * Math.cos(i * 1.7 + v))
      s.scale.setScalar(0.07 + v * 0.16)
      s.material.opacity = 0.12 * Math.sin(pi * v)
    })
    // A shake of the pan while it cooks.
    if (cooking) dishes[dish].rotation.y = hot ? 0.05 * Math.sin(t * 9) : 0
  }
}

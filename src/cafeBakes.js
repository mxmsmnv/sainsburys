import * as T from 'three'

// A single indexed mesh per recipe, shared between the trays and the plate.
// Rings follow the pastry profile. Colours bake in the toasted edges and crumbs.
export function cafeBakes() {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
  let seed = 254
  function jitter() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647 - 0.5
  }
  function recipe(bake) {
    const vertices = [],
      colours = [],
      indices = []
    const colour = new T.Color()
    function rings(rows, count, point) {
      for (let i = 0; i <= rows; i++) {
        const start = vertices.length / 3
        for (let j = 0; j < count; j++) {
          const [x, y, z, tint, brightness = 1] = point(i, (j * 2 * Math.PI) / count, j)
          vertices.push(x, y, z)
          colour.setHex(tint).multiplyScalar(brightness * (1 + 0.22 * jitter()))
          colours.push(colour.r, colour.g, colour.b)
          if (!i) continue
          const a = start + j,
            b = start + ((j + 1) % count)
          indices.push(a - count, b - count, a, a, b - count, b)
        }
      }
    }
    bake(rings)
    const mesh = new T.BufferGeometry()
    mesh.setIndex(indices)
    mesh.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    mesh.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
    mesh.computeVertexNormals()
    return mesh
  }
  const croissant = recipe((rings) => {
    rings(78, 21, (i, a) => {
      const s = (i - 39) / 39
      const seam = Math.abs((i - 39 + 0.76 * Math.sin(a)) / 11)
      const roll = seam - Math.floor(seam)
      const fold = roll < 0.12 ? 0.79 : 1.04 - 0.15 * roll
      const size = Math.pow(1 - s * s, 0.64) * fold * (1 + 0.06 * jitter())
      const y = 0.037 * size * Math.cos(a)
      const z = 0.052 * size * Math.sin(a)
      const crust = roll < 0.12 ? 0x9d4112 : roll < 0.27 ? 0xf6c572 : y > 0.021 ? 0xc45712 : 0xec9134
      return [
        0.098 * s - s * z * 0.63,
        Math.max(0.001, 0.036 - 0.024 * s * s + y),
        0.068 * s * s - 0.024 + z,
        crust,
        0.92 + 0.08 * Math.cos(161 * s),
      ]
    })
  })
  const muffin = recipe((rings) => {
    const profile = [
      [0, 0],
      [0.04, 0],
      [0.055, 0.062],
      [0.063, 0.064],
      [0.07, 0.074],
      [0.069, 0.085],
      [0.056, 0.097],
      [0.04, 0.106],
      [0.02, 0.111],
      [0, 0.112],
    ]
    rings(profile.length - 1, 56, (i, a, j) => {
      const paper = i < 3
      const [radius, h] = profile[i]
      const r = radius + (paper ? (j % 2) * 0.003 : 0.006 * jitter())
      return [
        r * Math.cos(a),
        h + (paper ? 0 : 0.006 * jitter()),
        -r * Math.sin(a),
        paper ? (j % 2 ? 0x814932 : 0x47291c) : i < 5 ? 0xa85b27 : 0xe9a34f,
      ]
    })
    for (let k = 1; k < 15; k++) {
      const distance = Math.sqrt(k) * 0.016
      const x = Math.cos(k * 2.4) * distance,
        z = Math.sin(k * 2.4) * distance
      rings(5, 8, (i, a) => {
        const t = Math.PI * (i / 5 - 0.5),
          r = 0.009 * Math.cos(t)
        return [
          x + r * Math.cos(a),
          0.111 - 6 * distance ** 2 + 0.008 * Math.sin(t),
          z - r * Math.sin(a),
          i === 5 ? 0x392140 : 0x544464,
        ]
      })
    }
  })
  const cookie = recipe((rings) => {
    const edge = Array.from({ length: 40 }, () => 0.006 * jitter())
    const profile = [
      [0, 0],
      [0.068, 0],
      [0.076, 0.004],
      [0.08, 0.01],
      [0.078, 0.017],
      [0.068, 0.021],
      [0.052, 0.024],
      [0.034, 0.025],
      [0.017, 0.025],
      [0, 0.025],
    ]
    rings(profile.length - 1, 40, (i, a, j) => {
      const [radius, h] = profile[i],
        r = radius ? radius + edge[j] : 0
      return [
        r * Math.cos(a),
        h + (i > 1 ? 0.004 * jitter() : 0),
        -r * Math.sin(a),
        i < 5 ? 0xb76527 : 0xde9846,
      ]
    })
    for (let k = 0; k < 20; k++) {
      const d = 0.015 * Math.sqrt(k),
        x = Math.cos(k * 2.4) * d,
        z = Math.sin(k * 2.4) * d
      rings(3, 5, (i, a) => {
        const r = [0.007, 0.009, 0.006, 0][i] * (1 + 0.35 * jitter())
        return [
          x + r * Math.cos(a + k),
          0.018 + i * 0.004 - 0.95 * d * d,
          z - r * Math.sin(a + k),
          i === 2 ? 0x603421 : 0x462318,
        ]
      })
    }
  })
  const chocolat = recipe((rings) => {
    const rounded = x => Math.sign(x) * Math.abs(x) ** .59
    rings(32, 28, (i, a) => {
      const end = Math.min(i, 32 - i)
      const radius = Math.min(1, .54 + end * .16) * (i % 3 ? 1 : .956)
      const y = rounded(Math.cos(a)), z = rounded(Math.sin(a))
      return [(i - 16) * .00445, .036 + y * .035 * radius, z * .047 * radius,
        end < 2 ? 0xffcd7d : i % 3 ? 0xd77721 : 0x9c4211]
    })
    for (const side of [-1,1]) rings(14, 10, (i, a) => {
      const radius = i === 0 || i === 14 ? 0 : .008
      return [(i - 7) * .012, .032 + radius * Math.cos(a), .017 * side + radius * Math.sin(a), 0x492116]
    })
  })
  const whirl = recipe((rings) => {
    // A continuous wound strip, including the lighter icing streak on its crest.
    rings(122, 14, (i, a) => {
      const u = i / 122, angle = u * 6.5 * Math.PI
      const seam = Math.min(1, i / 4, (122 - i) / 4)
      const r = .005 + .062 * u + seam * .012 * Math.sin(a)
      const h = .028 + .009 * (1 - u) + .026 * Math.cos(a) * seam
      return [Math.sin(angle) * r, h, Math.cos(angle) * r,
        Math.cos(a) < .48 ? 0x994417 : Math.cos(a) > .997 ? 0xffe4b5 : 0xe4963f]
    })
  })
  const crown = recipe((rings) => {
    const layers = [[0,0],[.07,0],[.076,.008],[.071,.021],[.076,.031],[.069,.045],
      [.058,.05],[.046,.037],[.038,.034],[.032,.037],[.015,.041],[0,.04]]
    rings(layers.length - 1, 40, (i, a) => {
      const pleat = Math.cos(4*a)
      const [r,h] = layers[i]
      const edge = i > 7 ? 1 : 1 + .12 * pleat
      return [Math.cos(a)*r*edge, h*(i > 7 ? 1 : 1 - .17*pleat), -Math.sin(a)*r*edge,
        i > 7 ? 0xffdb76 : i === 6 ? 0xffc26b : i % 2 ? 0xe79436 : 0xb95312]
    })
    for(let i=0;i<8;i++) rings(5,7,(j,a)=>{
      const r=.005*Math.sin(Math.PI*j/5)
      return [.048*Math.cos(i*.785)+r*Math.cos(a),.043+j*.002-.007*Math.cos(i*Math.PI),
        .048*Math.sin(i*.785)-r*Math.sin(a),0x5a2818]
    })
  })
  return { shapes: [croissant, muffin, cookie, chocolat, whirl, crown], material }
}

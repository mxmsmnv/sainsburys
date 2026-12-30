import * as T from 'three'
import { climate } from './seasons.js'

// A single repeatable wear map for aggregate, weathered paint and cast metal.
function wearMap(random) {
  const c = document.createElement('canvas')
  c.width = c.height = 768
  const ctx = c.getContext('2d')
  const pixels = ctx.createImageData(768, 768)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const value = 65 + random() * 118 + random() * 20
    pixels.data.set([value, value, value, 255], i)
  }
  ctx.putImageData(pixels, 0, 0)
  ctx.lineCap = 'round'
  for (let i = 0; i < 2800; i++) {
    const x = random() * 768,
      y = random() * 768
    ctx.fillStyle = random() < 0.6 ? '#24272a70' : '#dedddc70'
    ctx.fillRect(x, y, 1 + random() * 2, 1 + random() * 3)
  }
  function fissure(x, y, a, n) {
    for (let j = 0; j < n; j++) {
      const next = a + (random() - 0.5) * 1.8
      const u = x + Math.cos(next) * 6,
        v = y + Math.sin(next) * 6
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(u, v)
      ctx.strokeStyle = '#2a2a2a63'
      ctx.lineWidth = 1.9 * (1 - j / n) + 0.35
      ctx.stroke()
      if (n > 14 && random() < 0.13) fissure(x, y, a + 1.2, 8)
      x = u
      y = v
    }
  }
  for (let i = 0; i < 5; i++) fissure(110 + random() * 500, 90 + random() * 570, i * 1.31, 24)
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  return map
}

function roadMaterial(grit, photo, paint) {
  const material = new T.MeshLambertMaterial({ map: photo })
  material.customProgramCacheKey = () => (paint ? 'lane-paint' : 'road-aggregate')
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grit = { value: grit }
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
    #include <uv_vertex>
    vMapUv=(instanceMatrix*vec4(position,1.)).xz;
  `,
    )
    shader.fragmentShader =
      'uniform sampler2D grit;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
    vec2 pos=vMapUv;
    float grain=texture2D(grit,pos/4.8).r;
    float base=texture2D(map,pos/3.3).r;
    float patches=texture2D(map,mat2(.81,.59,-.59,.81)*pos/14.).g;
    float wear=clamp(.99+2.9*(base-.27)+2.4*(patches-.27)+1.32*(grain-.535),.35,1.72);
    ${
      paint
        ? `diffuseColor.rgb*=clamp(.75*wear-.55*(1.-smoothstep(.24,.43,grain)),.13,.96);`
        : `
    float roadX=min(abs(pos.x+35.),abs(pos.x-20.));
    float across=min(abs(pos.y-24.25),min(abs(pos.y-47.),abs(mod(pos.y-62.,30.)-15.)));
    float lane=min(roadX,across);
    float tracks=abs(abs(lane-2.34)-.84);
    float worn=(1.-smoothstep(.045,.38,tracks))*smoothstep(18.9,21.,pos.y);
    diffuseColor.rgb*=wear*(1.-worn*.16)*vec3(.83,.88,.93);
    `
    }
  `,
      )
  }
  return material
}

// Rolled rim and a lightly stippled reflective face. Text stays sharp at oblique angles.
export function roadFace(ctx, w, h, text, bg) {
  const plate = text.endsWith('SW1X')
  const exit = text.startsWith('Way out')
  const parking = text === 'P' || text === '04'
  if (!plate && !exit && !parking) return false
  const field = plate ? '#faf9ef' : exit ? '#075348' : text === 'P' ? '#0754a4' : bg
  const ink = plate ? '#191f25' : '#fffef5'
  ctx.save()
  const d = Math.min(w, h)
  ctx.fillStyle = field
  ctx.fillRect(0, 0, w, h)
  const gloss = ctx.createLinearGradient(0, 0, w, h)
  ;['#ffffff27', '#ffffff04', '#00000018'].forEach((c, i) => gloss.addColorStop(i / 2, c))
  ctx.fillStyle = gloss
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = ink
  ctx.lineWidth = d * 0.032
  ctx.beginPath()
  ctx.roundRect(d * 0.044, d * 0.044, w - d * 0.088, h - d * 0.088, d * 0.091)
  ctx.stroke()
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font =
    'bold ' + h * (plate ? 0.54 : exit ? 0.6 : text === 'P' ? 0.81 : 0.72) + 'px Arial, sans-serif'
  if (plate) {
    ctx.fillText(text.slice(0, -4).trim(), w * 0.415, h * 0.54, w * 0.715)
    ctx.fillStyle = '#a42532'
    ctx.fillText('SW1X', w * 0.868, h * 0.54, w * 0.173)
  } else if (exit) {
    ctx.fillText('Way out', w * 0.419, h * 0.53, w * 0.64)
    ctx.translate(0.847 * w, 0.5 * h)
    ctx.scale(h, h)
    ctx.beginPath()
    ctx.moveTo(-0.055, 0.32)
    for (const [x, y] of [
      [0.055, 0.32],
      [0.055, -0.065],
      [0.205, 0.073],
      [0.27, 0],
      [0, -0.306],
      [-0.27, 0],
      [-0.205, 0.073],
      [-0.055, -0.065],
    ])
      ctx.lineTo(x, y)
    ctx.closePath()
    ctx.fill()
  } else ctx.fillText(text, w * 0.5, h * 0.53, w * 0.79)
  ctx.restore()
  for (const x of [d * 0.102, w - d * 0.102]) {
    ctx.fillStyle = '#222836'
    ctx.beginPath()
    ctx.arc(x, h * 0.5, d * 0.018, 0, 7)
    ctx.fill()
    ctx.fillStyle = '#cdd1d4'
    ctx.beginPath()
    ctx.arc(x, h * 0.496, d * 0.012, 0, 7)
    ctx.fill()
  }
  return true
}

export function streetDetails({ scene, box, orb, cyl, form, contact, texture, solid, finish }) {
  let seed = 721
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const grit = wearMap(random)
  const asphalt = finish.lookup.get(0x55565a).map
  finish.lookup.set(0x55565a, roadMaterial(grit, asphalt, false))
  const paint = roadMaterial(grit, asphalt, true)
  for (const c of [0xe6e3d8, 0xe5b335]) finish.lookup.set(c, paint)
  const iron = new T.MeshStandardMaterial({
    map: grit,
    color: 0x495055,
    roughness: 0.54,
    metalness: 0.34,
    roughnessMap: grit,
  })
  const bolt = 0x9b9a90
  finish.lookup.set(0x443424, new T.MeshLambertMaterial({ map: grit }))
  const led = new T.MeshBasicMaterial({ color: 0xfff1c9 })
  const screw = new T.CylinderGeometry(0.5, 0.5, 1, 8)
  function bench(x, y, z, face, length) {
    const supports = [-0.39 * length, 0.39 * length]
    const wood = [0x935331, 0xb67740, 0x9e5f32, 0xac6d40]
    for (const c of wood) finish.lookup.set(c, finish.lookup.get(0xb97a49))

    for (let i = 0; i < 6; i++) {
      const v = z + face * (i - 2.5) * 0.087
      box(x, y + 0.45, v, length, 0.059, 0.076, wood[i % 4])
      for (const u of supports) cyl(x + u, y + 0.481, v, 0.017, 0.004, bolt)
    }
    for (let i = 0; i < 4; i++) {
      const v = z - face * (0.273 + i * 0.012),
        h = y + 0.606 + i * 0.103
      box(x, h, v, length, 0.09, 0.053, wood[(i + 2) % 4], 0, 0, -face * 0.12)
      for (const u of supports)
        form(screw, x + u, h, v + face * 0.028, 0.02, 0.007, 0.02, bolt, 0, 0, 1.57)
    }
    for (const u of supports) {
      box(x + u, y + 0.392, z, 0.07, 0.07, 0.54, iron)
      box(x + u, y + 0.624, z - face * 0.302, 0.061, 0.674, 0.049, iron, 0, 0, -face * 0.12)
      for (const s of [-1, 1]) {
        const v = z + s * 0.184
        box(x + u, y + 0.195, v, 0.062, 0.379, 0.055, iron, 0, 0, -s * 0.13)
        box(x + u, y + 0.02, v + s * 0.025, 0.119, 0.04, 0.124, iron)
        contact(x + u, y + 0.004, v, 0.42, 0.46)
      }
      box(x + u, y + 0.667, z, 0.051, 0.049, 0.51, iron)
      box(x + u, y + 0.564, z + face * 0.226, 0.051, 0.211, 0.05, iron)
      box(x + u, y + 0.7, z, 0.068, 0.029, 0.516, wood[2])
    }
    contact(x, y + 0.005, z, length * 1.37, 1.42)
  }
  // A folded leaf and a lobed corolla are instanced across every planter.
  const leaf = new T.BufferGeometry()
  const coords = [],
    colors = [],
    faces = []
  for (let i = 0; i <= 6; i++) {
    const t = i / 6,
      span = 0.46 * Math.pow(Math.sin(Math.PI * t), 0.78) + 0.008
    for (const side of [-1, 0, 1]) {
      const arch = 0.49 * Math.sin(2.62 * t)
      coords.push(side * span, arch - (side ? 0.095 : 0) * span, t)
      const shade = (side ? 0.46 : 0.73) + 0.26 * t
      colors.push(shade, shade, shade)
    }
    if (i < 6) for (const a of [i * 3, i * 3 + 1]) faces.push(a, a + 3, a + 1, a + 1, a + 3, a + 4)
  }
  leaf.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  leaf.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  leaf.setIndex(faces)
  leaf.computeVertexNormals()
  const bloom = new T.BufferGeometry(),
    points = [0, 0, 0],
    indices = []
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18,
      r = 0.38 - 0.12 * Math.cos(9 * a)
    points.push(Math.sin(a) * r, 0.29 * r + 0.035 * Math.cos(3 * a), Math.cos(a) * r)
    indices.push(0, i + 1, ((i + 1) % 36) + 1)
  }
  bloom.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  bloom.setIndex(indices)
  bloom.computeVertexNormals()
  const green = [0x305827, 0x558734, 0x719a3a, 0x376533].map(
    (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide, vertexColors: true }),
  )
  const petals = [0xf9e9bb, 0xe85567, 0x997aea, 0xffb226].map(
    (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
  )
  function bed(x, y, z, w, d, n) {
    for (let i = 0; i < n; i++) {
      const u = x + w * (((i * 0.618034) % 1) - 0.5),
        v = z + d * ((i + 0.5) / n - 0.5)
      const height = 0.12 + random() * 0.115
      for (let j = 0; j < 7; j++)
        form(
          leaf,
          u,
          y,
          v,
          0.064 + random() * 0.086,
          0.28 + random() * 0.29,
          0.12 + random() * 0.14,
          green[(i + j) % 4],
          j * 0.897 + random() * 0.4,
          0,
          -random() * 0.51,
        )
      if (i % 4 === 0) continue
      const h = y + 0.145 + height
      cyl(u, y + (h - y) / 2, v, 0.007, h - y, 0x435c2a)
      const r = 0.092 + random() * 0.075
      form(
        bloom,
        u,
        h,
        v,
        r,
        r,
        r,
        petals[Math.floor((u - x) * 2 + 8 + random() * 0.72) % 4],
        random() * 6,
        0.69 - random() * 1.38,
        0.65 - random() * 1.3,
      )
      orb(u, h + 0.006, v, 0.031, 0.023, 0.031, 0xf4a124)
    }
  }
  // Clipped privet with a tiled leaf texture and irregular silhouettes.
  const hedgeMap = texture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#233921'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 4300; i++) {
      ctx.fillStyle = ['#324523', '#48642f', '#607d3b', '#829f48', '#4a7232'][i % 5]
      ctx.beginPath()
      ctx.ellipse(random() * w, random() * h, 2 + random() * 4, 1.8, random() * Math.PI, 0, 7)
      ctx.fill()
    }
  }).map
  const hedgeMat = new T.MeshLambertMaterial({ map: hedgeMap })
  function hedge(x, z) {
    box(x, 0.164, z, 3.39, 0.27, 0.79, hedgeMat)
    for (let i = 0; i < 28; i++) {
      const u = x - 1.61 + i * 0.119
      for (let j = 0; j < 3; j++)
        form(
          leaf,
          u,
          0.27,
          z + (j - 1) * 0.286,
          0.1,
          0.18 + random() * 0.14,
          0.143,
          green[(i + j) % 4],
          random() * 6.28,
        )
    }
  }
  const heads = []
  function lamp(x, z, side, parking = false) {
    const y = parking ? 3.74 : 5.4,
      dx = parking ? 0 : side,
      dz = parking ? side : 0
    const reach = parking ? 0.52 : 1.18
    const u = x + dx * reach,
      v = z + dz * reach
    cyl(x, y / 2, z, 0.107, y, iron)
    cyl(x, 0.476, z, 0.171, 0.95, iron)
    for (const [h, r] of [
      [0.11, 0.29],
      [0.155, 0.244],
      [0.936, 0.183],
      [1.01, 0.145],
      [y - 0.186, 0.133],
      [y, 0.166],
    ])
      cyl(x, h, z, r, 0.073, iron)
    box(
      x + dx * reach * 0.5,
      y - 0.036,
      z + dz * reach * 0.5,
      parking ? 0.084 : reach,
      0.087,
      parking ? reach : 0.084,
      iron,
    )
    box(u, y, v, parking ? 0.325 : 0.82, 0.117, parking ? 0.82 : 0.325, iron)
    box(u, y + 0.071, v, parking ? 0.278 : 0.725, 0.042, parking ? 0.725 : 0.278, iron)
    for (const t of [-0.17, 0, 0.17]) {
      box(
        u + dx * t,
        y - 0.071,
        v + dz * t,
        parking ? 0.253 : 0.161,
        0.034,
        parking ? 0.161 : 0.253,
        led,
      )
    }
    heads.push(u, y - 0.098, v)
    contact(x, parking ? 0.014 : 0.11, z, 0.79, 0.71)
    if (parking) solid(x, z, 0.17, 0.17, 3.8)
  }
  function glow() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(heads, 3))
    const material = new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { climate },
      vertexShader: `uniform vec4 climate;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(1400.*projectionMatrix[1][1]/max(1.,-p.z),1.,420.);
   }`,
      fragmentShader: `uniform vec4 climate;
   void main(){
    float d=length(2.*gl_PointCoord-1.);
    float halo=exp(-d*5.5)*.48+exp(-d*d*160.)*.56;
    gl_FragColor=vec4(1.,.74,.39,halo*(1.-climate.x)*(1.-smoothstep(.75,1.,d)));
   }`,
    })
    scene.add(new T.Points(geo, material))
  }
  // Cast drain covers and ribbed edge strips sit a few millimetres above the road.
  function grate(x, z, angle) {
    box(x, 0.002, z, 0.56, 0.008, 0.376, iron, angle)
    for (let i = -5; i <= 5; i++) {
      const t = i * 0.045
      box(x + t * Math.cos(angle), 0.008, z - t * Math.sin(angle), 0.028, 0.005, 0.297, 0x111416, angle)
    }
    box(x, 0.011, z, 0.52, 0.005, 0.024, iron, angle)
  }
  const disc = new T.CircleGeometry(0.5, 64)
  const limit = texture(384, 384, (ctx, w) => {
    ctx.translate(w / 2, w / 2)
    for (const [r, color] of [
      [192, '#dddedd'],
      [189, '#bd0622'],
      [151, 'white'],
    ]) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, 7)
      ctx.fill()
    }
    ctx.fillStyle = '#111417'
    ctx.font = 'bold 208px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('20', 0, 74, 253)
  })
  function streetSigns() {
    for (const [x, z, a] of [
      [-28, 28.48, Math.PI / 2],
      [12.4, 19.48, -Math.PI / 2],
      [-40.36, 34, Math.PI],
      [25.42, 36, 0],
      [-29.4, 67, 0],
      [14.46, 86, Math.PI],
    ]) {
      cyl(x, 1.38, z, 0.069, 2.76, 0x777f85)
      cyl(x, 0.24, z, 0.109, 0.48, iron)
      for (const s of [-1, 1]) {
        form(
          disc,
          x + s * 0.058 * Math.sin(a),
          2.53,
          z + s * 0.058 * Math.cos(a),
          0.745,
          0.745,
          1,
          limit,
          a + (s < 0 ? Math.PI : 0),
        )
      }
      solid(x, z, 0.11, 0.11)
    }
    const cover = texture(384, 384, (ctx, w) => {
      ctx.translate(w / 2, w / 2)
      ctx.fillStyle = '#262729'
      ctx.fillRect(-192, -192, w, w)
      for (let r = 181; r > 30; r -= 17) {
        ctx.beginPath()
        ctx.lineWidth = 11
        ctx.strokeStyle = r > 170 ? '#77746e' : '#565657'
        ctx.arc(0, 0, r, 0, 7)
        ctx.stroke()
      }
      ctx.fillStyle = '#464444'
      ctx.fillRect(-98, -30, 196, 60)
      ctx.fillStyle = '#969590'
      ctx.font = 'bold 30px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('WATER', 0, 10)
    })
    for (const [x, z] of [
      [-10, 23.61],
      [5, 45.94],
      [-34.38, 31.6],
      [21.2, 64],
      [-16, 78.12],
    ])
      form(disc, x, 0.008, z, 0.68, 0.68, 1, cover, 0, 0, -Math.PI / 2)
    for (const x of [-25, -14, 6, 12]) for (const z of [19.66, 27.94, 42.38, 51.61]) grate(x, z, 0)
    for (const x of [-39.62, -30.37, 15.38, 24.62])
      for (const z of [32, 40, 57, 69, 88, 99]) grate(x, z, Math.PI / 2)
    for (const z of [19.59, 19.76, 27.86, 28.03]) {
      for (const [x, length] of [
        [-20.6, 17.4],
        [8.6, 11.8],
      ])
        box(x, 0.003, z, length, 0.007, 0.073, 0xe5b335)
    }
    for (const x of [-35, 20])
      for (const s of [-1, 1])
        for (const t of [4.59, 4.78]) {
          box(x + s * t, 0.004, 33, 0.071, 0.007, 8.74, 0xe5b335)
        }
    for (const [x, z] of [
      [0, 29.1],
      [-1.5, 41.49],
      [-1.5, 52.49],
    ]) {
      for (let i = -8; i <= 8; i++) {
        box(x + i * 0.19, 0.108, z, 0.184, 0.016, 0.734, 0xb67962)
        for (let j = -3; j <= 3; j++) cyl(x + i * 0.19, 0.12, z + j * 0.093, 0.04, 0.009, 0xbf856e)
      }
    }
  }
  streetSigns()
  return { bench, bed, lamp, glow, hedge }
}

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import { climate, weather } from './seasons.js'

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
      `uniform sampler2D grit;
      float rough(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.5);}
      float drift(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
        return mix(mix(rough(i),rough(i+vec2(1.,0.)),f.x),mix(rough(i+vec2(0.,1.)),rough(i+1.),f.x),f.y);}
      ` +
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
    // Trench repairs: darker rectangles of newer tarmac with a sealed bitumen edge.
    vec2 plot=floor(pos/vec2(11.,8.3));
    float pick=rough(plot+3.7),turn=rough(plot+19.1);
    vec2 inside=pos-(plot+vec2(.3+.4*rough(plot+5.),.3+.4*rough(plot+8.)))*vec2(11.,8.3);
    vec2 size=turn>.5?vec2(.45,1.9+pick):vec2(1.5+1.4*pick,.5);
    vec2 gap=abs(inside)-size;
    float rect=max(gap.x,gap.y);
    if(pick>.45){
      diffuseColor.rgb*=mix(1.,turn>.3?.74:1.17,1.-smoothstep(-.015,.015,rect));
      diffuseColor.rgb*=1.-.5*(1.-smoothstep(.012,.035,abs(rect)));
    }
    // Hairline cracks wander between two scales of noise. Old joints run along the lane centre.
    float web=abs(drift(pos*.55)+.5*drift(pos*1.7)-.78);
    diffuseColor.rgb*=1.-.42*(1.-smoothstep(.003,.012,web))*smoothstep(.52,.7,drift(pos*.13+7.));
    // Drips of oil collect in the middle of each lane, and grit along the channel.
    float oil=smoothstep(.62,.86,drift(pos*vec2(1.9,1.4)+31.))*(1.-smoothstep(.1,.75,abs(lane-2.34)));
    diffuseColor.rgb*=1.-.3*oil;
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.13,1.08,.98),smoothstep(4.2,4.9,lane)*.7);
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
  ctx.font = 'bold ' + h * (plate ? 0.54 : exit ? 0.6 : text === 'P' ? 0.81 : 0.72) + 'px Arial, sans-serif'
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

export function streetDetails({ scene, box, orb, cyl, form, contact, texture, solid, finish, shrub }) {
  let seed = 721
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const grit = wearMap(random)
  const asphalt = finish.lookup.get(0x55565a).map
  finish.lookup.set(0x55565a, roadMaterial(grit, asphalt, false))
  // Continuous grain across adjacent paths, with wider mottling on turf.
  for (const colour of [0xcdb995, 0xd6b978, 0xc2aa82]) {
    const lawn = colour === 0x75924d || colour === 0x618446
    const surface = new T.MeshLambertMaterial({ map: grit })
    surface.customProgramCacheKey = () => lawn ? 'grass' : 'gravel'
    surface.onBeforeCompile = (shader) => {
      shader.uniforms.climate = climate
      shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        vMapUv=(instanceMatrix*vec4(position,1.)).xz;
      `)
      shader.fragmentShader = 'uniform vec4 climate;\n' + shader.fragmentShader.replace('#include <map_fragment>', `
        vec2 loc=vMapUv;
        float grain=texture2D(map,loc/2.7).r;
        float patchTone=texture2D(map,mat2(.8,.6,-.6,.8)*loc/16.).r;
        diffuseColor.rgb*=clamp(1.+(grain-.535)*2.4+(patchTone-.535)*1.6,.58,1.35);
        ${lawn ? 'diffuseColor.rgb*=mix(vec3(1.),vec3(1.33,.83,.65),smoothstep(1.,2.,climate.w));' : ''}
      `)
    }
    finish.lookup.set(colour, surface)
  }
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
  const slat = new RoundedBoxGeometry(2.08, 0.058, 0.077, 1, 0.009)
  const arm = new T.TubeGeometry(
    new T.CatmullRomCurve3(
      [
        [0, 0.399, 0.199],
        [0, 0.562, 0.248],
        [0, 0.68, 0.221],
        [0, 0.707, 0.124],
        [0, 0.708, -0.154],
        [0, 0.72, -0.262],
        [0, 0.773, -0.321],
      ].map((v) => new T.Vector3(...v)),
    ),
    14,
    0.028,
    8,
  )
  const armCap = new RoundedBoxGeometry(0.073, 0.032, 0.346, 1, 0.014)
  const rosette = new T.TorusGeometry(0.072, 0.013, 6, 20)
  const benches = scene.userData.benches = []
  function bench(x, y, z, face, length) {
    benches.push({x,y,z,face,length})
    const supports = [-0.39 * length, 0.39 * length]
    const wood = [0x935331, 0xaf7040, 0x9e5f32, 0xa56139]
    for (const c of wood) finish.lookup.set(c, finish.lookup.get(0xb97a49))

    for (let i = 0; i < 6; i++) {
      const v = z + face * (i - 2.5) * 0.087
      const height = y + 0.438 + 0.003 * (i - 2.5) ** 2
      form(slat, x, height, v, length / 2.08, 1, 1, wood[i % 4], 0, 0, face * 0.06 * (i - 2.5))
      for (const u of supports) cyl(x + u, height + 0.03, v, 0.017, 0.004, bolt)
    }
    for (let i = 0; i < 4; i++) {
      const v = z - face * (0.273 + i * 0.012),
        h = y + 0.606 + i * 0.103
      form(slat, x, h, v, length / 2.08, 1.55, 0.69, wood[(i + 2) % 4], 0, 0, -face * 0.12)
      for (const u of supports) form(screw, x + u, h, v + face * 0.028, 0.02, 0.007, 0.02, bolt, 0, 0, 1.57)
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
      const a = face < 0 ? Math.PI : 0
      form(arm, x + u, y, z, 1, 1, 1, iron, a)
      form(armCap, x + u, y + 0.74, z - face * 0.013, 1, 1, 1, wood[2])
      for (const side of [-1, 1]) {
        cyl(x + u, y + 0.757, z + side * 0.114, 0.015, 0.004, bolt)
        const px = x + u + side * 0.022
        form(rosette, px, y + 0.572, z, 1, 1, 1, iron, Math.PI / 2)
      }
      for (const s of [-1, 1]) box(x + u, y + 0.573, z, 0.031, 0.177, 0.018, iron, 0, 0, s * 0.86)
      for (const s of [-1, 1])
        box(x + u, y + 0.267, z + s * 0.089, 0.039, 0.255, 0.035, iron, 0, 0, -s * 0.819)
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
    // Deep beds get shrubs along the middle, with bedding plants in front and behind.
    if (d > 0.8 && w > 1.5) {
      const count = Math.max(2, Math.round(w / 0.95))
      for (let i = 0; i < count; i++)
        shrub(scene, i % 3 === 1 ? 'box' : 'hydrangea', x + (w / count) * (i + 0.5 - count / 2), y - 0.03, z, 0.62 + random() * 0.12)
    }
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
  function bouquets(sign) {
    // Nested, cupped petals and folded paper sleeves rather than flat cutouts.
    const rose = new T.BufferGeometry(),
      vertices = [],
      triangles = []
    for (let n = 0; n < 15; n++) {
      const angle = n * 2.4,
        layer = n / 15,
        size = 0.24 + 0.26 * layer
      const start = vertices.length / 3
      for (let j = 0; j <= 4; j++) {
        const t = (j - 2) / 2,
          a = angle + t * 0.94
        for (const rim of [0, 1]) {
          const r = rim ? size * (1 - 0.24 * t * t) : size * 0.34
          vertices.push(r * Math.cos(a), rim ? 0.57 - layer * 0.34 - 0.17 * t * t : -0.1, r * Math.sin(a))
        }
        const v = start + j * 2
        if (j < 4) triangles.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
      }
    }
    rose.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    rose.setIndex(triangles)
    rose.computeVertexNormals()
    const bucket = new T.CylinderGeometry(0.162, 0.112, 0.292, 20)
    const wrap = new T.CylinderGeometry(0.176, 0.072, 0.32, 16, 1, true)
    const paper = new T.MeshLambertMaterial({ color: 0xd3ad7f, side: T.DoubleSide })
    const rim = wrap.attributes.position
    for (let i = 0; i < rim.count; i++)
      if (rim.getY(i) > 0)
        rim.setY(i, 0.152 + 0.043 * Math.sin((2 * Math.PI * i) / 8) + 0.015 * Math.sin((2 * Math.PI * i) / 4))
    wrap.computeVertexNormals()
    const shades = [0xffc932, 0xc52647, 0xf4b5b4, 0xfff5d6, 0xe34f7b].map(
      (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
    )
    const offers = ['Gerberas    £4', 'Roses    £7', 'Mixed stems    £6']
    for (let j = 0; j < 3; j++) {
      const x = -8 + j * 1.62
      solid(x, 1.23, 1.55, 1.36)
      box(x, 0.325, 1.23, 1.55, 0.65, 1.36, 0x332f29)
      for (let a = 0; a < 5; a++) box(x, 0.085 + a * 0.132, 1.93, 1.54, 0.108, 0.055, 0x87462a)
      for (const k of [-1, 1]) box(x + k * 0.726, 0.327, 1.972, 0.053, 0.648, 0.04, iron)
      box(x, 0.637, 1.935, 1.55, 0.027, 0.069, iron)
      sign(offers[j], x, 0.416, 1.979, 1.04, 0.263, '#314235', '#fff8e6', 0, 'bold', 0.55)
      for (let b = 0; b < 3; b++) {
        const z = 0.817 + b * 0.417,
          y = 0.658 + (2 - b) * 0.125
        box(x, (0.624 + y) / 2, z, 1.55, y - 0.624, 0.417, 0x49463e)
        for (let a = 0; a < 4; a++) {
          const X = x - 0.57 + a * 0.38
          form(bucket, X, y + 0.146, z, 1, 1, 1, iron)
          cyl(X, y + 0.285, z, 0.334, 0.024, 0x555c54)
          form(wrap, X, y + 0.343, z, 1, 1, 1, paper, random() * 6)
          cyl(X, y + 0.444, z, 0.269, 0.014, 0x24452a)
          for (let k = 0; k < 8; k++) {
            const ang = k * 2.4 + random() * 0.3
            const d = 0.043 * Math.sqrt(k)
            const u = X + Math.sin(ang) * d,
              v = z + Math.cos(ang) * d
            const h = y + 0.655 - 0.013 * k + random() * 0.048
            cyl(u, (h + y + 0.42) / 2, v, 0.006, h - y - 0.42, 0x355735)
            form(leaf, u, y + 0.42, v, 0.056, 0.237, 0.114, green[k % 4], ang, 0, -0.69)
            if (j === 0 || (j === 2 && k % 2)) {
              const r = 0.086 + random() * 0.022
              form(bloom, u, h, v, r, r, r, shades[j === 0 ? 0 : 3], ang, 0, -0.45)
              orb(u, h + 0.007, v, 0.033, 0.019, 0.033, j === 0 ? 0x663214 : 0xe59b2c)
            } else {
              const index = j === 1 ? ((a + b) % 2) + 1 : (k % 3) + 2
              form(rose, u, h, v, 0.088, 0.089, 0.088, shades[index], ang, 0, -0.28)
            }
          }
        }
      }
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
    box(x, 0.22, z, 3.2, 0.4, 0.56, hedgeMat)
    for (let i = 0; i < 6; i++) shrub(scene, 'box', x - 1.45 + i * 0.58, 0.02, z, 0.62, 0.78)
  }
  // Bake the footprint of each fitting once. X and Z span -96..160 metres.
  const heads = []
  const atlas = document.createElement('canvas')
  atlas.width = atlas.height = 1024
  const ctx = atlas.getContext('2d')
  ctx.setTransform(4,0,0,4,384,384)
  ctx.globalCompositeOperation='lighter'
  function pool(x,z,r,power=1) {
    const gradient=ctx.createRadialGradient(x,z,0,x,z,r)
    gradient.addColorStop(0,'rgba(255,255,255,'+power+')')
    gradient.addColorStop(.45,'rgba(255,255,255,'+(.54*power)+')')
    gradient.addColorStop(1,'rgba(255,255,255,0)')
    ctx.fillStyle=gradient
    ctx.fillRect(x-r,z-r,2*r,2*r)
  }
  function lantern(x,y,z){
    heads.push(x,y,z)
    pool(x,z,y*1.35)
    return led
  }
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
      box(u + dx * t, y - 0.071, v + dz * t, parking ? 0.253 : 0.161, 0.034, parking ? 0.161 : 0.253, led)
    }
    lantern(u, y - 0.098, v)
    contact(x, parking ? 0.014 : 0.11, z, 0.79, 0.71)
    if (parking) solid(x, z, 0.17, 0.17, 3.8)
  }
  function glow() {
    pool(7,53.3,3.8,.87)
    for(const x of [-46,61.5]) pool(x,55,5)
    for(const z of [120,126]) for(let x=-15;x<2;x+=4) pool(x,z,4,.55)
    const field = new T.CanvasTexture(atlas)
    field.flipY=false
    scene.userData.lampField=field
    scene.userData.streetLeds=led
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(heads, 3))
    const material = new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { climate, weather },
      vertexShader: `uniform vec4 climate;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(1400.*projectionMatrix[1][1]/max(1.,-p.z),1.,420.);
   }`,
      fragmentShader: `uniform vec4 climate; uniform vec3 weather;
   void main(){
    float d=length(2.*gl_PointCoord-1.);
    float halo=exp(-d*5.5)*.48+exp(-d*d*160.)*.56;
    gl_FragColor=vec4(1.,.74,.39,halo*max(1.-climate.x,.35*weather.x+.22*weather.y)*(1.-smoothstep(.75,1.,d)));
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
    ctx.font = '750 200px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('20', 0, 74, 253)
    for (const y of [-122,122]) {
      ctx.fillStyle='#80868a'
      ctx.beginPath()
      ctx.arc(0,y,5.5,0,Math.PI*2)
      ctx.fill()
      ctx.fillStyle='#dce0e2'
      ctx.fillRect(-3,y-4,6,3)
    }
  })
  function streetSigns() {
    // Both faces sit outside the rolled edge, with the post inside the casing.
    const rim = new T.CylinderGeometry(.38,.38,.094,48).rotateX(Math.PI/2)
    const zone = texture(512,168,c=>{
      c.fillStyle='#f8f8ef'
      c.fillRect(0,0,512,168)
      c.strokeStyle='#202024'
      c.lineWidth=7
      c.strokeRect(9,9,494,150)
      c.fillStyle='#202024'
      c.font='750 124px Inter, sans-serif'
      c.textAlign='center'
      c.fillText('ZONE',256,130)
    })
    const panel = new T.PlaneGeometry()
    for (const [x,z,a,entry] of [
      [-28,28.48,Math.PI/2],[12.4,19.48,-Math.PI/2],
      [-40.36,34,Math.PI],[25.42,41.4,0],[-29.4,67,0],[14.46,86,Math.PI],
      [-29.3,57,Math.PI,true],[14.37,66,0,true],[-40.6,96,Math.PI,true],
      [25.65,86,0,true],[-22,71.4,Math.PI/2,true],[6,82.5,-Math.PI/2,true],
    ]) {
      const y=entry?2.81:2.53
      cyl(x,y/2,z,.07,y,0x777f85)
      cyl(x,.26,z,.112,.52,iron)
      cyl(x,.52,z,.128,.045,0xb3bbc1)
      cyl(x,.12,z,.22,.055,iron)
      form(rim,x,y,z,1,1,1,iron,a)
      if(entry) box(x,2.25,z,.75,.26,.096,iron,a)
      for(const face of [a,a+Math.PI]){
        const u=x+.052*Math.sin(face),v=z+.052*Math.cos(face)
        form(disc,u,y,v,.745,.745,1,limit,face)
        if(entry) form(panel,u,2.25,v,.73,.24,1,zone,face)
      }
      solid(x,z,.11,.11,y+.38)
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
      for (const z of [x > 24 ? 28.6 : 32, 40, 57, 69, 88, 99]) grate(x, z, Math.PI / 2)
    for (const z of [19.59, 19.76, 27.86, 28.03]) {
      for (const [x, length] of [
        [-20.6, 17.4],
        [8.6, 11.8],
      ])
        box(x, 0.003, z, length, 0.007, 0.073, 0xe5b335)
    }
    for (const x of [-35, 20])
      for (const s of x > 0 ? [-1] : [-1, 1])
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
  return { bench, bed, bouquets, lamp, glow, hedge, lantern }
}

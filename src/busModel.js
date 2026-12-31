import * as T from 'three'
import { routemaster } from './motors.js'
import { roadSky } from './materials.js'
import { climate } from './seasons.js'
import { rider } from './riders.js'

export function busModel(scene, avatar, texture, plate = 'LT12 GRN') {
  const root = new T.Group(),
    outside = new T.Group(),
    cabin = new T.Group()
  root.add(outside, cabin)
  scene.add(root)
  const bus = routemaster()
  const lamps = {},
    indicator = { value: 0 }
  bus.name = 'New Routemaster'
  bus.scale.z = -1
  bus.position.set(-5.712, 0.012, 0)
  bus.traverse((part) => {
    if (!part.isMesh) return
    if (part.material.name.startsWith('lamp')) part.material=part.material.clone()
    const m = part.material
    if (m.name === 'signText') part.visible = false
    if (m.name === 'body' || m.name === 'glass' || m.name === 'chrome') {
      m.envMap = roadSky()
      m.envMapIntensity = m.name === 'glass' ? 0.82 : 0.37
      m.roughness = m.name === 'glass' ? 0.09 : 0.32
      m.metalness = m.name === 'glass' ? 0.53 : 0.22
    }
    if (m.name === 'lampHead' || m.name === 'lampRed') {
      lamps[m.name] = m
      m.emissive.copy(m.color)
    }
    // Both indicators share one material. The exterior GLB mirrors z, so
    // the driver's right-hand cluster has negative model-space z.
    if (m.name === 'lampAmber') {
      m.onBeforeCompile = (shader) => {
        shader.uniforms.indicator = indicator
        shader.vertexShader =
          'varying float rearSide;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nrearSide = position.z;',
          )
        shader.fragmentShader =
          'varying float rearSide; uniform float indicator;\n' +
          shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\nif (rearSide < 0.) totalEmissiveRadiance += indicator * vec3(2., .46, .015);',
          )
      }
    }
    // The exterior asset has opaque paint and a dark backing immediately
    // behind the glass. Cut through both, retaining the pillars and belt line.
    if (['band', 'body', 'black'].includes(m.name)) {
      m.onBeforeCompile = (shader) => {
        shader.vertexShader =
          'varying vec3 panelPoint;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n panelPoint=position;',
          )
        shader.fragmentShader =
          'varying vec3 panelPoint;\n' +
          shader.fragmentShader.replace(
            '#include <clipping_planes_fragment>',
            `
        #include <clipping_planes_fragment>
        vec3 v=panelPoint;
        bool windowRow=(v.y>1.22 && v.y<2.18)||(v.y>3.12 && v.y<4.045);
        bool sideWindow=abs(v.z)>1.1 && v.x>.51 && v.x<10.83 && abs(fract((v.x-.45)/1.13)-.5)<.47;
        bool frontWindow=v.x>10.29 && abs(v.z)<1.106;
        if(windowRow && (sideWindow||frontWindow))discard;`,
          )
      }
    }
    if (m.name === 'glass')
      Object.assign(m, {
        transparent: true,
        // Privacy glass. Riders stay visible as silhouettes; from inside, the cabin shell is used.
        opacity: 0.88,
        color: new T.Color(0x0a1118),
        side: T.DoubleSide,
        forceSinglePass: true,
        depthWrite: false,
        envMapIntensity: 0.68,
        metalness: 0.28,
      })
    part.castShadow = false
    part.receiveShadow = true
  })
  outside.add(bus)
  // The asset's enamel band covers the lower strip of the top deck windows.
  // The shader opens it up, so the exposed strip needs matching glazing.
  const smoke = new T.MeshStandardMaterial({
    color: 0x0a1118,
    transparent: true,
    opacity: 0.87,
    depthWrite: false,
    roughness: 0.13,
    metalness: 0.28,
    envMap: roadSky(),
    envMapIntensity: 0.58,
  })
  const strip = new T.PlaneGeometry(10.24, 0.38)
  for (const side of [-1, 1]) {
    const pane = new T.Mesh(strip, smoke)
    pane.position.set(-0.04, 3.32, 1.226 * side)
    pane.rotation.y = side < 0 ? Math.PI : 0
    outside.add(pane)
  }
  root.visible = false
  // The GLB is an exterior shell. Add a floor, inner wall and handrails
  // behind the open doors so passengers step up into the lower saloon.
  function lower(x, y, z, w, h, d, color) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
    m.position.set(x, y, z)
    outside.add(m)
  }
  lower(0, 0.36, 0, 10.95, 0.11, 1.72, 0x464245)
  lower(0, 0.743, 1.167, 10.96, 0.67, 0.08, 0x20242b)
  lower(-0.13, 4.164, 0, 10.69, 0.175, 2.43, 0xb01629)
  lower(-0.13, 4.057, 0, 10.68, 0.049, 2.41, 0x29242a)
  lower(0, 2.38, 0, 10.77, 0.12, 2.36, 0x625b57)
  for (const door of [4.47, 0.64, -4.57]) {
    for (const side of [-1, 1]) lower(door + side * 0.49, 1.4, -0.89, 0.035, 1.94, 0.035, 0xf5ba38)
    lower(door, 0.36, -1.02, 1.1, 0.11, 0.44, 0x464245)
    lower(door, 0.418, -1.22, 1.12, 0.036, 0.09, 0xffc635)
  }
  const wheels = [],
    leaves = []
  bus.traverse((o) => {
    if (/^wheel-(front-.*-spin|rear-1-(left|right))$/.test(o.name)) wheels.push(o)
    if (/^door\d-/.test(o.name))
      leaves.push({ o, x: o.position.x, z: o.position.z, dir: o.name.endsWith('1') ? -1 : 1 })
  })
  const plane = new T.PlaneGeometry()
  function panel(parent, text, x, y, z, w, h, angle, bg = '#101418', fg = '#fff3ce') {
    const mat = texture(Math.ceil((96 * w) / h), 96, (c, W, H) => {
      c.fillStyle = bg
      c.fillRect(0, 0, W, H)
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold 71px Inter, sans-serif'
      c.fillText(text, W / 2, H * 0.54, W * 0.92)
    })
    const mesh = new T.Mesh(plane, mat)
    mesh.scale.set(w, h, 1)
    mesh.position.set(x, y, z)
    mesh.rotation.y = angle
    parent.add(mesh)
  }
  const right = Math.PI / 2
  // A backlit route badge sits just proud of the curved nose. Reuse the
  // same artwork on the flank, without adding a dynamic light to the street.
  const badge = texture(256, 256, (ctx) => {
    ctx.translate(128, 128)
    ctx.strokeStyle = '#fff8e9'
    ctx.lineWidth = 18
    ctx.beginPath()
    ctx.arc(0, 0, 77, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.fillStyle = '#fff8e9'
    ctx.fillRect(-106, -20, 212, 40)
    ctx.fillStyle = '#182743'
    ctx.font = '900 33px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('BUSES', 0, 12)
  })
  const halo = texture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffeab191')
    g.addColorStop(0.41, '#ffbd706a')
    g.addColorStop(1, '#ffc67a00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  Object.assign(halo, { alphaTest: 0, depthWrite: false, blending: T.AdditiveBlending })
  for (const [x, y, z, a, size] of [
    [5.531, 0.809, 0, right, 0.52],
    [-1.72, 2.709, -1.317, Math.PI, 0.63],
  ]) {
    for (const surface of [badge, halo]) {
      const mesh = new T.Mesh(plane, surface)
      mesh.rotation.y = a
      mesh.scale.setScalar(size * (surface === halo ? 2.1 : 1))
      mesh.position.set(x, y, z)
      mesh.renderOrder = surface === halo ? 1 : 2
      outside.add(mesh)
    }
  }
  panel(outside, '14   Knightsbridge', 5.43, 2.967, 0, 1.77, 0.36, right)
  panel(outside, '14   Knightsbridge', 2.89, 2.315, -1.302, 1.41, 0.23, Math.PI)
  panel(outside, '14', -5.69, 2.844, 0.3, 0.46, 0.38, -right)
  panel(outside, plate, 5.54, 0.452, 0, 0.582, 0.143, right, '#f3f3ea', '#191b1e')
  panel(outside, plate, -5.75, 0.572, 0.22, 0.582, 0.143, -right, '#f3bf22', '#191b1e')
  const shade = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#130c08b0')
    g.addColorStop(0.62, '#130c0877')
    g.addColorStop(1, '#130c0800')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  shade.alphaTest = 0.001
  shade.depthWrite = false
  for (const x of [0, -3.012, 2.888]) {
    const m = new T.Mesh(plane, shade)
    m.rotation.x = -right
    m.position.set(x, 0.021, 0)
    m.scale.set(x ? 4 : 14, 4, 1)
    outside.add(m)
  }

  // Upper deck with open sightlines through the front and side windows.
  const cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 12)
  const paint = new Map()
  function piece(x, y, z, w, h, d, color, round = false) {
    if (!paint.has(color)) paint.set(color, new T.MeshStandardMaterial({ color, roughness: 0.67 }))
    const m = new T.Mesh(round ? tube : cube, paint.get(color))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    cabin.add(m)
    return m
  }
  const red = 0xb01629,
    rail = 0xe9b73b,
    trim = 0x212630,
    cream = 0xeee7da
  piece(0, 2.47, 0, 11.25, 0.11, 2.5, trim)
  piece(0, 4.35, 0, 11.25, 0.12, 2.54, cream)
  for (const side of [-1, 1]) {
    const z = side * 1.2
    piece(0, 2.78, z, 11.25, 0.56, 0.1, 0x655860)
    piece(0, 3.07, z, 11.25, 0.08, 0.14, trim)
    piece(0, 4.19, z, 11.25, 0.25, 0.17, trim)
    piece(0, 4.22, z * 0.53, 10.9, 0.08, 0.14, 0xfff6db)
    for (let i = -5; i <= 5; i++) piece(i * 1.102, 3.55, z, 0.088, 1.15, 0.13, trim)
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.012
      for (const offset of [0.49, 0.94]) {
        piece(x, 2.77, offset * side, 0.26, 0.47, 0.28, trim)
        piece(x, 2.99, offset * side, 0.43, 0.12, 0.435, 0x713143)
        if (i === 4 && side === -1) continue
        piece(x - 0.201, 3.29, offset * side, 0.102, 0.66, 0.432, red)
        piece(x - 0.142, 3.31, offset * side, 0.052, 0.56, 0.387, 0x833449)
        piece(x - 0.192, 3.66, offset * side, 0.1, 0.08, 0.42, rail)
      }
      if (i % 2 === 0) piece(x - 0.22, 3.42, 0.272 * side, 0.038, 1.78, 0.038, rail, true)
    }
    piece(side * 5.52, 2.79, 0, 0.16, 0.6, 2.45, trim)
    piece(side * 5.52, 4.19, 0, 0.16, 0.26, 2.45, trim)
    piece(side * 5.49, 3.57, 0, 0.053, 1.1, 0.05, trim)
    piece(side * 5.27, 3.15, 0, 0.04, 2.31, 0.04, rail, true).rotation.x = right
    piece(side * 5.52, 3.07, 0, 0.23, 0.07, 2.43, 0x55505a)
  }
  // Seated riders face the windscreen. Their feet rest on the deck.
  const seated = []
  for (const [id, x, z] of [
    ['Asian_M_3_Casual', 3, -0.94],
    ['Black_F_1_Casual', 2, 0.49],
    ['White_M_2_Busi', -2, -0.94],
    ['White_F_2_Casual', 2, 0.94],
    ['Black_M_3_Casual', 1, -0.94],
    ['Hispanic_F_1_Casual', -1, 0.49],
  ]) {
    const a = rider(root, avatar, id, x, 3.045, z, -right)
    lower(x - 0.175, 3.313, z, 0.104, 0.69, 0.429, 0x793142)
    lower(x, 2.99, z, 0.426, 0.12, 0.431, 0x713143)
    seated.push([a, a.bones.head.quaternion.clone()])
  }
  for (const [id, x, z] of [
    ['Hispanic_M_1_Casual', 4.45, 0.63],
    ['White_F_1_Casual', 2.65, -0.82],
    ['Black_F_3_Busi', 1.8, 0.82],
    ['Black_M_3_Casual', -0.58, -0.81],
    ['Hispanic_F_1_Casual', -1.43, -0.81],
    ['Asian_M_3_Casual', -2.28, 0.82],
    ['Black_F_1_Casual', -3.14, -0.82],
  ]) {
    const a = rider(outside, avatar, id, x, 0.93, z, -right, x > 4)
    seated.push([a, a.bones.head.quaternion.clone()])
  }
  panel(cabin, 'Please remain seated', 5.411, 2.94, 0.49, 0.75, 0.12, -right, '#fff6ee', '#282828')
  function animate(route, riding) {
    const { pose } = route
    const night = 1 - climate.value.x
    lamps.lampHead.emissiveIntensity = 0.25 + 1.5 * night
    lamps.lampRed.emissiveIntensity = route.braking || route.remaining > 0 ? 2.4 : 0.16 + night * 0.54
    indicator.value = route.signalling && route.elapsed % 0.72 < 0.36 ? 1 : 0
    halo.opacity = 0.02 + night * 0.81
    badge.color.setScalar(0.83 + night * 0.47)
    root.visible = true
    root.position.set(pose.x, 0, pose.z)
    root.rotation.y = -pose.a
    outside.visible = !riding
    cabin.visible = riding
    seated.forEach(([a, q], i) => {
      a.bones.head.quaternion.copy(q)
      a.bones.head.rotateY(0.17 * Math.sin(i * 4.2 + route.travel * 0.1 + route.remaining * 0.4))
      a.root.rotation.z = (0.012 * Math.cos(route.travel * 1.6 + i) * route.speed) / 5
    })
    for (const o of wheels) o.rotation.z = -route.travel / 0.49
    for (const { o, x, z, dir } of leaves) {
      o.position.x = x + dir * 0.52 * route.doors
      o.position.z = z + 0.096 * Math.min(1, route.doors * 4)
    }
  }
  animate.root = root
  return animate
}

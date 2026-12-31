import { archInView, inHall } from './hallBounds.js'
import { carveBlocks } from './carve.js'
import { plainRoom, roomLight } from './roomLight.js'
import { shopRooms } from './shopRooms.js'
import { shopPeople } from './shopPeople.js'
import { roadSky } from './materials.js'
import { canvasSize } from './mobile.js'
import { cafe } from './cafe.js'
import { DoorDrive, buildEntrance } from './entrance.js'
import { streetDetails, roadFace } from './streetDetails.js'
import { WalkingSpace } from './collision.js'
import { signals } from './signals.js'
import { neighbours as crowdSystem } from './people.js'
import { displays } from './displays.js'
import { shelfLabels } from './signage.js'
import { checkoutZone } from './tillDecor.js'
import { wordmark } from './branding.js'
import { glyph } from './glyphs.js'
import { equipmentBay } from './equipment.js'
import { frontage } from './outside.js'
import { district, streetView, navigatorUI } from './district.js'
import { parking } from './parking.js'
import { makeTill } from './till.js'
import { buildHall } from './hall.js'
import floorShader from '../assets/floor.glsl'
import * as T from 'three'
import { mobile } from './mobile.js'
import { bevelBox } from './shapes.js'
import { roadTraffic, streetFixtures, gazanias } from './streetLife.js'
import { hansShelter } from './hansShelter.js'
import { extensions } from './extensions.js'
import { pontMews } from './pontMews.js'
import { fountain } from './fountain.js'
import { stopSigns, transit } from './transit.js'
export async function buildWorld(
  { scene, r },
  { images, finish, trees: { plant: addTree, shrub, clock }, avatar, windows },
  phase,
) {
  for (const c of [0x405363, 0x3f525d, 0x364c58, 0x41515c, 0x516875]) finish.lookup.set(c, windows.sash)
  const cube = new T.BoxGeometry(),
    edged = bevelBox(),
    ball = new T.SphereGeometry(0.5, 16, 11),
    marble = new T.SphereGeometry(0.5, 8, 6),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    column = new T.CylinderGeometry(0.5, 0.5, 1, 32),
    round = new Set([tube, column]),
    plane = new T.PlaneGeometry(),
    groups = new Map(),
    dummy = new T.Object3D(),
    mats = new Map(),
    walls = [],
    goods = [],
    doorDrive = new DoorDrive()
  const dark = 0x343535,
    orange = 0xf36b06,
    white = 0xfffcf1,
    metal = 0x909698,
    wood = 0xb97a49
  let owner = null,
    indoors = false,
    seed = 72
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function mat(c) {
    if (c.isMaterial) return c
    if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c }))
    return mats.get(c)
  }
  const light = (c) => new T.MeshBasicMaterial({ color: c }),
    lit = light(0xfffdf0),
    glass = new T.MeshBasicMaterial({
      color: 0x91bfce,
      transparent: true,
      opacity: 0.082,
      depthWrite: false,
    })
  function form(g, x, y, z, w, h, d, c, ry = 0, rz = 0, rx = 0) {
    if (
      z > 8 &&
      y >= 0 &&
      y < 0.036 &&
      h < 0.03 &&
      [0xfff9e8, 0xf9f2df, 0xebe5d7, 0xfffcf1, 0xe8b747].includes(c)
    )
      c = c === 0xe8b747 ? 0xe5b335 : 0xe6e3d8
    // Pick a detail level from the real size of the part. Flat markings and tiny screws stay simple.
    const small = Math.min(w, h, d),
      large = Math.max(w, h, d)
    if (g === tube && Math.max(w, d) > 0.1) g = column
    if (g === ball && large < (indoors ? 0.3 : 0.09)) g = marble
    if (g === cube && !c.isMaterial && !mobile && small > 0.018 && large > (indoors ? 0.7 : 0.06)) g = edged
    let surface = !owner && !c.isMaterial && (finish.lookup.get(c) || (indoors ? plainRoom : finish.plain))
    if (surface && round.has(g)) surface = surface.userData.round || surface
    if (indoors) c.isMaterial ? (c = roomLight(c)) : (surface = roomLight(surface))
    // Neighbouring parts share a draw. Separate districts can be skipped when out of view.
    const cell = indoors ? 'room' + Math.floor((x + 200) / 14) + '.' + Math.floor((z + 200) / 14) : Math.abs(x) < 12.4 && z < -24.3 && z > -42.6 && y < 4.9 ? (owner ? 'hallgoods' : 'hall')
      : owner || (Math.abs(x) < 12.2 && z < 0.5 && z > -24.6)
      ? owner ? 'shopgoods' : 'shop' : large > 40 ? 'wide' : Math.floor((x + 200) / 28) + '.' + Math.floor((z + 200) / 28)
    let m = mat(c),
      key = g.id + '-' + (c.isMaterial ? m.id : surface?.id || 'color') + '-' + !!owner + cell
    if (!groups.has(key)) groups.set(key, { g, m: c.isMaterial ? m : surface || mat(0xffffff), a: [], cell })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(rx, ry, rz)
    dummy.updateMatrix()
    let o = { matrix: dummy.matrix.clone(), color: c.isMaterial ? null : m.color }
    groups.get(key).a.push(o)
    if (owner) owner.parts.push(o)
    return o
  }
  const box = (...v) => form(cube, ...v),
    orb = (...v) => form(ball, ...v),
    cyl = (x, y, z, w, h, c, a = 0) => form(tube, x, y, z, w, h, w, c, 0, a)
  const space = new WalkingSpace(walls, doorDrive.blocks),
    ok = space.open
  function plant(scene, x, z, variant, scale, y, wallClearance) {
    const tree = addTree(scene, x, z, variant, scale, y, wallClearance)
    // Include the lower trunk and root flare, ignoring the canopy.
    space.post(x, z, 0.44 * Math.max(tree.scale.x, tree.scale.z))
  }
  function solid(x, z, w, d, h = 2) {
    walls.push({ x, z, w, d, h })
  }
  function texture(w, h, draw) {
    let a = document.createElement('canvas')
    const [width, height] = canvasSize(w, h)
    a.width = width
    a.height = height
    const ctx = a.getContext('2d')
    if (!ctx) throw Error('Insufficient canvas memory')
    ctx.scale(width / w, height / h)
    draw(ctx, w, h)
    let map = new T.CanvasTexture(a)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.25 })
  }
  let signs = new Map()
  function sign(t, x, y, z, w, h, bg = '#343535', fg = 'white', rot = 0, font = 'bold', size = 0.65) {
    let k = [t, w, h, bg, fg, font, size].join('|')
    if (!signs.has(k))
      signs.set(
        k,
        texture(Math.min(2048, Math.ceil((180 * w) / h)), 180, (p, W, H) => {
          if (roadFace(p, W, H, t, bg)) return
          if (bg) {
            p.fillStyle = bg
            p.fillRect(0, 0, W, H)
          }
          p.fillStyle = fg
          if (t === 'Sainsbury’s') {
            wordmark(p, 0.075 * W, (H - (0.85 * W * 58) / 306) / 2, 0.85 * W, fg)
            return
          }
          p.font = (font === 'bold' ? 800 : 600) + ' ' + H * size + 'px Inter, sans-serif'
          p.textAlign = 'center'
          p.textBaseline = 'middle'
          // "Label|icon" puts a Remix icon after the words.
          const [label, icon] = t.split('|')
          const mark = icon ? H * size * 1.05 : 0
          const wide = Math.min(p.measureText(label).width, W * 0.94 - mark * 1.25)
          p.fillText(label, W / 2 - mark * 0.62, H * 0.53, wide)
          if (icon) glyph(p, icon, W / 2 + wide / 2 + mark * 0.13, H / 2, mark, fg)
        }),
      )
    form(plane, x, y, z, w, h, 1, signs.get(k), rot)
  }
  const furniture = streetDetails({ scene, box, orb, cyl, form, contact, texture, solid, finish, shrub })
  // Street
  box(0, -0.13, 0, 120, 0.19, 110, 0x777976)
  for (let i = -19; i <= 19; i++)
    for (let j = 0; j < 7; j++)
      box(i * 1.5 + (j % 2) * 0.75, -0.048, 0.65 + j * 1.3, 1.5, 0.096, 1.3, 0xb8ae9f)
  box(0, -0.07, 16, 75, 0.135, 13.8, 0x55565a)
  for (let i = -4; i <= 4; i++) box(0, 0, 9.55 + i * 0.99 + 4, 4.4, 0.012, 0.54, 0xf7f4df)
  for (let s of [-1, 1]) for (let i = 0; i < 7; i++) box(s * (4 + i * 2.8), 0, 16, 0.11, 0.012, 5, white)
  for (let i = -7; i <= 7; i++) {
    let h = 5 + rand() * 9
    for (let z of [-32, i >= -3 && i <= 0 ? 137 : 121]) {
      const tone = [0xb08570, 0xc59071, 0xe1c49d][Math.floor(rand() * 3)]
      // Behind the store the terrace starts above the roof of the market hall.
      const base = z < 0 && Math.abs(i) <= 2 ? 5 : 0
      if (h <= base + 0.5) continue
      box(i * 6, (h + base) / 2, z, 5.95, h - base, 6, tone)
      for (let a = -1; a <= 1; a++)
        for (let y = base + 2; y < h - 1; y += 3)
          box(i * 6 + a * 1.6, y, z - Math.sign(z) * 3, 1, 1.6, 0.12, 0x516875)
    }
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      let x = s * (2.9 + i * 1.82)
      cyl(x, 0.49, 8.65, 0.19, 0.98, dark)
      cyl(x, 0.88, 8.65, 0.195, 0.084, orange)
      cyl(x, 0.99, 8.65, 0.19, 0.025, metal)
      solid(x, 8.65, 0.22, 0.22, 1)
    }
  }
  // Shell and entrance
  // Shops across the district have furnished rooms behind their glass.
  const openings = []
  const interiors = shopRooms(
    { box, orb, cyl, form, sign, solid, light, plane },
    {
      floor: 0.21,
      glass: windows.displayGlass,
      carve: (volume) => openings.push(volume),
      inside(build) {
        indoors = true
        build()
        indoors = false
      },
    },
  )
  windows.room = interiors.room
  // The back wall leaves an opening into the market hall.
  box(-2.15, 2.5, -24, 19.7, 5, 0.25, 0xebe5d7)
  box(11.65, 2.5, -24, 0.7, 5, 0.25, 0xebe5d7)
  box(9.5, 4.15, -24, 3.6, 1.7, 0.25, 0xebe5d7)
  box(0, 5.1, -12, 24, 0.28, 24.3, 0xbbb9b2)
  for (let s of [-1, 1]) {
    box(s * 12, 2.5, -12, 0.22, 5, 24, 0xe8dfca)
    box(s * 6.85, 2, 0, 10.3, 4, 0.05, glass)
    solid(s * 6.85, 0, 10.3, 0.24, 4)
    for (let j = 0; j < 5; j++) box(s * (1.72 + j * 1.84), 1.95, 0.08, 0.103, 3.9, 0.17, 0x303939)
    for (let y of [0.15, 1.04, 3.14, 3.86]) box(s * 5.42, y, 0.09, 7.45, 0.089, 0.16, 0x333d42)

    for (let z of [0.55, 2.72])
      box(s * 3.18, 1.89, z, 0.2, 3.78, 0.21, dark), solid(s * 3.18, z, 0.2, 0.21)
  }
  box(0, 5.02, 0.07, 18.25, 2.34, 0.54, 0xebe7e3)
  const reflection = windows.reflection
  for (let s of [-1, 1])
    for (let i = 0; i < 4; i++) form(plane, s * (2.64 + 1.84 * i), 1.99, 0.064, 1.75, 3.6, 1, reflection)
  box(0, 3.8, 1.45, 18.5, 0.23, 3.3, white)
  box(0, 3.85, 3.11, 18.55, 0.17, 0.06, 0x464c55)
  const doors = buildEntrance({
    scene,
    box,
    form,
    plane,
    texture,
    wordmark,
    reflection,
    light,
    drive: doorDrive,
    sky: roadSky(),
  })
  displays({ box, form, plane, texture, sign, light, images })
  furniture.bouquets(sign)
  const shade = texture(128, 128, (p, w, h) => {
    let g = p.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#180f05af')
    g.addColorStop(0.64, '#24180665')
    g.addColorStop(1, '#21160800')
    p.fillStyle = g
    p.fillRect(0, 0, w, h)
  })
  shade.alphaTest = 0.001
  shade.depthWrite = false
  function contact(x, y, z, w, d) {
    return form(plane, x, y, z, w, d, 1, shade, 0, 0, -Math.PI / 2)
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 4; i++) contact(s * (2.9 + i * 1.82), 0.005, 8.65, 0.62, 0.43)
    contact(s * 10, 0.006, 7, 5.7, 3.8)
    contact(s * 6.1, 0.008, 1.36, 7, 2.67)
  }
  let targets = [],
    hitGeo = new T.BoxGeometry(),
    hitMat = new T.MeshBasicMaterial()

  const floorMaterial = new T.ShaderMaterial({
    vertexShader:
      'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
    uniforms: finish.uniforms,
    fragmentShader: floorShader,
  })
  const floor = new T.Mesh(new T.PlaneGeometry(24, 24), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0, -12)
  scene.add(floor)
  const hallFloor = new T.Mesh(new T.PlaneGeometry(24.2, 18.2), new T.ShaderMaterial({ defines: { HALL: 1 }, vertexShader: floorMaterial.vertexShader, uniforms: finish.uniforms, fragmentShader: floorShader }))
  hallFloor.rotation.x = -Math.PI / 2
  hallFloor.position.set(0, 0, -33.1)
  scene.add(hallFloor)
  await phase(83, 'Stocking shelves')
  const labels = shelfLabels({ scene, box, texture })
  const animateCases = buildHall(
    {
      windows,
      ticket: labels.ticket,
      box,
      orb,
      cyl,
      form,
      plane,
      texture,
      sign,
      solid,
      light,
      contact,
      scene,
      begin(o) {
        owner = o
      },
      end(o, w, h, d, tilt) {
        if (tilt) {
          const a = o.pos,
            rot = new T.Matrix4()
              .makeTranslation(a.x, a.y, a.z)
              .multiply(new T.Matrix4().makeRotationY(o.angle))
              .multiply(new T.Matrix4().makeRotationX(tilt))
              .multiply(new T.Matrix4().makeRotationY(-o.angle))
              .multiply(new T.Matrix4().makeTranslation(-a.x, -a.y, -a.z))
          for (let part of o.parts) part.matrix.premultiply(rot)
        }

        const hit = new T.Mesh(hitGeo, hitMat)
        hit.position.copy(o.pos)
        hit.rotation.set(tilt || 0, o.angle, 0, 'YXZ')
        hit.scale.set(w + 0.009, h + 0.016, d + 0.013)
        hit.updateMatrixWorld()
        hit.userData.item = o
        targets.push(hit)
        goods.push(o)
        owner = null
      },
    },
    images,
  )
  labels.finish()
  // The printed faces and displays have been painted. Drop the source photos.
  images.length = 0
  await phase(86, 'Preparing checkout and café')
  checkoutZone({ box, sign, cyl, solid, light, contact })
  const coffeeBar = cafe({ scene, avatar, box, orb, cyl, form, plane, texture, sign, solid, light, contact })
  // Checkout
  const tills = [-3, 0, 3].map((x, i) => {
    solid(x, -21.85, 1.84, 1.02, 1.75)
    const till = makeTill(x, i + 1)
    scene.add(till.root)
    return till
  })
  box(0, 3.21, -20.98, 6.02, 0.62, 0.14, 0x333438)
  for (let x of [-2.66, 2.66]) cyl(x, 3.76, -20.98, 0.021, 0.49, metal)
  sign('Self checkout', 0, 3.21, -20.901, 5.94, 0.56, '#f06c00', 'white', 0, 'bold', 0.8)
  for (let x of [-2, 2]) cyl(x, 4, -22.18, 0.022, 1.45, dark)
  const bay = equipmentBay({ scene, box, sign, solid, contact })

  await phase(89, 'Building Knightsbridge')
  frontage({ furniture, scene, box, sign, cyl, solid, light, orb, contact, plant })
  parking({ form, plane, windows, furniture, scene, plant, box, orb, cyl, solid, sign, contact, light })
  const { goal, panes } = district({
    furniture,
    contact,
    windows,
    plane,
    form,
    plant,
    box,
    orb,
    cyl,
    solid,
    sign,
    light,
    scene,
  })
  pontMews({ scene, plant, box, cyl, orb, sign, form, plane, windows, light, contact, solid, furniture })
  extensions({ scene, plant, box, cyl, orb, sign, form, plane, windows, light, contact, solid, furniture, texture, panes, shrub, water: (...at) => (scene.userData.fountains ??= []).push(fountain(...at)) })
  stopSigns({ form, plane, texture, box, cyl, solid })
  signals({scene,box,cyl,solid,light})
  furniture.glow()
  const arrivals = hansShelter({box, cyl, solid, form, plane, texture, contact, light, windows})
  const bus = transit(scene, avatar, texture, space, arrivals)
  streetFixtures({ box, solid })
  for(const side of [-1,1]) gazanias(scene,side*10.51,6.69)
  const traffic = roadTraffic(scene,space,bus,texture,avatar)
  const crowd = crowdSystem(scene, avatar, space.moving, space.open)
  const street = streetView(scene, walls, avatar),
    nav = navigatorUI(bus.routes)

  const rooms = { hall: [hallFloor], hallgoods: [], shopgoods: [] }
  const parlours = []
  for (let { g, m, a, cell } of groups.values()) {
    const furnished = cell.startsWith('room')
    if ((g === cube || g === edged) && !furnished && openings.length && a[0] && !cell.startsWith('shop') && !cell.startsWith('hall')) a = carveBlocks(a, openings)
    if (!a.length) continue
    let mesh = new T.InstancedMesh(g, m, a.length)
    a.forEach((o, i) => {
      mesh.setMatrixAt(i, o.matrix)
      if (o.color) mesh.setColorAt(i, o.color)
      o.mesh = mesh
      o.i = i
    })
    mesh.receiveShadow = true
    mesh.castShadow = !m.transparent && !m.isMeshBasicMaterial && a.length < 13000
    mesh.computeBoundingSphere()
    rooms[cell]?.push(mesh)
    if (furnished) {
      mesh.castShadow = mesh.receiveShadow = false
      parlours.push(mesh)
    }
    if (cell === 'hall' || cell === 'hallgoods') mesh.castShadow = false
    scene.add(mesh)
  }
  // Furnishings are drawn while the viewer is near enough to look in.
  const residents = shopPeople(scene, avatar, interiors.cast)
  function showShops(dt, p) {
    const far = mobile ? 30 : 62
    for (const mesh of parlours) {
      const { center, radius } = mesh.boundingSphere
      mesh.visible = p.z > 0 && Math.hypot(center.x - p.x, center.z - p.z) < far + radius
    }
    residents(dt, p)
  }
  // The opening is the only view between the two halves of the store.
  function showHall(p, yaw) {
    const inside = inHall(p),
      seen = archInView(p, yaw)
    const states = { hall: inside || seen, hallgoods: inside || seen, shopgoods: !inside || seen }
    for (const [name, visible] of Object.entries(states)) for (const mesh of rooms[name]) mesh.visible = visible
  }
  groups.clear()
  await phase(92, 'Preparing lighting')
  windows.capture(r, scene)
  return {
    clock,
    bus,
    traffic,
    avatar,
    windows,
    space,
    ok,
    texture,
    doors,
    targets,
    goods,
    labels,
    animateCases,
    showHall,
    showShops,
    coffeeBar,
    tills,
    bay,
    goal,
    crowd,
    street,
    nav,
  }
}

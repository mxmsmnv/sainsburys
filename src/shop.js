import { walks, stations } from './walks.js'
import { ambience, programme } from './ambience.js'
import { areaMap } from './areaMap.js'
import { mobile } from './mobile.js'
import { tubeRide } from './tubeRide.js'
import { apartment } from './home.js'
import { interactions } from './interactions.js'
import { mouseLook } from './mouseLook.js'
import { motionControls } from './motion.js'
import { touchGuard } from './touch.js'
import { greetings } from './locals.js'
import { cloudTime } from './sky.js'
import { seasons, weather } from './seasons.js'
import { team, helpDesk } from './service.js'
import { inHall } from './hallBounds.js'
import { hallStaff } from './hallStaff.js'
import { controls, controlGuide } from './ui.js'
import { gardens } from './gardens.js'
import { acoustics, streetSound, roll, rainfall, foley, mute, fx, slidingDoor, hearDoors, tileStep } from './sound.js'
import { pushCart } from './equipment.js'
import { findPath, shopMap } from './storemap.js'
import { trip } from './parking.js'
import { removeBags } from './carriers.js'
import { checkout } from './till.js'
import { tradingHours } from './entrance.js'
import { shopper } from './hands.js'
import { products } from './stock.js'
import * as T from 'three'
import { ambientPass } from './materials.js'
import { GameLoop } from './GameLoop.js'
import { ShoppingCart, money } from './ShoppingCart.js'
import { CartView } from './CartView.js'
import { Shelf } from './Shelf.js'
import { StoreScene } from './StoreScene.js'
import { buildWorld } from './world.js'
export async function buildStore(resources, intro) {
  const $ = (s) => document.getElementById(s)
  const stage = new StoreScene()
  const { scene, cam, r, sun } = stage
  const lost = () => intro.failed('Graphics memory unavailable. Close other tabs and try again.')
  r.domElement.addEventListener('webglcontextlost', lost)
  const {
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
  } = await buildWorld(stage, resources, intro.phase)
  let third = true,
    insideView = false,
    streetCam = null,
    orbit = 0,
    zoom = 3.46,
    zoomGoal = 3.46
  let p = cam.position,
    yaw = 0.14,
    pitch = 0.12,
    keys = {},
    drag,
    joy = [0, 0],
    target,
    focus,
    last = 0,
    toastTimer
  // Capture the actual street at the threshold, once per descent.
  let doorstep
  function streetView() {
    doorstep ??= new T.WebGLRenderTarget(1024, 512)
    const view = new T.PerspectiveCamera(68, 2, 0.08, 90)
    view.position.set(-5.75, 1.61, 53.4)
    const previous = r.getRenderTarget()
    r.setRenderTarget(doorstep)
    try {
      r.render(scene, view)
    } finally {
      r.setRenderTarget(previous)
    }
    return doorstep.texture
  }
  const flat = apartment(texture, resources.finish.lookup, avatar, resources.trees, streetView, resources.windows.sash, (...view) => renderShop.prepare(...view))
  const cart = new ShoppingCart()
  const bag = cart.items
  const cartPanel = new CartView(document, putBack)
  const shelf = new Shelf(targets, () => {
    revision++
    r.shadowMap.needsUpdate = true
  })
  const ray = shelf.raycaster
  p.set(2.2, 1.61, 15)
  const renderShop = ambientPass(r, cam)
  let revision = 0,
    previous = ''
  const floorMap = shopMap(walkTo)
  const outlook = cam.far
  const deskTeam = team(scene, avatar, texture, space),
    hallTeam = hallStaff(scene, avatar, texture, space)
  const staff = (dt, p, open) => {
    deskTeam(dt, p, open)
    hallTeam(dt, p)
    showHall(p, yaw)
    // Nothing beyond the shop windows can be made out from the market hall.
    const reach = inHall(p) ? 46 : outlook
    if (cam.far !== reach) {
      cam.far = reach
      cam.updateProjectionMatrix()
    }
  }
  function putBack(o) {
    if (!cart.remove(o)) return
    shelf.show(o, true)
    update()
    if (!desk.open) note(o.name + ' returned · −' + money(o.price))
  }
  const desk = helpDesk({ goods, bag: () => bag, remove: putBack, walkTo, money })
  function atDesk() {
    return !carried.length && !rig.busy && p.x > -9.98 && p.x < -4.02 && p.z < -0.45 && p.z > -2.21
  }
  function atCafe() {
    return !carried.length && !rig.busy && !waiting && coffeeBar.nearby(p)
  }
  function speak() {
    if (!atDesk() && !atCafe()) return
    keys = {}
    joy = [0, 0]
    target = null
    endDrag()
    floorMap.close()
    roll()
    streetCam = null
    street(0, p, yaw, pitch, 0, 0, 0, null)
    $('toast').hidden = true
    revision++
    if (atCafe()) coffeeBar.show(rig)
    else desk.show()
  }
  controls()
  function walkTo(dest) {
    if (rig.busy || register.active || journey.active) return
    stopAuto()
    keys = {}
    joy = [0, 0]
    target = null
    revision++
    if (!dest) return
    if (p.z > 1.25) {
      target = dest
      return
    }
    const path = findPath(p, dest, ok)
    if (!path.length) {
      note('Choose a clear spot in the aisle')
      return
    }
    target = { ...dest, path, name: dest.name || 'Destination' }
    // Centre the view on a stocked facing, avoiding gaps between shelf bays.
    if (dest.face !== undefined && !['Exit', 'Checkout', 'Services'].includes(dest.name)) {
      const here = path.at(-1),
        sin = Math.sin(dest.face),
        cos = Math.cos(dest.face)
      let score = Infinity
      for (const item of goods) {
        if (item.taken || item.normal.x * sin + item.normal.z * cos < 0.94) continue
        const dx = here.x - item.pos.x,
          dz = here.z - item.pos.z,
          along = dx * sin + dz * cos,
          across = dx * cos - dz * sin
        if (along < 0.35 || along > 1.9 || Math.abs(across) > 0.58) continue
        const rank =
          (item === dest.product ? -10 : 0) +
          Math.abs(across) +
          0.76 * Math.abs(item.pos.y - 1.34) +
          0.35 * along
        if (rank >= score) continue
        score = rank
        target.face = Math.atan2(dx, dz)
        target.pitch = Math.atan2(item.pos.y - p.y, Math.hypot(dx, dz))
      }
    }
  }
  function faceDirection(angle, dt) {
    const diff = Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw))
    yaw += diff * (1 - Math.exp(-dt * 8))
    return Math.abs(diff) < 0.02
  }
  function resize() {
    revision++
    stage.resize()
    if (labels.dialog.open || bus.riding) {
      const view = streetCam || cam
      view.aspect = cam.aspect
      view.updateProjectionMatrix()
      renderShop(scene, view)
    }
  }
  resize()
  onresize = resize
  function note(msg) {
    $('toast').textContent = msg
    $('toast').hidden = false
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => ($('toast').hidden = true), 2200)
  }
  function update() {
    rig.sync(bag)
    revision++
    cartPanel.render(cart)
  }
  function toggle() {
    if (waiting || bus.riding || flat.active) return
    if (carried.length) return toggleBill()
    if (register.active || rig.busy) return
    revision++
    target = null
    endDrag()
    keys = {}
    joy = [0, 0]
    $('panel').hidden = !$('panel').hidden
    if (!$('panel').hidden) floorMap.update(false, p, yaw, null)
    update()
  }
  $('bag').onclick = $('closeBag').onclick = toggle
  $('pay').onclick = () => {
    toggle()
    if (near()) enter()
    else {
      if (p.z <= 1.25) walkTo({ x: 0, z: -20.42, face: 0, name: 'Checkout' })
      else {
        note('Follow the centre aisle to Self checkout')
        guide = true
        revision++
      }
    }
  }
  const rig = shopper(r, cam, shelf.show, (o) => {
    fx('place')
    cart.add(o)
    update()
    note(o.name + ' added · ' + money(o.price))
    document.body.classList.remove('taking')
    revision++
  })
  const rolling = pushCart(scene, rig.bin, space.available)
  let cartView = false
  let waiting = null
  const picker = $('equipment')
  let trading = true
  function station() {
    if (!trading && p.z > 0 && !rig.kind) return false
    return p.z >= -1.88 && p.z <= 4.35 && p.x >= -3.35 && p.x <= 9.45
  }
  function setEquipment(kind, point = p, animate = true) {
    document.body.classList.toggle('equipped', !!kind)
    roll()
    rolling.clear()
    cartView = false
    orbit = 0
    if (kind === 'trolley') pitch = -0.38
    else if (rig.kind === 'trolley' && pitch === -0.38) pitch = 0.064
    rig.equip(kind, animate)
    bay.set(kind, point)
    revision++
    r.shadowMap.needsUpdate = true
    const name = kind === 'trolley' ? 'Trolley' : kind ? 'Basket' : 'Shopping'
    $('bagTitle').textContent = name
    $('bag').setAttribute('aria-label', name)
    $('bagKey').textContent = name
    document.body.classList.toggle('cart', kind === 'trolley')
  }
  function choose(kind, point = p) {
    // Shopping already in a basket moves into the trolley.
    const move = rig.kind === 'basket' && kind === 'trolley'
    if (carried.length || rig.busy || (bag.length && !move) || register.active || journey.active) return
    const item = waiting
    waiting = null
    if (rig.kind === kind) kind = null
    const before = pitch
    setEquipment(kind, point)
    if (bag.length) rig.sync(bag)
    if (item) pitch = before
    fx(kind === 'trolley' ? 'cart' : 'place')
    if (item && kind) {
      take(item)
      return
    }
    $('toast').hidden = true
  }
  $('smallBin').onclick = () => choose('basket')
  $('bigBin').onclick = () => choose('trolley')
  $('cancelBin').onclick = () => {
    waiting = null
    revision++
  }
  const bulky = (o) => products[o.id][4] === 'case'
  function offer() {
    const visible =
      !carried.length && (!bag.length || (waiting && bulky(waiting))) && !rig.busy && $('panel').hidden && (station() || !!waiting)
    picker.hidden = !visible
    if (!visible) return
    $('smallBin').lastChild.textContent = rig.kind === 'basket' ? 'Return basket' : 'Take basket'
    $('bigBin').lastChild.textContent = rig.kind === 'trolley' ? 'Return trolley' : 'Take trolley'
    $('cancelBin').hidden = !waiting
  }
  let exitLane = 0
  let guide = false
  let carried = [],
    outside = false,
    walkPhase = Math.PI * 0.5,
    run = 0,
    effort = 0,
    stride = 0,
    lastStep = 0,
    auto = false
  const homeButton = $('walkHome')
  const flatDoor = { x: -5.75, z: 53.5 }
  let homeward = false
  const [forecourt, homeStop, mews] = walks
  const mapPanel = areaMap({
    go: (dest) => dest === homeStop ? walkHome() : walkLocal(dest),
    here: () => ({ x: p.x, z: p.z, yaw, place: district() }),
    route(dest) {
      const path = findPath(p, dest, ok, true)
      return path.length && Math.hypot(path.at(-1).x - dest.x, path.at(-1).z - dest.z) <= 1 ? path : null
    },
    live: () => bus.routes.map((service) => service.pose),
    aerial,
  })
  // The district from above, drawn by the game itself in four tiles.
  function aerial({ x, z, w, h }) {
    const picture = document.createElement('canvas')
    const n = mobile ? 1 : 2
    picture.width = mobile ? 1272 : 2544
    picture.height = Math.round((picture.width * h) / w)
    const c = picture.getContext('2d')
    const lens = new T.OrthographicCamera()
    lens.position.set(x + w / 2, 200, z + h / 2)
    lens.rotation.x = -Math.PI / 2
    lens.far = 400
    // Push the haze out of reach. Removing it would recompile every material.
    const { density } = scene.fog
    scene.fog.density = 0
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      lens.left = -w / 2 + (i * w) / n
      lens.right = lens.left + w / n
      lens.top = h / 2 - (j * h) / n
      lens.bottom = lens.top - h / n
      lens.updateProjectionMatrix()
      lens.updateMatrixWorld()
      r.render(scene, lens)
      c.drawImage(r.domElement, (i * picture.width) / n, (j * picture.height) / n, picture.width / n, picture.height / n)
    }
    scene.fog.density = density
    return picture.toDataURL('image/jpeg', 0.86)
  }
  const district = () =>
    inMews() ? 'Pont Mews' : p.x < -42 ? 'Lennox Gardens' : p.x > 93.5 ? 'Cour des Lilas' : p.x > 27 ? (p.z < 86 ? 'Brompton Walk' : 'Cadogan Court') : p.z > 19 ? 'Knightsbridge' : p.z > 0 ? 'Entrance' : p.z < -20 ? 'Checkouts' : 'Shop floor'
  function exploreWalks() {
    if ($('exploreWalks').hidden) return
    keys = {}
    joy = [0,0]
    look.release()
    mapPanel.show()
  }
  $('exploreWalks').onclick = exploreWalks
  const tube = tubeRide(avatar)
  let arrival
  const park = gardens(scene,avatar)
  const restButton = $('restBench')
  let seated = null, bench = null
  function rest() {
    if (!seated && (!bench || restButton.hidden)) return
    seated = seated ? null : bench
    document.body.classList.toggle('resting',!!seated)
    keys={}
    joy=[0,0]
    orbit=0
    if(seated) {
      yaw=seated.face>0 ? .39:Math.PI+.39
      pitch=-.09
      roll()
    } else pitch=.08
    restButton.textContent=seated?'Stand up · E':'Sit down · E'
  }
  restButton.onclick=rest
  const tubeButton = $('rideTube')
  function useTube() {
    if (tubeButton.hidden) return
    if (tube.active) return tube.skip()
    const from = stations.find(s => Math.hypot(s.x-p.x,s.z-1.6-p.z)<3.1)
    if (!from) return
    arrival = stations.find(s=>s!==from)
    stopAuto()
    target = null
    keys = {}
    joy = [0,0]
    look.release()
    tube.start(from.name,arrival.name)
    document.body.classList.add('onTube')
    tubeButton.textContent = 'Skip ride · E'
  }
  tubeButton.onclick = useTube
  const inMews = () => p.z >= 114.23
  function walkLocal(destination) {
    if ($('walkLocal').hidden || journey.active || flat.active || bus.riding) return
    const stopping = !destination && !!target?.local
    stopAuto()
    target = null
    keys = {}
    joy = [0, 0]
    revision++
    if (stopping) return
    const dest = destination ?? (inMews() || p.x < -42 || p.x > 27 ? forecourt : mews)
    const path = findPath(p, dest, ok, true)
    if (!path.length || Math.hypot(path.at(-1).x - dest.x, path.at(-1).z - dest.z) > 1)
      return note('Move closer to the pavement and try again')
    target = { path, face: dest.face, pitch: dest.label === 'Holy Trinity' ? 0.36 : 0.15, street: true, local: dest }
  }
  $('walkLocal').onclick = () => walkLocal()
  function streetWalk() {
    const path = findPath(p, flatDoor, ok, true)
    if (!path.length || Math.hypot(path.at(-1).x - flatDoor.x, path.at(-1).z - flatDoor.z) > 1.2) {
      homeward = false
      note('Move closer to the pavement and try again')
      return
    }
    target = { path, face: Math.PI, pitch: -0.04, street: true }
  }
  function walkHome() {
    if (journey.active || flat.active || flat.prompt || bus.riding || register.active) return
    if (!carried.length && (p.z <= 1.25 || rig.kind || bag.length || waiting || !$('panel').hidden)) return
    const start = !homeward
    stopAuto()
    target = null
    keys = {}
    joy = [0, 0]
    $('receipt').hidden = true
    $('toast').hidden = true
    revision++
    if (!start) return
    homeward = true
    if (p.z <= 1.25) {
      outside = false
      auto = true
    } else streetWalk()
  }
  $('homeOnFoot').onclick = homeButton.onclick = walkHome
  function toggleBill() {
    const receipt = $('receipt')
    if (receipt.hidden) {
      keys = {}
      joy = [0, 0]
      target = null
      endDrag()
      stopAuto()
      journey.pauseForReceipt()
      receipt.hidden = false
      receipt.scrollTop = 0
      receipt.querySelector('.receiptLines').scrollTop = 0
      $('closeReceipt').focus({ preventScroll: true })
    } else receipt.hidden = true
    revision++
  }
  $('receipt').onclick = (e) => {
    if (e.target.closest('#closeReceipt')) toggleBill()
  }
  $('bill').onclick = toggleBill
  $('route').onclick = () => {
    if (homeward) return walkHome()
    if (!outside) {
      auto = !auto
      keys = {}
      target = null
      $('receipt').hidden = true
      revision++
      $('route').textContent = auto ? 'Stop walking' : 'Walk to exit'
    } else {
      journey.action()
      revision++
    }
  }
  // Practice driving temporarily borrows the shopping camera and hands.
  let practiceReturn = null
  const journey = trip(
    scene,
    cam,
    rig,
    () => carried,
    ok,
    nav,
    goal,
    () => {
      removeBags(carried)
      cart.empty().forEach((o) => shelf.show(o, true))
      update()
      document.body.classList.remove('paid')
      $('journey').hidden = true
      $('receipt').hidden = true
      $('route').textContent = 'Walk to exit'
      outside = false
      auto = false
      keys = {}
      target = null
      $('toast').hidden = true
      yaw = 0.14
      pitch = 0.064
      revision++
      if (practiceReturn) {
        const saved = practiceReturn
        practiceReturn = null
        p.copy(saved.position)
        setEquipment(saved.kind, p, false)
        yaw = saved.yaw
        pitch = saved.pitch
        cartView = saved.cartView
        orbit = saved.orbit
        zoom = saved.zoom
        zoomGoal = saved.zoomGoal
        stride = run = effort = turnFollow = 0
      }
    },
    bus,
  )
  bus.enter = () => {
    keys = {}
    joy = [0, 0]
    target = null
    endDrag()
    roll()
    orbit = yaw = 0
    pitch = -.135
    stride = run = 0
    streetCam = null
    street(0, p, yaw, pitch, 0, 0, 0, null)
    nav(p, yaw, 'hidden')
    $('place').textContent = 'Upper deck'
    $('toast').hidden = true
    revision++
  }
  bus.exit = (position, angle) => {
    p.set(position.x, 1.61, position.z)
    third = false
    yaw = Math.PI - angle
    pitch = -.16
    keys = {}
    joy = [0, 0]
    endDrag()
    revision++
  }
  let unlocking = null
  function goHome(){
    if (!flat.prompt || flat.active || bus.riding || !$('receipt').hidden) return
    if (!flat.built) {
      if (unlocking) return
      note('Unlocking the front door…')
      unlocking = setInterval(note, 2000, 'Unlocking the front door…')
      flat.prepare(true).then(() => {
        clearInterval(unlocking)
        unlocking = null
        $('toast').hidden = true
        goHome()
      })
      return
    }
    const purchases=carried.length || journey.atHome ? bag.map(item=>item.name) : []
    if(journey.atHome) journey.action()
    else if(carried.length) {
      removeBags(carried)
      cart.empty().forEach(o=>shelf.show(o,true))
      update()
      document.body.classList.remove('paid')
      $('journey').hidden=true
      $('route').textContent = 'Walk to exit'
      outside=false
    }
    keys={}
    joy=[0,0]
    target=null
    endDrag()
    stopAuto()
    roll()
    streetCam=null
    yaw=0
    pitch=-.115
    $('toast').hidden=true
    hello.update(cam,p,false)
    nav(p,0,'hidden')
    flat.enter(purchases)
    revision++
  }
  $('enterFlat').onclick=goHome
  flat.turn=(y,q)=>{ yaw=y; pitch=q }
  flat.exit=()=>{
    keys={}
    joy=[0,0]
    target=null
    third=false
    p.set(-5.75,1.61,53.5)
    for(const dx of [0,.7,-.7,1.4,-1.4]) if(space.available(-5.75+dx,53.5)){p.x+=dx;break}
    yaw=0
    pitch=-.13
    endDrag()
    revision++
  }
  function freeDrive() {
    if (bus.riding || flat.active) return
    if (
      !bag.length &&
      !journey.active &&
      !register.active &&
      !carried.length &&
      p.z > 2.32 &&
      $('panel').hidden
    ) {
      stopAuto()
      practiceReturn = {
        position: p.clone(),
        kind: rig.kind,
        yaw,
        pitch,
        cartView,
        orbit,
        zoom,
        zoomGoal,
      }
      waiting = null
      picker.hidden = true
      setEquipment(null)
      keys = {}
      target = null
      endDrag()
      joy = [0, 0]
      $('roam').hidden = true
      journey.roam()
      note(
        matchMedia('(pointer:coarse)').matches
          ? 'Slide the wheel to steer · Hold Go to drive'
          : 'W to go · A and D to steer · Space to brake',
      )
    }
  }
  $('roam').onclick = freeDrive
  function stopAuto() {
    if (target?.local) target = null
    if (homeward) {
      homeward = false
      target = null
      revision++
    }
    journey.cancel()
    if (auto) {
      auto = false
      $('route').textContent = 'Walk to exit'
      revision++
    }
  }
  function onFoot(distance, dt) {
    const speed = distance / Math.max(0.001, dt)
    stride = T.MathUtils.damp(stride, Math.min(1, speed / 1.45), speed > 0.05 ? 11 : 8, dt)
    if (stride < 0.001) stride = 0
    if (distance > 0.00001) effort = T.MathUtils.clamp((speed - 1.8) / 2.6, 0, 1)
    if (distance > 0.00001) {
      // One half-cycle per footfall, driven by actual ground travel after collisions.
      const previous = Math.floor(walkPhase / Math.PI)
      walkPhase += (Math.PI * distance) / (0.755 + 0.615 * effort)
      if (Math.floor(walkPhase / Math.PI) !== previous) {
        const mat = Math.abs(p.x) < 1.82 && p.z > -2.03 && p.z < 1.075
        if (mat || (p.z < 0 && p.z > -42.3 && Math.abs(p.x) < 12.2)) tileStep(lastStep, effort, mat)
        else foley('shoe' + (lastStep % 4), effort, true)
        lastStep++
        if (carried.length && lastStep % 3 === 0) foley('brush')
      }
    }
    if (!carried.length) return
    if (!outside && p.z > 1.25) {
      outside = true
      auto = false
      target = null
      keys = {}
      $('route').textContent = 'Shop again'
      if (homeward) streetWalk()
      else note('Your black BMW X5 is in bay 04')
      foley('liftBag')
    }
  }
  const register = checkout(
    rig,
    cam,
    () => bag,
    (paid, bags) => {
      if (paid) {
        setEquipment(null)
        carried = bags
        guide = false
        outside = false
        auto = false
        walkPhase = Math.PI * 0.5
        run = effort = stride = 0
        yaw = Math.PI
        pitch = -0.06
        document.body.classList.add('paid')
        $('journey').hidden = false
        note('Receipt collected · Follow the aisle to the exit')
      } else update()
      revision++
      keys = {}
      target = null
      joy = [0, 0]
    },
  )

  $('audio').onclick = () => {
    $('audio').textContent = mute() ? 'Sound on' : 'Sound off'
  }
  function near() {
    if (carried.length) return null
    return tills.find((t) => Math.abs(p.x - t.root.position.x) < 1.35 && p.z < -19.52 && p.z > -21.5)
  }
  function enter() {
    floorMap.close()
    if (!bag.length) {
      note('Pick up a product first')
      return
    }
    keys = {}
    joy = [0, 0]
    target = null
    drag = null
    focus = null
    guide = false
    revision++
    if (rig.kind === 'trolley') {
      roll()
      rolling.clear()
      rig.arms.add(rig.bin)
    }
    streetCam = null
    street(0, p, yaw, pitch, 0, 0, 0, null)
    $('toast').hidden = true
    register.begin(near())
  }
  function take(o) {
    if (rig.busy || !o || o.taken) return
    if (p.distanceTo(o.pos) > 2.15) {
      note('Move closer to the shelf')
      return
    }
    keys = {}
    joy = [0, 0]
    target = null
    drag = null
    focus = null
    revision++
    // A case of cans will not go in a hand basket.
    if (rig.kind === 'basket' && bulky(o)) {
      note('Too big for a basket. Take a trolley.')
      waiting = o
      offer()
      return
    }
    if (!rig.kind) {
      waiting = o
      offer()
      return
    }
    streetCam = null
    street(0, p, yaw, pitch, 0, 0, 0, null)
    picker.hidden = true
    document.body.classList.add('taking')
    $('toast').hidden = true
    rig.start(o)
  }
  function pick(x = 0, y = 0, camera = cam) {
    return shelf.pick(p, camera, x, y)
  }
  const prompts = interactions(targets, $('hint'), $('dot'), money, readPrice)
  $('hint').onclick = () => (atDesk() || atCafe() ? speak() : near() ? enter() : take(focus))
  $('aboutLink').onclick = () => {
    keys = {}
    drag = null
    target = null
    joy = [0, 0]
    roll()
    journey.blur()
    $('about').showModal()
  }
  const timePanel = $('timePanel')
  let previewTime = false
  const advanceTime = seasons(
    scene,
    sun,
    r,
    () => {
      keys = {}
      endDrag()
      joy = [0, 0]
      roll()
      journey.blur()
    },
    () => {
      previewTime = true
      revision++
    },
  )
  const hello = greetings(crowd.people, ok, () => {
    keys = {}
    endDrag()
    joy = [0, 0]
    target = null
    roll()
    revision++
    streetCam = null
    street(0, p, yaw, pitch, 0, 0, 0, null)
  })
  const guidePanel = controlGuide()
  $('helpButton').onclick = () => {
    keys = {}
    endDrag()
    joy = [0, 0]
    roll()
    journey.blur()
    guidePanel()
  }
  $('mapShortcut').onclick = () => floorMap.toggle()
  $('bagShortcut').onclick = () => toggle()
  function readPrice(id) {
    keys = {}
    endDrag()
    target = null
    joy = [0, 0]
    roll()
    floorMap.close()
    labels.inspect(id)
  }
  window.onkeydown = (e) => {
    if (mapPanel.open) {
      if (e.code === 'KeyM' && !e.repeat) mapPanel.close()
      return
    }
    if (arrival) {
      if (e.code==='KeyE' && !e.repeat) useTube()
      return
    }
    if (motion?.dialog.open) return
    if (e.code === 'KeyQ' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && canLook()) {
      e.preventDefault()
      look.toggle()
      return
    }
    if (coffeeBar.open) return
    if (hello.dialog.open) {
      if (e.code === 'KeyG' && !e.repeat) hello.dialog.close()
      return
    }
    if (timePanel.open) {
      if (e.code === 'KeyT' && !e.repeat) timePanel.close()
      return
    }
    if (carried.length && !$('receipt').hidden && !document.querySelector('dialog[open]')) {
      if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyB')) {
        e.preventDefault()
        toggleBill()
      }
      return
    }
    if (
      e.code === 'KeyT' &&
      !e.repeat &&
      !intro.open &&
      !desk.open &&
      !register.active &&
      !rig.busy &&
      !document.querySelector('dialog[open]') &&
      $('panel').hidden
    ) {
      $('timeButton').click()
      return
    }
    if (labels.dialog.open) {
      if (e.code === 'KeyL' && !e.repeat) labels.dialog.close()
      return
    }
    if (desk.open) return
    if ($('help').open) {
      if (e.code === 'KeyH' && !e.repeat) $('help').close()
      return
    }
    if (!intro.open && !$('about').open && !e.repeat && (e.code === 'KeyH' || e.key === '?')) {
      e.preventDefault()
      $('helpButton').click()
      return
    }
    if (
      $('about').open ||
      ((e.key === 'Enter' || e.code === 'Space') &&
        ((intro.contains(e.target) && e.target.closest('button')) || e.target === $('aboutLink')))
    )
      return
    if (intro.open) {
      if (e.key === 'Enter' && e.target !== $('startDrive')) {
        e.preventDefault()
        $('startShop').click()
      }
      return
    }
    if (flat.active) {
      if ($('pantry').open || $('thermostat').open) return
      if (e.code==='KeyL' && !e.repeat) flat.light()
      else if (e.code==='KeyE' && !e.repeat) {keys={}; joy=[0,0];flat.kitchen()}
      else if (e.code==='KeyR' && !e.repeat) flat.leave()
      else if (e.code.startsWith('Arrow') || ['KeyA','KeyS','KeyD','KeyW'].includes(e.code)) keys[e.code]=true
      return
    }
    if (e.code==='KeyE' && !e.repeat && flat.prompt) return goHome()
    if (bus.riding) {
      if (!e.repeat && e.code === 'KeyE') bus.use()
      if (!e.repeat && e.code === 'KeyV') changeCamera()
      return
    }
    if (rig.busy || e.repeat) return
    if (e.code==='KeyE' && !restButton.hidden) return rest()
    if (seated && /^(Key[WASDFKN]|Escape|Arrow)/.test(e.code)) rest()
    if (e.code === 'KeyK' && !e.metaKey && !e.ctrlKey) return walkLocal()
    if (e.code === 'KeyE' && !tubeButton.hidden) return useTube()
    if (e.code === 'KeyN' && !e.metaKey && !e.ctrlKey) return walkHome()
    if ((homeward || target?.local) && /^(Key[WASD]|Arrow|Escape)/.test(e.code)) stopAuto()
    if (e.code === 'KeyE' && bus.actionable && bus.use()) return
    let k = e.code
    if (journey.active) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(k))
        e.preventDefault()
      if (k === 'KeyB' && carried.length) toggleBill()
      else journey.key(k, true)
      return
    }
    if (register.active) {
      if (k === 'KeyE' || k === 'Enter' || k === 'Space') {
        e.preventDefault()
        register.step()
      }
      if (k === 'Escape') register.leave()
      return
    }
    if (!picker.hidden && (k === 'Digit1' || k === 'Digit2'))
      return choose(k === 'Digit1' ? 'basket' : 'trolley')
    if (waiting) {
      if (k === 'Escape') {
        waiting = null
        revision++
      }
      return
    }
    if (k === 'KeyG') return hello.open()
    if (k === 'KeyM') {
      if (!$('exploreWalks').hidden) return exploreWalks()
      floorMap.toggle()
      return
    }
    if (k === 'Escape') {
      floorMap.close()
      target = null
      revision++
    }
    if (k === 'KeyF') return freeDrive()
    if (k === 'KeyV') return changeCamera()
    if (k === 'ShiftLeft' || k === 'ShiftRight') {
      keys[k] = true
      return
    }
    if (carried.length) {
      if (k === 'KeyE' && homeward) return stopAuto()
      if (k === 'KeyB' || (k === 'Escape' && !$('receipt').hidden)) return toggleBill()
      if (k === 'KeyE' && outside) {
        keys = {}
        drag = null
        target = null
        journey.action()
        revision++
        return
      }
      if (k === 'KeyR' || k === 'KeyE') return
      stopAuto()
    }
    if (k === 'KeyB' || (k === 'Escape' && !$('panel').hidden)) return toggle()
    if (!$('panel').hidden) return
    keys[k] = true
    target = null
    if (k === 'KeyL' && focus) return readPrice(focus.id)
    if (k === 'KeyE')
      atDesk() || atCafe() ? speak() : near() ? enter() : focus ? take(focus) : note('Aim at a nearby item')
    if (k === 'KeyR') {
      p.set(2.2, 1.61, 15)
      yaw = 0.14
      pitch = rig.kind === 'trolley' ? -0.38 : 0.064
      orbit = 0
      zoom = zoomGoal = 3.46
      run = effort = stride = 0
      keys = {}
      endDrag()
      joy = [0, 0]
      rolling.clear()
      roll()
      $('toast').hidden = true
      floorMap.close()
      revision++
    }
  }
  window.onkeyup = (e) => {
    keys[e.code] = false
    journey.key(e.code, false)
  }
  window.onblur = () => {
    roll()
    journey.blur()
    keys = {}
    endDrag()
    joy = [0, 0]
  }
  const el = r.domElement
  function canLook() {
    return !arrival && !intro.open && !journey.active && !register.active && !waiting && !desk.open &&
      $('panel').hidden && $('receipt').hidden && !$('storeMap').classList.contains('expanded') &&
      !document.querySelector('dialog[open]')
  }
  touchGuard(el)
  const motion = motionControls(note, () => {
    roll()
    journey.blur()
    endDrag()
    keys = {}
    joy = [0, 0]
  })
  function turnPhone(horizontal, vertical) {
    orbit = 0
    turnFollow = 0.34
    yaw += horizontal
    pitch = T.MathUtils.clamp(pitch + vertical, -1.32, 1.26)
    revision++
  }
  const look = mouseLook(el, canLook, (dx, dy, buttons) => {
    if (rig.busy || (!dx && !dy)) return
    if ((buttons & 2) && chase()) {
      orbit -= dx * 0.005
      pitch = T.MathUtils.clamp(pitch - dy * 0.003, -0.77, 0.36)
    } else {
      orbit = 0
      turnFollow = 0.34
      yaw -= dx * 0.003
      pitch = T.MathUtils.clamp(pitch - dy * 0.003, -1.32, 1.26)
    }
    revision++
  }, note)
  // Keep the view clear when walking with the keyboard or watching an animation.
  let cursorTimer
  function showSceneCursor(event) {
    if (event.pointerType !== 'mouse') return
    clearTimeout(cursorTimer)
    el.classList.remove('cursor-idle')
    if (event.buttons || event.type === 'pointerleave' || event.type === 'pointercancel') return
    cursorTimer = setTimeout(() => el.classList.add('cursor-idle'), 1500)
  }
  for (const type of ['pointerenter', 'pointermove', 'pointerdown', 'pointerup', 'pointerleave', 'pointercancel']) {
    el.addEventListener(type, showSceneCursor)
  }
  let turnFollow = 0
  function chase() {
    if (bus.riding || flat.active) return false
    return p.z <= 2.32 ? insideView : rig.kind ? cartView : third
  }
  function changeCamera() {
    if(flat.active)return
    if (bus.riding) {
      bus.flip()
      yaw = 0
      pitch = -.135
      return
    }
    if (journey.active || rig.busy || register.active || waiting || !$('panel').hidden) return
    if (p.z <= 2.32) insideView = !insideView
    else if (rig.kind) cartView = !cartView
    else third = !third
    orbit = 0
    revision++
  }
  $('switchView').onclick = changeCamera
  el.oncontextmenu = (e) => {
    e.preventDefault()
  }
  el.onwheel = (e) => {
    if (
      e.ctrlKey ||
      e.metaKey ||
      intro.open ||
      desk.open ||
      register.active ||
      rig.busy ||
      waiting ||
      !$('panel').hidden ||
      !$('receipt').hidden ||
      document.querySelector('dialog[open]')
    )
      return
    const zooming = e.shiftKey || !!(e.buttons & 2)
    const delta = e.deltaY || (zooming ? e.deltaX : 0)
    if (!delta) return
    e.preventDefault()
    if (zooming) {
      if (!journey.active && chase()) {
        const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1
        zoomGoal = T.MathUtils.clamp(zoomGoal + delta * unit * 0.003, 1.4, 4.8)
        revision++
      }
      return
    }
    // Set a direction instead of toggling on every event in a trackpad gesture.
    const external = delta > 0
    if (journey.active) {
      journey.wheelView(external)
      return
    }
    if (bus.riding) return bus.flip(external)
    if (external === chase()) return
    endDrag()
    changeCamera()
    if (external) zoom = Math.min(zoomGoal, 1.8)
  }
  function endDrag() {
    drag = null
    el.style.cursor = ''
  }
  el.onlostpointercapture = (e) => {
    journey.release(e)
    if (drag?.id === e.pointerId) endDrag()
  }
  el.onpointerdown = (e) => {
    if (look.locked()) {
      if(e.button===0 && flat.prompt) return goHome()
      if(e.button===0 && flat.active) return flat.kitchen()
      if (e.button === 0 && canLook() && bus.actionable) return bus.use()
      if (e.button === 0 && canLook() && !rig.busy && !$('hint').hidden) $('hint').click()
      return
    }
    if (waiting) return
    if (e.button === 2 && chase() && !register.active && !journey.active && !rig.busy && !drag) {
      el.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, orbit, pitch }
      return
    }
    if (e.button !== 0 || drag) return
    if (journey.active) {
      if (!$('receipt').hidden) return toggleBill()
      el.setPointerCapture(e.pointerId)
      journey.press(e)
      return
    }
    if (register.active) {
      register.click(e)
      return
    }
    stopAuto()
    if (carried.length && !$('receipt').hidden) {
      toggleBill()
      return
    }
    if (rig.busy) return
    if (!$('panel').hidden) return toggle()
    el.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch }
    target = null
  }
  el.onpointermove = (e) => {
    if (journey.active && e.buttons) {
      journey.drag(e)
      return
    }
    if (drag?.id !== e.pointerId) return
    let dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) <= 5) return
    if (e.pointerType === 'touch') {
      const scale = T.MathUtils.clamp(700 / Math.min(innerWidth, innerHeight), 1, 2)
      dx *= scale
      dy *= scale * 0.8
    }
    drag.moved = true
    el.style.cursor = 'grabbing'
    if (drag.orbit !== undefined) {
      orbit = drag.orbit - dx * 0.008
      pitch = T.MathUtils.clamp(drag.pitch - dy * 0.004, -0.77, 0.36)
      revision++
      return
    }
    orbit = 0
    turnFollow = 0.34
    yaw = drag.yaw - dx * 0.004
    pitch = T.MathUtils.clamp(drag.pitch - dy * 0.004, -1.32, 1.26)
  }
  el.onpointerup = (e) => {
    journey.release(e)
    if (drag?.id !== e.pointerId) return
    let click = !drag.moved && drag.orbit === undefined
    endDrag()
    if (!click || bus.riding || flat.active) return
    let o = pick((2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight, streetCam || cam)
    if (!carried.length && p.z <= 1.25 && p.z > -2.24 && desk.hit(ray.ray)) {
      if (atDesk()) return speak()
      return walkTo({ x: -6.49, z: -1.44, face: 0, name: 'Services' })
    }
    if (!carried.length && p.z < -18.83 && coffeeBar.hit(ray.ray)) {
      if (atCafe()) return speak()
      return walkTo({ x: -8.14, z: -20.44, face: 0, name: 'Café' })
    }
    // A click beside a till still belongs to the floor or the product under the cursor.
    const nearbyTill = near()
    if (nearbyTill && ray.ray.intersectsBox(nearbyTill.clickBounds)) return enter()
    if (carried.length) o = null
    if (streetCam && p.z > 2.32) o = null
    if (!bag.length && !carried.length) {
      const hit = bay.pick(ray.ray, p)
      if (hit) {
        target = null
        return choose(hit.kind, hit.point)
      }
    }
    if (!carried.length && p.z < -16 && bag.length) {
      const targetTill = tills.find((k) => ray.ray.intersectsBox(k.clickBounds))
      if (targetTill)
        return walkTo({ x: targetTill.root.position.x, z: -20.42, face: 0, name: 'Checkout' })
    }
    if (!carried.length && p.z < -0.25) {
      const id = labels.hit(ray, p)
      if (id !== undefined) return readPrice(id)
    }
    if (o && p.distanceTo(o.pos) < 2.15) return take(o)
    if (o)
      walkTo({
        x: o.pos.x + o.normal.x * 1.26,
        z: o.pos.z + o.normal.z * 1.26,
        face: o.angle,
        name: o.name,
        product: o,
      })
    else if (ray.ray.direction.y < -0.035) {
      let a = ray.ray.at(-ray.ray.origin.y / ray.ray.direction.y, new T.Vector3())
      walkTo(
        p.z > 1.25
          ? { x: a.x, z: a.z }
          : { x: T.MathUtils.clamp(a.x, -10.2, 10.2), z: T.MathUtils.clamp(a.z, -41, 1.75) },
      )
    } else if (p.z > 0 && ray.ray.direction.z < 0) target = { x: 0, z: -2 }
  }
  el.onpointercancel = (e) => {
    journey.release(e)
    endDrag()
  }
  let stick = $('stick'), stickPointer = null
  function joystick(e) {
    let b = stick.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2,
      d = Math.max(34, Math.hypot(x, y))
    joy = [x / d, y / d]
    const travel = Math.min(32, (b.width - $('knob').offsetWidth) / 2)
    $('knob').style.transform = 'translate(' + joy[0] * travel + 'px,' + joy[1] * travel + 'px)'
  }
  stick.onpointerdown = (e) => {
    if (stickPointer !== null) return
    stickPointer = e.pointerId
    stopAuto()
    target = null
    stick.setPointerCapture(e.pointerId)
    joystick(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) joystick(e)
  }
  stick.onlostpointercapture = (e) => {
    if (e.pointerId !== stickPointer) return
    stickPointer = null
    joy = [0, 0]
    $('knob').style.transform = ''
  }

  const loop = new GameLoop(tick)
  function tick(now) {
    if (look.locked() && !canLook()) look.release()
    if (motion?.active && document.querySelector('dialog[open]')) motion.frame(null)
    if (motion?.dialog.open) {
      last = now
      return
    }
    if (timePanel.open) {
      last = now
      if (previewTime) {
        renderShop(scene, journey.active ? cam : streetCam || cam)
        previewTime = false
      }
      return
    }
    if (hello.dialog.open) {
      if (now - last >= 32) {
        renderShop(scene, hello.view(p, Math.min(0.05, (now - last) / 1000)))
        last = now
      }
      return
    }
    if (mapPanel.open || labels.dialog.open || $('about').open || $('help').open) {
      last = now
      return
    }
    // Limit idle pedestrian animation without slowing movement or interaction.
    if (
      !rig.busy &&
      !register.active &&
      !journey.active &&
      !target &&
      !journey.walking &&
      !auto &&
      !drag &&
      !Object.values(keys).some(Boolean) &&
      !joy[0] &&
      !joy[1] &&
      now - last < 32
    ) {
      return
    }
    const elapsed = Math.min(0.5, Math.max(0, (now - last) / 1000))
    let dt = Math.min(0.05, elapsed)
    last = now
    let tilt = 0
    if (motion?.active) {
      const walking = !drag && !rig.busy && !auto && !target && !journey.walking && canLook()
      const driving = journey.driving && $('receipt').hidden && !document.querySelector('dialog[open]')
      tilt = motion.frame(driving ? 'drive' : walking ? 'walk' : null, dt, turnPhone)
    }
    clock.value = now * 0.001
    if (!intro.open) {advanceTime(elapsed);cloudTime.value+=dt}
    if (arrival) {
      restButton.hidden=true
      streetSound(null)
      tube.frame(dt, cam.aspect, renderShop)
      if (!tube.active) {
        p.set(arrival.x,1.61,arrival.z+3.2)
        yaw = Math.PI
        pitch = orbit = 0
        arrival = null
        tubeButton.hidden = true
        document.body.classList.remove('onTube')
        revision++
      }
      return
    }
    const footButton = $('homeOnFoot')
    footButton.hidden = !!(intro.open||flat.active||journey.active||register.active||bus.riding||rig.kind||rig.busy||carried.length||bag.length||waiting||p.z<1.25||!$('panel').hidden)
    const localButton = $('walkLocal')
    localButton.hidden = footButton.hidden || homeward
    $('exploreWalks').hidden = footButton.hidden || homeward
    const stop = stations.find(s=>Math.hypot(s.x-p.x,s.z-1.6-p.z)<3.1)
    tubeButton.hidden = !stop || footButton.hidden || homeward || !!target
    if (!tubeButton.hidden) tubeButton.textContent = 'Tube to ' + stations.find(s=>s!==stop).name + ' · E'
    const localLabel = target?.local ? 'Stop walking · K' : inMews() || p.x < -42 || p.x > 27 ? 'Back to store · K' : 'Walk to Pont Mews · K'
    if (localButton.textContent !== localLabel) localButton.textContent = localLabel
    const footLabel = homeward ? 'Stop walking · N' : 'Walk home · N'
    if (footButton.textContent !== footLabel) footButton.textContent = footLabel
    const listener = flat.active || intro.open || journey.active || bus.riding ? null : p
    hearDoors(listener)
    const inside = p.z < 0.2 && Math.abs(p.x) < 12.3
    acoustics(flat.active ? 0.07 : listener && inside ? 0.2 : register.active ? 0.16 : 0)
    ambience(flat.active ? 'flat' : listener ? (inside ? 'shop' : 'street') : register.active ? 'shop' : null, p, yaw + orbit, Number($('hourSlider').value))
    if (!flat.active) programme(null)
    streetSound(listener,traffic.cars,bus.routes,weather.value.x,yaw+orbit)
    bench = !footButton.hidden && !homeward && !target && !auto && tubeButton.hidden &&
      scene.userData.benches.find(b=>Math.abs(b.x-p.x)<b.length/2+.31 && (p.z-b.z)*b.face>.28 && (p.z-b.z)*b.face<1.68)
    if(seated && (!listener || target || homeward || !tubeButton.hidden)) rest()
    restButton.hidden = !seated && !bench
    if(flat.active) {
      rainfall(0, 1)
      yaw+=dt*1.8*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))
      flat.frame(dt,cam.aspect,yaw,pitch,keys,joy,renderShop)
      return
    }
    const underRoof = Math.abs(p.x) < 9.4 && p.z < 3.3 && p.z > 0
    rainfall(
      intro.open ? 0 : weather.value.x,
      journey.inCabin || bus.riding
        ? 0.87
        : p.z <= 0 && Math.abs(p.x) < 12.2 && p.z > -42.3
          ? 1
          : underRoof
            ? 0.55
            : 0,
    )
    coffeeBar.animate(dt, p)
    if (coffeeBar.open) {
      renderShop(scene, coffeeBar.view)
      return
    }
    if (desk.open || journey.active || register.active) hello.update(cam, p, false)
    if (desk.open) {
      staff(dt,p,true)
      renderShop(scene, desk.view())
      return
    }
    const isOpen = tradingHours(Number($('hourSlider').value))
    if(trading !== isOpen) {
      trading = isOpen
      revision++
    }
    const observer=bus.riding ? bus.route.pose : journey.driving ? journey.vehicle.position : p
    crowd(dt, observer, {services:bus.routes.map(r=>r.pose),seconds:bus.route.elapsed}, traffic.cars, journey.driving ? journey.vehicle : null, trading)
    park(observer,space.moving)
    showShops(dt, observer)
    staff(dt,p,false)
    traffic.step(intro.open?0:dt, bus.riding||journey.active?null:p, journey.active?journey.vehicle:null)
    const walking = !journey.active && !bus.riding && !register.active && !intro.open
    if (!intro.open) bus.step(dt, p, journey.active ? journey.vehicle : null, walking,
      walking && !homeward && !target?.local && !waiting && !rig.busy && !rig.kind && !bag.length && !carried.length && $('panel').hidden)
    if (journey.driving && carried.length && journey.vehicle.position.z > 20) flat.prepare()
    flat.offer(p,journey.atHome,walking && !rig.kind && !rig.busy && !waiting && !$('receipt').open && $('receipt').hidden && $('panel').hidden && (!bag.length || carried.length))
    if (bus.riding) {
      hello.update(cam, p, false)
      streetCam = bus.camera(cam.aspect, yaw, pitch)
      renderShop(scene, streetCam)
      return
    }
    if (doors(dt, p, rig.kind === 'trolley', space.moving, trading)) slidingDoor(listener, 0, -0.115)
    if (seated && Math.hypot(...joy)>.24) rest()
    if (seated) {
      hello.update(cam,p,false)
      streetCam=street(dt,p,yaw,pitch,0,0,0,{seat:seated,aspect:cam.aspect,orbit})
      windows.update(p,space.moving)
      renderShop(scene,streetCam)
      return
    }
    if (journey.active) {
      street(dt, p, yaw, pitch, 0, 0, 0, null)
      if (!journey.driving) nav(p, yaw, 'hidden')
      if (journey.frame(dt, tilt) || weather.value.x + weather.value.y > 0) {
        journey.mirror(r)
        renderShop(scene)
      }
      return
    }
    if (register.active) {
      nav(p, yaw, 'hidden')
      if (register.frame(dt)) {
        renderShop(scene)
        register.overlay()
      }
      return
    }
    const pushing = rig.kind === 'trolley'
    let travel = 0
    if (rig.busy || waiting || !$('panel').hidden) roll()
    if (streetCam && !$('panel').hidden) {
      streetCam = null
      street(0, p, yaw, pitch, 0, 0, 0, null)
    }
    if (rig.arriving) revision++
    if (rig.busy) {
      revision++
    } else if (!waiting && $('panel').hidden) {
      let a = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + joy[0],
        b = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy[1]
      yaw += dt * 1.8 * ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0))
      let dx = a * Math.cos(yaw) - b * Math.sin(yaw),
        dz = -a * Math.sin(yaw) - b * Math.cos(yaw)
      if (pushing && target && !target.path)
        faceDirection(Math.atan2(p.x - target.x, p.z - target.z), dt)
      if (target?.path) {
        const path = target.path
        while (path.length && Math.hypot(path[0].x - p.x, path[0].z - p.z) < 0.012) path.shift()
        if (path.length) {
          dx = path[0].x - p.x
          dz = path[0].z - p.z
          faceDirection(Math.atan2(-dx, -dz), dt)
          pitch = T.MathUtils.damp(pitch, -0.145, 6, dt)
        } else {
          dx = dz = 0
          const desired = target.pitch ?? -0.145
          pitch = T.MathUtils.damp(pitch, desired, 9, dt)
          if (
            target.face === undefined ||
            (faceDirection(target.face, dt) && Math.abs(pitch - desired) < 0.012)
          )
            target = null
        }
      } else if (target) {
        dx = target.x - p.x
        dz = target.z - p.z
        if (Math.hypot(dx, dz) < 0.09) {
          target = null
          dx = dz = 0
        }
      }
      let ox = p.x,
        oz = p.z
      if (auto) {
        let routeX = p.z < -19.08 && Math.abs(p.x) > 0.34
        dx = routeX ? -p.x : -p.x * 0.95
        dz = routeX ? -20.36 - p.z : p.z > -18.99 && Math.abs(p.x) > 1.09 ? -1 : 2
        if (!routeX && Math.abs(p.x) > 1.09 && p.z > -19.08) {
          dx = 0
          dz = p.z > -18.99 ? -1 : -0.25
        }
        if (Math.abs(p.x) > 1.09 && p.z >= -18.99 && p.z < -1.1) {
          let lane = Math.abs(p.x) > 8.1 ? Math.sign(p.x) * 9.1 : 0
          let row = [-3.49, -7.97, -11.85, -16.1].find((z) => Math.abs(p.z - z) < 0.89)
          if (row !== undefined) {
            dx = -p.x
            dz = row - p.z
          } else if (lane) {
            dx = lane - p.x
            dz = 1
          } else {
            dx = 0
            dz = 1
          }
        }
        if (p.z >= -1.1 && Math.abs(p.x) > 0.85) {
          dx = -p.x
          dz = -1.02 - p.z
        }
        // Pass slow shoppers in the centre aisle. Hold the selected side
        // until the family is behind us, then rejoin the entrance line.
        if (Math.abs(p.x) <= 1.09 && p.z > -19 && p.z < -1.55) {
          const near = space.moving.filter(b => b.z > p.z-.65 && b.z < p.z+1.65 && Math.abs(b.x)<1.65)
          const gap = x => near.every(b => Math.abs(b.x-x) > b.r+.33)
            && space.open(x,p.z) && space.open(x,p.z+.65)
          if (gap(0)) exitLane = 0
          else if (!exitLane || !gap(exitLane)) {
            exitLane = [-.86,.86,-.55,.55].find(gap) ?? exitLane
          }
          if (exitLane) {
            dx = (exitLane-p.x)*3
            dz = Math.max(.55,2-Math.abs(dx))
          }
        } else exitLane = 0
        let angle = Math.atan2(-dx, -dz)
        yaw += Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw)) * Math.min(1, dt * 4.8)
        pitch = T.MathUtils.damp(pitch, -0.06, 5, dt)
      }
      if (journey.walking) {
        target = null
        ;[dx, dz] = journey.walk(p)
        let angle = journey.walking ? Math.atan2(-dx, -dz) : Math.PI
        yaw += Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw)) * Math.min(1, dt * 6)
        pitch = T.MathUtils.damp(pitch, -0.18, 5, dt)
        if (!journey.walking) {
          yaw = Math.PI
          pitch = -0.21
        }
      }
      const sprint =
        (keys.ShiftLeft || keys.ShiftRight || Math.hypot(...joy) > 0.97) &&
        Math.hypot(dx, dz) > 0.1 &&
        !auto &&
        !journey.walking
      run = T.MathUtils.damp(run, sprint ? 1 : 0, sprint ? 7 : 12, dt)
      const pace = 1.8 + run * (pushing ? 1.1 : carried.length ? 1.55 : rig.kind ? 1.95 : 2.6)
      let step = (dt * pace) / Math.max(target ? 0.16 : 1, Math.hypot(dx, dz))
      if (target) step = Math.min(1, step)
      space.move(p, dx * step, dz * step)
      if (target) {
        const blocked =
          Math.hypot(p.x - ox, p.z - oz) < 0.2 * step * Math.hypot(dx, dz) && Math.hypot(dx, dz) > 0.012
        target.wait = blocked ? (target.wait || 0) + dt : 0
        if (target.path?.length && target.wait > 0.3 && !target.detour) {
          const goal = target.path.at(-1),
            path = findPath(p, goal, space.available, !!target.street)
          if (path.length && Math.hypot(path.at(-1).x - goal.x, path.at(-1).z - goal.z) < 0.12) {
            target.path = path
            target.wait = 0
          }
          target.detour = true
        }
        if (!blocked) target.detour = false
        if (target.wait > (target.street ? 6 : 2)) {
          if (target.street) stopAuto()
          target = null
          note('Choose another spot')
        }
      }
      travel = Math.hypot(p.x - ox, p.z - oz)
      journey.checkProgress(travel, dt, space.available)
      onFoot(travel, dt)
      if (travel < 0.0001) run = 0
      if (travel > 0.001 && drag?.orbit === undefined)
        orbit = T.MathUtils.damp(Math.atan2(Math.sin(orbit), Math.cos(orbit)), 0, 8, dt)
      $('switchView').setAttribute('aria-pressed', String(!!chase()))
      if (pushing) rolling.move(p, yaw, dt, travel)
      turnFollow = Math.max(0, turnFollow - dt)
      zoom = T.MathUtils.damp(zoom, zoomGoal, 13, dt)
      streetCam = street(
        dt,
        p,
        yaw,
        pitch,
        p.x - ox,
        p.z - oz,
        carried.length,
        chase()
          ? {
              zoom,
              orbit,
              contents: rig.stored,
              small: rig.kind === 'basket',
              handle: pushing ? rig.bin.localToWorld(new T.Vector3(0, 0.046, 0.495)) : null,
              cart: pushing ? rolling.heading : null,
              aspect: cam.aspect,
              phase: walkPhase,
              stride,
              effort,
              tracking: !!drag?.moved || turnFollow > 0,
            }
          : null,
      )
      revision++ // Animated shoppers remain visible in first person.
      p.y = 1.61 + stride * (0.012 + 0.012 * run) * Math.sin(2 * walkPhase - 0.82)
      cam.rotation.set(pitch, yaw, 0, 'YXZ')
      cam.updateMatrixWorld()
      if (animateCases(p, dt, slidingDoor, yaw)) revision++
      windows.update(p, space.moving)
      roll(pushing ? travel / Math.max(dt, 0.001) : 0, p.z > 0.2)
      let state = [p.x, p.z, yaw, pitch, revision].join(',')
      $('roam').hidden = p.z <= 2.32 || !!bag.length || !!carried.length || !$('panel').hidden
      if (homeward && (flat.prompt || (!auto && !target))) stopAuto()
      homeButton.hidden = !carried.length || homeward || flat.prompt
      nav(p, yaw, p.z > 1.25 ? (homeward || flat.prompt ? 'foot' : carried.length ? 'boot' : 'street') : 'hidden', target?.street ? target.path : null, target?.local)
      const indoors = p.z <= 1.25 && $('panel').hidden && $('receipt').hidden
      document.body.classList.toggle('shopping', indoors)
      floorMap.update(indoors, p, yaw, target)
      if (previous === state) return
      offer()
      previous = state
      delete $('place').dataset.heading
      $('place').textContent = district()
      if (!trading && Math.abs(p.x)<6 && p.z>0 && p.z<9) $('place').textContent='Closed · Opens 07:00'
      if (guide && bag.length) {
        const ang = Math.atan2(-p.x, p.z + 20.54) + yaw
        $('place').dataset.heading = ''
        $('place').style.setProperty('--turn', Math.round((ang * 4) / Math.PI) * 45 + 'deg')
        $('place').textContent =
          'Checkout · ' +
          Math.round(Math.hypot(p.x, p.z + 20.54)) +
          ' m'
      }
      if (carried.length) {
        $('place').textContent = outside
          ? 'Outside · ' + carried.length + (carried.length === 1 ? ' bag' : ' bags')
          : 'Exit · ' + Math.ceil(Math.hypot(p.x, p.z - 1.25)) + ' m'
      }
      if (homeward) {
        if (carried.length) $('route').textContent = 'Stop walking'
        if (p.z > 1.25) $('place').textContent = 'Flat 18 · ' + Math.ceil(Math.hypot(p.x - flatDoor.x, p.z - flatDoor.z)) + ' m'
      } else if (outside) {
        journey.hud()
      }
      if (flat.prompt) $('place').textContent = 'Flat 18'
    document.body.classList.toggle('chaseView', !!streetCam)
    const deskNearby = atCafe() ? "cafe" : atDesk(), tillNearby = near()
    const browsing = !rig.busy && !carried.length && !waiting && p.z < -1
    focus = deskNearby || tillNearby || browsing
      ? prompts.update(p, streetCam || cam, deskNearby || tillNearby ? null : pick(), deskNearby, tillNearby)
      : prompts.hide()
    } else {
      focus = prompts.hide()
      if (previous === 'basket' + revision) return
      previous = 'basket' + revision
    }
    if (pushing) {
      if (rolling.heading === undefined) rolling.move(p, yaw, dt, 0)
      if (!$('panel').hidden) cam.rotation.set(-0.75, rolling.heading, 0, 'YXZ')
      else if (!rig.busy) cam.rotation.set(pitch, yaw, 0, 'YXZ')
      else {
        const turn = rig.glance
        const offset = Math.atan2(Math.sin(rolling.heading - yaw), Math.cos(rolling.heading - yaw))
        cam.rotation.set(pitch + (-0.72 - pitch) * turn, yaw + offset * turn, 0, 'YXZ')
      }
      cam.updateMatrixWorld()
    }
    // Lean in for items at the back of a deep shelf, then return to the same spot.
    const lean = rig.step
    p.add(lean)
    cam.updateMatrixWorld()
    renderShop(scene, ($('panel').hidden && streetCam) || cam)
    r.shadowMap.autoUpdate = false
    hello.update(
      streetCam || cam,
      p,
      !intro.open &&
        !carried.length &&
        !waiting &&
        !rig.busy &&
        $('panel').hidden &&
        !$('storeMap').classList.contains('expanded'),
    )
    if (intro.open) {
      const start = $('startShop'),
        drive = $('startDrive')
      if (r.getContext().isContextLost()) {
        lost()
        return false
      }
      r.domElement.removeEventListener('webglcontextlost', lost)
      // The originals of the textures are gone by now, so a new graphics context needs a fresh start.
      r.domElement.addEventListener('webglcontextrestored', () => location.reload())
      intro.ready()
      function launch(driving) {
        intro.close()
        intro.remove()
        fx('ok')
        bus.route.startJourney(driving)
        if (driving) freeDrive()
        else if (matchMedia('(pointer:coarse)').matches) note('Left stick to move · Swipe right side to look')
        else {
          note('Move mouse to look · Esc for cursor · Q to resume')
          look.start()
        }
        last = now
        revision++
        loop.start()
      }
      start.onclick = () => launch(false)
      drive.onclick = () => launch(true)
      return false
    }
    if (streetCam && $('panel').hidden) return
    if (carried.length) rig.carry(carried, walkPhase, !$('receipt').hidden ? 0.6 : 0)
    else if (rig.kind || stride > 0.01)
      rig.draw(dt, bag, true, rig.busy ? 0 : stride, !$('panel').hidden, walkPhase, effort)
    p.sub(lean)
  }
  await intro.rendering()
  document.body.prepend(r.domElement)
  return loop
}

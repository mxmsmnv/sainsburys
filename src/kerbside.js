import * as T from 'three'
import bike from 'remixicon/icons/Map/riding-line.svg'
import { fit, number, plates } from './motors.js'
import { cycleTrack, parkedCars } from './traffic.js'

// One continuous ribbon. The paint sits below zebra stripes and above the asphalt.
function gardenLane(scene) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 2048
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#30766b'
  ctx.fillRect(0, 0, 128, 2048)
  ctx.fillStyle = '#efefe4'
  ctx.fillRect(119, 0, 9, 2048)
  ctx.fill(new Path2D('M64 52L100 134H72V194H56V134H28Z'))
  ctx.translate(9, 218)
  ctx.scale(4.6, 6)
  const svg = new DOMParser().parseFromString(bike, 'image/svg+xml')
  ctx.fill(new Path2D(svg.querySelector('path').getAttribute('d')))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  const positions = [],
    uv = [],
    index = []
  const count = Math.ceil(cycleTrack.length / 0.22)
  for (let i = 0; i <= count; i++) {
    const { x, z, dx, dz } = cycleTrack.pose((cycleTrack.length * i) / count)
    for (const side of [1, -1]) {
      positions.push(x + side * dz * 0.59, 0.004, z - side * dx * 0.59)
      uv.push(side === 1 ? 0 : 1, (8 * i) / count + 0.52)
    }
    const a = 2 * i
    if (i) index.push(a - 2, a - 1, a, a, a - 1, a + 1)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  const lane = new T.Mesh(geometry, new T.MeshStandardMaterial({ map, roughness: 0.97 }))
  lane.receiveShadow = true
  scene.add(lane)
}

export function kerbside({ scene, contact, box, solid, sign, cyl }) {
  gardenLane(scene)
  function bays(x, z, count, length, alongX) {
    function line(u, v, w, d) {
      if (alongX) box(x + u, 0.009, z + v, w, 0.007, d, 0xfff9e8)
      else box(x + v, 0.009, z + u, d, 0.007, w, 0xfff9e8)
    }
    for (let i = 0; i <= count; i++) {
      line(i * length, 0, 0.08, 2.22)
      if (i === count) break
      for (let j = 0; j < 6; j++)
        line(((i * 6 + j + 0.5) * length) / 6, (alongX ? 1 : Math.sign(x)) * 1.11, 0.61, 0.08)
    }
  }
  bays(-23, 73.25, 5, 6, true)
  for (const x of [-31.3, 16.3]) bays(x, 52.875, 2, 5.45, false)
  // Permit signs at the planter edge leave the full pavement route clear.
  for (const x of [-21, 5]) {
    cyl(x, 1.32, 70.95, 0.062, 2.52, 0x43484f)
    solid(x, 70.95, 0.08, 0.08)
    box(x, 2.36, 70.95, 0.44, 0.62, 0.054, 0xe9eaec)
    sign('P', x, 2.47, 70.981, 0.34, 0.32, '#11508e')
    sign('Residents', x, 2.19, 70.981, 0.405, 0.11, '#f8f6ef', '#14191f')
  }
  for (const { x, z, dx, dz, model, color, plate, l, w } of parkedCars) {
    const body = new T.Group()
    fit(model, { body }, color)
    const [, low, nose, high, tail] = plates[model]
    const front = number(plate, '#f4f4ee'),
      back = number(plate, '#f3bd1b')
    front.position.set(0, low, nose)
    front.rotation.y = Math.PI
    back.position.set(0, high, tail)
    body.add(front, back)
    body.position.set(x, 0, z)
    body.rotation.y = Math.atan2(-dx, -dz)
    scene.add(body)
    solid(x, z, 2 * (dx ? l : w), 2 * (dx ? w : l))
    contact(x, 0.016, z, dx ? 2.86 * l : 3.5, dx ? 3.5 : 2.86 * l)
  }
}

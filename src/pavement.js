import * as T from 'three'
import { scooter } from './bike.js'
import { gripBar, reach } from './avatar.js'
import { helmet } from './figures.js'

export function scooterRide(actor, colour) {
  const { root, model, bones } = actor
  scooter(root, colour, true)
  const lid = helmet(colour)
  lid.position.set(0,.137,.022)
  bones.head.add(lid)
  model.position.y = .142
  return distance => {
    bones.spine.rotateX(.14)
    bones.head.rotateX(-.11)
    root.updateMatrixWorld(true)
    for (const s of [-1,1]) {
      const i = s < 0 ? 0 : 1
      const leg = actor.legs[i]
      const q = leg[2].getWorldQuaternion(new T.Quaternion())
      reach(...leg, actor.world(s*.038,.254,s*.122),actor.dir(s*.26,0,-1))
      leg[2].quaternion.copy(leg[2].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q))
      const wrist = actor.arm(s,actor.world(.19*s,1.185,-.25))
      const { middle, fingers } = actor.hands[i]
      gripBar(wrist,middle,fingers,actor.world(.19*s,1.15,-.288),actor.dir,s)
    }
    root.rotation.z = .012*Math.sin(distance*1.35)
  }
}

// A carrycot on a sprung chassis. The hood stands at the far end, so the baby faces whoever pushes.
const PUSH = [0.175, 1.035, -0.335]
export function pram(actor, colour) {
  const { root } = actor
  const V = (...v) => new T.Vector3(...v)
  const fabric = new T.MeshStandardMaterial({ color: colour, roughness: 0.86, side: T.DoubleSide })
  const trim = new T.MeshStandardMaterial({ color: new T.Color(colour).multiplyScalar(0.62), roughness: 0.8, side: T.DoubleSide })
  const lining = new T.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.95, side: T.DoubleSide })
  const rubber = new T.MeshStandardMaterial({ color: 0x24282a, roughness: 0.85 })
  const metal = new T.MeshStandardMaterial({ color: 0xc4c9cb, metalness: 0.75, roughness: 0.3 })
  const leather = new T.MeshStandardMaterial({ color: 0x5f3b25, roughness: 0.6 })
  const skin = new T.MeshStandardMaterial({ color: 0xe0ab8c, roughness: 0.7 })
  const wheels = []
  function add(shape, material, x = 0, y = 0, z = 0, parent = root) {
    const part = new T.Mesh(shape, material)
    part.position.set(x, y, z)
    part.castShadow = true
    parent.add(part)
    return part
  }
  const tube = (points, r, material, steps = 28) =>
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => V(...p))), steps, r, 8), material)
  const middle = -0.79
  // The cot is a rounded box: straight sides, full corners and a shallow belly.
  const around = (t, w, l) => {
    const c = Math.cos(t),
      s = Math.sin(t)
    return [Math.sign(c) * Math.abs(c) ** 0.55 * w, Math.sign(s) * Math.abs(s) ** 0.62 * l]
  }
  function shell(rows, material) {
    const position = [],
      index = [],
      n = 40
    rows.forEach(([w, y, l], j) => {
      for (let i = 0; i <= n; i++) {
        const [x, z] = around((i / n) * Math.PI * 2, w, l)
        position.push(x, y, z + middle)
        if (j && i < n) {
          const a = (j - 1) * (n + 1) + i
          index.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2)
        }
      }
    })
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setIndex(index)
    g.computeVertexNormals()
    return add(g, material)
  }
  shell([[0.001, 0.535, 0.001], [0.13, 0.535, 0.27], [0.19, 0.555, 0.345], [0.222, 0.61, 0.385], [0.235, 0.7, 0.4], [0.238, 0.78, 0.405]], fabric)
  shell([[0.238, 0.772, 0.405], [0.246, 0.776, 0.413], [0.247, 0.79, 0.414], [0.238, 0.799, 0.405], [0.228, 0.79, 0.395]], trim)
  shell([[0.228, 0.79, 0.395], [0.22, 0.7, 0.385], [0.001, 0.7, 0.001]], lining)
  // Quilt folded back below the baby's chin.
  shell([[0.224, 0.755, 0.39], [0.2, 0.788, 0.36], [0.12, 0.812, 0.25], [0.001, 0.82, 0.001]], fabric).scale.set(1, 1, 0.68)
  root.children.at(-1).position.z = middle * 0.32 + 0.12
  const pillow = add(new T.SphereGeometry(1, 20, 12), lining, 0, 0.75, middle - 0.24)
  pillow.scale.set(0.15, 0.045, 0.1)
  const baby = add(new T.SphereGeometry(0.062, 20, 16), skin, 0, 0.822, middle - 0.215)
  baby.scale.set(0.92, 1, 1.04)
  const bonnet = add(new T.SphereGeometry(0.068, 20, 14, 0, Math.PI * 2, 0, 1.75), lining, 0, 0.824, middle - 0.224)
  bonnet.rotation.x = -0.95
  add(new T.SphereGeometry(0.008, 8, 6), skin, 0, 0.826, middle - 0.15)
  for (const s of [-1, 1]) add(new T.SphereGeometry(0.005, 8, 6), rubber, s * 0.022, 0.842, middle - 0.158)
  // Folding hood: four hoops fanned from a pivot on each side, with fabric between them.
  const hoops = 13,
    arc = 20,
    position = [],
    index = []
  for (let j = 0; j <= hoops; j++)
    for (let i = 0; i <= arc; i++) {
      const lean = -1.5 + (j / hoops) * 1.72,
        a = (i / arc) * Math.PI
      const sag = 1 - 0.022 * Math.abs(Math.sin((j / hoops) * Math.PI * 4))
      const up = Math.sin(a) ** 0.72 * 0.37 * sag
      position.push(Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6 * 0.242, 0.79 + up * Math.cos(lean), middle - 0.04 + up * Math.sin(lean))
      if (j < hoops && i < arc) {
        const k = j * (arc + 1) + i
        index.push(k, k + 1, k + arc + 1, k + 1, k + arc + 2, k + arc + 1)
      }
    }
  const hood = new T.BufferGeometry()
  hood.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  hood.setIndex(index)
  hood.computeVertexNormals()
  add(hood, fabric)
  const edge = []
  for (let i = 0; i <= arc; i++) edge.push(position.slice((hoops * (arc + 1) + i) * 3, (hoops * (arc + 1) + i) * 3 + 3))
  tube(edge, 0.009, trim, 40)
  const tyre = new T.TorusGeometry(0.118, 0.017, 10, 32).rotateY(Math.PI / 2)
  const rim = new T.TorusGeometry(0.101, 0.006, 8, 32).rotateY(Math.PI / 2)
  const spokes = new T.CylinderGeometry(0.0025, 0.0025, 0.2, 5)
  const hub = new T.CylinderGeometry(0.018, 0.018, 0.044, 14).rotateZ(Math.PI / 2)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const wheel = new T.Group()
      wheel.position.set(s * 0.268, 0.137, middle + t * 0.3)
      root.add(wheel)
      add(tyre, rubber, 0, 0, 0, wheel)
      add(rim, metal, 0, 0, 0, wheel)
      add(hub, metal, 0, 0, 0, wheel)
      for (let i = 0; i < 5; i++) add(spokes, metal, 0, 0, 0, wheel).rotation.x = (i / 5) * Math.PI
      wheels.push(wheel)
    }
    // Crossed legs, then one tube that sweeps up from the far axle to the handlebar.
    tube([[s * 0.245, 0.137, middle + 0.3], [s * 0.238, 0.36, middle + 0.02], [s * 0.236, 0.53, middle - 0.2]], 0.0105, metal)
    tube([[s * 0.245, 0.137, middle - 0.3], [s * 0.24, 0.37, middle - 0.02], [s * 0.24, 0.62, middle + 0.24], [s * 0.236, 0.87, -0.405], [s * 0.222, 0.995, -0.348], [s * 0.2, PUSH[1], PUSH[2]]], 0.0115, metal, 40)
  }
  for (const t of [-1, 1]) add(new T.CylinderGeometry(0.008, 0.008, 0.52, 10).rotateZ(Math.PI / 2), metal, 0, 0.137, middle + t * 0.3)
  add(new T.CapsuleGeometry(0.0155, 0.405, 6, 16).rotateZ(Math.PI / 2), leather, 0, PUSH[1], PUSH[2])
  // Shopping tray slung between the axles.
  shell([[0.001, 0.215, 0.001], [0.17, 0.215, 0.23], [0.195, 0.235, 0.25], [0.205, 0.33, 0.265], [0.198, 0.33, 0.258], [0.188, 0.24, 0.243]], trim)
  return (distance) => {
    for (const wheel of wheels) wheel.rotation.x = -distance / 0.135
    root.updateMatrixWorld(true)
    for (const s of [-1, 1]) {
      const i = s < 0 ? 0 : 1
      const wrist = actor.arm(s, actor.world(PUSH[0] * s, PUSH[1] + 0.04, PUSH[2] + 0.062))
      const { middle: knuckle, fingers } = actor.hands[i]
      gripBar(wrist, knuckle, fingers, actor.world(PUSH[0] * s, PUSH[1], PUSH[2]), actor.dir, s)
    }
  }
}

export function elder(actor) {
  const mesh=actor.model.getObjectByProperty('isSkinnedMesh',true)
  const i=mesh.material.length>2?2:1
  const hair=mesh.material[i].clone()
  mesh.material[i]=hair
  hair.onBeforeCompile=shader=>{
    shader.vertexShader='varying float hairline;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n hairline=position.y;')
    shader.fragmentShader='varying float hairline;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29)+.57*diffuseColor.rgb,${i===2?'1.':'smoothstep(1.63,1.71,hairline)'});`)
  }
  const stick=new T.Mesh(new T.CylinderGeometry(.014,.018,.86,9),new T.MeshStandardMaterial({color:0x623a22}))
  actor.root.add(stick)
  return distance=>{
    actor.bones.spine.rotateX(.105)
    const step=Math.sin(distance*4.62)
    stick.position.set(.329,.437+.038*Math.max(0,step),-.16+.094*Math.cos(distance*4.62))
    stick.rotation.x=.18*step
    const top=actor.world(.329,stick.position.y+.4,stick.position.z+.43*Math.sin(stick.rotation.x))
    actor.arm(1,top.clone().add(actor.dir(.01,.075,.055)),actor.dir(-.25,-1,0),actor.dir(-.05,-.55,-1))
    // Bring the closed hand on to the handle.
    const miss=top.sub(actor.fist(1,.8).at)
    stick.position.add(miss.negate().applyQuaternion(actor.root.quaternion.clone().invert()))
  }
}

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

export function pram(actor, colour) {
  const { root } = actor
  const fabric = new T.MeshStandardMaterial({color:colour})
  const frame = new T.MeshStandardMaterial({color:0x283338})
  const metal = new T.MeshStandardMaterial({color:0xb9bfc2})
  const wheels=[]
  function add(shape, material, x,y,z) {
    const part = new T.Mesh(shape,material)
    part.position.set(x,y,z)
    root.add(part)
    return part
  }
  const wheel = new T.TorusGeometry(.106,.024,8,20)
  for (const s of [-1,1]) {
    for (const t of [-1,1]) {
      const x=s*.265, z=-.75+.31*t
      const tyre=add(wheel,frame,x,.13,z)
      tyre.rotation.y=Math.PI/2
      const hub=new T.Mesh(new T.CircleGeometry(.093,16),metal)
      hub.material.side=T.DoubleSide
      tyre.add(hub)
      for(let i=0;i<3;i++){
        const spoke=new T.Mesh(new T.BoxGeometry(.18,.014,.014),frame)
        spoke.rotation.z=i*Math.PI/3
        tyre.add(spoke)
      }
      wheels.push(tyre)
      add(new T.BoxGeometry(.03,.82,.029),metal,x*.91,.414,-.75).rotation.x=-t*.84
    }
    add(new T.BoxGeometry(.026,.59,.026),frame,s*.234,.834,-.5).rotation.x=.666
  }
  add(new T.BoxGeometry(.51,.04,.042),frame,0,1.056,-.32)
  add(new T.BoxGeometry(.48,.15,.56),frame,0,.35,-.75)
  add(new T.BoxGeometry(.51,.223,.798),fabric,0,.69,-.76)
  add(new T.BoxGeometry(.48,.041,.77),new T.MeshStandardMaterial({color:0xeee2cf}),0,.814,-.76)
  fabric.side=T.DoubleSide
  add(new T.SphereGeometry(1,20,8,0,Math.PI,0,Math.PI/2),fabric,0,.8,-.74).scale.set(.26,.296,.412)
  return distance=>{
    for(const wheel of wheels) wheel.rotation.z=-distance/.13
    for(const s of [-1,1]) actor.hold(s,actor.world(.19*s,1.056,-.32))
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
    actor.arm(1,actor.world(.329,stick.position.y+.424,stick.position.z+.43*Math.sin(stick.rotation.x)))
  }
}

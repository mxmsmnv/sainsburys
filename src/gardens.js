import * as T from 'three'
import { duckFlock } from './ducks.js'
import { person } from './people.js'
import { fountain } from './fountain.js'
import { cafeGuests } from './cafeGuests.js'
import { climate, weather } from './seasons.js'

function racket() {
  const g=new T.Group()
  const handle=new T.MeshBasicMaterial({color:0xf57a23})
  const strings=new T.MeshBasicMaterial({color:0xefeee6})
  function part(shape,mat,y,z=0) {
    const o=new T.Mesh(shape,mat)
    o.position.set(0,y,z)
    g.add(o)
    return o
  }
  part(new T.CylinderGeometry(.008,.015,.32,8),handle,.14)
  part(new T.TorusGeometry(.117,.01,6,24),handle,.415).rotation.y=Math.PI/2
  for(let j=-4;j<=4;j++) {
    const d=j*.024, w=2*Math.sqrt(.117**2-d*d)
    part(new T.BoxGeometry(.003,w,.003),strings,.415,d)
    part(new T.BoxGeometry(.003,.003,w),strings,.415+d)
  }
  return g
}

function rally(scene,asset,cx,z,teens) {
  const names=teens?['Asian_F_3_Casual','Asian_M_3_Casual']:['Female_Child_02','Male_Child_01']
  const group=new T.Group()
  group.name=teens?'Teen rally':'Children playing'
  scene.add(group)
  const half=teens?2.26:2.54
  const players=names.map((name,i)=>{
    const actor=person(group,asset,name,{scale:teens ? .91:.96})
    const side=i?1:-1
    actor.root.rotation.y=side*Math.PI/2
    const bat=racket()
    group.add(bat)
    return {actor,side,bat}
  })
  const ball=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial())
  const shuttle=new T.Mesh(new T.ConeGeometry(.053,.087,12),new T.MeshStandardMaterial({color:0xfffbe9}))
  group.add(ball,shuttle)
  return (time,p,moving)=>{
    const season=climate.value.w
    const snow=season===3||weather.value.y>.35
    const badminton=!snow && (teens?season!==2:season===0)
    group.visible=climate.value.x>.18 && weather.value.x<.68 && Math.hypot(p.x-cx,p.z-z)<37
    if(!group.visible) return
    group.userData.game=snow?'Snowballs':badminton?'Badminton':'Catch'
    const phase=time/(badminton?1.15:snow ? .97:1.34)
    const u=phase%1, direction=Math.floor(phase)%2===0?1:-1
    const height=teens?1.24:.94
    const arc=badminton?1.84:snow ? .69:1.33
    const y=height+(badminton ? .415:0)+4*arc*u*(1-u)
    const lateral=.31*Math.sin(phase*1.42)
    ball.material.color.setHex(snow?0xe8f6ff:badminton?0xffbf37:0xed5823)
    ball.scale.setScalar(snow ? .073:badminton ? .036:.121)
    ball.position.set(cx+direction*(2*u-1)*(half-.43),.105+y,z+lateral)
    shuttle.visible=badminton
    shuttle.position.copy(ball.position)
    shuttle.rotation.z=Math.atan2(2*direction*(half-.43),4*arc*(2*u-1))
    shuttle.translateY(.052)
    for(const {actor,side,bat} of players){
      const progress=side===direction?u:1-u
      const swing=Math.pow(progress,5)
      const pos=actor.root.position
      pos.set(cx+side*half,.106,z+lateral+side*(badminton ? .27 : 0))
      moving.push({x:pos.x,z:pos.z,r:teens ? .28:.215})
      actor.pose(.016,time*.34,.24,-side*.13)
      actor.bones.head.rotateX(-.29*Math.sin(Math.PI*u))
      const goal=new T.Vector3(pos.x-side*(.28+.15*swing),.105+height-.31*(1-swing),z+lateral-(badminton ? 0 : side*.1))
      actor.arm(1,goal,actor.dir(-1,0,0),actor.dir(-.1,.12,-1))
      bat.visible=badminton
      if(badminton) {
        // The handle runs through the fist, along the knuckles.
        const {at,axis}=actor.fist(1)
        bat.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
        bat.position.copy(at).addScaledVector(axis,-.05)
      } else actor.arm(-1,goal.clone().add(new T.Vector3(0,0,side*.2)),actor.dir(1,0,0),actor.dir(.1,.12,-1))
    }
  }
}

export function gardens(scene,asset) {
  const updates=[fountain(scene),rally(scene,asset,-63,97,false),rally(scene,asset,-51.8,89,true),duckFlock(scene),cafeGuests(scene,asset),...(scene.userData.fountains || [])]
  return (p,moving)=>{
    for(const update of updates) update(weather.value.z,p,moving)
  }
}

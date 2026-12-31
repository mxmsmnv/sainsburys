import * as T from 'three'
import { phaseAt } from './traffic.js'

export function signals({scene,box,cyl,solid,light}) {
  const dark=0x222933
  const lens=new T.CircleGeometry(.106,16)
  const lamps=[]
  for(const east of [true,false]) {
    const centre=east?20:-35, s=east?1:-1
    function post(x,z,a,side=false,ped=false) {
      cyl(x,1.56,z,.095,3.1,dark)
      cyl(x,.32,z,.16,.62,dark)
      solid(x,z,.15,.15,3.45)
      box(x,2.86,z,.41,.99,.25,dark,a)
      function bulb(y,angle,kind,colour) {
        const mat=light(colour)
        const mesh=new T.Mesh(lens,mat)
        mesh.position.set(x+.14*Math.sin(angle),y,z+.14*Math.cos(angle))
        mesh.rotation.y=angle
        scene.add(mesh)
        lamps.push({mat,east,side,kind,colour})
      }
      ;[0xff3125,0xffac08,0x20fd87].forEach((colour,i)=>{
        const y=3.15-.29*i
        bulb(y,a,['red','amber','green'][i],colour)
        box(x+.17*Math.sin(a),y+.118,z+.17*Math.cos(a),.28,.026,.21,dark,a)
      })
      if(ped) {
        const angle=x>centre?-Math.PI/2:Math.PI/2
        box(x,1.76,z,.29,.57,.25,dark,angle)
        bulb(1.89,angle,'stop',0xff382a)
        bulb(1.64,angle,'walk',0x17f487)
      }
    }
    for(const d of [-1,1]) {
      const a=d>0?Math.PI:0
      post(centre+d*5.69,65-1.68*d,a,false,true)
      post(centre+d*5.82,d<0?82.44:70.56,a)
      for(const line of [65-2*d,d>0?71.5:83])
        box(centre+2.5*d,.023,line,4.48,.01,.19,0xfff9e8)
    }
    post(centre-s*6.54,s<0?82.44:70.66,-s*Math.PI/2,true)
    box(centre-s*5.65,.023,77-s*2.5,.19,.01,4.5,0xfff9e8)
  }
  scene.userData.signals=seconds=>{
    const phases=[phaseAt(seconds,false),phaseAt(seconds,true)]
    for(const {mat,east,side,kind,colour} of lamps) {
      const p=phases[Number(east)], state=side?p.side:p.main
      const on=kind==='walk'?p.walk:kind==='stop'?!p.walk:state===kind || (state==='ready'&&kind!=='green')
      mat.color.setHex(colour).multiplyScalar(on?1:.045)
    }
  }
  scene.userData.signals(0)
}

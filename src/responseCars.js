import * as T from 'three'

// Local -Z is the bonnet. Keep the reflective panels off the windows.
export function responseCar(body, ambulance, texture) {
  const paint=new T.MeshStandardMaterial({color:ambulance?0xe7f254:0xf6f7f5})
  const navy=new T.MeshStandardMaterial({color:ambulance?0x087342:0x12509b})
  const hiVis=new T.MeshStandardMaterial({color:0xe4fc3a})
  const led=[0,1].map(()=>new T.MeshBasicMaterial({color:0x155bfd}))
  if(ambulance) for(const part of body.children) {
    if(part.userData.finish!=='streetbody') continue
    const applyPaint=part.material.onBeforeCompile
    part.material.customProgramCacheKey=()=> 'ambulance-livery'
    part.material.onBeforeCompile=shader=>{
      applyPaint(shader)
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        float bodyPanel=smoothstep(.003,.024,diffuseColor.b-diffuseColor.r);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.87,.12)*(.65+1.5*diffuseColor.b),bodyPanel);
      `)
    }
  }
  const top=new T.Box3().setFromObject(body).max.y
  function block(x,y,z,w,h,d,m) {
    const part=new T.Mesh(new T.BoxGeometry(w,h,d),m)
    part.position.set(x,y,z)
    body.add(part)
    return part
  }
  const roof=ambulance?2.21:top
  if(ambulance){
    block(0,1.43,.84,1.91,1.56,2.68,paint)
    block(0,2.09,-.55,1.83,.22,.24,paint)
    for(const s of [-1,1]){
      block(.465*s,1.52,2.193,.86,1.25,.024,navy)
      block(.465*s,1.52,2.21,.822,1.21,.022,paint)
      block(.465*s,1.74,2.228,.6,.44,.02,navy)
      for(let i=0;i<3;i++)block(.46*s,.73+i*.13,2.23,.89,.078,.025,new T.MeshBasicMaterial({color:0xed3920})).rotation.z=-s*.23
    }
  }
  const name=ambulance?'AMBULANCE':'POLICE'
  const label=texture(768,128,c=>{
    c.fillStyle=ambulance?'#096237':'#12366b'
    c.fillRect(0,0,768,128)
    c.textAlign='center'
    c.font='900 112px Inter, sans-serif'
    c.fillStyle='#ffffff'
    c.fillText(name,384,105,735)
  })
  for(const s of [-1,1]){
    const x=s*(ambulance ? .968:.934)
    for(let j=0;j<2;j++)for(let k=0;k<6;k++)
      block(x,(ambulance ? .83:.54)+j*.16,(ambulance ? .85:0)+(k-2.5)*(ambulance ? .43:.32),.021,.158,ambulance ? .43:.32,(j+k)%2?navy:hiVis)
    const m=new T.Mesh(new T.PlaneGeometry(ambulance?2.36:1.34,ambulance ? .4:.224),label)
    m.position.set(x+s*.013,ambulance?1.88:.911,ambulance ? .85:.02)
    m.rotation.y=s*Math.PI/2
    body.add(m)
    if(ambulance){
      block(x,1.385,.83,.033,.41,.118,navy)
      block(x,1.385,.83,.033,.118,.41,navy)
    }
    block(.384*s,roof+.096,ambulance?-.31:0,.42,.113,.214,led[s>0?1:0])
  }
  block(0,roof+.024,ambulance?-.31:0,1.22,.068,.24,navy)
  return time=>{
    for(let i=0;i<2;i++)led[i].color.setHex((time+i*.5+(ambulance ? .23:0))%1<.23?0x72dfff:0x143da3)
  }
}

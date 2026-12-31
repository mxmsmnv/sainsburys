import * as T from 'three'

// Service dress for the emergency crews. It is painted in bind space, so the panels follow the
// body in any pose, and it never changes with the season.
const kits = {
  police: { shirt: 0x141a24, trousers: 0x10141c, vest: 0xd3ec1c, panel: 0x1d4b94, patch: 'POLICE', cap: 0x10151f },
  post: { shirt: 0xa81f18, trousers: 0x1b2230, vest: 0xa81f18, panel: 0xa81f18, patch: 'POST', plain: true },
  paramedic: { shirt: 0x0f4a37, trousers: 0x0c3529, vest: 0xd9ec1e, panel: 0x0f6a45, patch: 'AMBULANCE' },
}
const badges = new Map()
function badge(name, color) {
  if (badges.has(name)) return badges.get(name)
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 64
  const c = canvas.getContext('2d')
  c.fillStyle = '#' + new T.Color(color).getHexString()
  c.fillRect(0, 0, 256, 64)
  c.fillStyle = '#ffffff'
  c.font = '800 44px Inter, Arial, sans-serif'
  c.textAlign = 'center'
  c.fillText(name, 128, 48, 236)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  badges.set(name, map)
  return map
}

export function crewUniform(skin, service) {
  const kit = kits[service]
  const at = (name) => {
    const { bones, boneInverses } = skin.skeleton
    const i = bones.findIndex((b) => b.name === name)
    return new T.Vector3().setFromMatrixPosition(boneInverses[i].clone().invert())
  }
  const hips = at('hips'), neck = at('neck'), wrist = at('hand_L'), elbow = at('forearm_L')
  const sleeve = wrist.clone().sub(elbow).normalize()
  const cloth = skin.material[0].clone()
  cloth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      frame: { value: new T.Vector4(hips.y, neck.y, neck.z, wrist.dot(sleeve)) },
      cuffLine: { value: sleeve },
      patchMap: { value: badge(kit.patch, kit.panel) },
      shirt: { value: new T.Color(kit.shirt) },
      trousers: { value: new T.Color(kit.trousers) },
      vest: { value: new T.Color(kit.vest) },
    })
    shader.vertexShader =
      'varying vec4 cut; uniform vec4 frame; uniform vec3 cuffLine;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        cut=vec4(position.x,(position.y-frame.x)/(frame.y-frame.x),frame.w-dot(vec3(abs(position.x),position.yz),cuffLine),position.z-frame.z);`,
      )
    shader.fragmentShader =
      'varying vec4 cut; uniform sampler2D patchMap; uniform vec3 shirt,trousers,vest;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          float x=abs(cut.x),y=cut.y;
          float fold=.6+1.05*sqrt(dot(diffuseColor.rgb,vec3(.299,.587,.114)));
          if(y<1.0&&(cut.z>.0||(y<-.2&&x<.3))){
            vec3 fabric=y<-.05?trousers:shirt;
            if(y<-1.33)fabric=vec3(.018);
            else if(y<-.02&&y>-.09)fabric=vec3(.02);
            // Sleeveless high-visibility vest with two reflective bands.
            if(${kit.plain ? 'cut.w<0.&&' : ''}y>.02&&y<.985&&x<.175){
              fabric=vest;
              float shoulder=step(.055,x)*step(x,.1)*step(.45,y);
              if(abs(y-.2)<.035||abs(y-.44)<.035||shoulder>.5)fabric=${kit.plain ? 'vest' : 'vec3(.74,.77,.78)'};
              if(cut.w>.0&&x<.004)fabric*=.35;
              vec2 uv=vec2(cut.x/.11,(y-.7)/.12)+.5;
              if(cut.w<0.){uv=vec2(-cut.x/.25,(y-.68)/.2)+.5;}
              else uv.x-=.62;
              if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)fabric=texture2D(patchMap,uv).rgb;
            }
            diffuseColor.rgb=fabric*fold;
          }
        }`,
      )
  }
  skin.material = [cloth, ...skin.material.slice(1)]
  if (kit.cap) policeCap(skin.skeleton.bones.find((b) => b.name === 'head'))
}

let cap
function policeCap(head) {
  if (!cap) {
    const dark = new T.MeshStandardMaterial({ color: 0x0d121b, roughness: 0.85 })
    const gloss = new T.MeshStandardMaterial({ color: 0x07080a, roughness: 0.22 })
    const chrome = new T.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.6, roughness: 0.3 })
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 32
    const c = canvas.getContext('2d')
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = (i + j) % 2 ? '#f4f5f6' : '#10151e'
        c.fillRect(i * 8, j * 11, 8, 11)
      }
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    // The Sillitoe tartan band of a British peaked cap.
    const band = new T.MeshStandardMaterial({ map, roughness: 0.8 })
    const lathe = (points) => new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), 40)
    cap = new T.Group()
    const add = (geometry, material) => cap.add(new T.Mesh(geometry, material))
    add(lathe([[0.104, 0], [0.106, 0.034]]), band)
    add(lathe([[0.106, 0.034], [0.136, 0.064], [0.139, 0.074], [0.131, 0.083], [0.07, 0.092], [0, 0.093]]), dark)
    const peak = new T.CylinderGeometry(0.112, 0.143, 0.02, 30, 1, true, -1.05, 2.1)
    gloss.side = T.DoubleSide
    band.side = T.DoubleSide
    add(peak.translate(0, -0.006, 0.012), gloss)
    const star = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.005, 8).rotateX(Math.PI / 2), chrome)
    star.position.set(0, 0.045, 0.121)
    cap.add(star)
    cap.scale.set(0.94, 1, 1.13)
  }
  const worn = cap.clone()
  worn.position.set(0, 0.125, 0.012)
  worn.rotation.x = 0.05
  head.add(worn)
}

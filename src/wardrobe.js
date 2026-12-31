import * as T from 'three'

// Shared by the first-person sleeves and both views of the player's jacket.
const playerColours = [0x23465a, 0x41615b, 0x773f36, 0x20334c]
const palettes = [
  [0x75989a, 0xc18165, 0x46647c, 0xb8aa80, 0x537463, 0x974c67],
  [],
  [0x883f32, 0xa56b29, 0x395451, 0x654254, 0x515d37, 0x41526b],
  [0x274965, 0xa33c31, 0x25605e, 0xbb812c, 0x593960, 0x35404e],
]
const scarves = [0xe6b661, 0x334657, 0xd9d2b6, 0x763541, 0xb5c2c5, 0xb96038]
const season = { value: 1 }
export const sleeveColour = () => playerColours[season.value]
const knit = new Map()
function wool(colour) {
  if (!knit.has(colour)) knit.set(colour, new T.MeshStandardMaterial({ color: colour, roughness: 0.96 }))
  return knit.get(colour)
}
function knitShape(profile, rib = 0) {
  const g = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    64,
  )
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const k = 1 + rib * Math.cos(Math.atan2(p.getX(i), p.getZ(i)) * 32)
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k)
  }
  g.computeVertexNormals()
  return g
}
const hat = knitShape([
  [0.093, 0.103],
  [0.108, 0.129],
  [0.107, 0.164],
  [0.099, 0.207],
  [0.076, 0.244],
  [0.046, 0.26],
  [0, 0.266],
])
const brim = knitShape(
  [
    [0.094, 0.099],
    [0.109, 0.097],
    [0.115, 0.106],
    [0.114, 0.15],
    [0.109, 0.153],
    [0.103, 0.149],
  ],
  0.017,
)
const scarf = knitShape(
  [
    [0.063, -0.079],
    [0.137, -0.074],
    [0.146, -0.062],
    [0.146, -0.044],
    [0.134, -0.039],
    [0.146, -0.028],
    [0.144, -0.008],
    [0.128, -0.002],
    [0.132, 0.012],
    [0.124, 0.031],
    [0.077, 0.033],
  ],
  0.009,
)
const pom = new T.SphereGeometry(0.037, 12, 8)

export function changeSeason(scene, index) {
  if (season.value === index) return
  season.value = index
  // Includes seated passengers whose poses are computed only once.
  scene.traverse((object) => object.userData.dressFor?.(index))
}

export function dress(skin, { cyclist = false, player = false } = {}) {
  const child = skin.name.includes('Child')
  const id = [...skin.name].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 0) % 6
  const joint = (name) => skin.skeleton.getBoneByName(name)
  const bind = (name) =>
    new T.Vector3().setFromMatrixPosition(
      skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(joint(name))].clone().invert(),
    )
  const hips = bind('hips'),
    neck = bind('neck'),
    wrist = bind('hand_L'),
    elbow = bind('forearm_L')
  const sleeve = wrist.clone().sub(elbow).normalize()
  const coatColour = { value: new T.Color() }
  const body = skin.material[0].clone()
  skin.material = [body, ...skin.material.slice(1)]
  // Use bind-space coordinates so the seams stay stitched to the animated mesh.
  body.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      coatColour,
      outfitSeason: season,
      garment: { value: new T.Vector4(hips.y, neck.y, neck.z, child ? 0.8 : 1) },
      cuff: { value: new T.Vector4(sleeve.x, sleeve.y, sleeve.z, wrist.dot(sleeve)) },
      bikeTrim: { value: cyclist ? 1 : player ? -1 : 0 },
    })
    shader.vertexShader =
      'varying vec4 tailor; uniform vec4 garment, cuff; uniform float outfitSeason;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      vec3 pt=vec3(abs(position.x),position.y,position.z);
      float wrist=(cuff.w-dot(pt,cuff.xyz))/garment.w;
      float height=(position.y-garment.x)/(garment.y-garment.x);
      float hem=outfitSeason==3.?-.135:-.055;
      float mask=smoothstep(hem-.02,hem+.012,height)*(1.-smoothstep(.995,1.035,height))*smoothstep(-.008,.025,wrist);
      tailor=vec4(position.x/garment.w,height,wrist,position.z-garment.z);
      if(outfitSeason!=1.){
        float loft=outfitSeason==3.?.026:(outfitSeason==2.?.014:.006);
        vec2 radial=vec2(position.x,position.z-garment.z);
        vec3 puff=vec3(radial.x,0.,radial.y)/max(.09,length(radial));
        puff=mix(puff,normal,smoothstep(.17,.29,pt.x/garment.w));
        transformed+=loft*puff*mask;
      }`,
      )
    shader.fragmentShader =
      'varying vec4 tailor; uniform vec3 coatColour;uniform float outfitSeason, bikeTrim;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
      if(bikeTrim<-.5) {
        float detail=dot(diffuseColor.rgb,vec3(.299,.587,.114));
        float x=abs(tailor.x), y=tailor.y;
        float lightness=.62+1.1*sqrt(detail);
        if(y< -1.24) {
          vec3 trainer=y< -1.394 ? vec3(.69,.67,.61) : vec3(.78,.8,.77);
          if(y> -1.37&&y< -1.33&&tailor.w<.092)trainer=coatColour;
          diffuseColor.rgb=trainer*lightness;
        } else if(y< -.12) {
          float twill=.95+.05*sin(1100.*(tailor.x+tailor.y*.22));
          diffuseColor.rgb=vec3(.041,.092,.166)*twill*lightness;
        } else if(y<.996&&tailor.z>.005) {
          vec3 fabric=coatColour*(.96+.04*sin(740.*tailor.x)*sin(230.*y));
          if(tailor.w>.028){
            float lapel=max(0.,(y-.28)*.145);
            if(x<lapel)fabric=vec3(.81,.77,.66);
            else if(x<lapel+.046&&y>.28&&y<.93)fabric*=y>.74&&y<.77? .53 : 1.35;
            if(x<.004&&y<.28)fabric*=.48;
            if(length(vec2(tailor.x-.014,(mod(y+.05,.16)-.08)*.62))<.007&&y<.28)fabric=vec3(.6,.34,.1);
            if(tailor.x>.058&&tailor.x<.145&&abs(y-.58)<.012)fabric*=.53;
          }
          diffuseColor.rgb=fabric*lightness;
        }
      }else if(outfitSeason!=1.) {
        float winter=step(2.5,outfitSeason);
        float x=abs(tailor.x),y=tailor.y,wrist=tailor.z;
        float hem=mix(-.055,-.135,winter);
        float mask=step(hem,y)*step(y,1.008)*step(0.,wrist);
        float fold=dot(diffuseColor.rgb,vec3(.299,.587,.114));
        vec3 fabric=coatColour*(.76+.64*sqrt(fold));
        float bands=fract((y+.11)*6.6);
        float seam=smoothstep(0.,.078,min(bands,1.-bands));
        fabric*=mix(1.,(.79+.21*seam)*(.97+.07*sin(bands*3.14159)),winter);
        if(y<hem+.044||wrist<.05)fabric*=.61;
        if(tailor.w>.03 && x<.008) fabric*=.45;
        if(tailor.w>.04 && abs(x-.105-(y-.2)*.23)<.005 && y>.08 && y<.31)fabric*=.48;
        if(bikeTrim>.5 && abs(y-.65)<.034)fabric=vec3(.78,.89,.72);
        // Cycling tights cover the exposed lower legs but preserve the original trainers.
        if(bikeTrim>.5 && y<hem && y>-1.36) {
          diffuseColor.rgb=vec3(.021,.029,.045)*(.8+.6*fold);
          if(abs(y+1.22)<.021) diffuseColor.rgb=vec3(.58,.68,.67);
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,fabric,mask);
      }`,
      )
  }
  const accessories = []
  function add(parent, shape, colour, depth, when) {
    const piece = new T.Mesh(shape, wool(colour))
    const size = child ? 0.84 : 1
    piece.scale.set(size, size, size * depth)
    parent.add(piece)
    accessories.push([piece, when])
    return piece
  }
  const accent = scarves[id]
  if (!cyclist && !['Asian_F_3_Casual', 'Female_Child_02', 'White_M_1_Casual'].includes(skin.name)) {
    const cap = player ? 0x263340 : palettes[3][id]
    const head = joint('head')
    for (const shape of [hat, brim]) {
      const piece = add(head, shape, shape === hat ? cap : accent, 1.15, 3)
      piece.scale.multiplyScalar(0.94)
      piece.position.set(0, child ? 0.038 : 0.043, 0.012)
    }
    if (child) add(head, pom, accent, 1, 3).position.y = 0.25
  }
  const wrap = add(joint('neck'), scarf, accent, 1.04, child || id % 2 === 0 ? 2 : 3)
  wrap.rotation.z = 0.085
  wrap.position.set(0, 0.024, 0.02)
  skin.userData.dressFor = (index) => {
    coatColour.value.setHex(player ? playerColours[index] : (palettes[index][id] ?? 0xffffff))
    for (const [piece, when] of accessories) piece.visible = index >= when
  }
  skin.userData.dressFor(season.value)
}

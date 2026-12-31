import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Local -Z is the bonnet. The police livery is projected onto the painted panels, so it follows
// the shut lines and wheel arches and never covers glass, lamps or handles.
let artwork
function livery() {
  if (artwork) return artwork
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const c = canvas.getContext('2d')
  // Side elevation: 4.4 m along the car and 1.1 m high.
  const px = 2048 / 4.4
  c.fillStyle = '#f5f7f8'
  c.fillRect(0, 0, 2048, 512)
  const cell = 0.36 * px, top = 512 - 0.79 * px, h = 0.185 * px
  for (let row = 0; row < 2; row++)
    for (let k = -1; k < 14; k++) {
      c.fillStyle = (row + k) % 2 ? '#0f4796' : '#d8f01f'
      c.fillRect(k * cell, top + row * h, cell + 1, h + 1)
    }
  c.fillStyle = '#0f4796'
  c.font = '900 82px Inter, Arial, sans-serif'
  c.textAlign = 'center'
  c.fillText('POLICE', 1024, top - 11)
  const side = new T.CanvasTexture(canvas)
  side.colorSpace = T.SRGBColorSpace
  side.anisotropy = 8
  const end = document.createElement('canvas')
  end.width = 1024
  end.height = 512
  const d = end.getContext('2d')
  // The left half is the bonnet and the right half is the tailgate.
  d.fillStyle = '#f5f7f8'
  d.fillRect(0, 0, 1024, 512)
  d.fillStyle = '#0f4796'
  d.font = '900 118px Inter, Arial, sans-serif'
  d.textAlign = 'center'
  d.fillText('POLICE', 256, 300, 440)
  d.save()
  d.beginPath()
  d.rect(512, 0, 512, 512)
  d.clip()
  for (let k = -8; k < 12; k++)
    for (const s of [-1, 1]) {
      d.fillStyle = k % 2 ? '#e8321f' : '#d8f01f'
      d.beginPath()
      const y = k * 62
      d.moveTo(768, y)
      d.lineTo(768 + s * 256, y + 190)
      d.lineTo(768 + s * 256, y + 252)
      d.lineTo(768, y + 62)
      d.fill()
    }
  d.restore()
  const ends = new T.CanvasTexture(end)
  ends.colorSpace = T.SRGBColorSpace
  ends.anisotropy = 8
  return (artwork = { side, ends })
}
function wrap(material) {
  const { side, ends } = livery()
  material.color.set(0xffffff)
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sideArt = { value: side }
    shader.uniforms.endArt = { value: ends }
    shader.vertexShader =
      'varying vec3 panelAt, panelTo;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n panelAt=vec3(-position.x,position.yz);panelTo=vec3(-normal.x,normal.yz);',
      )
    shader.fragmentShader =
      'varying vec3 panelAt, panelTo; uniform sampler2D sideArt, endArt;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec3 facing=normalize(panelTo), art=vec3(.92,.94,.95);
        if(abs(facing.x)>.5)art=texture2D(sideArt,vec2(.5-sign(panelAt.x)*panelAt.z/4.4,panelAt.y/1.1)).rgb;
        else if(facing.y>.6&&panelAt.z<-1.&&panelAt.z>-1.9)art=texture2D(endArt,vec2(.25-panelAt.x*.31,.5+(panelAt.z+1.45)*.95)).rgb;
        else if(facing.z>.35&&panelAt.z>1.5&&panelAt.y<1.05)art=texture2D(endArt,vec2(.75-panelAt.x*.26,panelAt.y*.8)).rgb;
        diffuseColor.rgb=art;`,
      )
  }
  material.customProgramCacheKey = () => 'police-livery'
}

export function responseCar(body, ambulance) {
  const led = [0, 1].map(() => new T.MeshBasicMaterial({ color: 0x155bfd }))
  const base = new T.MeshStandardMaterial({ color: 0x14181d, roughness: 0.5 })
  function pod(x, y, z, w, h, d, m) {
    const part = new T.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.42), m)
    part.position.set(x, y, z)
    body.add(part)
  }
  if (ambulance) {
    // Lenses sit over the blue bar and the rear beacon of the model.
    for (let i = 0; i < 4; i++) pod((i - 1.5) * 0.49, 2.575, -0.765, 0.43, 0.115, 0.13, led[i % 2])
    for (const s of [-1, 1]) {
      pod(s * 0.27, 0.8, -2.665, 0.13, 0.06, 0.04, led[s > 0 ? 1 : 0])
      pod(s * 0.09, 2.69, 2.11, 0.17, 0.08, 0.17, led[s > 0 ? 1 : 0])
    }
  } else {
    for (const part of body.children) if (part.userData.finish === 'paint') wrap(part.material)
    const top = new T.Box3().setFromObject(body).max.y
    pod(0, top + 0.022, -0.02, 1.16, 0.045, 0.2, base)
    for (const s of [-1, 1]) {
      pod(s * 0.33, top + 0.078, -0.02, 0.46, 0.085, 0.235, led[s > 0 ? 1 : 0])
      pod(s * 0.24, 0.56, -2.165, 0.11, 0.045, 0.03, led[s > 0 ? 1 : 0])
    }
    pod(0, top + 0.076, -0.02, 0.19, 0.078, 0.2, base)
  }
  // Paired double flashes, alternating between the two sides.
  return (time) => {
    for (let i = 0; i < 2; i++) {
      const t = (time * 1.15 + i * 0.5 + (ambulance ? 0.23 : 0)) % 1
      led[i].color.setHex(t < 0.09 || (t > 0.16 && t < 0.25) ? 0x9be8ff : 0x123c9c)
    }
  }
}

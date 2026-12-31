import * as T from 'three'

const pi = Math.PI

// Wall-mounted air conditioning. Every unit in the flat follows one switch.
export function airCon({ scene, stand, texture, put, flat, motions, y = 0 }, cooling, action, spots) {
  const vane = new T.MeshStandardMaterial({ color: 0xe9ebe9, roughness: 0.4 })
  const blade = new T.BoxGeometry(0.78, 0.006, 0.055).translate(0, 0, 0.0275)
  const display = (cooling.display ??= texture(128, 64, (c) => {
    c.clearRect(0, 0, 128, 64)
    c.fillStyle = '#9fe9ff'
    c.font = '600 46px Inter, sans-serif'
    c.textAlign = 'center'
    c.fillText('19°', 64, 48)
  }))
  display.transparent = true
  for (const [x, h, z, ry, at] of spots) {
    const [u, v] = [Math.sin(ry), Math.cos(ry)]
    stand('aircon', x + u * 0.12, h, z + v * 0.12, ry)
    const flap = new T.Mesh(blade, vane)
    flap.position.set(x + u * 0.165, y + h + 0.03, z + v * 0.165)
    flap.rotation.set(0, ry, 0, 'YXZ')
    scene.add(flap)
    const light = new T.Mesh(flat, display)
    light.scale.set(0.07, 0.035, 1)
    light.position.set(x + v * 0.34 + u * 0.236, y + h + 0.17, z - u * 0.34 + v * 0.236)
    light.rotation.y = ry
    light.visible = false
    scene.add(light)
    action(...at, 'Air conditioning', () => (cooling.on ? 'Switch off' : 'Switch on'), () => (cooling.on = !cooling.on), 1.5)
    let t = 0
    motions.push((dt) => {
      t += dt
      light.visible = cooling.on
      const angle = cooling.on ? 0.75 + 0.35 * Math.sin(t * 0.9) : 0
      flap.rotation.x = T.MathUtils.damp(flap.rotation.x, angle, 5, dt)
    })
  }
}

// Panel radiators stand under the sash windows.
export function radiators({ stand, solid }, spots) {
  for (const [s, z] of spots) {
    stand('radiator', s * 4.86, 0.055, z, (-s * pi) / 2).scale.y = 0.95
    solid(s * 4.88, z, 0.24, 1.16)
  }
}

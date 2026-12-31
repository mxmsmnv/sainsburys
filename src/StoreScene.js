import { mobile } from './mobile.js'
import * as T from 'three'
import { daylight } from './sky.js'
export class StoreScene {
  scene = new T.Scene()
  cam = new T.PerspectiveCamera(60, 1, 0.035, 110)
  // The scene is smoothed in its own target. The canvas only receives the finished picture.
  r = new T.WebGLRenderer({ antialias: false })
  constructor() {
    const { scene, r } = this
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    scene.background = new T.Color(0xa2c6df)
    scene.fog = new T.FogExp2(0xe1e7e9, 0.009)
    daylight(scene)
    const ambient = new T.HemisphereLight(0xe2efff, 0xd6cabb, 1.24)
    scene.add(ambient)
    const reach = mobile ? 22 : 34
    let sun = new T.DirectionalLight(0xffedd0, 3.38)
    sun.position.set(-15, 18, 11)
    scene.add(sun)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 130 })
    sun.shadow.mapSize.setScalar(mobile ? 1024 : 4096)
    sun.shadow.normalBias = 0.018
    sun.shadow.bias = -0.00015
    let fill = new T.DirectionalLight(0xecf4ff, 0.74)
    fill.position.set(3, 8, -4)
    scene.add(fill)
    const aisleLight = new T.DirectionalLight(0xfffcf7, 1.19)
    aisleLight.position.set(-3, 6, 5)
    scene.add(aisleLight)

    this.sun = sun
    // One shadow map covers the streets around the viewer. It moves in whole texels, and only
    // after a few steps, so edges stay still and most frames reuse the previous map.
    sun.userData.direction = sun.position.clone().normalize()
    const centre = new T.Vector3(Infinity, 0, 0), wanted = new T.Vector3()
    const across = new T.Vector3(), up = new T.Vector3()
    let outdoors = -1
    scene.add(sun.target)
    scene.userData.followSun = (view) => {
      const { x, z } = view.position
      const inside = Math.abs(x) < 12.2 && z < 0.6 && z > -42.3
      if (inside) wanted.set(0, 0, Math.min(0, z + 12))
      else {
        // Lead the viewer slightly, so more of the map falls on what is in front.
        view.getWorldDirection(across)
        wanted.set(x + across.x * reach * 0.35, 0, z + across.z * reach * 0.35)
      }
      const dir = sun.userData.direction
      if (centre.distanceTo(wanted) > (mobile ? 7 : 5) || !dir.equals(sun.userData.drawn || centre)) {
        centre.copy(wanted)
        sun.userData.drawn = dir.clone()
        const texel = (2 * reach) / sun.shadow.mapSize.x
        across.set(0, 1, 0).cross(dir).normalize()
        up.copy(dir).cross(across)
        const u = Math.round(centre.dot(across) / texel) * texel, v = Math.round(centre.dot(up) / texel) * texel
        sun.target.position.copy(across).multiplyScalar(u).addScaledVector(up, v).addScaledVector(dir, centre.dot(dir))
        sun.position.copy(sun.target.position).addScaledVector(dir, 62)
        r.shadowMap.needsUpdate = true
      }
      // The store has its own ceiling lights. Outside, sky and sun do the work alone.
      if (outdoors === Number(!inside)) return
      outdoors = Number(!inside)
      ambient.intensity = inside ? 1.95 : 1.42
      fill.intensity = inside ? 1.05 : 0.2
      aisleLight.intensity = inside ? 1.45 : 0
    }
  }
  resize() {
    const { cam, r } = this
    cam.aspect = innerWidth / innerHeight
    cam.fov = cam.aspect < 1 ? 81 : 60
    cam.updateProjectionMatrix()
    r.setPixelRatio(
      Math.min(
        devicePixelRatio,
        mobile ? 1.25 : 1.6,
        Math.sqrt((mobile ? 780000 : 3600000) / (innerWidth * innerHeight)),
      ),
    )
    r.setSize(innerWidth, innerHeight)
  }
}

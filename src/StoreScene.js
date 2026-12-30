import { mobile } from './mobile.js'
import * as T from 'three'
import { daylight } from './sky.js'
export class StoreScene {
  scene = new T.Scene()
  cam = new T.PerspectiveCamera(60, 1, 0.035, 110)
  r = new T.WebGLRenderer({ antialias: !mobile })
  constructor() {
    const { scene, r } = this
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    scene.background = new T.Color(0xa2c6df)
    scene.fog = new T.FogExp2(0xe1e7e9, 0.009)
    daylight(scene)
    scene.add(new T.HemisphereLight(0xe2efff, 0xd6cabb, 1.24))
    let sun = new T.DirectionalLight(0xffedd0, 3.38)
    sun.position.set(-15, 18, 11)
    scene.add(sun)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 22, bottom: -23, near: 0.5, far: 60 })
    sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
    sun.shadow.normalBias = 0.018
    sun.shadow.bias = -0.00015
    let fill = new T.DirectionalLight(0xecf4ff, 0.74)
    fill.position.set(3, 8, -4)
    scene.add(fill)
    const aisleLight = new T.DirectionalLight(0xfffcf7, 1.19)
    aisleLight.position.set(-3, 6, 5)
    scene.add(aisleLight)

    this.sun = sun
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

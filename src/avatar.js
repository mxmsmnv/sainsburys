import { dress } from './wardrobe.js'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { carrier } from './carriers.js'
import { basket, BASKET_GRIP } from './basket.js'
import { loadFigures } from './figures.js'
import bytes from '../assets/shopper.glb'
const V = (...v) => new T.Vector3(...v),
  Q = () => new T.Quaternion()
// The player is this VALID avatar. Nobody else in the game shares the model.
const PLAYER = 'White_M_3_Casual'
export async function loadWalker() {
  const parse = (data) =>
    new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '')
  const asset = await parse(bytes)
  asset.figures = await loadFigures(asset)
  return asset
}
function point(bone) {
  return bone.getWorldPosition(V())
}
export function aim(joint, end, target) {
  const p = point(joint)
  const change = Q().setFromUnitVectors(point(end).sub(p).normalize(), target.clone().sub(p).normalize())
  const basis = joint.parent.getWorldQuaternion(Q())
  joint.quaternion.premultiply(basis.clone().invert().multiply(change).multiply(basis))
  joint.updateWorldMatrix(false, true)
}
// Two-link inverse kinematics. The elbow pole stays outside the torso.
export function reach(a, b, c, goal, pole) {
  const start = point(a),
    elbow = point(b)
  const u = start.distanceTo(elbow),
    v = point(c).distanceTo(elbow)
  const dir = goal.clone().sub(start),
    span = T.MathUtils.clamp(dir.length(), Math.abs(u - v) + 0.001, u + v - 0.0001)
  dir.normalize()
  const along = (u * u - v * v + span * span) / (2 * span)
  const bend = pole.addScaledVector(dir, -dir.dot(pole)).normalize()
  aim(
    a,
    b,
    start
      .addScaledVector(dir, along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, u * u - along * along))),
  )
  aim(b, c, goal)
}
let portrait
// Project the frontal photo in bind space so the head can animate freely.
function personalise(skin) {
  if (!globalThis.localPortrait) return
  if (!portrait) {
    portrait = new T.TextureLoader().load(globalThis.localPortrait)
    portrait.colorSpace = T.SRGBColorSpace
  }
  // Calibrate each local portrait against the same eye line in bind space.
  const projection = globalThis.studioPortrait
    ? `vec2 uvFace=vec2(.520,.748)+vec2(d.x*1.92-d.y*.07,d.y*mix(1.265,1.10,smoothstep(-.07,0.,d.y))+d.x*.024);
       float edge=length((uvFace-vec2(.513,.73))/vec2(.144,.158));`
    : `vec2 uvFace=vec2(.564,.514)+vec2(d.x*3.57,d.y*2.99-d.x*.17);
       float edge=length((uvFace-vec2(.55,.48))/vec2(.25,.364));`
  const head = skin.material[1].clone()
  skin.material = skin.material.slice()
  skin.material[1] = head
  head.onBeforeCompile = shader => {
    shader.uniforms.portrait = { value: portrait }
    shader.vertexShader = 'varying vec3 facePoint;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n facePoint=position;')
    shader.fragmentShader = 'varying vec3 facePoint;uniform sampler2D portrait;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>', `#include <map_fragment>
      vec2 d=facePoint.xy-vec2(0.,1.69945);
      ${projection}
      float blend=(1.-smoothstep(.82,1.03,edge))*smoothstep(.022,.064,facePoint.z);
      diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(portrait,uvFace).rgb,blend);
      `)
  }
}

export function adult(scene, asset) {
  const root = new T.Group(),
    { scene: figure, animations } = asset.figures[PLAYER],
    model = clone(figure)
  scene.add(root)
  root.add(model)
  personalise(model.getObjectByProperty('isSkinnedMesh', true))
  if (!scene.userData.apartment) dress(model.getObjectByProperty('isSkinnedMesh', true), { player: true })
  model.rotation.y = Math.PI
  const bone = (name) => model.getObjectByName(name)
  const mixer = new T.AnimationMixer(model)
  const action = (name) => mixer.clipAction(T.AnimationClip.findByName(animations, name)).play()
  const idle = action('idle'),
    walk = action('walk')
  const spine = bone('spine'),
    chest = bone('chest'),
    head = bone('head')
  const floor = new T.Mesh(
    new T.CircleGeometry(0.34, 32),
    new T.MeshBasicMaterial({ color: 0x1c1511, transparent: true, depthWrite: false, opacity: 0.29 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.022
  floor.scale.set(0.89, 0.68, 1)
  root.add(floor)
  model.traverse((o) => {
    if (!o.isSkinnedMesh) return
    o.frustumCulled = false
    o.receiveShadow = true
  })
  const sides = [-1, 1].map((sign) => {
    const get = (n) => bone(n + (sign < 0 ? '_L' : '_R'))
    const bag = carrier(root)
    bag.visible = false
    return {
      sign,
      thigh: get('thigh'),
      knee: get('calf'),
      foot: get('foot'),
      toe: get('toe'),
      arm: get('upperarm'),
      fore: get('forearm'),
      hand: get('hand'),
      middle: get('middle_01'),
      bag,
      thumb: [get('thumb_01'), get('thumb_02')],
      fingers: ['index', 'middle', 'ring', 'pinky'].flatMap((n) =>
        [1, 2, 3].map((i) => get(n + '_0' + i)),
      ),
    }
  })
  const contents = new Map()
  const bin = basket()
  bin.visible = false
  root.add(bin)
  const joints = [
    spine,
    chest,
    head,
    ...sides.flatMap((a) => [a.thigh, a.knee, a.foot, a.arm, a.fore, a.hand, a.thumb[0], ...a.fingers]),
  ]
  const saved = joints.map((j) => j.quaternion.clone())
  function pose(
    dt,
    phase,
    amount,
    loads = 0,
    twist = 0,
    look = 0,
    handle = null,
    small = false,
    items = null,
    effort = 0,
  ) {
    // Clear procedural offsets even when the animation mixer skips constant tracks.
    joints.forEach((b, i) => b.quaternion.copy(saved[i]))
    idle.setEffectiveWeight(1 - amount)
    walk.setEffectiveWeight(amount)
    walk.time = ((phase / (2 * Math.PI)) % 1) * walk.getClip().duration
    walk.paused = true
    mixer.update(dt)
    joints.forEach((b, i) => saved[i].copy(b.quaternion))
    const running = amount * effort
    floor.visible = true
    // Walking sits a little taller than the clip, so the standing leg straightens under the hip.
    const walking = amount * (1 - effort)
    model.position.y = running * (0.028 * Math.cos(phase * 2 + 0.9) - 0.018) + walking * 0.016
    model.position.x = walking * 0.009 * Math.sin(phase)
    spine.rotateX(handle ? 0.31 : 0)
    // Shoulders turn against the hips. The head stays on the path ahead.
    const sway = handle ? 0 : amount * (0.085 + 0.07 * effort) * Math.cos(phase + 0.2)
    chest.rotateY(twist * 0.55 + sway)
    head.rotateY(twist * 0.36 - sway * 0.8)
    head.rotateX(T.MathUtils.clamp(-look * 0.48, -0.32, 0.38) - (handle ? 0.22 : 0))
    bin.visible = small
    if (small && items) {
      for (const [item, copy] of contents)
        if (!items.has(item)) {
          bin.remove(copy)
          contents.delete(item)
        }
      for (const [item, obj] of items) {
        if (!contents.has(item)) {
          const copy = obj.clone()
          contents.set(item, copy)
          bin.add(copy)
        }
        const copy = contents.get(item)
        copy.visible = obj.visible
        copy.position.copy(obj.position)
        copy.quaternion.copy(obj.quaternion)
      }
    }
    root.updateMatrixWorld(true)
    const absolute = (x, y, z) => root.localToWorld(V(x, y, z))
    const direction = (x, y, z) => V(x, y, z).applyQuaternion(root.quaternion)
    if (running > 0.001) {
      // Pitch the torso forward while keeping the gaze level.
      const bend = Q().setFromAxisAngle(direction(1, 0, 0), -0.185 * running)
      const base = spine.parent.getWorldQuaternion(Q())
      spine.quaternion.premultiply(base.clone().invert().multiply(bend).multiply(base))
      head.rotateX(-0.105 * running)
      root.updateMatrixWorld(true)
    }
    for (const { sign: s, arm, fore, hand, middle, bag, thumb, fingers, thigh, knee, foot, toe } of sides) {
      const swing = s * Math.cos(phase + 0.2)
      if (walking > 0.001) {
        // The clip covers 1.3 m in a cycle and the player 1.51 m. Lengthen the step to match,
        // otherwise the planted foot slides along the pavement.
        const q = foot.getWorldQuaternion(Q())
        const at = root.worldToLocal(point(foot))
        at.y -= model.position.y
        at.z = (at.z + 0.078) * (1 + 0.16 * walking) - 0.078
        reach(thigh, knee, foot, root.localToWorld(at), direction(0.05 * s, 0, -1))
        foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(q))
        foot.updateWorldMatrix(false, true)
      }
      if (running > 0.001) {
        // Support, toe-off, folded recovery and heel strike. Mirror at half a cycle.
        const t = (phase / (2 * Math.PI) + (s > 0 ? 0.5 : 0)) % 1
        const [z, y, angle] = footPath(t)
        const ankle = point(foot).lerp(absolute(0.094 * s, y, z), running)
        const sole = point(toe).sub(point(foot)).normalize()
        reach(thigh, knee, foot, ankle, direction(0.055 * s, 0, -1))
        aim(
          foot,
          toe,
          point(foot).add(sole.lerp(direction(0.07 * s, -Math.sin(angle), -Math.cos(angle)), running)),
        )
      }
      const loaded = loads > 0 && (s === 1 || loads > 1),
        holding = small && s === -1
      bag.visible = loaded
      if (!handle && !loaded && !holding) {
        hang(root, [arm, fore, hand], { middle, thumb, fingers }, s)
        if (amount > 0.001) {
          const jog = absolute(s * (0.235 - 0.053 * swing), 1.151 + 0.124 * swing, -0.21 - 0.221 * swing)
          const walkWrist = absolute(s * (0.262 - 0.02 * swing), 0.853 + 0.034 * swing + 0.03 * Math.abs(swing), -0.03 - 0.165 * swing)
          const wrist = point(hand).lerp(walkWrist.lerp(jog, effort), amount)
          reach(arm, fore, hand, wrist, direction(0.22 * s, -0.49, 1))
          const line = point(hand).sub(point(fore)).normalize()
          aim(
            hand,
            middle,
            point(hand).add(
              point(middle)
                .sub(point(hand))
                .normalize()
                .lerp(line, amount * 0.84),
            ),
          )
          // Bend towards the palm in world space, independent of mirrored bone axes.
          const palm = direction(-s, -0.25, 0).projectOnPlane(line).normalize()
          const curl = amount * (0.2 + 0.8 * effort)
          for (let j = 0; j < 12; j += 3) {
            const [base, mid, tip] = fingers.slice(j, j + 3)
            const bent = (a, b, r) =>
              aim(
                a,
                b,
                point(a).add(
                  line.clone().multiplyScalar(Math.cos(r)).addScaledVector(palm, Math.sin(r)),
                ),
              )
            bent(base, mid, curl * 0.85)
            bent(mid, tip, curl * 1.96)
          }
        }
        continue
      }
      const z = -0.06 - 0.069 * amount * swing
      const grip = handle ? handle.clone().add(direction(s * 0.173, 0, 0)) : absolute(s * 0.395, 0.81, z)
      const wrist = grip
        .clone()
        .add(handle ? direction(0, 0.056, 0.068) : direction(-s * 0.023, 0.088, 0.019))
      reach(arm, fore, hand, wrist, direction(s * 0.36, -0.9, 0.51))
      if (handle) {
        gripBar(hand, middle, fingers, grip, direction, s)
      } else {
        aim(hand, middle, grip)
        fingers.forEach((finger, i) => finger.rotateX(-[0.3, 0.7, 0.48][i % 3]))
      }
      const anchor = root.worldToLocal(point(middle))
      if (loaded) {
        bag.position.copy(anchor)
        bag.position.y -= 0.402
        bag.rotation.set(0.1 * amount * Math.sin(phase) * s, s * 0.92, 0)
      }
      if (holding) {
        bin.rotation.set(0.04 * amount * Math.sin(phase), Math.PI / 2, 0)
        bin.position.copy(anchor).sub(V(...BASKET_GRIP).applyQuaternion(bin.quaternion))
      }
    }
  }
  function sit(dt, look) {
    pose(dt, 0, 0, 0, 0, look)
    model.position.y = -.405
    floor.visible = false
    root.updateMatrixWorld(true)
    for (const [i,limb] of sides.entries()) {
      const s = i ? 1 : -1
      const goal = (x,y,z) => root.localToWorld(V(s*x,y,z))
      const pole = V(s*.14,0,-1).applyQuaternion(root.quaternion)
      const q = limb.foot.getWorldQuaternion(Q())
      reach(limb.thigh,limb.knee,limb.foot,goal(.139,.093,-.425),pole)
      limb.foot.quaternion.copy(limb.foot.parent.getWorldQuaternion(Q()).invert().multiply(q))
      reach(limb.arm,limb.fore,limb.hand,goal(.145,.64,-.29),V(s,-1,.35).applyQuaternion(root.quaternion))
    }
  }
  return { root, pose, sit }
}

// Keep the clip's fore and aft swing, but let the arm hang with the palm facing the thigh.
export function hang(root, [upper, fore, wrist], { middle, thumb, fingers }, s) {
  const heading = root.getWorldQuaternion(Q()),
    undo = heading.clone().invert()
  const dir = (x, y, z) => V(x, y, z).applyQuaternion(heading)
  const turn = (bone) => bone.getWorldQuaternion(Q())
  const along = (a, b) => point(b).sub(point(a)).normalize().applyQuaternion(undo)
  const swing = along(upper, fore).z,
    bend = along(fore, wrist).z * 0.42
  aim(upper, fore, point(upper).add(dir(s * 0.12, -1, swing * 0.9 + 0.03)))
  aim(fore, wrist, point(fore).add(dir(s * 0.03, -1, bend - 0.03)))
  aim(wrist, middle, point(wrist).add(dir(-s * 0.05, -1, bend - 0.06)))
  const axis = point(middle).sub(point(wrist)).normalize()
  const across = point(fingers[0]).sub(point(fingers[9])).projectOnPlane(axis).normalize()
  const front = dir(-s * 0.32, 0, -1).projectOnPlane(axis).normalize()
  const roll = Math.atan2(axis.dot(across.clone().cross(front)), across.dot(front))
  // Share the turn between the forearm and wrist to avoid pinching the sleeve.
  for (const bone of [fore, wrist]) {
    bone.rotateOnAxis(axis.clone().applyQuaternion(turn(bone).invert()), roll * 0.5)
    bone.updateWorldMatrix(false, true)
  }
  // Close the open bind-pose hand before curling it.
  const line = point(fingers[4]).sub(point(fingers[3])).normalize()
  const close = (a, b, amount) =>
    aim(a, b, point(a).add(point(b).sub(point(a)).normalize().lerp(line, amount)))
  for (const i of [0, 6, 9]) close(fingers[i], fingers[i + 1], 0.8)
  close(...thumb, 0.45)
  fingers.forEach((b, i) => b.rotateX(-[0.36, 0.5, 0.36][i % 3]))
}

// Point the hand along `line` and roll the wrist until its palm faces `palm`.
export function face(wrist, { middle, fingers }, line, palm, s) {
  aim(wrist, middle, point(wrist).add(line))
  const axis = point(middle).sub(point(wrist)).normalize()
  const across = point(fingers[0]).sub(point(fingers[9])).projectOnPlane(axis).normalize()
  const now = axis.clone().cross(across).multiplyScalar(-s)
  const goal = palm.clone().projectOnPlane(axis)
  if (goal.lengthSq() < 0.01) return
  goal.normalize()
  const roll = Math.atan2(axis.dot(now.clone().cross(goal)), now.dot(goal))
  wrist.rotateOnAxis(axis.applyQuaternion(wrist.getWorldQuaternion(Q()).invert()), roll)
  wrist.updateWorldMatrix(false, true)
}

export function gripBar(hand, middle, fingers, grip, direction, s) {
  // Rest the palm above the bar, with the knuckles parallel to it.
  aim(hand, middle, grip.clone().add(direction(0, 0.032, -0.023)))
  const axis = point(middle).sub(point(hand)).normalize()
  const across = point(fingers[0]).sub(point(fingers[9])).projectOnPlane(axis).normalize()
  const inward = direction(-s, 0, 0).projectOnPlane(axis).normalize()
  const roll = Math.atan2(axis.dot(across.clone().cross(inward)), across.dot(inward))
  const localAxis = axis.applyQuaternion(hand.getWorldQuaternion(Q()).invert())
  hand.rotateOnAxis(localAxis, roll)
  hand.updateWorldMatrix(false, true)
  for (let i = 0; i < 12; i += 3) {
    const [base, mid, tip] = fingers.slice(i, i + 3)
    aim(base, mid, point(base).add(direction(0, -0.039, -0.013)))
    aim(mid, tip, point(mid).add(direction(0, -0.019, 0.022)))
    tip.rotateX(-0.65)
  }
}

// Normalised cycle, fore/aft displacement, ankle height and foot pitch.
const runKeys = [
  [0, -0.325, 0.103, 0.13],
  [0.12, -0.013, 0.081, 0.43],
  [0.23, 0.279, 0.118, 0.75],
  [0.34, 0.481, 0.231, 1.24],
  [0.47, 0.51, 0.398, 1.54],
  [0.62, 0.24, 0.417, 1.41],
  [0.76, -0.145, 0.291, 0.84],
  [0.91, -0.401, 0.16, 0.21],
  [1, -0.325, 0.103, 0.13],
]
function footPath(t) {
  const i = runKeys.findIndex((k) => k[0] > t) - 1
  const a = runKeys[i],
    b = runKeys[i + 1],
    p = runKeys[i - 1] || runKeys.at(-2),
    q = runKeys[i + 2] || runKeys[1]
  const u = (t - a[0]) / (b[0] - a[0])
  return [1, 2, 3].map(
    (k) =>
      a[k] +
      u *
        (0.5 * (b[k] - p[k]) +
          u *
            (p[k] -
              2.5 * a[k] +
              2 * b[k] -
              0.5 * q[k] +
              u * (1.5 * (a[k] - b[k]) + 0.5 * (q[k] - p[k])))),
  )
}

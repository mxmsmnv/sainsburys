import { sleeveColour } from './wardrobe.js'
import * as T from 'three'
import raw from '../assets/right.glb'

// First-person arms. Shoulder, elbow and wrist use fixed bone lengths, and the
// fingers close around the object that is being held.
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion(),
  pi = Math.PI,
  clamp = T.MathUtils.clamp,
  smooth = T.MathUtils.smoothstep
const UPPER = 0.31,
  FORE = 0.275

const data = new DataView(raw.buffer, raw.byteOffset),
  end = 20 + data.getUint32(12, true),
  meta = JSON.parse(new TextDecoder().decode(raw.slice(20, end)))
function values(i, type = Float32Array) {
  const view = meta.bufferViews[meta.accessors[i].bufferView],
    a = end + 8 + (view.byteOffset || 0)
  return new type(raw.slice(a, a + view.byteLength).buffer)
}
const inverse = values(6),
  bind = Array.from({ length: 25 }, (_, i) => new T.Matrix4().fromArray(inverse, i * 16).invert()),
  joints = bind.map((m) => V().setFromMatrixPosition(m))
const parentOf = (i) => (i === 0 ? -1 : [1, 5, 10, 15, 20].includes(i) ? 0 : i - 1)
const chains = [6, 11, 16, 21]

const geometry = new T.BufferGeometry()
for (const [i, key, size] of [
  [0, 'position', 3],
  [1, 'normal', 3],
  [3, 'skinIndex', 4],
  [4, 'skinWeight', 4],
])
  geometry.setAttribute(key, new T.BufferAttribute(values(i, i === 3 ? Uint8Array : Float32Array), size))
geometry.setIndex(new T.BufferAttribute(values(5, Uint16Array), 1))
{
  // Tuck the open end of the hand inside the forearm so that the wrist can bend.
  const verts = geometry.attributes.position
  for (let i = 0; i < verts.count; i++) {
    const k = 1 - 0.42 * smooth(verts.getY(i), 0.05, 0.072)
    verts.setX(i, joints[0].x + (verts.getX(i) - joints[0].x) * k)
    verts.setZ(i, joints[0].z + (verts.getZ(i) - joints[0].z) * k)
  }
  // Lighter palms, warmer knuckles and fingertips.
  const p = geometry.attributes.position,
    n = geometry.attributes.normal,
    tone = new Float32Array(p.count * 3),
    at = V()
  const knuckles = [2, 3, 6, 7, 8, 11, 12, 13, 16, 17, 18, 21, 22, 23].map((i) => joints[i]),
    tips = [4, 9, 14, 19, 24].map((i) => joints[i])
  for (let i = 0; i < p.count; i++) {
    at.fromBufferAttribute(p, i)
    const palm = smooth(-n.getX(i), -0.1, 0.8)
    const joint = Math.max(...knuckles.map((k) => 1 - smooth(at.distanceTo(k), 0.004, 0.017))) * (1 - palm)
    const tip = Math.max(...tips.map((k) => 1 - smooth(at.distanceTo(k), 0.004, 0.02)))
    tone[i * 3] = 1 + 0.13 * palm - 0.1 * joint + 0.05 * tip
    tone[i * 3 + 1] = 1 + 0.12 * palm - 0.17 * joint - 0.03 * tip
    tone[i * 3 + 2] = 1 + 0.12 * palm - 0.17 * joint - 0.01 * tip
  }
  geometry.setAttribute('color', new T.BufferAttribute(tone, 3))
}
const skin = new T.MeshStandardMaterial({
    color: 0xc98a66,
    roughness: 0.6,
    vertexColors: true,
  }),
  nail = new T.MeshStandardMaterial({ color: 0xdaa388, roughness: 0.34 })

// Knuckles, tendons, finger creases and pores, drawn as relief in the bind pose of the hand.
const relief = skin.clone()
{
  const v3 = (v) => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`
  const row = (list) => list.map((v) => v3(v)).join(',')
  const mcp = [6, 11, 16, 21].map((i) => joints[i])
  const gaps = [0, 1, 2].map((i) => mcp[i].clone().lerp(mcp[i + 1], 0.5).add(V(0.004, -0.007, 0)))
  const bends = [7, 12, 17, 22, 8, 13, 18, 23, 2, 3].map((i) => joints[i])
  relief.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 bindAt;varying vec3 bindN;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n bindAt=position;bindN=normal;')
    s.fragmentShader =
      `varying vec3 bindAt;varying vec3 bindN;
      float grit(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 n=vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.));
        #define H(n) fract(sin(n)*43758.5453)
        vec4 a=mix(H(n),H(n+1.),f.x);vec2 b=mix(a.xz,a.yw,f.y);return mix(b.x,b.y,f.z);}
      float relief(vec3 p){
        float back=smoothstep(-.1,.65,bindN.x),h=0.;
        vec3 mcp[4]=vec3[4](${row(mcp)});
        vec3 gap[3]=vec3[3](${row(gaps)});
        vec3 bend[10]=vec3[10](${row(bends)});
        vec3 root=${v3(joints[0])};
        for(int i=0;i<4;i++){
          vec2 q=(p-mcp[i]).yz;
          h+=back*.0026*exp(-dot(q,q)/5.2e-5);
          vec2 a=root.yz+vec2(0.,(float(i)-1.5)*.006),d=mcp[i].yz-a;
          float t=clamp(dot(p.yz-a,d)/dot(d,d),0.,1.);
          float off=length(p.yz-a-d*t);
          h+=back*.00085*exp(-off*off/7e-6)*smoothstep(.12,.4,t)*(1.-smoothstep(.85,1.,t));
        }
        for(int i=0;i<3;i++){vec2 q=(p-gap[i]).yz;h-=back*.0021*exp(-dot(q,q)/3.4e-5);}
        for(int i=0;i<10;i++){
          vec3 q=p-bend[i];
          float near=exp(-dot(q,q)/(i<4?1.1e-4:6e-5));
          h+=near*(back*.0005-.00026*pow(.5+.5*sin(q.y*2600.+grit(p*400.)*2.),3.));
        }
        // The fine grain of the skin.
        return h+.00007*grit(p*900.)+.00003*grit(p*2300.);
      }
      ` +
      s.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          float lift=relief(bindAt);
          vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
          vec3 r1=cross(sy,normal),r2=cross(normal,sx);
          float det=dot(sx,r1);
          vec3 slope=sign(det)*(dFdx(lift)*r1+dFdy(lift)*r2);
          normal=normalize(abs(det)*normal-slope*.9);`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float mottle=grit(bindAt*140.);
          diffuseColor.rgb*=mix(vec3(.93,.87,.86),vec3(1.05,1.04,1.02),mottle);`,
        )
  }
}

function weave() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  c.fillStyle = '#777'
  c.fillRect(0, 0, 128, 128)
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const v = (x + y) % 2 ? 150 : 96
      c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
      c.fillRect(x * 4, y * 4, 3, 3)
    }
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(5, 14)
  map.anisotropy = 4
  return map
}
const cloth = new T.MeshStandardMaterial({
    color: 0x4b4c48,
    roughness: 0.93,
    side: T.DoubleSide,
    bumpMap: weave(),
    bumpScale: 0.35,
  }),
  cuffCloth = new T.MeshStandardMaterial({
    color: 0x444541,
    roughness: 0.9,
    side: T.DoubleSide,
  }),
  button = new T.MeshStandardMaterial({ color: 0x24231f, roughness: 0.35 })

// A tube along +Y in the bind pose. Bones: upper arm, forearm, rolling wrist.
function tube(rows, radius, segments = 28) {
  const g = new T.BufferGeometry(),
    pos = [],
    uv = [],
    index = [],
    si = [],
    sw = []
  rows.forEach((y, r) => {
    const elbow = smooth(y, UPPER - 0.065, UPPER + 0.065),
      roll = smooth(y, UPPER + 0.05, UPPER + FORE - 0.05) * elbow
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * pi * 2,
        [rx, rz, dy = 0] = radius(y, a, r)
      pos.push(rx * Math.cos(a), y + dy, rz * Math.sin(a))
      uv.push(i / segments, y / (UPPER + FORE))
      si.push(0, 1, 2, 0)
      sw.push(1 - elbow, elbow - roll, roll, 0)
      if (r && i) {
        const b = r * (segments + 1) + i,
          c = b - segments - 1
        index.push(c - 1, b - 1, c, c, b - 1, b)
      }
    }
  })
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
// Half the thickness and width of the hand where it meets the forearm.
const WRIST = [0.0206, 0.0292]
const wristY = UPPER + FORE,
  span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const sleeveGeometry = tube(span(0, wristY - 0.082, 84), (y, a) => {
  const cap = Math.sqrt(1 - (1 - Math.min(1, y / 0.055)) ** 2)
  const base =
    (y < UPPER ? T.MathUtils.lerp(0.053, 0.048, y / UPPER) : 0.048 - 0.0085 * smooth(y, UPPER, wristY)) * cap
  const near = Math.exp(-(((y - UPPER) / 0.075) ** 2)),
    bunch = Math.exp(-(((y - wristY + 0.12) / 0.055) ** 2))
  const fold =
    near * 0.0034 * Math.sin(y * 118 + 2.4 * Math.sin(a + 0.6)) * (0.55 + 0.45 * Math.cos(a - 1.1)) +
    bunch * 0.0021 * Math.sin(y * 171 + 2.7 * Math.sin(a + 2.4)) * (0.5 + 0.5 * Math.sin(a * 2 + y * 40)) +
    0.0017 * Math.sin(y * 47 + 2.6 * Math.sin(a + 1.9)) * Math.sin(a + y * 23)
  return [base + fold, (base + fold) * 0.94]
})
const cuffRows = [
  [-0.096, 0.0385],
  [-0.094, 0.0408],
  [-0.09, 0.0412],
  [-0.062, 0.0404],
  [-0.034, 0.0399],
  [-0.03, 0.0393],
  [-0.029, 0.0378],
  [-0.036, 0.0366],
  [-0.06, 0.0366],
]
const cuffGeometry = tube(
  cuffRows.map(([y]) => wristY + y),
  (y, a, r) => {
    const flap = 0.0011 * smooth(Math.cos(a - 2.6), 0.55, 0.6)
    return [cuffRows[r][1] + flap, (cuffRows[r][1] + flap) * 0.86]
  },
)
// The skin of the wrist runs on over the heel of the hand, so it folds without a seam.
const wristGeometry = tube(span(wristY - 0.095, wristY + 0.028, 20), (y) => {
  const k = smooth(y, wristY - 0.09, wristY - 0.01),
    close = 1.02 - 0.3 * smooth(y, wristY + 0.008, wristY + 0.028)
  return [T.MathUtils.lerp(0.0285, WRIST[0], k) * close, T.MathUtils.lerp(0.031, WRIST[1], k) * close]
})
{
  const p = wristGeometry.attributes.position,
    index = wristGeometry.attributes.skinIndex,
    weight = wristGeometry.attributes.skinWeight
  for (let i = 0; i < p.count; i++) {
    const k = smooth(p.getY(i), wristY - 0.024, wristY + 0.016)
    index.setW(i, 3)
    weight.setXYZW(i, weight.getX(i) * (1 - k), weight.getY(i) * (1 - k), weight.getZ(i) * (1 - k), k)
  }
}
wristGeometry.setAttribute(
  'color',
  new T.Float32BufferAttribute(new Float32Array(wristGeometry.attributes.position.count * 3).fill(1), 3),
)

const jointGeometry = new T.SphereGeometry(1, 24, 16)
jointGeometry.setAttribute(
  'color',
  new T.Float32BufferAttribute(new Float32Array(jointGeometry.attributes.position.count * 3).fill(1), 3),
)

// Bind frame of the right hand: fingers along -Y, palm along -X, thumb towards -Z.
const rest = {
  fingers: V(0, -1, 0),
  palm: V(-1, 0, 0),
}
function orient(point, palm) {
  const f = point.clone().normalize(),
    p = palm.clone().addScaledVector(f, -palm.dot(f)).normalize()
  const x = p.clone().negate(),
    y = f.clone().negate()
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y)))
}
// Finger joint angles for a loose hand (0) through to a fist (1).
function fingers(curl, spread = 0) {
  const each = Array.isArray(curl) ? curl : [curl * 0.92, curl, curl * 1.04, curl * 1.08]
  return each.map((c, i) => [0.1 + 1.28 * c, 0.16 + 1.5 * c, 0.1 + 0.85 * c, spread * (i - 1.4) * 0.1])
}
function thumbs(close = 0.35, across = 0.3) {
  return [0.5 * across, 0.12 + 0.62 * close, 0.12 + 0.72 * close, across]
}

function skeleton() {
  const bones = bind.map(() => new T.Bone())
  bones.forEach((b, i) => {
    const j = parentOf(i)
    if (j >= 0) bones[j].add(b)
    const local = j < 0 ? bind[i].clone() : bind[j].clone().invert().multiply(bind[i])
    local.decompose(b.position, b.quaternion, b.scale)
    b.rest = b.quaternion.clone()
  })
  return bones
}
const tmp = Q(),
  axisX = V(1, 0, 0),
  axisY = V(0, 1, 0)
function flex(bones, pose) {
  chains.forEach((j, i) => {
    const f = pose.fingers[i]
    for (let n = 0; n < 3; n++) {
      const b = bones[j + n]
      b.quaternion.copy(b.rest)
      if (!n) b.quaternion.multiply(tmp.setFromAxisAngle(axisY, f[3]))
      b.quaternion.multiply(tmp.setFromAxisAngle(axisX, -f[n]))
    }
  })
  const [base, mid, tip, across] = pose.thumb
  for (let j = 1; j <= 3; j++) {
    const b = bones[j]
    b.quaternion.copy(b.rest)
    if (j === 1) b.quaternion.multiply(tmp.setFromAxisAngle(axisY, -0.42 + 0.5 * across))
    b.quaternion.multiply(tmp.setFromAxisAngle(axisX, -[base, mid, tip][j - 1]))
  }
}

// Close each finger around a round bar until it touches. Results only depend on
// the bar inside the hand frame, so the wrist can move without solving again.
const solved = new Map()
let probe
function wrap(radius, tilt, seat, loose) {
  const key = [radius, tilt, seat, loose].join()
  if (solved.has(key)) return solved.get(key)
  probe ||= skeleton()
  const bar = joints[0].clone().add(V(-(radius + 0.0155), -seat, 0))
  const line = V(0, -Math.sin(tilt), -Math.cos(tilt))
  const a = V(),
    b = V(),
    mid = V()
  const gap = (p) => p.sub(bar).cross(line).length()
  const pose = { fingers: fingers(0), thumb: thumbs(0.62, 0.85) }
  pose.fingers.forEach((f, i) => {
    const limits = [1.5, 1.75, 1.05]
    f[0] = f[1] = f[2] = 0
    for (let n = 0; n < 3; n++) {
      const flesh = [0.0125, 0.0105, 0.0095][n] - 0.002
      for (let angle = 0; angle <= limits[n]; angle += 0.045) {
        f[n] = angle
        flex(probe, pose)
        probe[0].updateMatrixWorld(true)
        a.setFromMatrixPosition(probe[chains[i] + n].matrixWorld)
        b.setFromMatrixPosition(probe[chains[i] + n + 1].matrixWorld)
        mid.lerpVectors(a, b, 0.55)
        if (Math.min(gap(mid), gap(b)) < radius + flesh) break
      }
      f[n] *= 1 - loose
    }
  })
  solved.set(key, pose)
  return pose
}

const mirrored = (v) => V(-v.x, v.y, v.z)
function limb(parent, left) {
  const root = new T.Group()
  parent.add(root)
  if (left) root.scale.x = -1
  const wrist = new T.Group()
  root.add(wrist)
  const mesh = new T.SkinnedMesh(geometry, relief),
    bones = skeleton()
  mesh.add(bones[0])
  mesh.bind(
    new T.Skeleton(
      bones,
      bind.map((m) => m.clone().invert()),
    ),
    new T.Matrix4(),
  )
  mesh.position.copy(joints[0]).negate()
  mesh.frustumCulled = false
  wrist.add(mesh)
  // A rounded wrist joint fills the gap when the hand bends.
  const joint = new T.Mesh(jointGeometry, skin)
  joint.scale.set(WRIST[0] * 0.92, 0.02, WRIST[1] * 0.92)
  wrist.add(joint)
  const plate = new T.SphereGeometry(1, 14, 10)
  for (const [j, w, l] of [
    [3, 0.0068, 0.0083],
    [8, 0.0054, 0.0068],
    [13, 0.0056, 0.007],
    [18, 0.0053, 0.0067],
    [23, 0.0045, 0.0056],
  ]) {
    const o = new T.Mesh(plate, nail)
    o.scale.set(w, 0.0019, l)
    const length = joints[j + 1].distanceTo(joints[j])
    o.position.set(0, j === 3 ? 0.0072 : 0.0063, -length * 0.93)
    o.rotation.x = -0.16
    bones[j].add(o)
  }

  const arm = [0, UPPER, wristY, wristY].map(() => new T.Bone())
  arm[1].position.y = UPPER
  arm[2].position.y = arm[3].position.y = wristY
  const frame = new T.Skeleton(
    arm,
    [0, UPPER, wristY, wristY].map((y) => new T.Matrix4().makeTranslation(0, -y, 0)),
  )
  const sleeve = new T.Group()
  root.add(sleeve)
  sleeve.add(...arm)
  for (const [g, m] of [
    [sleeveGeometry, cloth],
    [cuffGeometry, cuffCloth],
    [wristGeometry, skin],
  ]) {
    const o = new T.SkinnedMesh(g, m)
    o.bind(frame, new T.Matrix4())
    o.frustumCulled = false
    sleeve.add(o)
  }
  for (const y of [-0.04, -0.058, -0.076]) {
      const o = new T.Mesh(new T.CylinderGeometry(0.0046, 0.0046, 0.0022, 16), button)
      o.position.set(0.0415 * Math.cos(2.6), y, 0.0357 * Math.sin(2.6))
      o.rotation.set(0, -2.6, -pi / 2)
      arm[2].add(o)
    }

  // Mirror the inputs for the left side, then solve everything as a right arm.
  function apply(pose, shoulder, pole) {
    // First-person hands are rendered in a separate scene.
    cloth.color.setHex(sleeveColour())
    cuffCloth.color.copy(cloth.color).multiplyScalar(.8)
    const flip = left ? mirrored : (v) => v.clone()
    const at = flip(pose.at),
      s = flip(shoulder),
      q = pose.turn.clone()
    if (left) q.set(q.x, -q.y, -q.z, q.w)
    wrist.position.copy(at)
    wrist.quaternion.copy(q)
    flex(bones, pose)
    // The forearm enters the hand just behind the wrist joint.
    const reach = at.clone().sub(s),
      far = reach.length(),
      upper = Math.max(UPPER, far - FORE + 0.004)
    const dir = reach.normalize(),
      d = clamp(far, Math.abs(upper - FORE) + 0.02, upper + FORE)
    const along = (upper * upper - FORE * FORE + d * d) / (2 * d),
      side = flip(pole)
    side.addScaledVector(dir, -dir.dot(side)).normalize()
    const elbow = s
      .clone()
      .addScaledVector(dir, along)
      .addScaledVector(side, Math.sqrt(Math.max(0, upper * upper - along * along)))
    const hinge = side.clone().cross(dir).normalize()
    function set(bone, from, to, across) {
      const y = to.clone().sub(from).normalize(),
        x = across.clone().addScaledVector(y, -across.dot(y)).normalize()
      bone.position.copy(from)
      bone.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y)))
    }
    const back = rest.palm.clone().negate().applyQuaternion(q)
    set(arm[0], s, elbow, hinge)
    arm[0].scale.set(1, upper / UPPER, 1)
    set(arm[2], at, at.clone().add(at.clone().sub(elbow)), back)
    set(arm[1], elbow, at, back)
    arm[3].position.copy(at)
    arm[3].quaternion.copy(q).multiply(tmp.setFromAxisAngle(axisX, pi))
  }
  return { root, apply }
}

export function firstPersonArms(cam) {
  const arms = new T.Group(),
    own = new T.Scene()
  own.add(arms)
  const sides = { left: limb(arms, true), right: limb(arms, false) }
  // The torso follows the camera position and heading, but not its pitch.
  const eye = V(),
    facing = Q()
  let braced = false
  function follow() {
    if (braced) return
    const heading = Q().setFromEuler(
      new T.Euler(0, new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ').y, 0),
    )
    if (arms.parent === own) {
      eye.set(0, 0, 0)
      facing.copy(cam.quaternion).invert().multiply(heading)
    } else {
      arms.updateWorldMatrix(true, false)
      eye.copy(arms.worldToLocal(cam.position.clone()))
      facing.copy(arms.getWorldQuaternion(Q()).invert()).multiply(heading)
    }
  }
  const body = (x, y, z) => V(x, y, z).applyQuaternion(facing).add(eye)
  const way = (x, y, z) => V(x, y, z).applyQuaternion(facing)

  function resolve(side, spec) {
    if (spec.turn) return spec
    if (spec.axis) {
      // `axis` points towards the thumb. The strap or bar crosses the palm diagonally.
      const { at, radius = 0.012, tilt = 0.2, seat = 0.079, loose = 0 } = spec
      const s = side === 'left' ? -1 : 1
      const axis = spec.axis.clone().normalize(),
        palm = spec.palm.clone().addScaledVector(axis, -spec.palm.dot(axis)).normalize()
      const forward = palm.clone().cross(axis).multiplyScalar(s)
      const point = forward.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(axis, Math.sin(tilt))
      return {
        at: at
          .clone()
          .addScaledVector(point, -seat)
          .addScaledVector(palm, -(radius + 0.0155)),
        turn: turnFor(side, point, palm),
        ...wrap(radius, tilt, seat, loose),
        ...(spec.thumb && { thumb: spec.thumb }),
      }
    }
    return {
      at: spec.at,
      turn: turnFor(side, spec.point, spec.palm),
      fingers: fingers(spec.curl ?? 0.2, spec.spread),
      thumb: spec.thumb || thumbs(),
    }
  }
  function turnFor(side, point, palm) {
    if (side !== 'left') return orient(point, palm)
    const q = orient(mirrored(point), mirrored(palm))
    return q.set(q.x, -q.y, -q.z, q.w)
  }
  function mix(a, b, k) {
    if (k <= 0) return a
    if (k >= 1) return b
    const blend = (x, y) => x.map((v, i) => T.MathUtils.lerp(v, y[i], k))
    return {
      at: a.at.clone().lerp(b.at, k),
      turn: a.turn.clone().slerp(b.turn, k),
      fingers: a.fingers.map((f, i) => blend(f, b.fingers[i])),
      thumb: blend(a.thumb, b.thumb),
    }
  }
  // Out of view, elbow soft and palm towards the thigh.
  function idle(side) {
    const s = side === 'left' ? -1 : 1
    return {
      at: body(s * 0.29, -0.66, -0.14),
      point: way(-s * 0.05, -0.82, -0.55),
      palm: way(-s, -0.1, 0.1),
      curl: 0.26,
    }
  }
  // Hold an object from the side: palm against it, fingers behind, thumb in front.
  function beside(side, at, half, { down = 0, open = 0 } = {}) {
    const s = side === 'left' ? -1 : 1
    const point = way(-s * 0.2, 0.04 - 0.75 * down, -1).normalize(),
      palm = way(-s, -0.1, -0.16).normalize()
    return {
      at: at
        .clone()
        .addScaledVector(point, -0.083)
        .addScaledVector(palm, -(half + 0.0165 + 0.03 * open)),
      point,
      palm,
      curl: half < 0.03 ? 0.42 - 0.2 * open : 0.2 - 0.09 * open,
      thumb: thumbs(0.32 - 0.25 * open, 0.95 - 0.5 * open),
    }
  }
  // Thumb and index finger meet on a thin edge. The other fingers stay soft.
  function pinch(side, at, point = way(-0.55, 0.42, -0.72), palm = way(-0.62, -0.34, -0.7)) {
    const f = point.clone().normalize(),
      p = palm.clone().addScaledVector(f, -palm.dot(f)).normalize()
    const s = side === 'left' ? -1 : 1
    const r = f.clone().cross(p).multiplyScalar(s)
    return {
      at: at
        .clone()
        .addScaledVector(f, -0.118)
        .addScaledVector(p, -0.052)
        .addScaledVector(r, -0.02),
      point: f,
      palm: p,
      curl: [0.4, 0.52, 0.62, 0.7],
      thumb: [0.3, 0.34, 0.3, 0.86],
    }
  }
  function set(side, from, to = null, k = 0) {
    follow()
    let pose = resolve(side, from || idle(side))
    if (to) pose = mix(pose, resolve(side, to), clamp(k, 0, 1))
    const s = side === 'left' ? -1 : 1,
      limb = sides[side]
    limb.root.visible = true
    // Something carried in front is held from further back, so the forearm runs forward into the hand
    // instead of rising steeply and folding the wrist.
    const far = Math.max(from?.carry || 0, to?.carry || 0) * (to ? (from?.carry ? 1 - k : k) : 1)
    limb.apply(
      pose,
      body(s * (0.185 + 0.03 * far), -0.255 - 0.15 * far, -0.035 + 0.17 * far),
      way(s * (0.62 - 0.1 * far), -1, 0.42),
    )
  }
  return {
    arms,
    scene: own,
    set,
    idle,
    beside,
    pinch,
    body(...v) {
      follow()
      return body(...v)
    },
    way(...v) {
      follow()
      return way(...v)
    },
    get facing() {
      follow()
      return facing.clone()
    },
    hide(...names) {
      for (const side of names.length ? names : ['left', 'right']) sides[side].root.visible = false
    },
    // Fix the torso to a seat so that looking around does not move the arms.
    brace(at, turn = Q()) {
      braced = !!at
      if (!at) return
      eye.copy(at)
      facing.copy(turn)
    },
    home() {
      braced = false
      own.add(arms)
    },
  }
}

// Half the width of a product as it faces the shopper.
export function halfWidth(group, angle = 0) {
  const box = new T.Box3(),
    turn = new T.Matrix4().makeRotationY(-angle)
  for (const o of group.children) {
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    o.updateMatrix()
    box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix).applyMatrix4(turn))
  }
  return Math.min(0.12, ((box.max.x - box.min.x) / 2) * group.scale.x)
}

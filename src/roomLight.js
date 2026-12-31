import * as T from 'three'

// Shops are lit from their own ceilings, by day and by night. The surface keeps its texture
// and colour, and the light depends only on which way it faces.
const lit = new Map()
export function roomLight(material) {
  if (material.isShaderMaterial || material.isMeshBasicMaterial || material.transparent) return material
  if (lit.has(material)) return lit.get(material)
  const copy = material.clone()
  const before = material.onBeforeCompile,
    key = material.customProgramCacheKey
  copy.onBeforeCompile = (shader, renderer) => {
    before?.call(copy, shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float roomUp=(vec4(normalize(normal),0.)*viewMatrix).y;
      vec3 roomRay=normalize(vViewPosition);
      float roomFace=abs(dot(normalize(normal),roomRay));
      outgoingLight=outgoingLight*.12+diffuseColor.rgb*vec3(1.,.93,.82)*(.6+.3*max(roomUp,0.)-.14*max(-roomUp,0.)+.2*roomFace);
      #include <opaque_fragment>
      gl_FragColor.a=.25; // Read by ambient.glsl`,
    )
  }
  copy.customProgramCacheKey = () => 'room' + key.call(material)
  lit.set(material, copy)
  lit.set(copy, copy) // Already lit
  return copy
}
export const plainRoom = roomLight(new T.MeshLambertMaterial({ color: 0xffffff }))

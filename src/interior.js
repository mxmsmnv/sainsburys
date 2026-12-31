import * as T from 'three'

// Finishes shared by the flat and the staircase. Edges get a small radius in real units, and
// timber follows the longest side of each part, whatever its proportions.
export function soften(mat, { grain = 0, cloth = false } = {}) {
  const before = mat.onBeforeCompile
  mat.onBeforeCompile = (s, r) => {
    before?.call(mat, s, r)
    s.vertexShader =
      'attribute vec3 inset; varying vec3 partAt;\n' +
      s.vertexShader
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          #ifdef USE_INSTANCING
            mat4 part=instanceMatrix;
          #else
            mat4 part=modelMatrix;
          #endif
          vec3 extent=vec3(length(part[0].xyz),length(part[1].xyz),length(part[2].xyz));
          partAt=position*extent;
          #if defined(USE_MAP) && ${grain ? 1 : 0}
          if(dot(inset,inset)>.5){
            vec3 q=position*extent,face=abs(normal);
            vec2 c,e;
            if(face.x>.5){c=q.zy;e=extent.zy;}else if(face.y>.5){c=q.xz;e=extent.xz;}else{c=q.xy;e=extent.xy;}
            if(e.y>e.x)c=c.yx;
            // Neighbouring boards are cut from different places in the plank.
            c+=fract(part[3].xz*vec2(3.71,5.13)+part[3].y*1.9);
            vMapUv=c/${(grain || 1).toFixed(2)};
            #ifdef USE_BUMPMAP
            vBumpMapUv=vMapUv;
            #endif
            #ifdef USE_ROUGHNESSMAP
            vRoughnessMapUv=vMapUv;
            #endif
          }
          #endif`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          transformed-=sign(position)*inset*min(.0035,.24*min(extent.x,min(extent.y,extent.z)))/max(extent,vec3(1e-4));`,
        )
    s.fragmentShader = 'varying vec3 partAt;\n' + s.fragmentShader
    if (cloth)
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float near=1.-smoothstep(.7,2.6,length(vViewPosition));
          vec3 th=sin(partAt*2100.);
          diffuseColor.rgb*=1.+near*.13*(th.x*th.y+th.y*th.z);
          vec3 slub=sin(partAt*vec3(37.,51.,43.)+sin(partAt.zxy*29.)*1.6);
          diffuseColor.rgb*=.97+.045*slub.x*slub.y;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `// The nap of the cloth catches light at a grazing angle.
          outgoingLight+=diffuseColor.rgb*.42*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6);
          #include <opaque_fragment>`,
        )
  }
  const key = 'soft' + grain + cloth
  mat.customProgramCacheKey = () => key
  return mat
}

export function timber(finishes, color, roughness = 0.45) {
  const map = finishes.get(0x87462a).map
  return soften(new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.35, color, roughness }), { grain: 1.15 })
}

// A turned baluster one metre high, with a square foot blended into rings and a vase.
export function baluster(segments = 14) {
  const profile = [
    [0.02, 0], [0.02, 0.1], [0.013, 0.115], [0.019, 0.13], [0.013, 0.145], [0.0125, 0.17], [0.021, 0.25], [0.023, 0.31],
    [0.017, 0.41], [0.011, 0.55], [0.0095, 0.7], [0.0125, 0.765], [0.018, 0.78], [0.012, 0.8], [0.0125, 0.85], [0.018, 0.875], [0.018, 1],
  ]
  return new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y - 0.5)), segments)
}

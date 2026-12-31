import * as T from 'three'
import { skyShader, skyUniforms } from './sky.js'

// One material draws every domestic window. The joinery is laid out in metres from the size of
// the opening. A room, curtains and blinds are traced behind the glass, so they shift with the
// view, and every pane is set at a slightly different angle, as old glass is.
export function sashWindows(london) {
  const mat = new T.MeshLambertMaterial({ color: 0xffffff })
  mat.customProgramCacheKey = () => 'sash-window'
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms, { london: { value: london } })
    s.vertexShader =
      'varying vec3 spotAt,faceN,faceT; varying vec4 opening; varying float flatFace;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        mat3 turn=mat3(instanceMatrix);
        vec3 n0=normal;
        bool side=abs(n0.x)>.5;
        flatFace=abs(n0.y)>.5?1.:0.;
        vec3 t0=side?vec3(0.,0.,-sign(n0.x)):vec3(n0.z<0.?-1.:1.,0.,0.);
        faceN=normalize(turn*n0);faceT=normalize(turn*t0);
        opening=vec4(dot(position,t0),position.y,length(turn*t0),length(turn[1]));
        opening.xy*=opening.zw;
        if(min(opening.z,opening.w)<.3)flatFace=1.;
        spotAt=(instanceMatrix*vec4(position,1.)).xyz;`,
      )
    s.fragmentShader =
      skyShader +
      `
      uniform sampler2D london;
      varying vec3 spotAt,faceN,faceT; varying vec4 opening; varying float flatFace;
      float h1(vec3 p){return fract(sin(dot(floor(p*2.+.5),vec3(12.98,78.23,37.71)))*4375.5);}
      vec3 behind; float wood;
      vec3 street(vec3 r){
        vec2 uv=vec2(.42+atan(r.x,r.z)/6.2831853,.5+asin(clamp(r.y,-1.,1.))/3.14159265);
        vec3 c=texture2D(london,uv).rgb*(.12+.88*climate.x);
        return r.y>.05?mix(c,skyAt(r),smoothstep(.05,.3,r.y)):c;
      }
      ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
        vec2 size=opening.zw,at=opening.xy+size*.5;
        vec3 id=spotAt-faceT*opening.x-vec3(0.,opening.y,0.);
        float seed=h1(id),seed2=h1(id.zxy+7.3);
        bool sash=size.x<1.95&&size.y>size.x*.95;
        float rim=min(.062,size.x*.09);
        vec2 e=min(at,size-at);
        float frame=min(e.x,e.y);
        // Two sliding sashes with slender glazing bars, or plain lights in wide openings.
        float cols=sash?(size.x>1.24?3.:2.):max(1.,floor(size.x/.85+.5));
        vec2 inner=vec2(size.x-2.*rim,size.y-2.*rim),q=at-rim;
        float mid=inner.y*.5,upper=step(mid,q.y);
        vec2 cell=vec2(inner.x/cols,sash?mid*.5:inner.y);
        vec2 grid=q/cell,part=fract(grid);
        vec2 gap=min(part,1.-part)*cell;
        float bar=sash?min(gap.x,gap.y):gap.x;
        float rail=sash?abs(q.y-mid):9.;
        float stile=min(min(q.x,inner.x-q.x),min(q.y,inner.y-q.y));
        float px=max(fwidth(at.x),fwidth(at.y))+.0005;
        float solid=max(1.-smoothstep(.034,.034+px,stile),max(1.-smoothstep(.011,.011+px,bar),1.-smoothstep(.024,.024+px,rail)));
        solid=max(solid,step(frame,rim));
        solid=max(solid,flatFace);
        wood=solid;
        // Shade the inside edges of each moulding.
        float bead=sash?min(smoothstep(.0,.011,bar),1.):1.;
        float step1=smoothstep(rim-.012,rim,frame)*(1.-smoothstep(rim,rim+.016,frame));
        vec3 paint=vec3(.80,.78,.72)*(1.-.38*step1)*(.86+.14*bead);
        if(sash&&upper<.5)paint*=.9-.4*(1.-smoothstep(.03,.075,mid-q.y+.0));
        paint*=1.-.45*(1.-smoothstep(0.,.16,size.y-at.y))*(1.-flatFace);
        // The painted joinery takes light normally. The glass is composed below.
        diffuseColor.rgb=paint*solid;
        behind=vec3(0.);
        if(solid<.999){
          vec3 view=normalize(spotAt-cameraPosition);
          vec3 d=vec3(dot(view,faceT),view.y,max(.02,-dot(view,faceN)));
          vec3 o=vec3(at-size*.5,0.);
          float lamp=step(.52,seed2);
          float dusk=1.-smoothstep(.12,.85,climate.x);
          // Trace a plain room: side walls, floor, ceiling and the wall at the back.
          vec3 lo=vec3(-size.x*.5-.75,-size.y*.5-.78,0.),hi=vec3(size.x*.5+.9,size.y*.5+.42,2.7+seed*1.5);
          vec3 far=mix(lo,hi,step(0.,d)),t3=(far-o)/(d+1e-5*(step(0.,d)*2.-1.));
          float t=min(t3.x,min(t3.y,t3.z));
          vec3 hit=o+d*t;
          vec3 wall=mix(mix(vec3(.62,.56,.46),vec3(.42,.48,.47),step(.35,seed)),vec3(.6,.42,.36),step(.8,seed));
          vec3 room=wall;
          if(t==t3.y)room=d.y>0.?vec3(.72,.7,.65):vec3(.26,.16,.09);
          else if(t==t3.z){
            vec2 w=hit.xy-vec2(mix(-.35,.4,seed2),.12);
            vec2 f=abs(w)-vec2(.36,.27);
            float pic=max(f.x,f.y);
            room=mix(room,mix(vec3(.21,.27,.25),vec3(.5,.36,.22),seed2),1.-step(-.04,pic));
            if(pic<0.&&pic>-.04)room=vec3(.24,.15,.07);
            if(hit.y<lo.y+.55)room*=.4;
          }
          room*=mix(1.,.34,smoothstep(0.,3.6,hit.z));
          vec3 bulb=vec3(mix(-.4,.5,seed),size.y*.5+.02,1.35);
          float glow=exp(-1.1*length(hit-bulb));
          vec3 close=o+d*clamp(dot(bulb-o,d),0.,5.);
          float shade=1.-smoothstep(.13,.17,length((close-bulb)*vec3(1.,1.35,1.)));
          vec3 night=room*vec3(1.5,1.02,.6)*(.35+2.2*glow)+vec3(1.5,1.08,.6)*shade*step(close.z,hit.z);
          behind=room*vec3(.17,.18,.19)*climate.x+night*lamp*dusk*.95+vec3(.004,.006,.011);
          // Curtains hang a hand's width behind the glass.
          vec3 c=o+d*(.13/d.z);
          float open=size.x*(.5-mix(.11,.27,seed2));
          float drape=smoothstep(open-.012,open,abs(c.x)+.035*sin(c.y*1.9+seed*6.));
          if(drape>0.){
            float fold=.62+.38*sin(c.x*mix(74.,96.,seed)+1.4*sin(c.y*2.3));
            vec3 cloth=mix(mix(vec3(.66,.61,.52),vec3(.35,.4,.37),step(.45,seed2)),vec3(.43,.2,.16),step(.86,seed));
            cloth*=fold;
            behind=mix(behind,cloth*(.36*climate.x+lamp*dusk*vec3(.72,.46,.25)+.01),drape);
          }
          float blind=size.y*.5-size.y*mix(.05,.36,step(.55,seed)*seed2);
          if(c.y>blind)behind=vec3(.62,.59,.52)*(.4*climate.x+lamp*dusk*vec3(.72,.5,.3))*(.94+.06*sin(c.y*150.));
          // Uneven panes reflect slightly different parts of the street.
          vec2 pane=floor(grid);
          vec2 warp=vec2(h1(id+vec3(pane*3.1,2.)),h1(id+vec3(pane.yx*2.7,5.)))-.5;
          warp+=.22*vec2(sin(at.y*7.+seed*9.),sin(at.x*8.+at.y*3.));
          vec3 nn=normalize(faceN+faceT*warp.x*.045+vec3(0.,warp.y*.045,0.));
          vec3 r=reflect(view,nn);
          float fres=.085+.9*pow(1.-clamp(-dot(view,nn),0.,1.),4.);
          vec3 mirror=street(r)*vec3(.86,.95,1.);
          behind=mix(behind,mirror,clamp(fres+.16*climate.x,0.,.93));
          float recess=(1.-smoothstep(0.,.11,min(gap.y*2.,inner.y-q.y)))*.5;
          behind*=1.-recess*.6;
          if(sash&&upper<.5)behind*=1.-.45*(1.-smoothstep(.02,.1,mid-q.y));
          behind*=1.-solid;
        }`,
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=behind;')
  }
  return mat
}

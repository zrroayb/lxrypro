import { Color, ShaderMaterial, Vector4 } from "three";
import { env, sky } from "./materials";

const NOISE = /* glsl */ `
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
const SKY = /* glsl */ `
uniform vec3 uTop,uHor,uGlow,uSun;
vec3 skyAt(vec3 d){float h=clamp(abs(d.y),0.,1.);return mix(uHor,uTop,pow(h,.55))+uGlow*.8*pow(max(dot(d,uSun),0.),4.);}
`;
const VERT = "varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}";
const END = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}";

/** Open water: reflects the shared sky, lighter towards the shore, melts into the horizon. */
export const sea = (color: string) =>
  new ShaderMaterial({
    uniforms: { ...sky, uSea: { value: new Color(color) }, uNight: env.uNight },
    vertexShader: VERT,
    fragmentShader: `varying vec3 w,n;uniform vec3 uSea;uniform float uNight;${NOISE}${SKY}
void main(){vec3 v=w-cameraPosition;float d=length(v);v/=d;
float amp=.16/(1.+d*.004);vec2 p=w.xz*vec2(.09,.2);
vec2 g=vec2(n1(p)-n1(p+vec2(.7,0.)),n1(p)-n1(p+vec2(0.,.7)))+.6*vec2(n1(p*3.1)-n1(p*3.1+vec2(.7,0.)),n1(p*3.1)-n1(p*3.1+vec2(0.,.7)));
vec3 k=normalize(vec3(g.x*amp,1.,g.y*amp));float F=.03+.97*pow(1.-clamp(dot(-v,k),0.,1.),5.);
float drift=n1(w.xz*vec2(.006,.02)+3.);
vec3 deep=uSea*(.75+.5*drift);deep=mix(vec3(.09,.42,.46),deep,smoothstep(70.,230.,-w.z+20.*drift));
deep*=(1.-.86*uNight)*(.35+.65*clamp(uSun.y*2.5,0.,1.));
vec3 r=reflect(v,k);vec3 c=mix(deep,skyAt(r),min(F,.62));
c+=vec3(1.,.9,.75)*pow(max(dot(r,uSun),0.),260.)*1.6*(1.-uNight);
c=mix(c,uHor,smoothstep(300.,900.,d)*.72);
gl_FragColor=vec4(c,1.);${END}`,
  });

/** Still pool: mosaic floor seen through the water, sky on top. */
export const pool = (color: string, plan: [number, number, number, number]) =>
  new ShaderMaterial({
    uniforms: { ...sky, uPool: { value: new Color(color) }, uPlan: { value: new Vector4(...plan) }, uNight: env.uNight },
    vertexShader: VERT,
    fragmentShader: `varying vec3 w,n;uniform vec3 uPool;uniform vec4 uPlan;uniform float uNight;${NOISE}${SKY}
void main(){vec3 v=normalize(w-cameraPosition);
vec2 p=w.xz*1.3;vec2 g=vec2(n1(p)-n1(p+vec2(.5,0.)),n1(p)-n1(p+vec2(0.,.5)));
vec3 k=normalize(vec3(g.x*.05,1.,g.y*.05));float F=.03+.97*pow(1.-clamp(dot(-v,k),0.,1.),5.);
vec3 r=refract(v,k,.75);vec2 q=w.xz+r.xz/max(-r.y,.2)*1.45;
float wallHit=max(max(uPlan.x-q.x,q.x-uPlan.y),max(uPlan.z-q.y,q.y-uPlan.w));
float px=length(fwidth(q))*9.;vec2 t=abs(fract(q*9.)-.5);float tile=mix(1.-.16*smoothstep(.42,.48,max(t.x,t.y)),.98,clamp(px,0.,1.));
float ca=pow(1.-abs(n1(q*2.2+g*2.)*2.-1.),6.)*.22;
vec3 c=uPool*tile*(.82+ca)*(wallHit>0.?1.18:1.);
c*=(.3+.7*clamp(uSun.y*2.2,0.,1.));c=mix(c,vec3(.12,.75,.8),uNight*.75);
gl_FragColor=vec4(mix(c,skyAt(reflect(v,k)),min(F,.75)),1.);${END}`,
  });

/** Far land and the white houses on it, in the haze. Colour comes from the vertices. */
export const farLand = () =>
  new ShaderMaterial({
    vertexColors: true,
    uniforms: { ...sky, uNight: env.uNight },
    vertexShader: "varying vec3 w,n,c;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;c=color;n=normal;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader: `varying vec3 w,n,c;uniform float uNight;${NOISE}${SKY}
void main(){float d=length(w-cameraPosition);vec3 k=normalize(n);float white=step(.6,c.r);
vec3 a=c*(white>.5?1.:.75+.5*n1(w.xz*.07+w.y*.1));
vec3 l=a*(uHor*.55+vec3(1.,.9,.76)*1.15*max(dot(k,uSun),0.)*(1.-uNight));
float win=white*step(abs(k.y),.5)*step(.62,h1(floor(w.xz*.45)+floor(w.y*.36)));l=mix(l,l*.55,win*.5)+vec3(1.,.66,.34)*win*uNight*.7;
gl_FragColor=vec4(mix(l,uHor,(1.-exp(-d/950.))*(1.-.4*uNight)),1.);${END}`,
  });

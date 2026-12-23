'use strict';

const $ = selector => document.querySelector(selector);
const space = $('#space'), light = $('#light'), stage = $('#universe');
let scene = $('#scene');
const sky = space.getContext('2d', {alpha:false}), fx = light.getContext('2d');
const { PI, sin, cos, sqrt, abs, min, max, pow, floor, hypot, exp } = Math;
const TAU = PI * 2, clamp = (x,a,b) => min(b,max(a,x));
const mix = (a,b,t) => a + (b-a)*t;
const smooth = x => x*x*(3-2*x);
function randomSource(seed) {
  return (a=0,b=1) => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return mix(a,b,seed / 4294967296);
  };
}
const rand = randomSource(241225);
const normal = () => rand() + rand() + rand() - 1.5;
const createCanvas = (w,h=w) => {
  const el = document.createElement('canvas');
  el.width=w; el.height=h;
  return el;
};
const paths = {
  music:'M9 17V5l11-2v12M9 9l11-2M9 17.5c0 4-7 5.1-7 1.4s7-5 7-1.4Zm11-2c0 4-7 5.1-7 1.4s7-5 7-1.4Z',
  mute:'M9 9V5l11-2v11M9 9l11-2M9 13v4.5c0 4-7 5.1-7 1.4 0-2 2.3-3.4 4.3-3.4M17 18c-2 1-4 .4-4-1.3M3 3l18 18',
  camera:'M4 6.5h3l2-3h6l2 3h3q2 0 2 2V18q0 2-2 2H4q-2 0-2-2V8.5q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  collapse:'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
  palette:'M12 2a10 10 0 1 0 0 20c2.1 0 2.5-1.8 1.5-3.2-1.3-2 .1-4 2.4-4H18c6.8 0 4.5-12.8-6-12.8ZM6.5 12a.65.65 0 1 1-1.3 0 .65.65 0 0 1 1.3 0Zm2.7-4.4a.65.65 0 1 1-1.3 0 .65.65 0 0 1 1.3 0Zm5-1a.65.65 0 1 1-1.3 0 .65.65 0 0 1 1.3 0Zm4.1 3a.65.65 0 1 1-1.3 0 .65.65 0 0 1 1.3 0Z',
  heart:'M20.8 11.5c-.8 2.4-3.9 5.6-8.8 9.5C8 17.7 2 13.4 2 8.9 2 3.8 8 2 12 7c.6-.8 1.2-1.4 1.9-1.8M19 2q0 4-4 4.5 4 .5 4 4.5.4-4 4-4.5Q19.4 6 19 2Z',
  photo:'M13 4H5Q3 4 3 6v13q0 2 2 2h13q2 0 2-2v-8M3 17l5-5 4 4 2.5-2.5L20 19M11 9a1.3 1.3 0 1 1-2.6 0 1.3 1.3 0 0 1 2.6 0ZM19 2v6m-3-3h6',
  tree:'M12 2 6.5 9H9l-4.5 5H8l-5 5h18l-5-5h3.5L15 9h2.5ZM12 19v3',
  stars:'M10 3q.8 8.5 8 10-7.2 1-8 9-1-8-8-9 7-1.5 8-10ZM19 2v6m-3-3h6M20 16v4m-2-2h4',
  orbit:'M19 8c-4-2-13-1.6-16 1s1 6 6 6.7M5 16c4 2 13 1.6 16-1s-1-6-6-6.7M15 4l4 4-5 2M9 20l-4-4 5-2',
  drag:'M12 2V22M2 12H22M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
  wheel:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v5',
  click:'M9 9l12 5-5 1 4 5-2 2-4-5-2 4ZM8 2v3M2 8h3M3 3l2 2M13 4l2-2M3 14l2-2',
  close:'M5 5l14 14M19 5 5 19',
  tour:'M12 3a9 9 0 1 0 9 9M12 3c2.5 2.4 4 5.5 4 9s-1.5 6.6-4 9M12 3c-2.5 2.4-4 5.5-4 9s1.5 6.6 4 9M3.5 9h17M3.5 15h17M17 3l.8 2.6 2.6.8-2.6.8-.8 2.6-.8-2.6-2.6-.8 2.6-.8Z',
  firework:'M12 2v5M12 17v5M2 12h5M17 12h5M4.9 4.9l3.5 3.5M15.6 15.6l3.5 3.5M19.1 4.9l-3.5 3.5M8.4 15.6l-3.5 3.5M12 10.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 1 0 0-3.2Z',
  love:'M12 20.5C6.5 16.5 3 13 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8c0 4.2-3.5 7.7-9 11.7Z',
  snowflake:'M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5M4.2 10.5 7 9.5 6.2 6.8M19.8 13.5 17 14.5l.8 2.7M6.2 17.2 7 14.5l-2.8-1M17.8 6.8 17 9.5l2.8 1',
  menu:'M4 8h5m4 0h7M4 16h10m4 0h2M11 6v4M16 14v4'
};
function icon(el,name) {
  el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => icon(el,el.dataset.icon));

const palettes = [
  ['#13725f','#43dfae','#ffbc50','#fff2c7','#ff9434','#8fffea'],
  ['#703ba3','#b77bfd','#ff90c0','#fff0ff','#ff589b','#c9caff'],
  ['#114da9','#339eff','#70e6ff','#f3ffff','#4c81ff','#94fff9'],
  ['#087140','#33ed84','#ffbd44','#fff2bf','#ff1834','#ff4856']
];
const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
let theme=0, colors=palettes[0], W,H,dpr,cx,cy,scale,unit;
let time=0, morph=0, morphLead=0, morphTarget=0, manualMorph=false, auto=true, immersive=false;
let currentShape=0, shapeCurl=0;
// Keep all three weights live so changing direction never snaps to an endpoint.
const weights=[1,0,0], leads=[1,0,0];
let beatPulse=0, waveY=-2, wavePower=0, tourActive=false, tourClock=0, tourStep=0;
let yaw=0, pitch=.065, zoom=1, targetZoom=1, spin=0, tilt=0;
const mouse={x:0,y:0,amount:0,active:false};
const pointers=new Map();
const rockets=[], sparks=[], wishMeteors=[];
let charge=null;

// Each vertex holds both endpoints in world space, followed by size, light, color and delay.
const vertices=[], glints=[], jewels=[];
function galaxy() {
  const arm=floor(rand(0,4)), spherical=rand()<.29;
  const r=pow(rand(),spherical?.58:1.04)*3.12;
  const a=arm*PI/2+3.4*Math.log(1+1.65*r)+normal()*(arm%2?.52:.26);
  const latitude=spherical?rand(-1,1):normal()*(.09+.09/(r+.1));
  const ring=r*sqrt(max(0,1-latitude*latitude));
  const x=ring*cos(a), z=ring*sin(a), y=r*latitude;
  return [x,.7*y+.714*z,.7*z-.714*y];
}
function point(x,y,z,size,energy,tint,shine=0) {
  const star=galaxy(), seed=rand();
  vertices.push(x,y,z,...star,size,energy,tint,seed);
  if(shine) glints.push({home:[x,y,z],star,seed,tint,size:shine});
}
const radius = t => .025 + .72*pow(t,.95);
const level = t => 1.015-1.95*t;
function pine(t,a,r,sz,power,tint,shine) {
  point(sin(a)*r,level(t),cos(a)*r,sz,power,tint,shine);
}

// Whorls of boughs with drooping tips and dark pockets between the tiers.
for(let tier=0;tier<11;tier++) {
  const end=pow((tier+1)/11,1.18), width=radius(end);
  const branches=12+tier*3;
  for(let b=0;b<branches;b++) {
    const angle=TAU*(b+rand(-.24,.24))/branches + tier*2.4;
    const tip=end+rand(-.019,.016), reach=width*rand(.87,1.045);
    for(let n=0;n<58;n++) {
      const f=sqrt(rand()), needle=normal();
      const t=tip-(1-f)*min(tip,.124+end*.065)+needle*.024;
      const r=reach*(.22+.78*pow(f,.74))+normal()*.024;
      const a=angle+.48*(1-f)+normal()*.17;
      const tint=rand()<.56 ? (rand()<.62?0:1) : (rand()<.7?(n%3?2:4):3);
      pine(t,a,r,rand(.65,2.25),rand(.32,.96)*(.36+.7*f),tint);
    }
    for(let n=0;n<12;n++) {
      const f=rand(.45,1);
      pine(tip-(1-f)*min(tip,.14)+normal()*.024,angle+.43*(1-f)+normal()*.13,
        reach*(.32+.68*f),rand(1.05,3.15),rand(.65,1.4),rand()<.5?2:3,rand()<.034?rand(5,15):0);
    }
  }
}
// Multiple filaments follow a shared helix. Fine dust feathers the edges.
const ribbonAngle = t => TAU*(4.38*t+.38)+.14*sin(16*t);
for(let i=0;i<6100;i++) {
  const t=rand(.014,.993), a=ribbonAngle(t), f=i%7;
  const strand=f<4 ? (f-1.5)*.009 + normal()*.005 : normal()*.048;
  const r=radius(t)+.028+.027*sin(t*22)+strand*.46+normal()*.016;
  pine(t+strand*(.5+.65*t),a,r,rand(.7,2.15),rand(.52,1.28),rand()<.74?2:3,
    rand()<.012?rand(6,17):0);
}
for(let i=0;i<1650;i++) {
  const t=rand(.02,1.04), a=rand(0,TAU), r=radius(t)+.04+pow(rand(),2)*.34;
  pine(t,a,r,rand(.5,2.1),rand(.26,.93),rand()<.6?2:3,rand()<.022?rand(4,10):0);
}
for(let i=0;i<2250;i++) {
  const a=rand(0,TAU), r=.91+normal()*(i%3?.06:.33);
  point(r*sin(a),-1.045+normal()*.027,r*cos(a),rand(.6,1.85),rand(.35,1.14),rand()<.8?2:3);
}
for(let i=0;i<115;i++) {
  const t=sqrt((i+1)/116)*.95+.025, a=i*2.39996+rand(-.12,.12);
  const r=radius(t)*.995+.008;
  const tint=[2,3,4,5,2,1,4][i%7], size=rand(2.6,6.2)*(.7+.37*t);
  const home=[r*sin(a),level(t),r*cos(a)];
  jewels.push({home,star:galaxy(),seed:rand(),tint,size});
}
function heartPoint(R) {
  if(R()<.15) {
    const a=R(0,TAU), r=1.08+(R()-.5)*.14;
    return [cos(a)*r, sin(a)*r*.34+(R()-.5)*.06, sin(a)*r*.93];
  }
  const t=R(0,TAU), s=sin(t);
  const hx=16*s*s*s;
  const hy=13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t);
  const shell=pow(R(),.34);
  const thick=(.34+.16*s*s)*sqrt(max(.04,1-shell*shell*.68));
  const z=(R(-1,1)+R(-1,1))*.5*thick;
  return [hx/16.6*.96*shell, (hy+2.1)/16.6*.96*shell+.04, z];
}
function snowPoint(R) {
  const mode=R();
  if(mode<.68) {
    const arm=floor(R(0,6)), base=arm*TAU/6;
    if(R()<.46) {
      const d=pow(R(),.84)*1.04, w=(R()-.5)*(.05*(1-d*.42));
      const x=cos(base)*d-sin(base)*w, y=sin(base)*d+cos(base)*w;
      return [x,y,(R()-.5)*(.13*(1-d*.62))];
    }
    const anchor=[.34,.58,.8][floor(R(0,3))];
    const side=R()<.5?1:-1, len=R()*(.44-anchor*.26);
    const ba=base+side*(PI/3), w=(R()-.5)*.024;
    const x=cos(base)*anchor+cos(ba)*len-sin(ba)*w;
    const y=sin(base)*anchor+sin(ba)*len+cos(ba)*w;
    return [x,y,(R()-.5)*(.11*(1-min(1,hypot(x,y))*.6))];
  }
  if(mode<.86) {
    const edge=floor(R(0,6)), t=R(), rad=R()<.5?.25:.46;
    const a0=edge*TAU/6, a1=(edge+1)*TAU/6;
    const x=mix(cos(a0),cos(a1),t)*rad+(R()-.5)*.02;
    const y=mix(sin(a0),sin(a1),t)*rad+(R()-.5)*.02;
    return [x,y,(R()-.5)*.07];
  }
  const a=R(0,TAU), r=.86+pow(R(),1.4)*.38;
  return [cos(a)*r, sin(a)*r, (R()-.5)*.26];
}
const shapeRand=randomSource(20261225);
const shapeCount=vertices.length/10;
const treePos=new Float32Array(shapeCount*3);
const heartPos=new Float32Array(shapeCount*3);
const snowPos=new Float32Array(shapeCount*3);
const starPos=new Float32Array(shapeCount*3);
const propsData=new Float32Array(shapeCount*4);
for(let i=0;i<shapeCount;i++) {
  const o=i*10, p3=i*3, p4=i*4;
  treePos[p3]=vertices[o]; treePos[p3+1]=vertices[o+1]; treePos[p3+2]=vertices[o+2];
  const hp=heartPoint(shapeRand), sp2=snowPoint(shapeRand);
  heartPos[p3]=hp[0]; heartPos[p3+1]=hp[1]; heartPos[p3+2]=hp[2];
  snowPos[p3]=sp2[0]; snowPos[p3+1]=sp2[1]; snowPos[p3+2]=sp2[2];
  starPos[p3]=vertices[o+3]; starPos[p3+1]=vertices[o+4]; starPos[p3+2]=vertices[o+5];
  propsData[p4]=vertices[o+6]; propsData[p4+1]=vertices[o+7]; propsData[p4+2]=vertices[o+8]; propsData[p4+3]=vertices[o+9];
}
for(const g of glints) g.shapes=[g.home,heartPoint(shapeRand),snowPoint(shapeRand)];
for(const j of jewels) j.shapes=[j.home,heartPoint(shapeRand),snowPoint(shapeRand)];
vertices.length=0;
const vertexShader = `
attribute vec3 tree, heart, snow, star;
attribute vec4 props;
uniform vec3 palette[6];
uniform vec4 view;
uniform vec2 camera, wave;
uniform vec3 pointer;
uniform vec3 weights;
uniform float scale, unit, time, morph, shapeCurl, pulse;
varying mediump vec3 color;
void main(){
  float seed=props.w;
  vec3 sculpted=tree*weights.x+heart*weights.y+snow*weights.z;
  float sa=shapeCurl*(1.15+1.15*seed);
  sculpted=vec3(
    sculpted.x*cos(sa)+sculpted.z*sin(sa),
    sculpted.y+shapeCurl*.16*sin(seed*23.+weights.y*3.+weights.z*6.),
    sculpted.z*cos(sa)-sculpted.x*sin(sa)
  );
  float f=smoothstep(.30*seed,.70+.30*seed,morph);
  float curl=sin(f*3.14159);
  vec3 p=mix(sculpted,star,f);
  p.x+=curl*(seed-.5)*.65;
  p.y+=curl*.25*sin(seed*19.+f*5.);
  float waveDistance=(p.y-wave.x)*4.8;
  float waveGlow=wave.y*exp(-waveDistance*waveDistance);
  p*=1.+pulse*.042+waveGlow*.05;
  float a=camera.x+curl*(1.6+1.5*seed+sculpted.y*.55);
  float x=p.x*cos(a)+p.z*sin(a);
  float z=p.z*cos(a)-p.x*sin(a);
  float y=p.y*cos(camera.y)-z*sin(camera.y);
  z=p.y*sin(camera.y)+z*cos(camera.y);
  float depth=5.8/(5.8-z);
  vec2 screen=view.zw+vec2(x,-y)*scale*depth;
  vec2 delta=screen-pointer.xy;
  float dist=length(delta);
  float touch=pointer.z*(1.-smoothstep(0.,82.,dist));
  screen+=delta/max(dist,1.)*touch*(13.+4.*sin(dist*.16-time*5.));
  gl_Position=vec4((screen/view.xy*2.-1.)*vec2(1.,-1.),0.,1.);
  float twinkle=.79+.21*sin(time*(1.2+seed*2.7)+seed*142.);
  float light=mix(.25+.75*smoothstep(-.48,.25,z),.83,f);
  float boost=1.+pulse*.34+waveGlow*.85;
  float size=props.x*unit*depth*(.85+.15*twinkle)*(1.+.38*touch)*(1.+pulse*.16+waveGlow*.38);
  gl_PointSize=max(2.,size*5.);
  vec3 tint=palette[int(props.z)];
  color=mix(tint,palette[3],waveGlow*.55)*props.y*twinkle*light*(1.+touch)*boost*min(1.,size*1.5);
}`;
const fragmentShader = `
precision mediump float;
varying mediump vec3 color;
void main(){
  vec2 uv=gl_PointCoord*2.-1.;
  float d=dot(uv,uv);
  float intensity=exp(-d*22.)+.165*exp(-d*4.9);
  vec3 c=color*intensity;
  gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));
}`;

function webGLRenderer(gl) {
  const program=gl.createProgram();
  function compile(type,source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,vertexShader);
  compile(gl.FRAGMENT_SHADER,fragmentShader);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const makeBuf=arr=>{const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW); return b;};
  for(const [name,data] of Object.entries({tree:treePos,heart:heartPos,snow:snowPos,star:starPos,props:propsData})) {
    const loc=gl.getAttribLocation(program,name);
    makeBuf(data);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,name==='props'?4:3,gl.FLOAT,false,0,0);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  const u={};
  for(const key of ['view','camera','wave','pointer','scale','unit','time','morph','weights','shapeCurl','pulse','palette']) {
    u[key]=gl.getUniformLocation(program,key);
  }
  const linear=palettes.map(p=>new Float32Array(p.flatMap(rgb).map(n=>n/255)));
  return () => {
    gl.viewport(0,0,scene.width,scene.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(u.weights,weights[0],weights[1],weights[2]);
    gl.uniform4f(u.view,W,H,cx,cy);
    gl.uniform2f(u.camera,yaw,pitch);
    gl.uniform2f(u.wave,waveY,wavePower);
    gl.uniform3f(u.pointer,mouse.x,mouse.y,mouse.amount);
    gl.uniform1f(u.scale,scale);
    gl.uniform1f(u.unit,unit*dpr);
    gl.uniform1f(u.time,time);
    gl.uniform1f(u.morph,morph);
    gl.uniform1f(u.shapeCurl,shapeCurl);
    gl.uniform1f(u.pulse,beatPulse);
    gl.uniform3fv(u.palette,linear[theme]);
    gl.drawArrays(gl.POINTS,0,shapeCount);
  };
}

// CPU projection mirrors the vertex shader for the fallback and foreground details.
let sy=sin(yaw),cyaw=cos(yaw),sp=sin(pitch),cp=cos(pitch);
function project(out,x,y,z,a=yaw) {
  const s=a===yaw?sy:sin(a), c=a===yaw?cyaw:cos(a);
  const side=x*c+z*s, front=z*c-x*s;
  out.z=y*sp+front*cp;
  out.depth=5.8/(5.8-out.z);
  out.x=cx+side*scale*out.depth;
  out.y=cy-(y*cp-front*sp)*scale*out.depth;
  return out;
}
function blendShape(out,tree,heart,snow,i,star,seed) {
  const a=weights[0], b=weights[1], c=weights[2];
  const x=tree[i]*a+heart[i]*b+snow[i]*c;
  const y=tree[i+1]*a+heart[i+1]*b+snow[i+1]*c;
  const z=tree[i+2]*a+heart[i+2]*b+snow[i+2]*c;
  if(!shapeCurl) return transform(out,x,y,z,star[i],star[i+1],star[i+2],seed);
  const angle=shapeCurl*(1.15+1.15*seed), cs=cos(angle), sn=sin(angle);
  return transform(out,x*cs+z*sn,y+shapeCurl*.16*sin(seed*23+b*3+c*6),z*cs-x*sn,
    star[i],star[i+1],star[i+2],seed);
}
function transform(out,x,y,z,X,Y,Z,seed) {
  const f=smooth(clamp((morph-.3*seed)/.7,0,1));
  out.f=f;
  const waveGlow=wavePower*exp(-pow((y-waveY)*4.8,2));
  const gain=1+beatPulse*.042+waveGlow*.05;
  if(f===0) project(out,x*gain,y*gain,z*gain);
  else if(f===1) project(out,X*gain,Y*gain,Z*gain);
  else {
    const curl=sin(f*PI);
    project(out,(mix(x,X,f)+curl*(seed-.5)*.65)*gain,(mix(y,Y,f)+curl*.25*sin(seed*19+f*5))*gain,
      mix(z,Z,f)*gain,yaw+curl*(1.6+1.5*seed+y*.55));
  }
  out.touch=0;
  if(mouse.amount>.005) {
    const dx=out.x-mouse.x, dy=out.y-mouse.y, d=sqrt(dx*dx+dy*dy);
    if(d<82) {
      out.touch=mouse.amount*(1-smooth(d/82));
      const push=out.touch*(13+4*sin(d*.16-time*5))/max(d,1);
      out.x+=dx*push; out.y+=dy*push;
    }
  }
  return out;
}
function locate(obj) {
  const s=obj.shapes;
  return blendShape(obj.projection??={},s[0],s[1],s[2],0,obj.star,obj.seed);
}
function treePresence() {
  return weights[0];
}
const lighting = p => mix(.25+.75*smooth(clamp((p.z+.48)/.73,0,1)),.83,p.f);
function glow(ctx,x,y,r,color,alpha) {
  if(r<=0 || alpha<=0) return;
  const fade=ctx.createRadialGradient(x,y,0,x,y,r);
  fade.addColorStop(0,color);
  fade.addColorStop(.17,color+'7e');
  fade.addColorStop(.5,color+'24');
  fade.addColorStop(1,color+'00');
  ctx.save();
  ctx.globalAlpha*=min(1,alpha);
  ctx.fillStyle=fade;
  ctx.fillRect(x-r,y-r,r*2,r*2);
  ctx.restore();
}
function sprite(tint) {
  const el=createCanvas(48), c=el.getContext('2d');
  const gradient=c.createRadialGradient(24,24,0,24,24,24);
  for(let i=0;i<=20;i++) {
    const d=(i/20)**2;
    const alpha=min(255,Math.round(255*(exp(-22*d)+.165*exp(-4.9*d))));
    gradient.addColorStop(i/20,tint+alpha.toString(16).padStart(2,'0'));
  }
  c.fillStyle=gradient;
  c.fillRect(0,0,48,48);
  return el;
}
const sprites=palettes.map(p=>p.map(sprite));
function canvasRenderer() {
  const ctx=scene.getContext('2d'), p={};
  // Keep a stable sample on software renderers, including during rapid input.
  // Calibrate once to avoid changing particle density while the user drags.
  let stride=0;
  return () => {
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.globalCompositeOperation='lighter';
    const set=sprites[theme];
    const step=stride||5, start=stride?0:performance.now();
    const spread=pow(step,.32), intensity=pow(step,.36);
    for(let n=0;n<shapeCount;n+=step) {
      // Vary the sample inside each group so regular ribbon patterns survive.
      const i=n+((Math.imul(n,2654435761)>>>16)%step);
      if(i>=shapeCount) break;
      const p3=i*3, p4=i*4, seed=propsData[p4+3];
      blendShape(p,treePos,heartPos,snowPos,p3,starPos,seed);
      if(p.x<-20 || p.y<-20 || p.x>W+20 || p.y>H+20) continue;
      const twinkle=.79+.21*sin(time*(1.2+seed*2.7)+seed*142);
      const size=propsData[p4]*unit*p.depth*(.85+.15*twinkle)*(1+.38*p.touch)*(1+beatPulse*.16);
      const r=max(1/dpr,size*2.5*spread);
      ctx.globalAlpha=min(1,intensity*propsData[p4+1]*twinkle*lighting(p)*(1+p.touch)*(1+beatPulse*.34)*min(1,size*1.5));
      ctx.drawImage(set[propsData[p4+2]],p.x-r,p.y-r,2*r,2*r);
    }
    if(!stride) stride=clamp(Math.round((performance.now()-start)*step/10),1,10);
  };
}
function useFallback() {
  const replacement=scene.cloneNode();
  scene.replaceWith(replacement);
  scene=replacement;
  renderParticles=canvasRenderer();
}
let renderParticles;
try {
  const gl=scene.getContext('webgl',{alpha:true,antialias:false,depth:false,preserveDrawingBuffer:false});
  if(gl) {
    renderParticles=webGLRenderer(gl);
    scene.addEventListener('webglcontextlost',useFallback,{once:true});
  } else renderParticles=canvasRenderer();
} catch(error) {
  console.warn('正在切换到画布渲染',error);
  useFallback();
}

// Cache a procedural, multi-octave cloud field and thousands of distant pinpricks.
const randomSky=randomSource(13123);
const noiseTable=Float32Array.from({length:65536},()=>randomSky());
function noise(x,y) {
  const a=floor(x), b=floor(y), u=smooth(x-a), v=smooth(y-b);
  const k=(a+256*b)&65535;
  return mix(mix(noiseTable[k],noiseTable[(k+1)&65535],u),
             mix(noiseTable[(k+256)&65535],noiseTable[(k+257)&65535],u),v);
}
function clouds(x,y) {
  let f=0, weight=.53;
  for(let i=0;i<7;i++) {
    f+=weight*noise(x,y);
    const nx=x*1.73+y*1.12;
    y=y*1.73-x*1.12; x=nx; weight*=.5;
  }
  return f;
}
function paintSky() {
  if(!W || !H) return;
  const R=randomSource(2212), ratio=min(1,920/max(W,H));
  const w=max(1,Math.ceil(W*ratio)), h=max(1,Math.ceil(H*ratio)), el=createCanvas(w,h);
  const c=el.getContext('2d'), image=c.createImageData(w,h);
  for(let j=0,k=0;j<h;j++) {
    for(let i=0;i<w;i++,k+=4) {
      const u=i/w-.5, v=j/h-.5, x=u*w/h;
      const f=clouds(4*x+12,4*v+9);
      const d=v+.49*u+.115*sin(7*u+2)+.36*(f-.5);
      const dust=clouds(9*x+f,8*v+f);
      const n=pow(clamp(dust*.74+f*.54-.28,0,1),2.8);
      const haze=exp(-d*d*17)*(.065+4.5*n)+.53*n;
      const heart=exp(-x*x*3.8-v*v*2.2), shade=clamp(1.05-u*u*1.5-v*v*1.7,.2,1);
      const grain=R(-.65,.65);
      image.data[k]   =2+shade*(3+9*haze+2*heart)+grain;
      image.data[k+1] =4+shade*(6+16*haze+7*heart)+grain;
      image.data[k+2] =11+shade*(14+36*haze+17*heart)+grain;
      image.data[k+3] =255;
    }
  }
  c.putImageData(image,0,0);
  sky.drawImage(el,0,0,W,H);
  sky.globalCompositeOperation='lighter';
  for(let i=0;i<W*H/240;i++) {
    const x=R(0,W), y=R(0,H), mag=pow(R(),5);
    const r=.24+mag*.75, color=R()<.23?'#ffe2a5':R()<.5?'#a2c7ff':'#e4eeff';
    sky.globalAlpha=R(.15,.5)+mag*.36;
    sky.fillStyle=color;
    sky.beginPath(); sky.arc(x,y,r,0,TAU); sky.fill();
    if(mag>.8) glow(sky,x,y,r*5,color,.27);
  }
  sky.globalCompositeOperation='source-over';
  sky.globalAlpha=1;
}
const stars=Array.from({length:440},()=>({
  x:rand(),y:rand(),depth:rand(.2,1),phase:rand(0,TAU),size:rand(.5,1.9),
  tint:rand()<.35?'#ffda96':rand()<.6?'#b1d8ff':'#fff6e6'
}));
function sparkle(ctx,x,y,r,color,alpha) {
  if(r<.2 || alpha<.01) return;
  ctx.save();
  ctx.globalAlpha*=min(1,alpha);
  glow(ctx,x,y,r*1.45,color,.38);
  ctx.translate(x,y);
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(0,-r);
  for(let j=0;j<4;j++) {
    ctx.bezierCurveTo(.055*r,-.08*r,.08*r,-.055*r,r,0);
    ctx.rotate(PI/2);
  }
  ctx.fill();
  ctx.fillStyle='#fffcec';
  ctx.beginPath(); ctx.arc(0,0,max(.45,r*.108),0,TAU); ctx.fill();
  ctx.restore();
}
function atmosphere() {
  if(morph>.28) {
    const brightness=smooth((morph-.28)/.72);
    glow(fx,cx,cy,scale*.93,colors[1],brightness*.2);
    glow(fx,cx,cy,scale*.42,colors[2],brightness*.34);
    glow(fx,cx,cy,scale*.16,colors[3],brightness*.49);
  }
  for(let i=0;i<stars.length;i++) {
    const s=stars[i], v=s.depth, t=time*.09*v+s.phase;
    const x=((s.x*W+W+18*sin(t)+yaw*15*v) % (W+36)+(W+36))%(W+36)-18;
    const y=(s.y*(H+36)+v*time*2.9)%(H+36)-18;
    const a=.55+.39*sin(15*t+s.phase);
    if(i<49) sparkle(fx,x,y,(2+v*5.3)*(.7+.5*a),s.tint,a);
    else {
      fx.globalAlpha=a*.75;
      fx.fillStyle=s.tint;
      fx.beginPath(); fx.arc(x,y,s.size*v,0,TAU); fx.fill();
      fx.globalAlpha=1;
      if(v>.8) glow(fx,x,y,s.size*5,s.tint,.31*a);
    }
  }
  // Brief counterpoint to the slow drift of the starfield.
  for(let i=0;i<2;i++) {
    const t=(time+i*5.3+.9)%11;
    if(t>2.5) continue;
    const x=W*(i?.31:.91)-t*.115*W, y=H*(i?.49:.067)+t*.096*H;
    const dx=W*.114, dy=-H*.095;
    const grad=fx.createLinearGradient(x,y,x+dx,y+dy);
    grad.addColorStop(0,'#fff2cd'); grad.addColorStop(1,'#a2c6ff00');
    fx.globalAlpha=.68*sin(PI*t/2.5);
    fx.strokeStyle=grad; fx.lineWidth=.85;
    fx.beginPath(); fx.moveTo(x,y); fx.lineTo(x+dx,y+dy); fx.stroke();
    sparkle(fx,x,y,4,'#e8f4ff',1); fx.globalAlpha=1;
  }
}
function drawBase() {
  const tp=treePresence();
  if(morph>.57 || tp<.01) return;
  const fade=(1-smooth(morph/.57))*tp, color=colors[2];
  const center=project({},0,-1.045,0);
  fx.save();
  fx.globalAlpha=fade;
  fx.save();
  fx.translate(center.x,center.y);
  fx.scale(1,.13+abs(sp)*.36);
  glow(fx,0,0,scale*(1.32+beatPulse*.2),color,.4+beatPulse*.14);
  glow(fx,0,0,scale*(.51+beatPulse*.1),colors[3],.36+beatPulse*.12);
  fx.restore();
  for(let j=0;j<6;j++) {
    const r=[.53,.765,.855,.901,.918,1.032][j]*(1+morph*.48);
    fx.lineWidth=j===3?1.25:.66;
    fx.strokeStyle=color;
    fx.globalAlpha=fade*[.13,.28,.52,.87,.38,.25][j];
    fx.beginPath();
    for(let i=0;i<=200;i++) {
      const a=i*TAU/200;
      const p=project({},sin(a)*r,-1.045,cos(a)*r);
      fx.lineTo(p.x,p.y);
    }
    fx.stroke();
    for(let i=0;i<4;i++) {
      const a=time*(.21+j*.016)+j*4+i*1.571;
      const p=project({},sin(a)*r,-1.045,cos(a)*r);
      sparkle(fx,p.x,p.y,unit*(4+(i+j)%4*3),colors[3],1);
    }
  }
  fx.restore();
}

// Hairline highlights trace the front of the ribbon. Break the strands
// at the silhouette, leaving the pinpricks of gold visible behind the tree.
function filaments() {
  const tp=treePresence();
  if(morph>=.33 || tp<.01) return;
  const fade=(1-smooth(morph/.33))*tp;
  fx.save();
  const bands=[[0,10,.083],[0,3,.28],[0,1.15,.96],[-.012,.67,.65],[.013,.82,.73],[.024,.47,.58]];
  for(const [offset,width,alpha] of bands) {
    fx.strokeStyle=width===1.15?colors[3]:colors[2];
    fx.lineWidth=width*unit;
    fx.globalAlpha=alpha*fade;
    fx.beginPath();
    let tracing=false;
    const p={};
    for(let i=14;i<990;i+=2) {
      const t=i/1000,a=ribbonAngle(t);
      if(cos(a+yaw)<-.08) { tracing=false; continue; }
      const wave=offset*(.81+.29*sin(46*t+offset*170));
      const r=radius(t)+.028+.027*sin(t*22)+wave*.46;
      project(p,sin(a)*r,level(t+wave*(.5+.65*t)),cos(a)*r);
      if(tracing) fx.lineTo(p.x,p.y);
      else fx.moveTo(p.x,p.y);
      tracing=true;
    }
    fx.stroke();
  }
  fx.restore();
}
function ornaments() {
  for(const g of glints) {
    const p=locate(g);
    const pulse=.5+.5*sin(time*(1.3+g.seed)+g.seed*571);
    const intensity=lighting(p)*(.09+.91*pow(pulse,4));
    sparkle(fx,p.x,p.y,g.size*unit*p.depth*(.42+.58*pulse),colors[g.tint],intensity);
  }
  for(const jewel of jewels) {
    const p=locate(jewel),{x,y}=p;
    const pulse=.78+.22*sin(time*2.3+jewel.seed*84);
    const alpha=mix(smooth(clamp((p.z+.11)/.26,0,1)),1,p.f);
    if(alpha<.01) continue;
    const r=unit*p.depth*jewel.size*(1-p.f*.48)*(1+p.touch*.3);
    const color=colors[jewel.tint];
    fx.globalAlpha=alpha*pulse;
    glow(fx,x,y,r*5.5,color,.59);
    const grad=fx.createRadialGradient(x-r*.29,y-r*.36,r*.03,x,y,r);
    grad.addColorStop(0,'#ffffff');
    grad.addColorStop(.18,colors[3]);
    grad.addColorStop(.47,color);
    grad.addColorStop(.82,color+'54');
    grad.addColorStop(1,color);
    fx.fillStyle=grad;
    fx.beginPath(); fx.arc(x,y,r,0,TAU); fx.fill();
    if(pulse>.94) sparkle(fx,x-r*.25,y-r*.34,r*2.35,colors[3],(pulse-.94)*13);
    fx.globalAlpha=1;
  }
}

// Turn a shallow, double-sided faceted star in space, keeping its silhouette legible.
function topper() {
  const tp=treePresence();
  if(morph>=.64 || tp<.01) return;
  const fade=(1-smooth(morph/.64))*tp, r=.127*fade*(1+beatPulse*.08);
  const turn=.48*sin(yaw*1.65+time*.25), points=[];
  const center=project({},0,1.119,0,turn);
  const peak=project({},0,1.119,r*.38,turn);
  const x=center.x,y=center.y,size=r*scale*center.depth;
  const tint=colors[2], white=colors[3];
  fx.save();
  fx.globalAlpha=fade;
  const pulse=.94+.06*sin(time*2.7);
  glow(fx,x,y,size*4.6,tint,.52*pulse);
  glow(fx,x,y,size*1.92,tint,.68*pulse);
  for(let i=0;i<20;i++) {
    const a=i*PI/10;
    const length=size*(i%5===0?3.45:i%2===0?1.65:1.21)*pulse;
    const dx=cos(a)*length,dy=sin(a)*length;
    const grad=fx.createLinearGradient(x,y,x+dx,y+dy);
    grad.addColorStop(0,white); grad.addColorStop(1,tint+'00');
    fx.fillStyle=grad;
    const width=size*(i%5===0?.036:.013);
    fx.beginPath(); fx.moveTo(x-sin(a)*width,y+cos(a)*width);
    fx.lineTo(x+dx,y+dy); fx.lineTo(x+sin(a)*width,y-cos(a)*width); fx.fill();
  }
  for(let i=0;i<10;i++) {
    const a=i*PI/5, d=i%2?r*.415:r;
    points.push(project({},d*sin(a),1.119+d*cos(a),0,turn));
  }
  fx.globalCompositeOperation='source-over';
  for(let i=0;i<10;i++) {
    const a=points[i],b=points[(i+1)%10];
    const g=fx.createLinearGradient(peak.x,peak.y,a.x,a.y);
    g.addColorStop(0,i%2?'#ffffff':white);
    g.addColorStop(.68,i%2?white:tint);
    g.addColorStop(1,i%2?tint:theme===0?'#e78827':colors[4]);
    fx.fillStyle=g;
    fx.strokeStyle=white; fx.lineWidth=.68;
    fx.beginPath(); fx.moveTo(peak.x,peak.y);
    fx.lineTo(a.x,a.y); fx.lineTo(b.x,b.y); fx.closePath(); fx.fill(); fx.stroke();
  }
  fx.globalCompositeOperation='lighter';
  glow(fx,peak.x,peak.y,size*.54,'#fff7be',.76);
  sparkle(fx,points[0].x,points[0].y,size*.37,white,pulse);
  fx.restore();
}

const cards=[];
let nextCardSlot=0;
const modal=$('dialog'), form=$('form'), wishText=$('textarea'), preview=$('#preview');
const api='https://starry-tree-zhaoandduo.crispburr512.chatgpt.site';
const removeButton=$('#removeCard'), submit=$('form button');
const keyName=id=>'starry-christmas.remove.'+id;
let syncing=false, revision=0, disconnected=false, selected=null;

async function request(path,body) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  try {
    const response=await fetch(api+path,{
      method:body?'POST':'GET',body,credentials:'omit',cache:'no-store',signal:controller.signal
    });
    if(!response.ok) throw Object.assign(Error('Sync failed'),{status:response.status});
    return await response.json();
  } finally { clearTimeout(timer); }
}
function loadImage(src) {
  const image=new Image();
  image.crossOrigin='anonymous';
  image.alt='星光相片';
  image.src=src;
  return image.decode().then(()=>image);
}
function detachCard(card) {
  const index=cards.indexOf(card);
  if(index<0) return;
  if(selected===card) modal.close();
  card.el.remove();
  cards.splice(index,1);
  try { localStorage.removeItem(keyName(card.id)); } catch {}
}
async function syncCards() {
  if(syncing || document.hidden) return;
  syncing=true;
  const start=revision;
  try {
    const list=await request('/cards');
    if(start!==revision || !Array.isArray(list)) return;
    if(disconnected) notify('已重新连接圣诞树');
    disconnected=false;
    const ids=new Set(list.map(row=>row.id));
    for(const card of [...cards]) if(!ids.has(card.id)) detachCard(card);
    for(const {id,text} of list) {
      if(start!==revision) break;
      if(cards.some(card=>card.id===id)) continue;
      let image,key;
      if(text===null) {
        try { image=await loadImage(api+'/photo/'+id); }
        catch { continue; }
        if(start!==revision) break;
      }
      try { key=localStorage.getItem(keyName(id)); } catch {}
      addCard({id,text,image,key});
    }
  } catch {
    if(!disconnected) notify('暂时无法同步，稍后自动重试');
    disconnected=true;
  } finally { syncing=false; }
}
async function publishCard({text,photo}) {
  const data=new FormData();
  let image;
  if(photo) {
    const url=URL.createObjectURL(photo);
    try { image=await loadImage(url); } finally { URL.revokeObjectURL(url); }
    data.set('photo',photo,'star.jpg');
  } else data.set('text',text);
  const {id,key}=await request('/cards',data);
  if(!id || !key) throw Error('Missing card');
  revision++;
  let remembered=true;
  try { localStorage.setItem(keyName(id),key); } catch { remembered=false; }
  // A simultaneous refresh may have seen the new card before the POST returned.
  const card=cards.find(c=>c.id===id) || addCard({id,text,image,key});
  card.key=key;
  notify(remembered?'已公开挂在圣诞树上':'已公开，仅本次可删除');
  return card;
}
async function deleteCard(card) {
  if(!confirm('确定从所有设备上删除这张卡片吗？')) return;
  removeButton.disabled=true;
  const data=new FormData();
  data.set('id',card.id);
  data.set('key',card.key);
  try {
    await request('/remove',data);
    revision++;
    detachCard(card);
    notify('卡片已删除');
  } catch { alert('删除失败，请刷新后重试。'); }
  finally { removeButton.disabled=false; }
}
function uploadError(error) {
  return error.status===429?'上传过于频繁或树上已挂满，请稍后再试或删除自己的旧卡片。':'未能确认发布结果，请检查网络并刷新查看。';
}
let toastTimer;
function notify(text) {
  const el=$('#toast');
  el.textContent=text; el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('visible'),1800);
}
function showDialog(card) {
  form.hidden=!!card;
  preview.hidden=!card;
  selected=card;
  removeButton.hidden=!card?.key;
  removeButton.textContent=card?.image?'删除照片':'删除心愿';
  removeButton.onclick=card?.key ? ()=>deleteCard(card) : null;
  preview.replaceChildren();
  icon($('#symbol'),card?.image?'photo':'heart');
  $('#heading').textContent=card?(card.image?'星光相片':'星光心愿'):'写下心愿';
  if(card?.image) preview.append(card.image);
  else if(card) preview.textContent=card.text;
  modal.showModal();
  if(!card) wishText.focus();
}
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',event=>{
  const box=modal.getBoundingClientRect();
  if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) modal.close();
});
wishText.oninput=()=>$('#count').textContent=wishText.value.length+' / 88';
form.onsubmit=async event=>{
  event.preventDefault();
  if(submit.disabled) return;
  const text=wishText.value.trim();
  if(!text) { wishText.value=''; wishText.oninput(); wishText.focus(); return; }
  wishText.readOnly=submit.disabled=true;
  $('form button span').textContent='正在挂上…';
  try {
    const card=await publishCard({text});
    spawnWishMeteor(card);
    form.reset(); wishText.oninput();
    if(!selected) modal.close();
  } catch(error) { alert(uploadError(error)); }
  finally {
    wishText.readOnly=submit.disabled=false;
    $('form button span').textContent='公开挂上心愿';
  }
};
async function decodePhoto(file) {
  const heif=/^image\/hei[cf](-sequence)?$/i.test(file.type) || /\.(heic|heif|hif)$/i.test(file.name)
    || /^(heic|heix|hevc|hevx|mif1|msf1)$/.test(await file.slice(8,12).text());
  if(!heif && !/^image\/(jpeg|png|webp|gif|bmp|avif)$/i.test(file.type)) throw Error();
  const url=URL.createObjectURL(file);
  try { return await loadImage(url); }
  catch(error) {
    if(!heif) throw error;
    notify('正在转换 HEIC 照片…');
    const {heicTo}=await import('./vendor/heic-to.js');
    return await heicTo({blob:file,type:'bitmap'});
  } finally { URL.revokeObjectURL(url); }
}
async function preparePhoto(file) {
  const img=await decodePhoto(file);
  try {
    const width=img.naturalWidth||img.width, height=img.naturalHeight||img.height;
    // Re-encode pixels only, leaving filenames and camera metadata on the device.
    for(const side of [1280,960,640]) {
      const ratio=min(1,side/max(width,height));
      const canvas=createCanvas(max(1,Math.round(width*ratio)),max(1,Math.round(height*ratio)));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.82));
      if(blob && blob.size<=524288) return blob;
    }
    throw Error();
  } finally { img.close?.(); }
}
$('#file').onchange=async event=>{
  const files=Array.from(event.target.files);
  event.target.value='';
  if(!files.length || !confirm('公开挂上这 '+files.length+' 张照片吗？所有打开链接的人都可以查看和保存照片。')) return;
  $('#photo').disabled=true;
  try {
    for(const [i,file] of files.entries()) {
      notify('正在上传照片 '+(i+1)+' / '+files.length);
      let photo;
      try { photo=await preparePhoto(file); }
      catch { alert('第 '+(i+1)+' 张照片无法读取，请重试或选择 JPEG 版本。'); continue; }
      try { await publishCard({photo}); }
      catch(error) { alert(uploadError(error)); break; }
    }
  } finally { $('#photo').disabled=false; }
};
const cardBackgrounds=[
  ['#4d3b38','#201d31','#2a354e'],
  ['#58315b','#291b42','#422766'],
  ['#16465d','#102437','#1e4660'],
  ['#63232e','#2a1925','#0a4137']
];
function paintCard(card,canvas) {
  const c=canvas.getContext('2d');
  c.fillStyle=colors[2]; c.fillRect(0,0,300,218);
  if(card.image) {
    const img=card.image, s=max(286/img.width,204/img.height);
    c.drawImage(img,(img.width-286/s)/2,(img.height-204/s)/2,286/s,204/s,7,7,286,204);
  } else {
    const bg=c.createLinearGradient(0,0,300,218);
    const [start,middle,end]=cardBackgrounds[theme];
    bg.addColorStop(0,start); bg.addColorStop(.52,middle); bg.addColorStop(1,end);
    c.fillStyle=bg; c.fillRect(4,4,292,210);
    sparkle(c,150,40,22,colors[2],1);
    c.fillStyle=colors[3]; c.font='34px "SimSun",serif'; c.textAlign='center';
    const chars=Array.from(card.text.replace(/\s+/g,' '));
    const lines=[chars.slice(0,7).join(''),chars.slice(7,14).join('')+(chars.length>14?'…':'')];
    c.fillText(lines[0],150,lines[1]?113:133,260);
    c.fillText(lines[1],150,165,260);
  }
}
function refreshCardColors() {
  const memories=$('#memories');
  memories.style.setProperty('--card-glow',colors[2]+'77');
  memories.style.setProperty('--card-edge',colors[2]);
  for(const card of cards) paintCard(card,card.canvas);
}
function addCard(card) {
  const canvas=createCanvas(300,218);
  paintCard(card,canvas);
  const el=document.createElement('button');
  el.setAttribute('aria-label',card.text||'预览相片');
  el.append(canvas);
  $('#memories').append(el);
  const i=nextCardSlot++, t=.32+((i*.38197+.26)%.61);
  const a=-yaw+(i%2?1:-1)*(.64+(i%4)*.16)+floor(i/4)*2.4;
  const r=radius(t)+.074;
  const home=[r*sin(a),level(t),r*cos(a)];
  // Place new keepsakes on the near side of the current camera view.
  const theta=i*2.4+.3, distance=.6+.28*sin(i*37);
  const X=distance*cos(theta), Y=.78*sin(theta), Z=.52;
  const z=Z*cp-Y*sp;
  const star=[X*cyaw-z*sy,Y*cp+Z*sp,X*sy+z*cyaw];
  const item={...card,canvas,el,home,shapes:[home,heartPoint(shapeRand),snowPoint(shapeRand)],star,seed:rand()};
  el.onclick=()=>showDialog(item);
  cards.push(item);
  return item;
}
function positionCards() {
  for(const card of cards) {
    const p=locate(card);
    const width=clamp(scale*.275*p.depth,54,160), height=width*218/300;
    const bob=time*.78+card.seed*TAU;
    const angle=.094*sin(bob);
    const x=p.x+cos(bob)*morph*15, y=p.y+sin(bob)*(4+morph*10);
    const opacity=mix(.53+.47*smooth(clamp((p.z+.35)/.52,0,1)),1,morph);
    card.width=width; card.height=height; card.x=x; card.y=y;
    card.angle=angle; card.opacity=opacity; card.z=p.z;
    const style=card.el.style;
    style.opacity=opacity.toFixed(3);
    style.zIndex=Math.round(100+p.z*20);
    style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+angle+'rad) scale('+width/100+')';
  }
}

function resize() {
  W=stage.clientWidth||window.innerWidth; H=stage.clientHeight||window.innerHeight;
  if(W<=0 || H<=0) return;
  dpr=min(2,window.devicePixelRatio||1,Math.sqrt(4800000/(W*H)));
  for(const canvas of [space,scene,light]) {
    canvas.width=Math.round(W*dpr);
    canvas.height=Math.round(H*dpr);
  }
  sky.setTransform(dpr,0,0,dpr,0,0);
  fx.setTransform(dpr,0,0,dpr,0,0);
  paintSky();
  layout();
}
function layout() {
  const phone=matchMedia('(max-width:560px) and (orientation:portrait)').matches;
  const top=immersive?H*.036:phone?64:H<480?13:clamp(H*.045,20,54);
  const anchor=$('#dock').getBoundingClientRect().top || H-80;
  const bottom=immersive?H*.04:H-anchor+16;
  const available=max(120,H-top-bottom);
  cx=W*.5;
  cy=top+available*.49;
  scale=min(available/2.52,W/(phone?2.12:2.05))*zoom;
  unit=clamp(pow(scale/307,.81),.53,2.8);
}
function spawnBurst(x,y,count=58,tint=null) {
  const palette=[tint||colors[2],colors[3],colors[4],colors[1],colors[5]];
  for(let i=0;i<count;i++) {
    const a=rand(0,TAU), sp=pow(rand(),.42)*rand(85,260)*unit;
    sparks.push({
      x,y,vx:cos(a)*sp,vy:sin(a)*sp-26,
      life:0,max:rand(.9,1.75),size:rand(1.4,3.6)*unit,
      color:palette[i%palette.length],twinkle:rand(0,TAU)
    });
  }
  fireworkSound();
}
function launchFirework(x,y) {
  if(x!=null && y!=null) {
    spawnBurst(x,y,68);
    return;
  }
  const spots=[
    [cx-scale*.64,cy-scale*.56],
    [cx+scale*.62,cy-scale*.62],
    [cx,cy-scale*.88],
    [cx+(rand()-.5)*scale*1.1,cy-scale*.42]
  ];
  spots.forEach(([tx,ty],idx)=>{
    rockets.push({
      x:tx+(rand()-.5)*70,y:H+20+idx*34,tx,ty,
      delay:idx*.16,elapsed:0,duration:.62+idx*.07,
      color:colors[(idx+2)%colors.length],trail:[]
    });
  });
}
function spawnWishMeteor(card) {
  const p=locate(card);
  wishMeteors.push({
    sx:W*.88,sy:H*.1,ex:p.x,ey:p.y,
    t:0,duration:.95,trail:[]
  });
}
function updateFireworks(dt) {
  for(let i=rockets.length-1;i>=0;i--) {
    const r=rockets[i];
    r.elapsed+=dt;
    if(r.elapsed<r.delay) continue;
    const f=clamp((r.elapsed-r.delay)/r.duration,0,1);
    const ease=1-pow(1-f,3);
    const nx=mix(r.x,r.tx,ease), ny=mix(r.y,r.ty,ease);
    r.trail.push({x:nx,y:ny});
    if(r.trail.length>14) r.trail.shift();
    if(f>=1) {
      spawnBurst(r.tx,r.ty,64,r.color);
      rockets.splice(i,1);
    }
  }
  for(let i=wishMeteors.length-1;i>=0;i--) {
    const m=wishMeteors[i];
    m.t+=dt/m.duration;
    const f=clamp(m.t,0,1), ease=1-pow(1-f,2.4);
    const arc=-sin(f*PI)*90;
    const x=mix(m.sx,m.ex,ease), y=mix(m.sy,m.ey,ease)+arc;
    m.trail.push({x,y});
    if(m.trail.length>20) m.trail.shift();
    if(f>=1) {
      spawnBurst(m.ex,m.ey,52,colors[3]);
      waveY=-1.15; wavePower=1;
      playChime(5,true);
      wishMeteors.splice(i,1);
    }
  }
  for(let i=sparks.length-1;i>=0;i--) {
    const s=sparks[i];
    s.life+=dt;
    if(s.life>=s.max) { sparks.splice(i,1); continue; }
    const drag=exp(-1.75*dt);
    s.vx*=drag; s.vy=s.vy*drag+135*dt;
    s.x+=s.vx*dt; s.y+=s.vy*dt;
  }
}
function drawFireworksAndCharge() {
  for(const r of rockets) {
    if(r.trail.length<2) continue;
    for(let i=1;i<r.trail.length;i++) {
      const a=i/r.trail.length;
      fx.strokeStyle=r.color; fx.globalAlpha=a*.78; fx.lineWidth=(1+a*2.2)*unit;
      fx.beginPath(); fx.moveTo(r.trail[i-1].x,r.trail[i-1].y); fx.lineTo(r.trail[i].x,r.trail[i].y); fx.stroke();
    }
    const tip=r.trail[r.trail.length-1];
    sparkle(fx,tip.x,tip.y,8*unit,colors[3],1);
  }
  for(const m of wishMeteors) {
    if(m.trail.length<2) continue;
    for(let i=1;i<m.trail.length;i++) {
      const a=i/m.trail.length;
      fx.strokeStyle=colors[3]; fx.globalAlpha=a*.9; fx.lineWidth=(1.2+a*3.2)*unit;
      fx.beginPath(); fx.moveTo(m.trail[i-1].x,m.trail[i-1].y); fx.lineTo(m.trail[i].x,m.trail[i].y); fx.stroke();
    }
    const tip=m.trail[m.trail.length-1];
    glow(fx,tip.x,tip.y,28*unit,colors[2],.75);
    sparkle(fx,tip.x,tip.y,14*unit,'#ffffff',1);
  }
  for(const s of sparks) {
    const k=1-s.life/s.max;
    const flick=.65+.35*sin(time*18+s.twinkle);
    const alpha=pow(k,1.3)*flick;
    glow(fx,s.x,s.y,s.size*4.4,s.color,alpha*.52);
    fx.globalAlpha=alpha;
    fx.fillStyle='#ffffff';
    fx.beginPath(); fx.arc(s.x,s.y,max(.7,s.size*.45*k),0,TAU); fx.fill();
    if(k>.5 && flick>.92) sparkle(fx,s.x,s.y,s.size*2.4,colors[3],alpha*.7);
  }
  if(charge && charge.held>.24) {
    const prog=clamp((charge.held-.24)/.9,0,1);
    const ringR=mix(68,18,prog)*unit;
    fx.save();
    fx.globalAlpha=.35+.5*prog;
    fx.strokeStyle=colors[2]; fx.lineWidth=(1.5+prog*2)*unit;
    fx.beginPath(); fx.arc(charge.x,charge.y,ringR,0,TAU); fx.stroke();
    glow(fx,charge.x,charge.y,(22+prog*40)*unit,colors[3],.28+.4*prog);
    sparkle(fx,charge.x,charge.y,(7+prog*12)*unit,colors[3],.6+.4*prog);
    fx.restore();
  }
  fx.globalAlpha=1;
}
function draw() {
  if(!W || !H) { resize(); if(!W || !H) return; }
  sy=sin(yaw); cyaw=cos(yaw); sp=sin(pitch); cp=cos(pitch);
  renderParticles();
  fx.clearRect(0,0,W,H);
  fx.globalCompositeOperation='lighter';
  atmosphere();
  drawBase();
  filaments();
  ornaments();
  topper();
  drawFireworksAndCharge();
  positionCards();
}
function savePicture() {
  const output=createCanvas(scene.width,scene.height), c=output.getContext('2d');
  draw();
  for(const layer of [space,scene,light]) c.drawImage(layer,0,0);
  c.scale(dpr,dpr);
  for(const card of [...cards].sort((a,b)=>a.z-b.z)) {
    const {width,height,x,y,angle,opacity,canvas}=card;
    c.save(); c.translate(x,y); c.rotate(angle); c.globalAlpha=opacity;
    c.shadowBlur=16*dpr; c.shadowColor=colors[2];
    c.beginPath(); c.roundRect(-width/2,-height/2,width,height,8);
    c.fillStyle=colors[2]; c.fill(); c.clip();
    c.drawImage(canvas,-width/2,-height/2,width,height); c.restore();
  }
  output.toBlob(blob=>{
    if(!blob) { notify('图片保存失败'); return; }
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download='星愿圣诞树-'+Date.now()+'.png';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  },'image/png');
}
$('#save').onclick=savePicture;

// Schedule bell partials against the audio clock. Music and interactive SFX feed an analyser for live pulse.
let audio,bus,sfxBus,echo,analyser,freqBins,playing=false,beat=0,nextNote=0;
const melody=[79,76,72,76,79,84,83,79,81,77,74,77,81,86,84,null,
  83,79,76,79,83,88,86,83,84,79,76,74,72,null,67,null,
  76,79,84,86,88,86,84,79,77,81,84,88,86,81,79,null,
  74,77,81,84,83,79,77,74,76,79,84,79,72,null,null,null];
const chimeScale=[72,74,76,79,81,84,86,88];
function ensureAudio() {
  if(!audio) {
    audio=new (window.AudioContext||window.webkitAudioContext)();
    analyser=audio.createAnalyser();
    analyser.fftSize=128; analyser.smoothingTimeConstant=.82;
    freqBins=new Uint8Array(analyser.frequencyBinCount);
    bus=audio.createGain(); bus.gain.value=0;
    sfxBus=audio.createGain(); sfxBus.gain.value=.75;
    bus.connect(analyser); sfxBus.connect(analyser);
    analyser.connect(audio.destination);
    echo=audio.createDelay(); echo.delayTime.value=.39;
    const feedback=audio.createGain(); feedback.gain.value=.24;
    echo.connect(feedback); feedback.connect(bus); feedback.connect(echo);
    setInterval(playNotes,100);
  }
  if(audio.state==='suspended') audio.resume().catch(()=>{});
  return audio;
}
function bell(note,at,volume,duration,toSfx=false) {
  if(!audio) return;
  const hz=440*pow(2,(note-69)/12), target=toSfx?sfxBus:bus;
  for(const [ratio,strength] of [[1,1],[2.006,.23],[3.989,.078]]) {
    const oscillator=audio.createOscillator(), gain=audio.createGain();
    oscillator.frequency.value=hz*ratio;
    const end=at+duration/sqrt(ratio);
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(volume*strength,at+.013);
    gain.gain.exponentialRampToValueAtTime(.00005,end);
    oscillator.connect(gain); gain.connect(target); if(!toSfx) gain.connect(echo);
    oscillator.start(at); oscillator.stop(end+.03);
  }
}
function playChime(index,silentWave=false) {
  try {
    ensureAudio();
    const note=chimeScale[clamp(index,0,chimeScale.length-1)];
    bell(note,audio.currentTime+.01,.095,2.2,true);
  } catch {}
  if(!silentWave) {
    waveY=-1.15; wavePower=1;
    const angle=index*.9+yaw, y=mix(-.75,.85,index/7);
    const p=project({},sin(angle)*.35,y,cos(angle)*.35);
    for(let i=0;i<14;i++) {
      const a=rand(0,TAU), sp=rand(25,95)*unit;
      sparks.push({x:p.x,y:p.y,vx:cos(a)*sp,vy:sin(a)*sp-20,life:0,max:rand(.5,.95),size:rand(1.2,2.5)*unit,color:colors[3],twinkle:rand(0,TAU)});
    }
  }
}
function fireworkSound() {
  if(!audio || audio.state!=='running') return;
  const t=audio.currentTime;
  const len=Math.ceil(audio.sampleRate*.38), buf=audio.createBuffer(1,len,audio.sampleRate);
  const ch=buf.getChannelData(0);
  for(let i=0;i<len;i++) ch[i]=(Math.random()*2-1)*exp(-i/(len*.28));
  const src=audio.createBufferSource(), f=audio.createBiquadFilter(), g=audio.createGain();
  src.buffer=buf; f.type='bandpass'; f.frequency.value=1200; f.Q.value=.9;
  g.gain.setValueAtTime(.06,t); g.gain.exponentialRampToValueAtTime(.0001,t+.36);
  src.connect(f); f.connect(g); g.connect(sfxBus); src.start(t);
  bell(chimeScale[floor(rand(3,8))],t+.02,.04,1.3,true);
}
function playNotes() {
  if(!playing || !audio || audio.state!=='running') return;
  const now=audio.currentTime;
  if(nextNote<now-.2) nextNote=now+.05;
  while(nextNote<now+.28) {
    const note=melody[beat%melody.length];
    if(note) bell(note,nextNote,.045,2.3);
    if(beat%8===0) bell([48,53,52,48,48,53,55,48][beat/8%8],nextNote,.054,3.1);
    beat++; nextNote+=.395;
  }
}
let swooshBuffer, lastSwoosh=-1;
function swoosh(out) {
  if(!playing || !audio) return;
  const t=audio.currentTime;
  if(t-lastSwoosh<.25) return;
  lastSwoosh=t;
  if(!swooshBuffer) {
    swooshBuffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*1.9),audio.sampleRate);
    const samples=swooshBuffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  }
  const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
  source.buffer=swooshBuffer;
  filter.type='bandpass'; filter.Q.value=.75;
  filter.frequency.setValueAtTime(out?380:2300,t);
  filter.frequency.exponentialRampToValueAtTime(out?2400:360,t+1.8);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.085,t+.64);
  gain.gain.exponentialRampToValueAtTime(.0001,t+1.85);
  source.connect(filter); filter.connect(gain); gain.connect(bus); source.start(t);
  (out?[84,79,76,72]:[72,76,79,84]).forEach((note,i)=>bell(note,t+(out?.05:.72)+i*.145,.048,1.8));
}
$('#music').onclick=async()=>{
  try {
    ensureAudio();
    await audio.resume();
    playing=!playing;
    bus.gain.setTargetAtTime(playing?.88:0,audio.currentTime,.024);
    if(playing) { nextNote=audio.currentTime+.04; playNotes(); }
    const button=$('#music');
    button.setAttribute('aria-pressed',playing);
    button.title=playing?'静音':'播放音乐（带声光律动）';
    button.setAttribute('aria-label',button.title);
    icon(button.firstElementChild,playing?'music':'mute');
    notify(playing?'已开启星光音乐与声光律动':'音乐已静音');
  } catch { notify('当前浏览器暂不支持音频'); }
};
icon($('#music i'),'mute');

const menu=$('#menu'), menuBtn=$('#menuBtn');
function setMenu(open) {
  menu.hidden=!open;
  menuBtn.setAttribute('aria-expanded',open);
}
menuBtn.onclick=event=>{ event.stopPropagation(); setMenu(menu.hidden); };

const shapeNames=['圣诞树','星光爱心','冰晶雪花'];
const shapeButtons=Array.from(document.querySelectorAll('#shapes button[data-shape]'));
function syncModeButtons() {
  const scattered=morphTarget>=.85;
  shapeButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',!scattered && i===currentShape));
  $('#scatter').setAttribute('aria-pressed',scattered);
}
function setShape(next,quiet=false) {
  const changed=next!==currentShape;
  currentShape=next;
  go(0);
  if(!changed) return;
  if(!wavePower) { waveY=-1.65; wavePower=.85; }
  if(!quiet) notify('已切换为「'+shapeNames[next]+'」');
}
shapeButtons.forEach(btn=>{
  btn.onclick=()=>{
    if(tourActive) setTour(false,true);
    setShape(Number(btn.dataset.shape));
  };
});
function setTour(on,quiet=false) {
  tourActive=on;
  const btn=$('#tour');
  btn.setAttribute('aria-pressed',on);
  btn.title=on?'停止星河巡游':'开启星河巡游（自动运镜与幻形）';
  if(on) {
    tourClock=0; tourStep=0; auto=true;
    $('#rotate').setAttribute('aria-pressed',true);
    launchFirework();
    if(!quiet) notify('已开启星河巡游');
  } else if(!quiet) {
    notify('已退出星河巡游');
  }
}
$('#tour').onclick=()=>{ setTour(!tourActive); setMenu(false); };
$('#firework').onclick=()=>{
  try { ensureAudio(); } catch {}
  launchFirework();
  setMenu(false);
  notify('星光烟花已升空');
};
$('#wish').onclick=()=>{ setMenu(false); showDialog(); };
$('#photo').onclick=()=>{ setMenu(false); $('#file').click(); };
$('#save').onclick=()=>{ setMenu(false); savePicture(); };

const slider=$('#morph'), track=$('.track'), percent=$('#percent');
function showProgress(value) {
  const progress=(value*100).toFixed(1);
  if(!manualMorph) slider.value=progress;
  const label=Math.round(value*100)+'%';
  if(percent.textContent!==label) percent.textContent=label;
  track.style.setProperty('--progress',progress+'%');
}
function go(to) {
  const changed=morphTarget!==to;
  morphTarget=to;
  manualMorph=false;
  track.classList.toggle('moving',morph!==to || morphLead!==to);
  showProgress(morph);
  syncModeButtons();
  if(changed) swoosh(to===1);
}
function toggleMorph() { go(morphTarget<.5?1:0); }
$('#scatter').onclick=()=>{ if(tourActive) setTour(false,true); go(1); };
function dragMorph() {
  if(tourActive) setTour(false,true);
  const wasScattered=morphTarget>=.85;
  manualMorph=true;
  morphTarget=slider.valueAsNumber/100;
  track.classList.remove('moving');
  showProgress(morphTarget);
  if(wasScattered!==(morphTarget>=.85)) syncModeButtons();
}
slider.onpointerdown=slider.oninput=dragMorph;
$('#rotate').onclick=()=>{
  auto=!auto;
  $('#rotate').setAttribute('aria-pressed',auto);
  notify(auto?'自动旋转已开启':'自动旋转已暂停');
};
const swatches=Array.from(document.querySelectorAll('#themes button'));
swatches.forEach((button,i)=>{
  button.onclick=()=>{
    theme=i; colors=palettes[i];
    refreshCardColors();
    swatches.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
    notify(button.getAttribute('aria-label'));
  };
});
function setImmersive(on) {
  if(on) setMenu(false);
  immersive=on;
  stage.classList.toggle('immersive',on);
  $('#restore').hidden=!on;
  layout();
}
$('#immerse').onclick=()=>setImmersive(true);
$('#restore').onclick=()=>setImmersive(false);
window.addEventListener('keydown',event=>{
  if(modal.open) return;
  if(event.key==='Escape') {
    if(!menu.hidden) setMenu(false);
    else if(immersive) setImmersive(false);
  }
  if(event.code==='Space' && !(event.target.closest('button') && event.target.matches(':focus-visible'))) {
    event.preventDefault();
    if(!event.repeat) { if(tourActive) setTour(false,true); toggleMorph(); }
  }
  if(/^[1-8]$/.test(event.key) && !event.repeat) {
    playChime(Number(event.key)-1);
  }
  if((event.key==='f' || event.key==='F') && !event.repeat) {
    try { ensureAudio(); } catch {}
    launchFirework();
  }
});
// Keep Space available after mouse interaction while retaining keyboard button activation.
stage.addEventListener('click',event=>{
  if(!menu.hidden && !event.target.closest('#menu,#menuBtn')) setMenu(false);
  if(event.detail>0) event.target.closest('button')?.blur();
});

let lastTap=null, lastDouble=0, pinchStart=0, pinchZoom=1;
function distance() {
  const [a,b]=pointers.values();
  return hypot(a.x-b.x,a.y-b.y);
}
function changeZoom(z) { targetZoom=clamp(z,.48,2.6); }
stage.addEventListener('wheel',event=>{
  if(event.target!==scene) return;
  event.preventDefault();
  changeZoom(targetZoom*exp(-event.deltaY*(event.deltaMode?.041:.0011)));
},{passive:false});
stage.addEventListener('pointerdown',event=>{
  if(event.target!==scene || event.button!==0) return;
  scene.setPointerCapture(event.pointerId);
  if(tourActive) setTour(false,true);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,start:performance.now(),moved:0});
  spin=tilt=0; mouse.active=false;
  if(pointers.size===1) charge={id:event.pointerId,x:event.clientX,y:event.clientY,held:0};
  else charge=null;
  if(pointers.size===2) {
    pinchStart=max(1,distance()); pinchZoom=targetZoom;
    for(const p of pointers.values()) p.moved=100;
  }
});
stage.addEventListener('pointermove',event=>{
  const x=event.clientX,y=event.clientY;
  const p=pointers.get(event.pointerId);
  if(!p) {
    mouse.active=event.target===scene && event.pointerType!=='touch';
    mouse.x=x; mouse.y=y;
    return;
  }
  const dx=x-p.x,dy=y-p.y;
  p.x=x; p.y=y; p.moved+=hypot(dx,dy);
  if(charge && charge.id===event.pointerId && p.moved>12) charge=null;
  if(pointers.size>1) changeZoom(pinchZoom*distance()/pinchStart);
  else {
    yaw+=dx*.008; pitch=clamp(pitch+dy*.006,-1.35,1.35);
    spin=clamp(dx*.006,-.1,.1); tilt=clamp(dy*.004,-.055,.055);
    p.last=performance.now();
  }
});
stage.addEventListener('pointerleave',()=>mouse.active=false);
function release(event) {
  const p=pointers.get(event.pointerId);
  if(!p) return;
  pointers.delete(event.pointerId);
  const now=performance.now();
  if(charge && charge.id===event.pointerId) {
    const didBurst=event.type==='pointerup' && charge.held>.32 && p.moved<12;
    const bx=charge.x, by=charge.y;
    charge=null;
    if(didBurst) {
      try { ensureAudio(); } catch {}
      launchFirework(bx,by);
    }
  }
  if(!p.last || now-p.last>80) spin=tilt=0;
  if(event.type==='pointerup' && event.pointerType==='touch' && p.moved<12 && now-p.start<340) {
    if(lastTap && now-lastTap.time<355 && hypot(p.x-lastTap.x,p.y-lastTap.y)<35) {
      lastDouble=now; toggleMorph(); lastTap=null;
    } else lastTap={...p,time:now};
  }
}
for(const type of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(type,release);
stage.addEventListener('dblclick',event=>{
  if(event.target===scene && performance.now()-lastDouble>450) toggleMorph();
});

// Two cascaded exponential filters, integrated exactly for each frame interval.
// Retargeting keeps both the current position and the ongoing motion.
function advanceMotion(dt) {
  if(weights[currentShape]!==1 || leads[currentShape]!==1) {
    const step=6.5*dt, decay=exp(-step);
    for(let i=0;i<3;i++) {
      const target=Number(i===currentShape), offset=leads[i]-target;
      weights[i]=target+(weights[i]-target+step*offset)*decay;
      leads[i]=target+offset*decay;
    }
    if(weights[currentShape]>.99995 && leads[currentShape]>.99995) {
      weights.fill(0); leads.fill(0);
      weights[currentShape]=leads[currentShape]=1;
    }
    const [a,b,c]=weights;
    shapeCurl=3*(a*b+b*c+c*a);
  }
  if(morph===morphTarget && morphLead===morphTarget) return;
  const rate=manualMorph ? min(36,7/max(.01,abs(morphTarget-morph))) : 4.8;
  const step=dt*rate, decay=exp(-step), offset=morphLead-morphTarget;
  morph=morphTarget+(morph-morphTarget+step*offset)*decay;
  morphLead=morphTarget+offset*decay;
  if(abs(morphTarget-morph)<.0001 && abs(morphTarget-morphLead)<.0001) {
    morph=morphLead=morphTarget;
    track.classList.remove('moving');
  }
  if(!manualMorph) showProgress(morph);
}
let last=performance.now();
function frame(now) {
  const dt=clamp((now-last)*.001,0,.08);
  last=now; time+=dt;
  advanceMotion(min(.04,dt));
  if(analyser && audio && audio.state==='running') {
    analyser.getByteFrequencyData(freqBins);
    let sum=0;
    for(let i=0;i<24;i++) sum+=freqBins[i];
    const targetPulse=clamp((sum/(24*255))*2.3,0,1);
    beatPulse=mix(beatPulse,targetPulse,1-exp(-14*dt));
  } else {
    beatPulse*=exp(-8*dt);
  }
  if(wavePower>.004) {
    waveY+=dt*1.95;
    wavePower*=exp(-1.55*dt);
    if(waveY>1.55) wavePower=0;
  } else wavePower=0;
  if(charge) charge.held+=dt;
  updateFireworks(dt);
  if(tourActive && !modal.open) {
    tourClock+=dt;
    pitch=mix(pitch,.08+sin(time*.35)*.22,1-exp(-2.2*dt));
    targetZoom=1.02+sin(time*.27)*.14;
    const stageIdx=floor(tourClock/6.2)%6;
    if(stageIdx!==tourStep) {
      tourStep=stageIdx;
      if(stageIdx===1) go(1);
      else if(stageIdx===2) setShape(1,true);
      else if(stageIdx===3) go(1);
      else if(stageIdx===4) setShape(2,true);
      else if(stageIdx===5) { setShape(0,true); launchFirework(); }
      else if(stageIdx===0) launchFirework();
    }
  }
  if(!pointers.size && !modal.open) {
    const damping=exp(-5.3*dt);
    yaw+=spin*(1-damping)*11.3+(auto?(tourActive?.24:.092)*dt:0);
    pitch=clamp(pitch+tilt*(1-damping)*11.3,-1.35,1.35);
    spin*=damping; tilt*=damping;
  }
  if(targetZoom!==zoom) {
    zoom=mix(zoom,targetZoom,1-exp(-12*dt));
    if(abs(targetZoom-zoom)<.0001) zoom=targetZoom;
    layout();
  }
  mouse.amount=mix(mouse.amount,mouse.active?1:0,1-exp(-9*dt));
  draw();
  requestAnimationFrame(frame);
}
window.addEventListener('resize',resize);
if(window.ResizeObserver) new ResizeObserver(()=>{ if(stage.clientWidth!==W || stage.clientHeight!==H) resize(); }).observe(stage);
resize();
refreshCardColors();
syncCards();
setInterval(syncCards,15000);
window.addEventListener('online',syncCards);
document.addEventListener('visibilitychange',syncCards);
draw();
requestAnimationFrame(frame);

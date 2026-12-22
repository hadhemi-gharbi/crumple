import './fonts';
import { textes } from './textes';
import { Renderer } from '../plugins/paper-animations/skills/paper-animations/assets/core/renderer';
import { Origami } from '../plugins/paper-animations/skills/paper-animations/assets/core/origami';
import { Petales } from '../plugins/paper-animations/skills/paper-animations/assets/core/petales';
import { Encre, Givre } from '../plugins/paper-animations/skills/paper-animations/assets/core/surface';
import { FLAME_GLSL } from '../plugins/paper-animations/skills/paper-animations/assets/core/flame.glsl';

const { scenes: S, cartes: X } = textes.scene;

const $=i=>document.getElementById(i),cv=$('gl'),gl=cv.getContext('webgl2',{stencil:true,antialias:true,alpha:true});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
let W=440,H=293,cx=0,cy=0,bx=0,by=0,vw=0,vh=0,dpr=1;

/* ---------- rendu ---------- */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec2 uv;layout(location=2)in vec3 n;
uniform vec2 res,c,so;uniform float sh,ps;out vec2 v;out vec3 q,N;
void main(){vec3 w=p;if(sh>0.){w.xy+=so*(40.+max(p.z,-30.))*.55;w.z=-60.;}
float f=1500./max(200.,1500.-w.z);if(sh>0.)f=1.;vec2 s=c+w.xy*f;v=uv;q=p;N=n;
gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,clamp(-w.z/3000.,-.99,.99),1.);gl_PointSize=ps*f;}`;
const FS=`#version 300 es
precision highp float;in vec2 v;in vec3 q,N;out vec4 o;
uniform sampler2D A,B;uniform float sh,kind,lvl,clr,mx;uniform vec2 cell;uniform vec3 back;uniform float h[48];uniform vec2 sz,org;uniform float tm;
${FLAME_GLSL}
void main(){vec2 u=v;if(kind==3.)u+=(gl_PointCoord-.5)*cell;
vec4 a=texture(A,u);
if(kind==3.)a=mix(a,texture(B,u),clamp(N.x,0.,1.));
if(kind==6.)a=flame(texture(A,clamp(u,0.,1.)),q.xy,sz,org,lvl,tm,sh<=0.);
if(kind==4.){float x=clamp(u.x,0.,.999)*47.;int i=int(x);float y=1.-lvl-mix(h[i],h[i+1],fract(x));float d=u.y-y;
 vec4 b=texture(B,u);if(d>0.&&clr<1.){vec2 r=vec2(sin(u.y*26.+h[i]*60.)*.008,h[i]*.12)*(1.-clr);b=texture(B,clamp(u+r,.001,.999));
 vec3 l=mix(vec3(.62,.06,.19),vec3(.27,.01,.07),clamp(d*1.1,0.,1.));float t=.8*(1.-clr);b.rgb=mix(b.rgb,l*a.a,t);
 b.rgb+=a.a*(1.-clr)*.75*smoothstep(.018,.0,d);b.rgb+=a.a*(1.-clr)*.10*smoothstep(.10,.0,abs(fract(u.x*1.3+u.y*.35)-.5)-.08);a=vec4(b.rgb,a.a);}
 else if(clr>=1.)a=b;}
if(a.a<.03)discard;if(sh>0.){o=vec4(0.,0.,0.,sh*a.a);return;}
if(kind<3.){vec3 g=normalize(cross(dFdx(q),dFdy(q)));vec3 m=kind==1.?normalize(N):g;if(m.z<0.)m=-m;
 if(gl_FrontFacing)a=vec4(back,1.)*a.a;
 vec3 L=normalize(vec3(-.45,-.6,.85));float d=max(dot(m,L),0.)/L.z;float s=pow(max(dot(reflect(-L,m),vec3(0,0,1)),0.),kind==2.?26.:14.);
 float k=kind==0.?mix(.42,1.,d):mix(.38,1.,d);a.rgb*=min(k,1.22);
 float flat0=smoothstep(.9995,.985,m.z);a.rgb+=a.a*s*flat0*(kind==2.?.75:kind==1.?.34:.03);}
o=a;}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
if(!gl){$('hint').textContent=X.sans3d}else{
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const U=new Proxy({},{get:(o,k)=>k in o?o[k]:(o[k]=gl.getUniformLocation(pr,k))});
gl.uniform1i(U.B,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
const mkTex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);return t};
const dessin=f=>{const c=document.createElement('canvas');c.width=1320;c.height=880;const g=c.getContext('2d');g.scale(3,3);f(g);return c};
const paint=(t,f)=>{const c=dessin(f);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)};
class Mesh{constructor(uv,idx){this.n=uv.length/2;this.p=new Float32Array(this.n*3);this.N=new Float32Array(this.n*3);this.idx=idx;this.va=gl.createVertexArray();gl.bindVertexArray(this.va);
 this.b=[0,1,2].map(i=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(i==1)gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i==1?2:3,gl.FLOAT,false,0,0);return b});
 if(idx){this.e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.DYNAMIC_DRAW);this.m=idx.length}gl.bindVertexArray(null)}
 draw(o){gl.bindVertexArray(this.va);for(const[i,d]of[[0,this.p],[2,this.N]]){gl.bindBuffer(gl.ARRAY_BUFFER,this.b[i]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW)}
 if(o.idx){gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,o.idx,gl.DYNAMIC_DRAW);this.m=o.idx.length}
 const go=()=>this.idx?gl.drawElements(gl.TRIANGLES,this.m,gl.UNSIGNED_SHORT,0):gl.drawArrays(gl.POINTS,0,this.n);
 gl.uniform1f(U.kind,o.kind);gl.uniform3fv(U.back,o.back||[1,1,1]);gl.uniform1f(U.ps,(o.ps||1)*dpr);
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.STENCIL_TEST);const K=o.sn||9;
 for(let k=0;k<K;k++){const a=k*2.4,r=Math.sqrt(k/K)*.42;gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
  gl.uniform1f(U.sh,(o.sa||.3)/K);gl.uniform2f(U.so,.55+Math.cos(a)*r,.85+Math.sin(a)*r);go()}
 gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.uniform1f(U.sh,0);go()}}
const grid=(c,r)=>{const uv=[],ix=[];for(let y=0;y<=r;y++)for(let x=0;x<=c;x++)uv.push(x/c,y/r);for(let y=0;y<r;y++)for(let x=0;x<c;x++){const a=y*(c+1)+x,b=a+1,d=a+c+1,e=d+1;(x+y)%2?ix.push(a,b,d,b,e,d):ix.push(a,b,e,a,e,d)}return[uv,new Uint16Array(ix)]};
const quad=new Mesh(...grid(1,1));

/* ---------- cartes ---------- */
const F=(g,s,w=700,f='Hanken Grotesk')=>g.font=`${w} ${s}px ${f},system-ui,sans-serif`;
const T=(g,s,x,y,c)=>{if(c)g.fillStyle=c;g.fillText(s,x,y)};
const box=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const BX='#5a1022',GD='#b08d4a',GL='#e3c98f',DISP='Bodoni Moda',HAND='Pinyon Script';
const mid=(g,s,y,c)=>{g.textAlign='center';T(g,s,220,y,c);g.textAlign='left'};
const filet=(g,m,c,w,r=0)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.roundRect(m,m,440-2*m,293.4-2*m,r);g.stroke()};
const gem=(g,x,y,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-5);g.lineTo(x+5,y);g.lineTo(x,y+5);g.lineTo(x-5,y);g.fill()};
const note=g=>{g.fillStyle='#fffdf7';g.fillRect(0,0,440,294);filet(g,14,GD,2.4);filet(g,20,GD,.8);F(g,68,400,HAND);mid(g,X.ouv,118,BX);g.fillStyle=GD;g.fillRect(140,142,66,1.2);g.fillRect(234,142,66,1.2);gem(g,220,142.6,GD);F(g,25,500,DISP);mid(g,X.quand,182,BX);F(g,17,500);mid(g,X.tenue,218,BX)};
const flag=g=>{const q=g.createLinearGradient(0,0,440,293);q.addColorStop(0,'#7d1830');q.addColorStop(1,'#5a1022');g.fillStyle=q;g.fillRect(0,0,440,294);g.globalAlpha=.16;g.strokeStyle=GL;g.lineWidth=1.2;for(let y=0;y<9;y++)for(let x=0;x<13;x++){const X=x*37+(y%2)*18,Y=y*37;g.beginPath();g.ellipse(X,Y,7,14,0,0,7);g.ellipse(X,Y,14,7,0,0,7);g.stroke()}g.globalAlpha=1;filet(g,13,GL,2.6);filet(g,20,GL,.8);F(g,66,500,DISP);mid(g,X.al,140,GL);F(g,20,500);mid(g,X.al1,182,'#f8ead0');mid(g,X.al2,210,'#f8ead0')};
const pane=g=>{const q=g.createLinearGradient(0,0,440,293);q.addColorStop(0,'rgba(255,255,252,.95)');q.addColorStop(1,'rgba(205,222,208,.93)');box(g,0,0,440,293,10,q);g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(262,0);g.lineTo(340,0);g.lineTo(160,293);g.lineTo(82,293);g.fill();F(g,44,500,DISP);T(g,X.pr,34,92,BX);F(g,20,500);T(g,X.pr1,35,128,'#4a2a2c');box(g,34,204,184,50,25,BX);F(g,18,600);T(g,X.pr2,54,235,'#fff8ea');filet(g,2,'rgba(255,255,255,.95)',4,9);filet(g,9,'rgba(176,141,74,.7)',1,6)};
const mail=g=>{box(g,0,0,440,293,6,'#f3dfae');filet(g,12,GD,1.4);F(g,18,500);T(g,X.a,36,56,'#6b4a16');g.fillStyle=GD;g.fillRect(36,70,368,1);F(g,40,500,DISP);T(g,X.sam,36,124,BX);F(g,19,500);[X.m1,X.m2,X.m3].forEach((s,i)=>T(g,s,36,164+i*28,'#5a3a14'))};
const sent=g=>{const q=g.createLinearGradient(0,0,440,293);q.addColorStop(0,'#d9b765');q.addColorStop(.5,'#f0dca4');q.addColorStop(1,'#c49a45');box(g,0,0,440,293,6,q);filet(g,12,BX,1.4);F(g,110,400,HAND);mid(g,X.parti,166,BX);F(g,20,500);mid(g,X.lira,222,'#4a2008')};
const bones=g=>{box(g,0,0,440,293,8,'#fffdf7');const c='#eadfcd';box(g,28,28,130,130,3,c);box(g,180,44,200,26,3,c);box(g,180,84,140,16,3,c);[0,1,2].forEach(i=>box(g,28,186+i*32,[384,330,360][i],14,3,c))};
const list=g=>{box(g,0,0,440,293,8,'#fffdf7');box(g,28,28,130,130,3,BX);for(let i=6;i>0;i--){g.strokeStyle=GL;g.lineWidth=1.1;g.beginPath();g.arc(93,93,i*9,0,7);g.stroke()}g.fillStyle=GL;g.beginPath();g.arc(93,93,7,0,7);g.fill();F(g,38,500,DISP);T(g,X.nuit,180,78,BX);F(g,18,500);T(g,X.titres,181,108,'#6b4c44');[[X.t1,'3:12'],[X.t2,'4:05'],[X.t3,'3:43']].forEach(([a,b],i)=>{F(g,19,600);T(g,a,28,200+i*32,BX);F(g,18,500);T(g,b,376,200+i*32,'#6b4c44')})};

const lettre=g=>{g.fillStyle='#fbf0da';g.fillRect(0,0,440,294);filet(g,14,GD,1.2);F(g,56,400,HAND);T(g,X.cher,44,96,BX);F(g,25,500,DISP);T(g,X.canape,46,148,BX);T(g,X.canape2,46,180,BX);F(g,44,400,HAND);g.textAlign='right';T(g,X.adieu,396,246,BX);g.textAlign='left'};

const billet=g=>{g.fillStyle='#fffdf7';g.fillRect(0,0,440,294);g.fillStyle=BX;g.fillRect(0,0,440,62);F(g,26,500,DISP);T(g,X.vol,30,41,GL);F(g,17,600);T(g,X.siege,356,39,GL);F(g,17,500);T(g,X.dest,30,108,'#6b4c44');F(g,58,500,DISP);T(g,X.toi,29,164,BX);g.fillStyle=GD;for(let x=30;x<410;x+=13)g.fillRect(x,196,7,1.4);F(g,17,500);T(g,X.porte,30,240,'#6b4c44');T(g,X.depart,230,240,'#6b4c44');F(g,22,600);T(g,X.porte2,30,267,BX);T(g,X.depart2,230,267,BX)};
const merci=g=>{const q=g.createLinearGradient(0,0,440,293);q.addColorStop(0,'#fbe3e6');q.addColorStop(1,'#f0b9c3');g.fillStyle=q;g.fillRect(0,0,440,294);filet(g,14,'#fff8f4',2);filet(g,20,'#fff8f4',.8);F(g,112,400,HAND);mid(g,X.merci,170,BX);F(g,20,500);mid(g,X.merci2,222,BX)};
const secret=g=>{g.fillStyle='#fffdf7';g.fillRect(0,0,440,294);filet(g,14,GD,1.2);F(g,17,600);T(g,X.confid,38,62,'#8a1c31');F(g,42,500,DISP);T(g,X.chat,36,128,BX);T(g,X.chat2,36,174,BX);F(g,19,500);T(g,X.dire,38,232,'#6b4c44')};
const reveil=g=>{const q=g.createLinearGradient(0,0,440,293);q.addColorStop(0,'#fffdf7');q.addColorStop(1,'#f3e6d2');box(g,0,0,440,293,6,q);filet(g,12,GD,1.2);F(g,18,500);T(g,X.demain,38,62,'#6b4c44');F(g,104,500,DISP);T(g,X.heure,30,164,BX);F(g,22,500);T(g,X.courir,38,214,BX);box(g,346,36,58,32,16,BX);g.fillStyle='#fffdf7';g.beginPath();g.arc(388,52,12,0,7);g.fill()};

/* ---------- matières ---------- */
// PAPIER : une suite de vrais plis (symétries par des plans), donc la feuille ne s'étire jamais.
const paper={C:72,R:48,init(){[this.uv,this.ix]=grid(this.C,this.R);this.m=new Mesh(this.uv,this.ix);this.worn=0;this.plan()},
plan(){sd=31;const P=[];for(let i=0;i<this.uv.length;i+=2)P.push([(this.uv[i]-.5)*W,(this.uv[i+1]-.5)*H,0]);this.f=[];
 for(let k=0;k<26;k++){let a=rnd()*6.283,z=(rnd()-.5)*1.5,l=Math.hypot(1,z),n=[Math.cos(a)/l,Math.sin(a)/l,z/l];if(k%2)n=this.f[k-1].n.map(x=>-x);
  let e=0;for(const p of P)e=Math.max(e,p[0]*n[0]+p[1]*n[1]+p[2]*n[2]);const d=Math.max(e*(.55+rnd()*.15),W*.075);this.f.push({n,d,s:k*.034});
  for(const p of P){const x=p[0]*n[0]+p[1]*n[1]+p[2]*n[2]-d;if(x>0)for(let j=0;j<3;j++)p[j]-=2*x*n[j]}}
 this.j=P.map(()=>[rnd()-.5,rnd()-.5,rnd()-.5])},
dur:()=>2.15,pose(t){if(t>.5)this.worn=1;const m=this.m,r=this.worn*.03;const g=ss(0,1.2,t),fl=clamp((t-1.25)/.72),sp=fl*7+g*.5,c=Math.cos(sp),s=Math.sin(sp);
 const ox=fl*(bx-cx),up=Math.min(-160,by-cy-150),oy=fl<=0?0:(by-cy+70)*fl*fl*1+ (4*up*.8)*fl*(1-fl);
 const T=this.f.map(f=>{const x=clamp((t-f.s)/.42);return Math.max(r,1-(1-x)**3)});
 for(let i=0;i<m.n;i++){let x=(this.uv[i*2]-.5)*W,y=(this.uv[i*2+1]-.5)*H,z=0;
  for(let k=0;k<26;k++){const f=this.f[k],n=f.n,d=x*n[0]+y*n[1]+z*n[2]-f.d;if(d>0){const q=2*d*T[k];x-=q*n[0];y-=q*n[1];z-=q*n[2]}}
  const j=this.j[i],w=g*5;x+=j[0]*w;y+=j[1]*w;z+=j[2]*w;const X=x*c-y*s,Y=x*s+y*c,k=1-fl*.12;m.p[i*3]=X*k+ox;m.p[i*3+1]=Y*k+oy;m.p[i*3+2]=z*k+g*40*(1-fl)}},
draw(t){if(t<this.dur())this.m.draw({kind:0,back:[.97,.94,.87],sa:.26*(1-ss(1.3,1.8,t))+.001})}};

// TISSU : simulation de Verlet, saisissable et déchirable.
const cloth={C:36,R:24,init(){[this.uv,this.ix]=grid(this.C,this.R);this.m=new Mesh(this.uv,this.ix);this.reset()},
reset(){const n=this.uv.length/2,C=this.C+1;this.P=new Float32Array(n*3);for(let i=0;i<n;i++){this.P[i*3]=(this.uv[i*2]-.5)*W;this.P[i*3+1]=(this.uv[i*2+1]-.5)*H;this.P[i*3+2]=Math.sin(this.uv[i*2]*19)*5*this.uv[i*2+1]}
 this.O=this.P.slice();this.pins=new Map([0,.2,.4,.6,.8,1].map(u=>{const i=Math.round(u*this.C);return[i,[this.P[i*3]*.985,this.P[i*3+1]]]}));
 const L=[];for(let y=0;y<=this.R;y++)for(let x=0;x<C;x++){const i=y*C+x,dx=W/this.C,dy=H/this.R;if(x<this.C)L.push([i,i+1,dx]);if(y<this.R)L.push([i,i+C,dy]);if(x<this.C&&y<this.R){L.push([i,i+C+1,Math.hypot(dx,dy)]);L.push([i+1,i+C,Math.hypot(dx,dy)])}}
 this.L=L;this.ok=new Uint8Array(L.length).fill(1);this.rec=[];this.live=0;this.k=0;this.grab=-1;this.drop=0},
dur(){return Math.max(1,this.rec.length)/60},
step(){const P=this.P,O=this.O,n=P.length/3;this.k++;const w=this.k/60;
 if(this.drop){this.drop++;const ks=[...this.pins.keys()];if(this.drop%7==0&&ks.length)this.pins.delete(ks[0])}
 for(let i=0;i<n;i++){const a=i*3;for(let j=0;j<3;j++){const v=(P[a+j]-O[a+j])*.985;O[a+j]=P[a+j];P[a+j]+=v}P[a+1]+=.32;P[a+2]+=Math.sin(w*1.7+P[a]*.018+P[a+1]*.01)*.05;P[a]+=Math.sin(w*1.1+P[a+1]*.012)*.012}
 for(let q=0;q<9;q++){for(let k=0;k<this.L.length;k++){if(!this.ok[k])continue;const[A,B,r]=this.L[k],a=A*3,b=B*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],d=Math.sqrt(x*x+y*y+z*z)||1;if(d>r*2.3&&q==8){this.ok[k]=0;continue}const f=(d-r)/d*.5;P[a]+=x*f;P[a+1]+=y*f;P[a+2]+=z*f;P[b]-=x*f;P[b+1]-=y*f;P[b+2]-=z*f}
  for(const[i,p]of this.pins){const a=i*3;if(q==0&&Math.hypot(P[a]-p[0],P[a+1]-p[1])>W*.05){this.pins.delete(i);continue}P[a]=p[0];P[a+1]=p[1];P[a+2]=0}
  if(this.grab>=0)for(const[i,x,y]of this.hand){const a=i*3;P[a]=mix(P[a],this.gx+x,.6);P[a+1]=mix(P[a+1],this.gy+y,.6);P[a+2]=mix(P[a+2],45,.5)}}
 if(this.live){this.rec.push(P.slice());if(this.rec.length>720)this.rec.shift()}},
gone(){for(let i=1;i<this.P.length;i+=3)if(this.P[i]+cy<vh+40)return false;return true},
pose(t,play){const s=this.live||!this.rec.length?this.P:this.rec[clamp(Math.round(t*60),0,this.rec.length-1)],m=this.m,p=m.p,N=m.N;p.set(s);N.fill(0);const I=this.ix,out=[],lim=(W/this.C*2.6)**2;
 for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
  if(ux*ux+uy*uy+uz*uz>lim||vx*vx+vy*vy+vz*vz>lim)continue;out.push(I[i],I[i+1],I[i+2]);const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}}
 this.out=new Uint16Array(out)},
draw(){this.m.draw({kind:1,idx:this.out,back:[.42,.08,.15],sa:.3})}};

// VERRE : fissures en toile autour du point d'impact, puis chute balistique.
const glass={init(){this.hit(W*.12,-H*.1)},hit(ix,iy){sd=Math.floor(1e4+Math.random()*1e6);const S=15,rs=[0,.055,.13,.24,.4,.62,.95,1.5].map(r=>r*W),an=[...Array(S)].map((_,i)=>(i+rnd()*.75)/S*6.283),jt=rs.map(()=>an.map(()=>.82+rnd()*.36));
 const pt=(r,s)=>{s%=S;const k=rs[r]*jt[r][s];return[ix+Math.cos(an[s])*k,iy+Math.sin(an[s])*k]},uv=[],id=[];this.s=[];this.home=[];this.of=[];
 for(let r=0;r<rs.length-1;r++)for(let s=0;s<S;s++){let g=r?[pt(r,s),pt(r+1,s),pt(r+1,s+1),pt(r,s+1)]:[[ix,iy],pt(1,s),pt(1,s+1)];
  for(const[ax,sg,l]of[[0,1,W/2],[0,-1,W/2],[1,1,H/2],[1,-1,H/2]]){const o=[];g.forEach((a,i)=>{const b=g[(i+1)%g.length],da=l-a[ax]*sg,db=l-b[ax]*sg;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}});g=o}
  if(g.length<3)continue;let ar=0;g.forEach((a,i)=>{const b=g[(i+1)%g.length];ar+=a[0]*b[1]-a[1]*b[0]});if(Math.abs(ar)<6)continue;if(ar<0)g.reverse();
  const c=[0,1].map(j=>g.reduce((q,p)=>q+p[j],0)/g.length),d=Math.hypot(c[0]-ix,c[1]-iy),o=this.home.length,ang=Math.atan2(c[1]-iy,c[0]-ix),v=230*Math.exp(-d/150)+30;
  this.s.push({c,d,vx:Math.cos(ang)*v+(rnd()-.5)*50,vy:Math.sin(ang)*v-60*rnd(),vz:60+rnd()*260,a:rnd()*6.283,w:(rnd()-.5)*11,tl:.03+rnd()*.07,f:.5+d/900+rnd()*.28});
  g.forEach(p=>{uv.push(p[0]/W+.5,p[1]/H+.5);this.home.push(p);this.of.push(this.s.length-1)});for(let i=1;i<g.length-1;i++)id.push(o,o+i,o+i+1)}
 this.m=new Mesh(uv,new Uint16Array(id))},
dur:()=>2.1,pose(t){const p=this.m.p;const R=this.s.map(s=>{const k=ss(0,.06,t-s.d/1500),f=Math.max(0,t-s.f),a=s.tl*k+s.w*f;return{k,f,C:Math.cos(a),S:Math.sin(a),x:Math.cos(s.a),y:Math.sin(s.a),sk:1-k*Math.min(.05,1.1/Math.sqrt(1+Math.abs(s.d))*.25+.008)}});
 this.home.forEach((h,i)=>{const s=this.s[this.of[i]],r=R[this.of[i]];const X=(h[0]-s.c[0])*r.sk,Y=(h[1]-s.c[1])*r.sk,d=(X*r.x+Y*r.y)*(1-r.C),f=r.f;
  p[i*3]=s.c[0]+X*r.C+r.x*d+s.vx*f;p[i*3+1]=s.c[1]+Y*r.C+r.y*d+s.vy*f+1100*f*f;p[i*3+2]=(r.x*Y-r.y*X)*r.S+s.vz*f})},
draw(){this.m.draw({kind:2,back:[.86,.9,.83],sa:.26})}};

// SABLE : chaque grain porte son morceau de l'image, puis le morceau de la suivante.
const sand={init(){const st=W/150;this.c=Math.round(W/st);this.r=Math.round(H/st);this.st=W/this.c;const uv=[];sd=99;this.g=[];for(let y=0;y<this.r;y++)for(let x=0;x<this.c;x++){const u=(x+.5)/this.c,v=(y+.5)/this.r;uv.push(u,v);this.g.push([(u-.5)*W,(v-.5)*H,(1-u)*.75+rnd()*.3+v*.12,rnd(),rnd(),rnd()])}this.m=new Mesh(uv,null)},
dur:()=>2.75,pose(t){const p=this.m.p,N=this.m.N;for(let i=0;i<this.g.length;i++){const g=this.g[i],q=clamp((t-g[2])/1.55),e=Math.sin(Math.PI*q)**1.6,x=g[0],y=g[1],a=Math.sin(x*.012+t*2.1)*2+Math.cos(y*.016-t*1.7)*2;
 p[i*3]=x+e*(90+g[3]*230*(W/440)+Math.cos(a)*70);p[i*3+1]=y+e*(-90+(g[4]-.5)*190+Math.sin(a)*80);p[i*3+2]=e*(g[5]*320-60);N[i*3]=ss(.42,.62,q)}},
draw(t){if(t<=0||t>=this.dur()){plain(t>0?1:0);return}this.m.draw({kind:3,ps:this.st*1.06,sn:4,sa:.2})}};
const plain=b=>{setQuad();if(b){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cur.tx[1])}quad.draw({kind:5,sa:.26})};
const setQuad=()=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach((a,i)=>{quad.p[i*3]=a[0]*W/2;quad.p[i*3+1]=a[1]*H/2;quad.p[i*3+2]=0});

// LIQUIDE : une surface qui ondule vraiment, agitée par la souris.
const water={init(){this.h=new Float32Array(48);this.v=new Float32Array(48)},dur:()=>3.4,
kick(x,f){const c=(x/W+.5)*47;for(let i=0;i<48;i++)this.v[i]+=f*Math.exp(-((i-c)**2)/14)},
step(t,moving){const h=this.h,v=this.v;if(moving&&t<2.7)for(let i=0;i<3;i++)this.kick((Math.sin(t*3+i*2)*.4)*W,(Math.random()-.45)*.0022);
 for(let q=0;q<2;q++){for(let i=0;i<48;i++){const l=h[Math.max(0,i-1)],r=h[Math.min(47,i+1)];v[i]+=(l+r-2*h[i])*.16-h[i]*.004;v[i]*=.991}let m=0;for(let i=0;i<48;i++){h[i]=clamp(h[i]+v[i],-.16,.16);m+=h[i]}m/=48;for(let i=0;i<48;i++)h[i]-=m}},
pose(){},draw(t){setQuad();const l=ss(0,2.7,t)*1.2-.0;gl.uniform1fv(U.h,this.h.map(x=>x*Math.min(1,l*4)));gl.uniform1f(U.lvl,l<=0?-1:l);gl.uniform1f(U.clr,ss(2.75,3.4,t));quad.draw({kind:4,sa:.26})}};

// FLAMME : le feu part de l'endroit touché. Le même calcul sert aux vraies cartes.
const flamme={o:[0,0],init(){const x=100/W,y=100/H;this.m=new Mesh([-x,-y,1+x,-y,-x,1+y,1+x,1+y],new Uint16Array([0,1,3,0,3,2]));[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b],i)=>this.m.p.set([a*(W/2+100),b*(H/2+100),0],i*3));this.o=[W*.3,H*.36]},
dur:()=>2.8,pose(){},draw(t){gl.uniform2f(U.sz,W,H);gl.uniform2f(U.org,...this.o);gl.uniform1f(U.lvl,Math.min(1,t/2.75));gl.uniform1f(U.tm,t);this.m.draw({kind:6,sa:.24*(1-ss(1.6,2.6,t))+.001})}};
// Les matières suivantes sont directement celles du skill, dessinées sur un second canvas.
const r2=(()=>{try{return new Renderer(1)}catch{return null}})();
class Vraie{constructor(C,ou){this.C=C;this.ou=ou;this.m=new C()}
 init(){this.hit(W*this.ou[0],H*this.ou[1])}hit(x,y){if(!r2)return;if(this.m.mesh)this.m.dispose();this.m.build(r2.gl,W,H,[x,y])}
 dur(){return this.m.duration}pose(){}draw(t){if(!r2)return;const l=this.m.pose(t,{x:cx,y:cy,target:null});r2.paint(()=>r2.draw(this.m.mesh,{texture:cur.tx[0],back:[.97,.94,.87],width:W,height:H},cx,cy,{...l,lift:Math.max(l.lift||0,.8*(1-ss(.35,.8,t/this.dur())))}))}}
const origami=new Vraie(Origami,[0,0]),petales=new Vraie(Petales,[.3,-.3]),encre=new Vraie(Encre,[.2,-.12]),givre=new Vraie(Givre,[-.5,-.5]);
const images=import.meta.glob('./etapes/*/*.webp',{eager:true,query:'?url',import:'default'});
const langue=document.documentElement.lang==='en'?'en':'fr';
// La bande « remonter le temps » suit la matière choisie.
const raconter=m=>{$('recit').textContent=m.recit;[...$('etapes').children].forEach((li,i)=>{li.querySelector('img').src=images[`./etapes/${langue}/${m.id}-${i+1}.webp`];li.querySelector('span').textContent=m.etapes[i]});
 if(!still)for(const e of[$('recit'),$('etapes')])e.animate({opacity:[0,1]},{duration:300,easing:'ease-out'})};
const M=[
{id:'papier',...S.papier,bg:'#f8f2e7',arch:'#ecdfc8',o:paper,t:[note]},
{id:'tissu',...S.tissu,bg:'#f9ede8',arch:'#eed3cb',o:cloth,t:[flag]},
{id:'verre',...S.verre,bg:'#eff2ea',arch:'#c9d5c8',o:glass,t:[pane]},
{id:'sable',...S.sable,bg:'#fbf4e2',arch:'#6a1428',o:sand,t:[mail,sent]},
{id:'liquide',...S.liquide,bg:'#f8f0ea',arch:'#e5cfc4',o:water,t:[bones,list]},
{id:'flamme',...S.flamme,bg:'#f8ede1',arch:'#35101a',o:flamme,t:[lettre]},
{id:'origami',...S.origami,bg:'#eff3f5',arch:'#c9d6de',o:origami,t:[billet]},
{id:'petales',...S.petales,bg:'#fcf1f0',arch:'#eccdd0',o:petales,t:[merci]},
{id:'encre',...S.encre,bg:'#f5f1ea',arch:'#d8cfc0',o:encre,t:[secret]},
{id:'givre',...S.givre,bg:'#eef4f5',arch:'#bfd4db',o:givre,t:[reveil]}];
let cur=M[0],t=0,dir=0,hold=false,last=0,acc=0;
const size=()=>{const r=$('slot').getBoundingClientRect(),b=$('binF').getBoundingClientRect(),w=r.width;vw=innerWidth;vh=innerHeight;dpr=Math.min(2,devicePixelRatio||1);const cw=Math.round(vw*dpr),ch=Math.round(vh*dpr);if(cv.width!=cw||cv.height!=ch){cv.width=cw;cv.height=ch}
 cx=r.left+w/2;cy=r.top+r.height/2;bx=b.left+b.width/2;by=b.top+30;if(Math.abs(w-W)>1||!paper.m){W=w;H=w/1.5;for(const m of M)m.o.init();t=0;dir=0}};
const prep=()=>{for(const m of M){if(m.o instanceof Vraie){if(r2){if(m.tx)r2.gl.deleteTexture(m.tx[0]);m.tx=[r2.texture(dessin(m.t[0]))]}continue}m.tx=m.tx||m.t.map(mkTex);m.t.forEach((f,i)=>paint(m.tx[i],f))}};
const ui=()=>{const o=cur.o,L=o===cloth;$('undo').disabled=L?!o.rec.length:t<=0;$('go').disabled=L?!!o.drop||(o.rec.length>0&&!o.live&&dir!=0):dir>0||t>=o.dur();if(!hold)$('time').value=L?(o.live?1000:o.rec.length?t/o.dur()*1000:0):t/o.dur()*1000;$('time').disabled=L&&!o.rec.length};
const pick=(m,push)=>{cur=m;t=0;dir=0;paper.worn=0;cloth.reset();water.h.fill(0);water.v.fill(0);const s=document.documentElement.style;s.setProperty('--bg',m.bg);s.setProperty('--arch',m.arch);raconter(m);$('h').textContent=m.h;$('hint').textContent=m.p;$('go').textContent=m.b;document.querySelectorAll('.bin').forEach(b=>b.classList.toggle('on',m.o===paper));$('slot').style.cursor=m.o===cloth?'grab':'pointer';
 [...$('nav').children].forEach((b,i)=>b.setAttribute('aria-pressed',M[i]===m));
 // Les vraies cartes suivent aussi la matière choisie.
 document.documentElement.dataset.matiere=m.id;document.dispatchEvent(new Event('matiere'));
 // Sur téléphone, la matière choisie reste visible dans la barre.
 {const r=$('nav'),b=r.children[M.indexOf(m)];r.scrollTo({left:b.offsetLeft-r.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:still?'auto':'smooth'})}
if(push)try{history.replaceState(null,'','#'+m.id)}catch{}};
const go=()=>{if(cur.o===cloth){if(!cloth.live&&cloth.rec.length){dir=1;return}cloth.live=1;cloth.drop=1;return}if(still){t=cur.o.dur();return}dir=1};
$('nav').innerHTML=M.map(m=>`<button type="button"><i class="${m.id}"></i><b>${m.nom}</b></button>`).join('');
[...$('nav').children].forEach((b,i)=>b.onclick=()=>pick(M[i],1));
$('go').onclick=()=>{if(cur.o===glass&&t<=0)glass.hit((rnd()-.5)*W*.6,(rnd()-.5)*H*.6);go()};
const freeze=()=>{if(cur.o===cloth&&cloth.live){cloth.live=0;cloth.grab=-1;t=cloth.dur()}};
$('undo').onclick=()=>{freeze();if(still){t=0;if(cur.o===cloth)cloth.reset()}else dir=-1};
$('time').oninput=e=>{hold=true;freeze();dir=0;t=e.target.value/1000*cur.o.dur()};
$('time').onchange=()=>{hold=false;if(t<=0&&cur.o===cloth)cloth.reset()};
const at=e=>[e.clientX-cx,e.clientY-cy];let px=0;
$('slot').onpointerdown=e=>{const[x,y]=at(e),o=cur.o;if(o===cloth){if(cloth.rec.length&&!cloth.live)return;let b=1e9;for(let i=0;i<cloth.P.length;i+=3){const d=(cloth.P[i]-x)**2+(cloth.P[i+1]-y)**2;if(d<b){b=d;cloth.grab=i/3}}const a=cloth.grab*3,P=cloth.P;cloth.hand=[];for(let i=0;i<P.length;i+=3){const u=P[i]-P[a],v=P[i+1]-P[a+1];if(u*u+v*v<(W*.085)**2)cloth.hand.push([i/3,u,v])}cloth.gx=x;cloth.gy=y;cloth.live=1;$('slot').setPointerCapture(e.pointerId);return}
 if(o===water){water.kick(x,-.012);if(t<=0)go();return}if(t<=0&&!dir){if(o===glass)glass.hit(x,y);if(o===flamme)flamme.o=[x,y];if(o instanceof Vraie)o.hit(x,y);go()}};
$('slot').onpointermove=e=>{const[x,y]=at(e);if(cloth.grab>=0){cloth.gx=x;cloth.gy=y}if(cur.o===water)water.kick(x,clamp(Math.abs(x-px),0,40)*-.00022);px=x};
$('slot').onpointerup=$('slot').onpointercancel=()=>cloth.grab=-1;
const frame=n=>{const dt=Math.min(.05,(n-last)/1000||0);last=n;acc+=dt;const o=cur.o;let s=0;while(acc>=1/60){acc-=1/60;s++;if(o===cloth&&(cloth.live||!cloth.rec.length)&&!(still&&!cloth.live)){cloth.step();if(cloth.live&&cloth.gone()){cloth.live=0;t=cloth.dur()}}if(o===water)water.step(t,dir!=0||hold)}
 if(dir&&!hold){t+=dir*dt*(dir<0?1.5:1);if(t<=0){t=0;dir=0;if(o===cloth)cloth.reset()}else if(t>=o.dur()){t=o.dur();dir=0}}
 size();if(!(o instanceof Vraie)||cy+H<-200)r2?.paint(null);if(cy+H<-200){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);requestAnimationFrame(frame);return}o.pose(t);ui();
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 gl.uniform2f(U.res,vw,vh);gl.uniform2f(U.c,cx,cy);gl.uniform2f(U.cell,1/sand.c,1/sand.r);if(!(o instanceof Vraie)){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,cur.tx[1]||cur.tx[0]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cur.tx[0])}
 o.draw(t);requestAnimationFrame(frame)};
size();prep();pick(M.find(m=>'#'+m.id==location.hash)||M[0]);requestAnimationFrame(frame);
addEventListener('hashchange',()=>{const m=M.find(m=>'#'+m.id==location.hash);if(m&&m!==cur)pick(m)});
Promise.all(['500 20px "Bodoni Moda"','600 20px "Hanken Grotesk"','500 20px "Hanken Grotesk"','400 20px "Pinyon Script"'].map(f=>document.fonts.load(f,'Aéê’'))).then(prep,()=>{});
}

/* ---------- revenir en haut ---------- */
const haut=$('haut');
haut.onclick=()=>{scrollTo({top:0,behavior:still?'auto':'smooth'});document.querySelector('#nav button[aria-pressed="true"], #nav button')?.focus({preventScroll:true})};
new IntersectionObserver(([e])=>haut.classList.toggle('on',!e.isIntersecting)).observe($('stage'));

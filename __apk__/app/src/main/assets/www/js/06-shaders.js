"use strict";
/* ───── التظليل ───── */
const COMMON=`#version 300 es
precision highp float;
uniform vec3 SUN,uZen,uHor,uGlow,uSunC,uAmbS,uAmbG,uImp;uniform float uFog,uNight,uWet,uCloud,uMist;
vec3 skyCol(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,mix(pow(h,.42),pow(h,.9),.45));c=mix(c,uHor*1.06,exp(-h*9.)*.35);float s=max(dot(d,SUN),0.);return c+uGlow*(pow(s,3.)*.07*(1.-h*.6)+pow(s,8.)*.3+pow(s,900.)*7.);}
vec3 fogIt(vec3 c,vec3 v){float l=length(v);float f=1.-exp(-pow(l*uFog,1.5));return mix(c,skyCol(normalize(vec3(v.x,max(v.y,0.)*.3,v.z))),f);}
vec3 fogH(vec3 c,vec3 v,float ye){float l=length(v),k=.11,dy=v.y;float t=abs(dy)<.02?exp(-k*ye):(exp(-k*ye)-exp(-k*(ye+dy)))/(k*dy);float f=1.-exp(-(pow(l*uFog,1.5)+l*t*uMist));vec3 fcol=skyCol(normalize(vec3(v.x,max(v.y,0.)*.3,v.z)))+uGlow*pow(max(dot(normalize(v),SUN),0.),5.)*.22;return mix(c,fcol,clamp(f,0.,1.));}
vec3 fogLite(vec3 c,vec3 v){float l=length(v)*uFog;float f=1.-exp(-l*l*1.15);return mix(c,uHor*1.04+uGlow*.06,clamp(f,0.,1.));}
vec3 tone(vec3 c){c*=1.02;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.93);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.22);c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*(1./255.);return c;}`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec3 aC;layout(location=4)in vec4 iA;layout(location=5)in float iR;
uniform mat4 uVP,uM;uniform float uTime,uKind,uFade;uniform vec3 uEye;out vec3 vW,vN,vC;out vec2 vU;
void main(){float c=cos(iR),s=sin(iR);mat3 R=mat3(c,0,-s,0,1,0,s,0,c);float sc=iA.w;if(uFade>0.)sc*=1.-smoothstep(uFade*.7,uFade,length(iA.xz-uEye.xz));
vec4 w;if(uKind==6.){vec2 t=normalize(uEye.xz-iA.xz);w=vec4(iA.xyz+vec3(t.y,0,-t.x)*aP.x*sc+vec3(0,aP.y*sc,0),1);vN=vec3(0,1,0);}else{w=uM*vec4(R*aP*sc+iA.xyz,1);vN=mat3(uM)*(R*aN);}
vec3 col=aC;if(uKind==1.||uKind==6.){float h=fract(sin(dot(iA.xz,vec2(12.99,78.23)))*43758.5);col*=mix(vec3(.72,.84,.86),vec3(1.22,1.1,.78),h);}
if(uKind==1.){float k=clamp(aP.y*.12,.0,.6)*(1.-aU.y*.4);w.x+=sin(uTime*1.4+w.x*.35+w.z*.2)*.09*k;w.z+=cos(uTime*1.9+w.z*.4)*.06*k;}
vW=w.xyz;vU=aU;vC=col;gl_Position=uVP*w;}`;
const main=prog(VS,COMMON+`
in vec3 vW,vN,vC;in vec2 vU;out vec4 o;uniform sampler2D uT,uT2;uniform float uBake;uniform highp sampler2DShadow uS;uniform mat4 uSM;uniform vec3 uEye,uTint,uHP,uHD;uniform float uKind,uLamp,uAlpha,uEmit,uInside,uLite;
float shadow(vec3 n){vec4 p=uSM*vec4(vW+n*.09,1);vec3 q=p.xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;if(uLite>.5)return mix(texture(uS,vec3(q.xy,q.z-.0009)),1.,smoothstep(.4,.5,max(abs(q.x-.5),abs(q.y-.5))));float s=0.;vec2 e=vec2(.0009);${Q==0?'s+=(texture(uS,vec3(q.xy+e*vec2(-.8,-.3),q.z-.0009))+texture(uS,vec3(q.xy+e*vec2(.8,.3),q.z-.0009)))*2.;':'s+=texture(uS,vec3(q.xy+e*vec2(-.8,-.3),q.z-.0009))+texture(uS,vec3(q.xy+e*vec2(.3,-.8),q.z-.0009))+texture(uS,vec3(q.xy+e*vec2(.8,.3),q.z-.0009))+texture(uS,vec3(q.xy+e*vec2(-.3,.8),q.z-.0009));'}return mix(s*.25,1.,smoothstep(.4,.5,max(abs(q.x-.5),abs(q.y-.5))));}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 t=texture(uT,vU);if(uKind==1.){if(t.a<.42)discard;}
if(uKind==6.){if(t.a<.38)discard;vec3 q=t.rgb/t.a;vec3 c6=q*q*2.*vC*uImp;vec3 v6=vW-uEye;o=vec4(tone(fogH(c6,v6,uEye.y)),1);return;}
vec3 base=pow(t.rgb,vec3(2.2))*vC*uTint;vec3 V=uEye-vW;float dist=length(V);V/=dist;vec3 n=normalize(vN);
float gw=clamp(length(vN)-1.,0.,1.);if(uKind!=1.&&dot(n,V)<0.)n=-n;
if(uKind!=1.&&uKind!=2.&&uKind!=3.&&uKind!=7.&&uBake<=0.&&uLite<.5){float hh=dot(t.rgb,vec3(.3,.59,.11));vec3 dX=dFdx(vW),dY=dFdy(vW);vec3 r1=cross(dY,n),r2=cross(n,dX);float det=dot(dX,r1);float bk=(uKind==4.?.03:uKind==5.?.035:.05)*(1.-smoothstep(10.,45.,dist));vec3 gr=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2);n=normalize(abs(det)*n-gr*bk);}
if(uKind==4.){vec3 b=pow(texture(uT,vU*.13).rgb,vec3(2.2));vec3 lit=pow(texture(uT2,vU*.9).rgb,vec3(2.2))*vC;float w=smoothstep(.15,.85,gw+(t.g-.3)*.9);base=mix(base*(.55+b*9.),lit*1.25,w);}
if(uKind==0.&&uInside<=0.&&uBake<=0.&&uLite<.5){vec2 gp=vec2(vW.x+vW.z,vW.y);float gm=vn(gp*.45);${Q==0?'':'gm=gm*.65+vn(gp*2.1)*.35;'}base*=mix(.8,1.14,gm);}
if(uWet>0.&&uKind!=1.&&uKind!=3.&&uKind!=5.&&uBake<=0.)base*=1.-uWet*.28;
float sh=shadow(n);float d=max(dot(n,SUN),0.);if(uKind==1.)d=abs(dot(n,SUN))*.55+.3;
vec3 amb=mix(uAmbG,uAmbS,n.y*.5+.5);
if(uInside>0.){sh=mix(sh,.45,.6);amb=vec3(.42,.42,.44);}
vec3 col=base*(amb+uSunC*d*sh);
if(uKind==1.)col+=base*uSunC*vec3(.5,.6,.22)*pow(max(dot(-V,SUN),0.),3.)*sh*1.6;
float a=1.;vec3 H=normalize(SUN+V);
if(uKind==2.){vec3 r=reflect(-V,n);vec3 env=r.y>0.?skyCol(r):mix(vec3(.05,.07,.03),vec3(.25,.3,.3),exp(r.y*6.));float f=.05+.95*pow(1.-max(dot(n,V),0.),5.);col=mix(col,env,clamp(f+.07,0.,1.))+vec3(3.,2.6,2.)*pow(max(dot(n,H),0.),180.)*sh;}
if(uKind==0.&&uInside<=0.&&uBake<=0.&&uLite<.5){float ndv=max(dot(n,V),0.);col+=uSunC*pow(max(dot(n,H),0.),22.)*(.03+uWet*.2)*sh;col=mix(col,skyCol(reflect(-V,n))*.45,pow(1.-ndv,4.)*(.06+uWet*.3));}
if(uKind==7.){float fk=fract(sin(dot(floor(vU*420.),vec2(12.9898,78.233)))*43758.5453);vec3 pn=normalize(n+(vec3(fk,fract(fk*7.13),fract(fk*13.71))-.5)*.14*(1.-smoothstep(3.,12.,dist)));vec3 r=reflect(-V,pn);vec3 env=r.y>0.?skyCol(r):mix(vec3(.05,.07,.03),vec3(.25,.3,.3),exp(r.y*6.));float f=.04+.96*pow(1.-max(dot(n,V),0.),5.);col+=base*uSunC*pow(max(dot(pn,H),0.),70.)*sh*.5;col=mix(col,env,clamp(f*.9+.06,0.,1.))+vec3(3.,2.6,2.)*pow(max(dot(n,H),0.),260.)*sh+uSunC*pow(max(dot(n,H),0.),30.)*.05*sh;}
if(uKind==3.){vec3 r=reflect(-V,n);float f=pow(1.-max(dot(n,V),0.),4.);col=skyCol(r)*(.3+f)+vec3(4)*pow(max(dot(n,H),0.),400.);a=mix(uAlpha,.75,f);}
if(uKind==5.){col+=uSunC*.2*pow(max(dot(n,H),0.),22.)*sh*.35;if(uWet>0.){float pud=smoothstep(.45,.62,texture(uT,vU*vec2(1.7,.37)).r+.12*sin(vW.x*.31)*sin(vW.z*.27));vec3 rr=reflect(-V,vec3(0,1,0));col=mix(col*.55,skyCol(rr),(.04+.8*pow(1.-max(V.y,0.),4.))*(.5+pud*.5));}}
if(uLamp>0.){vec3 L=vW-uHP;float l=length(L);L/=l;float cone=smoothstep(.78,.96,dot(L,uHD));col+=base*vec3(5,4.6,3.8)*cone*max(dot(n,-L),.15)/(1.+l*l*.006);}
col+=base*uEmit;if(uBake>0.){o=vec4(sqrt(col*.5),1);return;}col=uLite>.5?fogLite(col,-V*dist):fogH(col,-V*dist,uEye.y);o=vec4(tone(col),a);}`);
const depth=prog(VS,`#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uT;uniform float uKind;void main(){if(uKind==1.&&texture(uT,vU).a<.42)discard;}`);
const sky=prog(`#version 300 es
out vec2 p;void main(){p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(p,.9999,1);}`,COMMON+`
in vec2 p;out vec4 o;uniform vec3 uF,uR,uU;uniform float uTime,uLite;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<${[3,4,6][Q]};i++){s+=a*ns(q);q=q*2.03+1.7;a*=.5;}return s;}
void main(){vec3 d=normalize(uF+uR*p.x+uU*p.y);vec3 c=skyCol(d);
if(d.y>0.&&uLite>.5){vec2 q=d.xz/(d.y+.12)*1.4+uTime*.006;float cl=smoothstep(uCloud,uCloud+.3,ns(q)*.62+ns(q*2.1)*.38);c=mix(c,mix(uHor*.75,uSunC*.28+uHor*.6,.72),cl*smoothstep(0.,.2,d.y));}
if(d.y>0.&&uLite<.5){vec2 q=d.xz/(d.y+.12)*1.4+uTime*.006;float fv=fb(q);float cl=smoothstep(uCloud,uCloud+.3,fv);float lit=${Q==0?'clamp(.9-(fv-uCloud)*.8+pow(max(dot(d,SUN),0.),4.)*.3,.36,1.)':'clamp(.6+(cl-smoothstep(uCloud,uCloud+.3,fb(q+SUN.xz*.12)))*1.2,0.,1.)'};vec3 st=floor(d*260.);float sr=fract(sin(dot(st,vec3(12.9,78.2,37.7)))*43758.5);c+=uNight*step(.9965,sr)*(.5+.5*sin(uTime*2.+sr*900.))*(1.-cl);c=mix(c,mix(uHor*.75,uSunC*.28+uHor*.6,lit),cl*smoothstep(0.,.2,d.y));}
vec2 a=normalize(d.xz);for(int i=0;i<2;i++){if(uLite>.5&&i>0)break;float fi=float(i);float m=.04+fb(a*(3.+fi*2.)+fi*9.)*(.2-fi*.07)-fi*.03;if(d.y<m){c=mix(uAmbS*mix(vec3(.55,.62,.75),vec3(.2,.34,.26),fi),uHor,clamp(.55-fi*.3+(m-d.y)*1.2,0.,1.));}}
o=vec4(tone(c),1);}`);
/* خريطة الظل */
const SS=[1024,1024,1536][Q],sTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SS,SS);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sTex,0);gl.drawBuffers([gl.NONE]);

/* المصفوفات */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const trans=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
const rx=a=>new Float32Array([1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1]);
const ry=a=>new Float32Array([Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1]);
const rz=a=>new Float32Array([Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1]);
const I=trans(0,0,0),tp=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const persp=(f,a,n,far)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0])};
const view=(e,r,u,f)=>new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-(r[0]*e[0]+r[1]*e[1]+r[2]*e[2]),-(u[0]*e[0]+u[1]*e[1]+u[2]*e[2]),f[0]*e[0]+f[1]*e[1]+f[2]*e[2],1]);

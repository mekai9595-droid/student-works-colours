/* Lights the stone: sun, sky and the shine of each sealer finish. */
(function () {
  const VS = `#version 300 es
in vec2 p; out vec2 q; void main(){ q=p; gl_Position=vec4(p,0.,1.); }`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 q; out vec4 o;
uniform sampler2D uA,uB,uHouse,uMask; uniform float uT,uPx,uAspect,uFov,uPitch,uTone,uMix,uRich,uGloss,uRough,uGrip,uBorder,uConcrete,uBroom,uScene,uGrain,uFocus,uJoint,uSun,uWorn;
uniform vec3 uEye,uC1,uC2,uC3,uSand,uB1,uB2; uniform vec4 uCrop;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
// The driveway photo as a camera: focal length, view centre and the angle of the drive, all in 1600 x 1067 photo pixels.
const float FL=800.,CX=800.,HZ=564.,TH=.1318,EH=5.2,DL=-2.23,DR=17.5,DF=37.2; 
vec2 toPhoto(vec3 d){float x=d.x*cos(TH)+d.z*sin(TH),z=max(-d.x*sin(TH)+d.z*cos(TH),.05);return vec2(CX+FL*x/z,HZ-FL*d.y/z);}
vec3 photo(vec2 p,float blur){return lin(textureLod(uHouse,p/vec2(1600.,1067.),log2(1.+blur)).rgb);}
// What the sealer reflects: the real sky, and on the driveway the real house
vec3 env(vec3 P,vec3 r,float ro){
  float bl=ro*230.; vec3 sky=photo(vec2(800.+900.*r.x/(1.+r.y),mix(330.,12.,smoothstep(.05,1.,r.y))),bl); float sl=dot(sky,vec3(.3,.59,.11)); sky=mix(vec3(sl),sky,.5)*mix(.3,2.5,smoothstep(.28,.8,sl));
  if(uScene<.5){float az=r.x/max(r.z,.15),top=.30+.13*smoothstep(-.1,.5,az)+.05*vn(vec2(az*5.,2.)); float dk=smoothstep(top+.05+ro*.5,top-.05-ro*.5,r.y)*smoothstep(-.05-ro*.4,.16+ro*.4,az); return mix(sky*1.15,vec3(.10,.105,.09),dk*.85);}
  float t=(DF-P.z)/max(r.z,.02); vec3 Q=P+r*t; vec2 h=toPhoto(vec3(Q.x,Q.y-EH,Q.z)); 
  float hit=(1.-smoothstep(9.,13.,Q.y))*step(0.,r.z)*smoothstep(1700.,1500.,h.x)*smoothstep(-40.,60.,h.x);
  return mix(sky*1.7,1.25*photo(vec2(h.x,min(h.y,672.)),bl*.7),hit);
}
// sand and stone chips pressed into the face: x = tint, y = height
vec2 grains(vec2 p,float f,float fw){
  float v=1.-smoothstep(.3,.95,fw*f); if(v<=0.)return vec2(0); p=p*f+.35*vec2(vn(p*f*.6),vn(p*f*.6+9.)); vec2 g=floor(p); float bd=9.,id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=g+vec2(i,j); vec2 o2=c+.5+.75*(vec2(h2(c),h2(c+31.))-.5)-p; float r=h2(c+77.),d=dot(o2,o2)/(.12+.5*r*r); if(d<bd){bd=d;id=h2(c+13.);}}
  float k=1.-smoothstep(.35,1.,bd); return vec2((id-.5)*2.*k,k*(.4+.6*id))*v;
}
float fine(vec2 p,float fw){ // tiny bumps in the stone face
  float s=0.; s+=(vn(p*46.)-.5)*(1.-smoothstep(.25,.8,fw*46.))*.0030; s+=(vn(p*118.+7.)-.5)*(1.-smoothstep(.25,.8,fw*118.))*.0018; s+=(vn(p*290.+3.)-.5)*(1.-smoothstep(.25,.8,fw*290.))*.0008; return s;
}
float brush(vec2 p,float fw){ // broom strokes: long, fine, straight lines across the slab
  float z=p.y+.004*vn(vec2(p.x*2.,p.y*3.)); float s=0.,press=.8+.35*vn(vec2(p.x*2.,p.y*9.)); s+=(vn(vec2(p.x*1.3+5.,z*44.))-.5)*.75*(1.-smoothstep(.3,.9,fw*44.));
  s+=(vn(vec2(p.x*3.,z*88.))-.5)*.55*(1.-smoothstep(.3,.9,fw*88.)); s+=(vn(vec2(p.x*9.+9.,z*165.))-.5)*.9*(1.-smoothstep(.3,.9,fw*165.)); s+=(vn(vec2(p.x*26.+3.,z*320.))-.5)*.7*(1.-smoothstep(.3,.9,fw*320.));
  s*=press; s+=(vn(p*230.)-.5)*.75*(1.-smoothstep(.3,.9,fw*230.)); return s;
}
void main(){
  vec3 back=vec3(0),rd; float mask=1.,shade=1.; vec3 P;
  if(uScene>.5){
    vec2 px=vec2(uCrop.x+q.x*uCrop.z,uCrop.y-q.y*uCrop.w),uv=px/vec2(1600.,1067.);
    back=lin(texture(uHouse,uv).rgb); vec2 m=texture(uMask,uv).rg; mask=m.r; shade=clamp(m.g*2.,.7,1.3);
    vec3 d=vec3((px.x-CX)/FL,-(px.y-HZ)/FL,1.); rd=normalize(vec3(d.x*cos(TH)-sin(TH),d.y,d.x*sin(TH)+cos(TH)));
    if(mask<.004||rd.y>-.01){o=vec4(pow(back,vec3(1./2.2)),1.);return;}
    P=vec3(0,EH,0)+rd*(EH/max(-rd.y,.01)); P.y=0.;
  } else {
    float s=sin(uPitch),c=cos(uPitch); vec3 f=vec3(0,-s,c),u=vec3(0,c,s); vec2 k=q*vec2(uAspect,1.)*tan(uFov*.5);
    rd=normalize(f+u*k.y+vec3(1,0,0)*k.x); P=uEye+rd*(uEye.y/max(-rd.y,.02));
  }
  vec3 L=uScene>.5?normalize(vec3(-.55,1.,-.5)):normalize(vec3(-.42,.78,.8));
  vec2 uv=P.xz/uT; float fw=max(length(dFdx(P.xz)),length(dFdy(P.xz)))*.75,soft=0.; if(uFocus>0.){float dz=length(P-uEye); soft=max(0.,abs(dz-uFocus)/uFocus-.22)*.011;} float lb=soft>0.?log2(1.+soft/max(fw,.0002)):0.; fw+=soft; vec4 a=texture(uA,uv,lb),b=texture(uB,uv,lb);
  float dl=min(P.x-DL,DR-P.x),df=DF-P.z,inside=uScene>.5?min(dl,df):99.;
  vec2 sl=(a.xy-.5)*2.; float r1=b.x,r2=b.y,ao=a.z,ramp=4.4*uPx,k=max(1.,ramp/max(fw*1.2,.0009));
  float jm=clamp((a.w-.5+(vn(P.xz*120.)-.5)*.004/ramp*step(1.5,k))*k+.5,0.,1.); vec3 st;
  float tt=clamp(.12+r1*.62*min(uMix*1.15,1.2)+(b.z-.5)*.5*uMix,0.,1.);
  bool edge=uBorder>.5&&inside<(uConcrete>.5?1.25:.68);
  if(uBroom>.5){ // plain concrete: broomed slabs with a smooth trowelled edge
    vec2 g=abs(fract(P.xz/5.+vec2(.45,.26))-.5)*5.; g=2.5-g; float d=min(g.x,g.y); if(edge||(uBorder>.5&&inside<1.6))d=min(d,abs(inside-1.25));
    float w=smoothstep(.13,.17,d),e=.0025; float s0=brush(P.xz,fw),s1=brush(P.xz+vec2(0,e),fw);
    float s2=brush(P.xz+vec2(e,0),fw); sl=vec2(s2-s0,s1-s0)/e*.0013*mix(.12,1.,w); float bv=1.-smoothstep(.012,.035,d); jm=1.-smoothstep(.009-fw*.5,.016+fw*.5,d); 
    if(g.x<g.y)sl.x+=bv*.35*sign(fract(P.x/5.+.45)-.5)*-1.; else sl.y+=bv*.35*sign(fract(P.z/5.+.26)-.5)*-1.; ao=1.-.25*bv;
    vec3 c1=edge?uB1:uC1,c2=edge?uB2:uC2; st=mix(c1,c2,vn(P.xz*.8)*.6)*(.95+.1*vn(P.xz*2.7))*(1.+s0*.15*w)*(.985+.03*vn(P.xz*30.))*(1.+(vn(P.xz*150.)-.5)*.13*(1.-smoothstep(.25,.9,fw*150.)));
  } else {
    st=mix(mix(uC1,uC2,smoothstep(.22,.62,tt)),uC3,smoothstep(.68,.98,tt)*.85)*(.9+.2*r2);
    if(edge&&uConcrete>.5){ // concrete border: same stamp and finish, second colour
      st=mix(uB1,uB2,tt)*(.9+.2*r2); float g=1.-smoothstep(.014,.03+fw*.5,abs(inside-1.25)); jm=max(jm,g);
    } else if(edge){ // interlock border: one row of bricks
      const float bw=.68; bool side=dl<df; float al=side?P.z:P.x; float id=floor(al/.35),fr=fract(al/.35);
      float e1=min(fr,1.-fr)*.35,e2=min(inside,bw-inside),d=min(e1,e2); jm=1.-smoothstep(.011-fw*.6,.011+fw*.6,d); float bv=1.-smoothstep(.011,.035,d);
      vec2 dir=e1<e2?vec2(0,fr<.5?1.:-1.):vec2(inside<bw*.5?1.:-1.,0); if(!side)dir=dir.yx*vec2(1,-1);
      sl=(texture(uA,uv*1.7).xy-.5)*.25*(1.-jm)+dir*bv*.4+(vec2(h1(id),h1(id+9.))-.5)*.03; ao=1.-bv*.4; st=mix(uB1,uB2,h1(id+3.))*(.92+.16*h1(id+5.));
    }
    // fine grain and tiny stone chips, sharp at any size
    float e=.0012,f0=fine(P.xz,fw); sl+=vec2(fine(P.xz+vec2(e,0),fw)-f0,fine(P.xz+vec2(0,e),fw)-f0)/e*uGrain*(1.-jm);
    vec2 ga=grains(P.xz,58.,fw),gb=grains(P.xz+3.,135.,fw),gc=grains(P.xz+7.,290.,fw); float e2=.0011;
    st*=1.+(ga.x*.15+gb.x*.19+gc.x*.16)*uGrain; float pit=smoothstep(.80,.92,vn(P.xz*62.+40.))*vn(P.xz*9.)*(1.-smoothstep(.25,.9,fw*62.)); st*=1.-.42*pit*uGrain;
    if(fw<.006){vec2 gx=grains(P.xz+vec2(e2,0),135.,fw),gz=grains(P.xz+vec2(0,e2)+0.,135.,fw),g0=grains(P.xz,135.,fw); sl+=clamp(vec2(gx.y-g0.y,gz.y-g0.y)/e2*.00042,-.35,.35)*uGrain*(1.-jm);}
    st*=1.+(b.w-.5)*.22; st*=.9+.2*vn(P.xz*.55); st*=.95+.1*vn(P.xz*6.);
  }
  st*=exp2(uTone);
  float g1=1.-smoothstep(.25,.9,fw*210.),grain=mix(.5,vn(P.xz*210.),g1),gr2=mix(.5,vn(P.xz*430.+9.),1.-smoothstep(.25,.9,fw*430.));
  vec3 sand=uConcrete>.5?st*.42:uSand*(.62+.5*grain+.34*gr2)*(1.+.5*smoothstep(.78,.9,grain)*g1);
  if(uConcrete<.5&&jm>.01){float e=.002; sl=mix(sl,vec2(vn((P.xz+vec2(e,0))*210.)-grain,vn((P.xz+vec2(0,e))*210.)-grain)*.55*g1,jm);}
  vec3 base=mix(st,sand,jm); float rich=uRich*mix(1.,.75,jm);
  vec3 wet=base*.42/(1.-.58*base); base=mix(base,wet,rich); float lum=dot(base,vec3(.3,.59,.11)); base=max(mix(vec3(lum),base,1.+mix(.08,-.3,smoothstep(.42,.66,base.g/max(base.r,.001)))*rich),0.);
  float dust=(1.-smoothstep(0.,.3,uRich))*(.17+.26*vn(P.xz*1.3)*vn(P.xz*7.))*(uConcrete>.5?.6:1.); base=mix(base,vec3(.47,.455,.43)*(.75+.6*lum),dust*(1.-jm));
  if(uWorn>.5&&uConcrete>.5){ // tired concrete: washed-out colour, chalky haze, ground-in dirt, tire marks, drips. Nothing chipped or cracked: cleaning and sealing cannot fix that
    float m1=vn(P.xz*.33+3.)*.6+vn(P.xz*.95+8.)*.4,m2=vn(P.xz*2.6+11.)*.5+vn(P.xz*7.3)*.3+vn(P.xz*23.)*.2,m3=vn(P.xz*60.+5.),l0=dot(base,vec3(.3,.59,.11)),up=uScene>.5?1.:0.;
    base=mix(base,vec3(.43,.41,.37)*(.62+1.15*l0),uBroom>.5?.55:.80); // colour gone
    base=mix(base,vec3(.50,.485,.455)*(.8+.3*m3),.68*smoothstep(.40,.66,m1*.65+m2*.35)*(1.-jm)); // chalky haze
    base*=mix(vec3(1.),vec3(.50,.47,.42),.85*smoothstep(.44,.70,vn(P.xz*vec2(.42,.27)+21.)*.62+m2*.38)); // dirt and water marks
    base*=mix(1.,.80,smoothstep(.45,.75,m2)*(.6+.4*m3)); base=mix(base,vec3(.085,.075,.06)*(.7+.6*m3),jm*.75); // dirt settled in the lines
    float lane=min(abs(abs(P.x-4.3)-2.45),abs(abs(P.x-12.3)-2.45))+(vn(P.xz*vec2(.8,.25))-.5)*.35; if(uScene<.5) lane=abs(P.x-(uBroom>.5?3.05:.95)+(vn(P.xz*1.4)-.5)*.12)*2.4;
    base*=mix(1.,.60,(1.-smoothstep(.2,.72,lane))*(.55+.45*vn(P.xz*vec2(5.,.5)))); // tire marks
    for(int i=0;i<6;i++){float f=float(i); vec3 c=up>.5?vec3(i<3?4.4:12.1,0.,0.)+vec3((h1(f*7.1)-.5)*1.7,12.5+mod(f,3.)*4.1+h1(f*3.3)*2.,.28+.5*h1(f*5.7)):uBroom>.5?vec3(1.75+.32*f,3.0+.55*h1(f*3.3),.05+.07*h1(f*5.7)):vec3(-.35+.22*f,1.3+.8*h1(f*3.3),.04+.06*h1(f*5.7)); // oil drips
      float d=length((P.xz-c.xy)*vec2(1.,.8+.4*h1(f*9.1)))/c.z+(vn(P.xz*1.3/c.z+f*5.)-.5)*.6; base*=mix(1.,.58,1.-smoothstep(.2,1.35,d));}
  } else if(uWorn>.5){ // years of neglect: a grey-brown film over the colour, moss along the joints, washed-out sand, oil
    float n1=vn(P.xz*.45+2.)*.6+vn(P.xz*1.7)*.4,n2=vn(P.xz*3.1+11.)*.5+vn(P.xz*9.)*.3+vn(P.xz*31.)*.2,n3=vn(P.xz*70.+5.); float l0=dot(base,vec3(.3,.59,.11));
    base=mix(base,vec3(.158,.140,.112)*(.55+1.5*l0)*(.75+.5*n2),clamp(.52+.46*n1+.25*(r1-.5),.42,.88)*(1.-jm*.6));
    base*=mix(1.,.62,smoothstep(.55,.8,vn(P.xz*vec2(.8,.33)+7.)*.7+n2*.3)); base=mix(base,vec3(.42,.40,.36),.32*smoothstep(.62,.8,n2)*smoothstep(.5,.75,vn(P.xz*1.1+30.))*(1.-jm));
    float near=max(jm,smoothstep(.02,.42,texture(uA,uv,log2(.075/uT*1024.)).w));
    base=mix(base,vec3(.035,.028,.02)*(.6+n3),jm*.9);
    float grow=smoothstep(.34,.62,vn(P.xz*.62+4.)*.62+n2*.38),moss=near*grow*smoothstep(.25,.6,n3*.45+n2*.35+near*.55);
    base=mix(base,mix(vec3(.045,.062,.014),vec3(.17,.16,.035),clamp(n3*.7+vn(P.xz*2.3)*.6-.25,0.,1.))*(.6+.8*n3),clamp(moss*1.15,0.,.95)); sl=mix(sl,vec2(n3-.5,vn(P.xz*70.+19.)-.5)*1.1,moss*.8);
    base=mix(base,base*vec3(.72,.86,.5),.6*smoothstep(.5,.75,vn(P.xz*.3+17.)*.7+n2*.3));
    vec2 wob=vec2(vn(P.xz*1.3),vn(P.xz*1.3+40.))-.5; for(int i=0;i<3;i++){vec3 c=uScene>.5?(i==0?vec3(6.2,13.2,1.25):i==1?vec3(11.4,21.5,1.6):vec3(7.4,24.5,.7)):(i==0?vec3(.95,1.55,.2):vec3(9.)); // oil
      float d=length((P.xz-c.xy)+wob*c.z*1.5)/c.z+(vn(P.xz*5./c.z)-.5)*.5; base*=mix(1.,.46,(1.-smoothstep(.35,1.25,d))*(1.-.35*n2));}
  }
  vec3 n=normalize(vec3(-sl.x,1.,-sl.y)),V=-rd; float nl=max(dot(n,L),0.)/L.y;
  vec3 light=vec3(1.05,1.,.93)*nl*.78+vec3(.86,.94,1.08)*.36; light*=mix(.5,1.,ao); if(uBroom<.5&&uScene<.5&&jm>.01){float wa=texture(uA,uv+L.xz/L.y*.017/uT,lb).w; light*=mix(1.,.48,jm*smoothstep(.62,.38,wa)*uJoint);}
  vec3 col=base*light*(uScene>.5?1.24:1.3);
  // The sealer film. More gloss means a thicker, smoother film, so it mirrors instead of scattering.
  float film=mix(.9,.34,uGloss)*mix(1.,1.3,jm); vec2 gs=vec2(0); float bead=0.;
  if(uGrip>.5){ // fine grit under the film: small, uneven, low bumps, never a regular pattern
    float den=.35+.4*vn(P.xz*6.+3.);
    for(int l=0;l<2;l++){float f=l==0?230.:390.,gv=1.-smoothstep(.22,.75,fw*f); if(gv<=0.)continue; vec2 gp=P.xz*f+float(l)*17.+.6*vec2(vn(P.xz*f*.4),vn(P.xz*f*.4+8.)),gi=floor(gp);
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=gi+vec2(i,j); float r=h2(c+5.); if(r>den)continue; vec2 o2=c+vec2(h2(c),h2(c+17.))-gp; float rr=.35+.4*h2(c+41.),dd=dot(o2,o2)/(rr*rr); if(dd<1.){float k=1.-dd;gs+=o2/rr*k*(l==0?.52:.42)*gv;bead=max(bead,k*k*gv);}}}}
  vec2 tilt=(vec2(h1(r1*91.+r2*17.),h1(r2*53.+r1*29.))-.5)*(uBroom>.5?0.:uConcrete>.5?.012:.036)*(1.-jm);
  vec2 wav=(vec2(vn(P.xz*5.),vn(P.xz*5.+20.))-.5)*.035+(vec2(vn(P.xz*19.+4.),vn(P.xz*19.+50.))-.5)*.05*(1.-smoothstep(.2,.8,fw*19.));
  vec2 ms=vec2(-sl.x*film+gs.x,-sl.y*film+gs.y)+tilt+wav; vec3 m=normalize(vec3(ms.x,1.,ms.y));
  float al=sqrt(uRough*uRough+uGrip*.005+.004*smoothstep(.002,.02,fw)+jm*.03+uBroom*(.010+.014*smoothstep(.0015,.006,fw)*(1.-uScene))),cover=mix(1.,.55,jm)*mix(.35,1.,ao)*uGloss; vec3 spec=vec3(0); float Fs=0.; const int N=20;
  if(uGloss>0.){ float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    for(int i=0;i<N;i++){ float t=(float(i)+rot)/float(N),ph=6.2832*fract(float(i)*.618034+rot),rr=al*sqrt(t/(1.03-t)); vec3 h=normalize(vec3(ms.x+rr*cos(ph),1.,ms.y+rr*sin(ph))); float vh=max(dot(V,h),.02),F=.04+.96*pow(1.-vh,5.);
      vec3 R=reflect(rd,h); float ok=smoothstep(-.12,.06,R.y); R.y=abs(R.y)+.01; spec+=env(P,normalize(R),al*.45)*F*mix(.35,1.,ok); Fs+=F; }
    spec/=float(N); Fs/=float(N); }
  col=col*(1.-Fs*cover)+spec*cover*(uScene>.5?1.75:mix(1.,.72,smoothstep(.1,.5,Fs)));
  vec3 Hh=normalize(V+normalize(vec3(-.2,.5,.9))); float a2=al*al+.0025; float nh=max(dot(m,Hh),0.),dd=nh*nh*(a2-1.)+1.,Fh=.04+.96*pow(1.-max(dot(V,Hh),0.),5.);
  col+=vec3(1.,.95,.86)*min(a2/(3.14*dd*dd)*Fh*uSun,.85)*cover; col+=base*bead*.07;
  if(uScene>.5){col*=shade; float ed=smoothstep(0.,.16,min(P.x-DL,DR-P.x)); col*=mix(.72,1.,ed); col=mix(back,col,mask);}
  if(uScene<.5){vec2 vg=q*vec2(.55,.5); col*=1.-.32*dot(vg,vg);}
  vec3 hi=.7+.3*(1.-exp(-(col-.7)/.3)); col=mix(col,hi,step(.7,col)*step(.5,mask));
  vec3 g=pow(max(col,0.),vec3(1./2.2)); g+=(h2(gl_FragCoord.xy)+h2(gl_FragCoord.xy+71.)-1.)*.018*mask; o=vec4(g,1.);
}`;
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  SW.canRender = !!gl; if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; const u = n => U[n] || (U[n] = gl.getUniformLocation(pr, n));
  const f1 = (n, v) => gl.uniform1f(u(n), v), f3 = (n, v) => gl.uniform3fv(u(n), v);
  gl.uniform1i(u('uA'), 0); gl.uniform1i(u('uB'), 1); gl.uniform1i(u('uHouse'), 2); gl.uniform1i(u('uMask'), 3);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const cache = {};
  const tex = (d, n) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  // The driveway photo and its cut-out. Call once before drawing.
  SW.load = () => Promise.all([['house', 2], ['mask', 3]].map(([k, unit]) => new Promise((ok, no) => {
    const im = new Image(); im.onerror = no; im.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.MIRRORED_REPEAT); gl.activeTexture(gl.TEXTURE0); ok();
    }; im.src = SW.PHOTO[k];
  })));
  // Weeds: real-looking plants placed in the joints, sized by distance like everything else in the photo.
  function weeds(x, target, look, view, m, real, crop, zoom) {
    let s = 7; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const W = target.width, H = target.height, T = m.T * real, cT = Math.cos(.1318), sT = Math.sin(.1318), fr = v => v - Math.floor(v);
    const joint = (X, Z) => m.A[(Math.floor(fr(Z / T) * m.N) * m.N + Math.floor(fr(X / T) * m.N)) * 4 + 3];
    const snap = (X, Z) => { // move to the closest joint
      let b = -1, o = null; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = .02 + i * .012, p = [X + Math.cos(a) * r, Z + Math.sin(a) * r], v = joint(...p); if (v > 200) return p; if (v > b) { b = v; o = p; } } return b > 110 ? o : null; };
    const e = 1.05 * zoom, ex = .31, ez = .2, cp = Math.cos(.6), sp = Math.sin(.6), k = H / 2 / Math.tan(.37);
    const see = crop ? (X, Z) => { const d = -X * sT + Z * cT, f = H / crop[2]; return [(800 + 800 * (X * cT + Z * sT) / d - crop[0]) * f, (564 + 800 * 5.2 / d - crop[1]) * f, 800 / d * f]; }
      : (X, Z) => { const dx = X - ex, dz = Z - ez, d = dz * cp + e * sp; return [W / 2 + dx / d * k, H / 2 - (dz * sp - e * cp) / d * k, k / d]; };
    const plants = SW.plants(), list = [], add = (X, Z, h, kind) => { if (crop && (X < -2 || X > 17.3 || Z > 36.8 || Z < 6)) return; const p = see(X, Z); if (p[0] < -W * .2 || p[0] > W * 1.2 || p[1] < 0 || p[1] > H * 1.25) return; list.push([Z, p[0], p[1], h * p[2], kind, rnd() < .5, rnd()]); };
    const GRASS = [0, 2, 8, 0, 2, 11, 10], LEAF = [3, 4, 5, 6, 7, 9, 1];
    if (crop) {
      for (let i = 0; i < 120; i++) { // clumps that run along the joints
        const cx = -2 + 19 * rnd(), cz = 7 + 30 * Math.pow(rnd(), 1.25), n = 3 + Math.floor(rnd() * 9), big = rnd() < .5, along = rnd() < .5;
        for (let j = 0; j < n; j++) { const q = snap(cx + (rnd() - .5) * (along ? .5 : 3.2), cz + (rnd() - .5) * (along ? 3.8 : .5)); if (q) add(q[0], q[1], (big && j < 2 ? .5 + .5 * rnd() : .16 + .28 * rnd()), rnd() < .68 ? GRASS[Math.floor(rnd() * 7)] : LEAF[Math.floor(rnd() * 7)]); }
      }
      for (let i = 0; i < 150; i++) add(rnd() < .5 ? -1.95 + .35 * rnd() : 17.2 - .3 * rnd(), 7 + 29 * rnd(), .2 + .5 * rnd() * rnd(), GRASS[Math.floor(rnd() * 7)]); // edges
      for (let i = 0; i < 520; i++) { const q = snap(-2 + 19 * rnd(), 7 + 29 * Math.pow(rnd(), 1.3)); if (q) add(q[0], q[1], .06 + .1 * rnd(), GRASS[Math.floor(rnd() * 3)]); }
    } else for (let i = 0; i < 60; i++) { const q = snap(ex + (rnd() - .5) * 2.4 * zoom, ez + .5 + 2.6 * zoom * rnd()); if (q) add(q[0], q[1], (rnd() < .3 ? .26 : .09) * (.7 + .6 * rnd()), rnd() < .7 ? GRASS[Math.floor(rnd() * 7)] : LEAF[Math.floor(rnd() * 7)]); }
    list.sort((a, b) => b[0] - a[0]); x.save(); x.imageSmoothingQuality = 'high';
    for (const [, px, py, h, kind, flip, t] of list) {
      const set = plants[kind], c = set.find(q => q.height >= h) || set[set.length - 1], w = h * c.width / c.height; if (h < 1.5) continue;
      x.save(); x.translate(px, py); const g = x.createRadialGradient(0, 0, 0, 0, 0, w * .5); g.addColorStop(0, 'rgba(12,12,6,.5)'); g.addColorStop(1, 'rgba(12,12,6,0)'); x.save(); x.translate(w * .1, 0); x.scale(1, .3); x.fillStyle = g; x.fillRect(-w, -w, w * 2, w * 2); x.restore();
      if (flip) x.scale(-1, 1); x.rotate((t - .5) * .16); x.filter = 'none'; x.drawImage(c, -w / 2, -h * .93, w, h); x.restore();
    }
    x.restore();
  }
  SW.ready = k => !!cache[k];
  SW.prepare = k => { if (!cache[k]) { gl.activeTexture(gl.TEXTURE0); const m = SW.makeMaps(k); cache[k] = { A: m.A, N: m.N, a: tex(m.A, m.N), b: tex(m.B, m.N), T: m.T, px: m.px }; } return cache[k]; };
  const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));

  /* look: {type, colour, tone, border, sand, finish (object), grip}; view: 'patio' (real driveway), 'edge' (its border), 'close' or 'macro' */
  SW.draw = function (target, look, view, scale = 1) {
    const w = Math.max(2, Math.min(4096, Math.round(target.width * scale))), h = Math.max(2, Math.min(4096, Math.round(target.height * scale)));
    const m = SW.prepare(look.type), z = SW.SPEC[look.type].zoom || 1, C = SW.COLOURS[look.colour], B = SW.BORDERS[look.border], on = look.border !== 'none';
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.b);
    const asp = w / h, close = view !== 'patio';
    const scene = view === 'patio' || view === 'edge' || view === 'drive' || view === 'strip' || view === 'wide';
    f1('uAspect', asp); f1('uScene', scene ? 1 : 0); f1('uBroom', look.type === 'broom' ? 1 : 0); f1('uGrain', { slab: .6, stampslate: .4, stampstone: .4 }[look.type] || 1);
    f1('uFocus', view === 'macro' ? (look.type === 'broom' ? 0 : 1.75 * z) : 0); f1('uJoint', 1); f1('uSun', scene ? 0 : 1);
    let cropX0, cropY0, cropH; const real = scene ? 1.15 : 1; f1('uT', m.T * real); f1('uPx', m.px * real);
    if (scene) { // crop of the driveway photo
      let H = view === 'strip' ? 240 : view === 'wide' ? 520 : view === 'drive' ? 500 : view === 'edge' ? 455 : asp < 1.5 ? 860 : 690, W = H * asp; if (W > 1600) { W = 1600; H = W / asp; }
      const x1 = view === 'edge' ? Math.min(1600, 610 + W) : Math.min(1600, (view === 'strip' ? 1190 : 1120) + W / 2), y1 = view === 'wide' ? Math.max(940, H) : 1067;
      cropX0 = x1 - W; cropY0 = y1 - H; cropH = H; gl.uniform4f(u('uCrop'), x1 - W / 2, y1 - H / 2, W / 2, H / 2);
    } else if (view === 'macro') { const e = look.type === 'broom' ? 1.15 : 1.05 * z; f1('uFov', .74); f1('uPitch', .6); f3('uEye', look.type === 'broom' ? [2.35, e, 2.3] : [.31, e, .2]); }
    else { f1('uFov', .72); f1('uPitch', 1.0); f3('uEye', [0, 4.3 * z, 0]); }
    C.c.forEach((x, i) => f3('uC' + (i + 1), lin(x))); f1('uMix', C.mix); f1('uTone', look.tone || 0);
    f3('uSand', lin(SW.SANDS[look.sand].hex)); f1('uConcrete', SW.TYPES[look.type].surface === 'concrete' ? 1 : 0);
    f1('uBorder', on ? 1 : 0); f3('uB1', lin(on ? B.c[0] : '#000000')); f3('uB2', lin(on ? B.c[1] : '#000000'));
    const F = look.finish; f1('uRich', F.rich); f1('uGloss', F.gloss); f1('uRough', F.rough); f1('uGrip', look.grip ? 1 : 0); f1('uWorn', look.worn ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const x = target.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, target.width, target.height);
    if (look.worn && SW.TYPES[look.type].surface !== 'concrete') weeds(x, target, look, view, m, real, scene && [cropX0, cropY0, cropH], z);
  };
})();

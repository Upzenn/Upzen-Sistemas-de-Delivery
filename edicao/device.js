import * as T from 'three'

// Profiles go from the bottom of a machined part to the top. Keeping the fillets
// in the mesh lets the narrow strip lights travel continuously as the pad tilts.
function shell(w,h,r,rings,n=10){
  const v=[],f=[],cols=4*(n+1)
  for(let j=0;j<rings.length;j++){
    const [z,trim]=rings[j], x=w/2-trim, y=h/2-trim, a=Math.max(r-trim*.62,.02)
    for(let corner=0;corner<4;corner++)for(let i=0;i<=n;i++){
      const t=(corner+i/n)*Math.PI/2
      const k=v.length/3
      v.push((corner===0||corner===3?1:-1)*(x-a)+Math.cos(t)*a,(corner<2?1:-1)*(y-a)+Math.sin(t)*a,z)
      const p=(k+1)%cols===0?k+1-cols:k+1
      if(j) f.push(k-cols,p-cols,k,p-cols,p,k)
      if(j===rings.length-1) f.push(k,p,cols*rings.length)
    }
  }
  v.push(0,0,rings.at(-1)[0])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setIndex(f);g.computeVertexNormals()
  return g
}
function rim(d,b=.035){
  return [[0,b],[.18*b,.33*b],[.55*b,.07*b],[b,0],[d-b,0],[d-.5*b,.12*b],[d-.18*b,.37*b],[d-.035*b,.70*b],[d,b],[d,b+.016]]
}
const vertex=`
varying vec3 vP,vN,vL;
void main(){
  vec4 p = modelViewMatrix * vec4(position,1.);
  vP=p.xyz;vL=position;vN=normalMatrix*normal;
  gl_Position=projectionMatrix * p;
}`
const fragment=`
uniform vec3 base;
uniform float metal,hot,rough,lit,fine,alloy;
varying vec3 vP,vN,vL;
float sq(float x){return x*x;}
float lobe(vec3 r,vec3 axis,float focus){return pow(max(0.,dot(r,normalize(axis))),focus);}
float soft(float x,float w){return exp(-sq(x/w));}
float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711,.005837))));}
void main(){
  vec3 V=normalize(-vP),N=normalize(vN),R=reflect(-V,N);
  float fres=pow(1.-max(0.,dot(V,N)),3.);
  float light=dot(N,normalize(vec3(-.64,.83,.58)))*.42+.69;
  float top=lobe(R,vec3(-.57,.66,.52),6.);
  float key=lobe(R,vec3(-.6,1.,-.3),3.+rough*5.);
  float b=soft(R.x+.49,.32+rough*.22)*soft(R.y-.62,.12+rough*.16)*max(R.z+.4,0.);
  vec3 silver=vec3(.925,.96,1.);
  vec3 softbox=vec3(1.,.992,.98);
  float sky=soft(R.y-.65,.14+.24*rough)*soft(R.x+.31,.7);
  float strip=soft(R.x+.71,.055+rough*.18)*smoothstep(-.35,.7,R.z);
  float strip2=soft(R.x-.82,.09+.17*rough)*(.4+.6*abs(R.y));
  float edge=lobe(R,vec3(1.1,-.32,-.46),9.) + .58*lobe(R,vec3(.64,-.96,.5),7.);
  float coldband = key*.55 + strip*.62 + sky*.43 + b*.48 + top*.11;
  vec3 c=base*(light+.16)+metal*(silver*coldband+softbox*(edge*.86+.28*strip2));
  c += fres*(.10*silver+metal*mix(softbox*.3,silver*.5,smoothstep(-.8,.5,R.y)));
  // The anisotropic grain stays on the housing while a strip light travels over it.
  if(alloy>0.){
    float axis=vL.x*.255-vL.y*.071+R.x*.72-R.y*.085;
    float studio=.63+.255*soft(axis+.52,.30)-.195*soft(axis-.04,.245)
                       +.21*soft(axis-.48,.18)-.115*soft(axis-.93,.18)+.11*soft(axis+1.17,.21);
    float edgeRoll=smoothstep(.4,.89,N.z);
    float textureLine=hash(vec2(floor(vL.y*88.),floor(vL.x*2.+vL.y*4.)));
    float grain=(textureLine-.5)*.047;
    float metalLight=(studio+grain)*(.92+.16*N.z)+.065*R.y;
    vec3 brushed=vec3(.973,.985,1.)*metalLight;
    vec3 cut=vec3(.87,.92,.99)*(.24+.44*light+.37*coldband+.21*edge-.22*soft(R.x+.05,.22));
    c=mix(c,mix(cut,brushed,edgeRoll),alloy);
  }
  c+=vec3(.89,.951,1.)*hot;
  c+=lit*vec3(.10,.115,.13);
  c+=(hash(gl_FragCoord.xy)-.5)*fine;
  gl_FragColor=vec4(c,1.);
}`
function surface(color,metal=.4,rough=.64,hot=0,fine=.022,alloy=0){
  return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment, uniforms:{
    base:{value:new T.Vector3(...color)},metal:{value:metal},rough:{value:rough},hot:{value:hot},lit:{value:0},fine:{value:fine},alloy:{value:alloy}
  }})
}
const mix=(a,b,t)=>a+(b-a)*t, limit=x=>Math.max(0,Math.min(1,x))
function smooth(x){x=limit(x);return x*x*(3-2*x)}
function shadowMap(){
  const c=document.createElement('canvas');c.width=c.height=128
  const x=c.getContext('2d');x.fillStyle='#000'
  x.filter='blur(7px)';x.beginPath();x.roundRect(17,17,94,94,17);x.fill()
  return new T.CanvasTexture(c)
}
function hardware(canvas){
  const ctx=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
  if(!ctx)return null
  const renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,100)
  const pad=new T.Group();scene.add(pad)
  function mount(parent,geo,material,x,y,z){
    const m=new T.Mesh(geo,material)
    m.position.set(x,y,z); parent.add(m);return m
  }
  function plate(w,h,r,d,b,material,x,y,z){
    return mount(pad,shell(w,h,r,rim(d,b)),material,x,y,z)
  }
  const frame=surface([.47,.49,.5],.27,.53,0,.024,1)
  const metal=surface([.28,.294,.304],.68,.2,0,.012,.53)
  const black=surface([.022,.024,.027],.075,.78)
  const black2=surface([.052,.055,.062],.14,.68)
  const glow=surface([.04,.04,.05],.075,.67,.9)
  plate(6.42,5.47,.48,.34,.105,metal,0,0,-.65)
  plate(6.48,5.52,.47,.107,.03,black,0,0,-.37)
  plate(6.47,5.51,.47,.03,.009,black2,0,0,-.311)
  plate(6.52,5.55,.5,.34,.107,metal,0,0,-.28)
  plate(6.41,5.44,.453,.132,.05,frame,0,0,-.052)
  plate(6.05,3.998,.31,.075,.029,black2,0,-.485,.055)
  plate(5.975,3.924,.27,.052,.021,black,0,-.485,.091)
  // Recessed display with a bevel and an aluminium encoder with milled grips.
  plate(3.84,.836,.182,.09,.041,metal,-.232,2.02,.024)
  plate(3.79,.79,.165,.099,.043,black,-.232,2.02,.04)
  plate(3.70,.692,.127,.074,.032,surface([.028,.031,.038],.035,.76),-.232,2.02,.072)
  const knob=new T.Group();knob.position.set(2.34,2.02,.084);pad.add(knob)
  function disc(r,z,h,mat,par=knob){
    const m=mount(par,new T.CylinderGeometry(r,r,h,64),mat,0,0,z+h/2)
    m.rotation.x=Math.PI/2;return m
  }
  disc(.477,0,.03,black);disc(.425,.032,.03,glow)
  disc(.395,.061,.22,black2)
  const ridges=new T.InstancedMesh(new T.BoxGeometry(.022,.015,.207),metal,76)
  for(let i=0;i<76;i++){
    const a=i*Math.PI/38
    ridges.setMatrixAt(i,new T.Matrix4().makeRotationZ(a).setPosition(.396*Math.cos(a),.396*Math.sin(a),.17))
  }
  knob.add(ridges)
  disc(.393,.273,.034,metal);disc(.376,.307,.01,metal);disc(.352,.318,.01,black2)
  for(let j=0;j<4;j++){
    const ring=mount(knob,new T.TorusGeometry(.34-j*.036,.003,4,60),metal,0,0,.33)
  }
  mount(knob,shell(.045,.135,.021,rim(.012,.004)),glow,0,.257,.333)
  // fine detailing along the front and corner fasteners
  const bolt=surface([.27,.29,.3],.42,.37)
  for(let i of [-1,1]){
    const b=new T.Group();pad.add(b);b.position.set(i*2.985,-2.50,.08)
    disc(.063,0,.01,black,b);disc(.048,.01,.008,bolt,b)
    mount(b,new T.BoxGeometry(.065,.014,.005),black,0,0,.019).rotation.z=i*.7
  }
  const vents=new T.InstancedMesh(new T.BoxGeometry(.048,.018,.129),black,16)
  for(let i=0;i<16;i++)vents.setMatrixAt(i,new T.Matrix4().makeTranslation((i-7.5)*.105,-2.774,-.104))
  pad.add(vents)
  const keys=[]
  const keyshape=shell(1.84,1.78,.241,[[0,.03],[.023,.004],[.06,0],[.32,.05],[.37,.063],[.406,.081],[.432,.101],[.45,.13],[.459,.16],[.462,.192],[.462,.225],[.454,.32],[.452,.43]])
  const face=shell(1.524,1.464,.15,[[.459,.004],[.463,.018],[.464,.09],[.454,.31],[.453,.38]])
  const dark=surface([.043,.049,.058],.24,.33)
  const halo=shell(1.85,1.795,.254,rim(.069,.022))
  const gmap=shadowMap(),plane=new T.PlaneGeometry(2.65,2.55)
  const shadowmat=new T.MeshBasicMaterial({color:0x000000,map:gmap,transparent:true,opacity:.93,depthWrite:false})
  for(let i=0;i<6;i++){
    const x=i%3*1.937-1.937,y=i<3?.447:-1.42
    const top=surface([.12,.125,.137],.142,.88,0,.015)
    const border=surface([.034,.037,.045],.2,.55)
    const key=new T.Group();pad.add(key);key.position.set(x,y,.169)
    mount(pad,plane,shadowmat,x+.017,y-.062,.15)
    mount(pad,halo,border,x,y,.151)
    mount(key,keyshape,dark,0,0,0)
    mount(key,face,top,0,0,.002)
    keys.push({key,border,top})
  }
  return {renderer,camera,pad,scene,keys,knob}
}

function init(){
  const root=document.querySelector('.machine'),canvas=root.querySelector('canvas'),plane=root.querySelector('.plane')
  const caps=Array.from(root.querySelectorAll('.key')),shell=root.querySelector('.case'),screen=root.querySelector('.meter'),dial=root.querySelector('.dial'),logo=root.querySelector('.insignia')
  const hero=document.querySelector('.opening'), destinations=[...document.querySelectorAll('.switches button')]
  const mq=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width: 820px)')
  let hw,raf=0,live=true,W,H,unit,ratio,dx=0,dy=0,tx=0,ty=0,progress=0,targets=[],introTime,t0=0,hot=-1,pressed=-1,playing=false,rot=0
  try{hw=hardware(canvas)}catch(e){console.warn('Modo CSS',e)}
  if(hw)root.classList.add('solid')
  const face=new T.Object3D(),anchor=new T.Vector3(),loc=new T.Vector3(),q=new T.Quaternion(),flat=new T.Quaternion(),one=new T.Vector3(1,1,1),mat=new T.Matrix4()
  const twist=new T.Quaternion(),angles=new T.Euler()
  const effects=caps.map(()=>({height:0,light:0,cssLight:null,flying:false}))
  function request(){if(live&&!raf)raf=requestAnimationFrame(frame)}
  function measure(){
    const w=root.clientWidth,h=root.clientHeight
    if(!w||!h)return
    const scale=Math.min(devicePixelRatio,1.8,1460/w),u=w/(small.matches?8.05:8.5)
    const resized=W!==w||H!==h||ratio!==scale
    const projection=resized||u!==unit
    W=w;H=h;ratio=scale;unit=u
    const r=root.getBoundingClientRect()
    targets=destinations.map(el=>{
      const t=el.getBoundingClientRect()
      return [(t.left+t.width*.5-r.left-W*.5)/unit,(r.top+H*.5-t.top-t.height*.5)/unit,t.width/unit]
    })
    if(projection){
      plane.style.fontSize=unit+'px';plane.style.perspective=unit*14.5+'px'
    }
    if(hw&&projection){
      // A posição dos botões pode mudar sem alterar o tamanho do canvas.
      if(resized)hw.renderer.setDrawingBufferSize(W,H,ratio)
      hw.camera.aspect=W/H
      hw.camera.position.z=14.5;hw.camera.fov=360/Math.PI*Math.atan(H/(2*unit*14.5))
      hw.camera.updateProjectionMatrix()
    }
    if(projection||progress>0)request()
  }
  function place(el,x,y,z,m=face,flight=0,j=0){
    loc.set(x,y,z).applyQuaternion(m.quaternion).add(m.position)
    q.copy(m.quaternion)
    let size=1
    if(flight&&targets[j]){
      const t=targets[j]
      const arc=Math.sin(flight*Math.PI)
      const mobile=small.matches
      const spread=mobile?-.21:.48
      const lift=(j<3?.50:-1.14)+.14*(j%3)
      loc.set(mix(loc.x,t[0],flight)+arc*(j%3-1)*spread,mix(loc.y,t[1],flight)+arc*lift,mix(loc.z,0,flight)+arc*(mobile?.15:1.34))
      q.slerp(flat,flight);q.multiply(twist.setFromEuler(angles.set(0,0,arc*(j%2?-.31:.31))))
      size=mix(1,t[2]/1.73,flight)
    }
    anchor.set(loc.x*unit,-loc.y*unit,loc.z*unit)
    q.x*=-1;q.z*=-1
    one.setScalar(size);mat.compose(anchor,q,one)
    el.style.transform='translate(-50%,-50%) matrix3d('+mat.elements.join(',')+')'
  }
  function frame(time){
    raf=0
    const dt=Math.min(.064,Math.max(.001,(time-t0)/1000));t0=time
    const ease=1-Math.exp(-dt*9)
    const still=mq.matches
    // A introdução e a rolagem compartilham a pose mesmo se a roda se mover no primeiro quadro.
    if(introTime===undefined)introTime=still||progress>.008?2:0
    else if(introTime<1.64)introTime=still?2:introTime+dt
    const sec=introTime
    dx=still?0:mix(dx,tx,ease);dy=still?0:mix(dy,ty,ease)
    const intro=1-Math.pow(1-limit(sec/1.22),3.8)
    const leave=still?0:smooth((progress-.17)/.54)
    const mobile=small.matches
    const touchPress=mobile&&pressed>=0&&!still
    const xRot=(mobile?-.32:-.48)+dy*.205-(1-intro)*.73+(touchPress?(pressed<3?-.045:.045):0)
    const yRot=(mobile?.04:-.16)+dx*.235-(1-intro)*.32+(touchPress?(pressed%3-1)*.045:0)
    const zRot=(mobile?.045:.125)+dx*.028+(1-intro)*.28
    face.rotation.set(xRot,yRot,zRot,'ZXY')
    face.position.set(mobile?0:-.056,-.05-(1-intro)*1.6,-(1-intro)*6)
    if(hw){
      hw.pad.rotation.copy(face.rotation);hw.pad.position.copy(face.position)
      hw.pad.rotation.x-=leave*1.24;hw.pad.position.y-=leave*3.8;hw.pad.position.z-=leave*6
    }
    const exit=1-smooth((progress-.24)/.33)
    canvas.style.opacity=exit
    if(!hw){shell.style.opacity=exit;place(shell,0,0,0)}
    for(const el of [screen,logo,dial]) el.style.opacity=1-smooth(progress/.28)
    if(progress<.28){
      place(screen,-.232,2.02,.165);place(logo,-2.59,2.02,.094);place(dial,2.34,2.02,.408)
    }
    const targetRot=(playing?.92:-.92)+Math.max(0,hot)*.37+(1-intro)*2.8
    rot=still?targetRot:mix(rot,targetRot,ease*1.5)
    if(hw)hw.knob.rotation.z=rot
    else dial.style.setProperty('--turn',-rot+'rad')
    let more=sec<1.64||(!still&&(Math.abs(dx-tx)+Math.abs(dy-ty)+Math.abs(rot-targetRot)>.0007))
    caps.forEach((el,i)=>{
      const fx=effects[i],on=i===hot,down=i===pressed
      const h=down?-.191:on?.178:0
      fx.height=still?h:mix(fx.height,h,1-Math.exp(-dt*(down?38:17)))
      fx.light=still?+on:mix(fx.light,+on,1-Math.exp(-dt*19))
      if(Math.abs(fx.height-h)+Math.abs(fx.light- +on)>.001)more=true
      const k=limit((sec-.14-i*.065)/.79),bounce=(1-k)**3*(1-4.7*k)
      const flight=still?0:smooth((progress-.032-i*.028)/.69)
      const off=fx.height+3.1*bounce
      if(hw){
        const part=hw.keys[i]
        part.key.position.z=.19+off
        part.key.visible=flight<.0005&&k>.015
        part.top.uniforms.lit.value=fx.light;part.border.uniforms.hot.value=fx.light*.92
      }
      const style=el.style
      style.opacity=still?1:smooth(k*3)*(1-smooth((progress-.913)/.083))
      const light=fx.light.toFixed(3),flying=flight>.0003
      if(light!==fx.cssLight){style.setProperty('--light',light);fx.cssLight=light}
      if(flying!==fx.flying){el.classList.toggle('flying',flying);fx.flying=flying}
      place(el,(i%3-1)*1.937,i<3?.447:-1.42,.663+off,face,flight,i)
    })
    if(hw&&exit>.001)hw.renderer.render(hw.scene,hw.camera)
    if(!root.classList.contains('ready'))root.classList.add('ready')
    if(more)request()
  }
  window.addEventListener('pointermove',ev=>{
    if(ev.pointerType==='touch'||!live||mq.matches||progress>.3)return
    tx=(ev.clientX/innerWidth-.5)*2;ty=(.5-ev.clientY/innerHeight)*2;request()
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;request()})
  const sizes=new ResizeObserver(measure)
  sizes.observe(root);sizes.observe(document.querySelector('.studio'))
  document.fonts.ready.then(measure)
  new IntersectionObserver(([e])=>{live=e.isIntersecting;if(live)request()},{rootMargin:'100px'}).observe(hero)
  canvas.addEventListener('webglcontextlost',()=>{hw=null;root.classList.remove('solid');request()})
  window.padMotion={
    change(i,d){hot=i;pressed=d;request()},
    sound(yes){playing=yes;request()},
    scroll(p){if(progress!==p){progress=p;request()}},
    measure
  }
  window.dispatchEvent(new Event('padready'))
}
init()

const wash=surface(800,450).getContext('2d')
const gray=surface(1600,900),gg=gray.getContext('2d')
gg.filter='grayscale(100%) brightness(54%) contrast(134%)';gg.drawImage(bg,0,0)
const lamp=surface(780,780),lg=lamp.getContext('2d')
const mask=lg.createRadialGradient(390,390,20,390,390,390)
mask.addColorStop(0,'#fff');mask.addColorStop(.48,'#fffffff0');mask.addColorStop(1,'#ffffff00')
let pitchSpeed=0,cloud=[],back=[],focusNode,lx=800,ly=410,beat=0
const song=new Audio()
song.loop=true;song.volume=.65
async function musicSwitch(){
 if(song.paused){try{if(!song.src)song.src=makeSong();await song.play();musicBtn.textContent='静音'}catch{musicBtn.textContent='请再点播'}}else{song.pause();musicBtn.textContent='听曲'}
}
function field(arr){
 return arr.map((a,i)=>{
  let z=1-2*i/arr.length,r=Math.sqrt(1-z*z),th=i*2.39996+.42+noise(i,32)*.29
  return {a,i,x:r*Math.cos(th),y:r*Math.sin(th),z}
 })
}
function resetSea(){
 cloud=field(list);back=field(inkOnly);focusNode=cloud[0]
 target=null;speed=pitchSpeed=0
}
resetSea()
function turn(u,v){
 for(let group of [cloud,back]){
  let C=Math.cos(u),S=Math.sin(u),D=Math.cos(v),T=Math.sin(v)
  for(let p of group){
   let z=p.z*C-p.x*S
   p.x=p.x*C+p.z*S;p.z=z*D-p.y*T;p.y=p.y*D+z*T
  }
 }
}
const currents=Array.from({length:485},()=>[rand()*1600,rand()*900,rand()*9])
function river(dt){
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let [i,p] of currents.entries()){
  let [x,y,r]=p,dx=x-lx,dy=y-ly,d=Math.sqrt(dx*dx+dy*dy),swirl=Math.exp(-d*d/38000)
  let h=.66*Math.sin(x*.008+t*.6)+.7*Math.cos(y*.012-t*.53)+.48*Math.sin((x+y)*.009+t*.48)
  let v=(22+r*5+beat*70)*dt
  p[0]+=v*(Math.cos(h)-dy*.042*swirl)
  p[1]+=v*(Math.sin(h)+dx*.042*swirl)
  ctx.strokeStyle=d<275?(i%3?'#ffe0a5':'#76ffe7'):'#c2d4dc'
  ctx.globalAlpha=(.075+.33*swirl)*(.6+.4*Math.sin(t+r*7))
  ctx.lineWidth=.6+r*.14
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(p[0]-x)*3.4,y+(p[1]-y)*3.4);ctx.stroke()
  if(p[0]>1600||p[0]<0||p[1]<0||p[1]>900||rand()<dt*.19){p[0]=rand()*1600;p[1]=rand()*900}
 }
 ctx.restore()
}
function nature(){
 for(let i=0;i<32;i++){
  let y=(noise(i,15)*960+t*(17+15*noise(i,21)))%960-30
  let x=(noise(i,17)*1700+t*17+Math.sin(y*.015+i)*48)%1700-50
  ctx.save();ctx.translate(x,y);ctx.rotate(t*.9+i*7);ctx.scale(.24+.76*Math.abs(Math.sin(t*1.7+i)),1)
  let lit=Math.hypot(x-lx,y-ly)<300
  ctx.fillStyle=lit?(i%3?'#ffb49e':'#bada91'):'#dedbd0';ctx.globalAlpha=.4+.35*noise(i,9)
  ctx.beginPath();ctx.moveTo(0,-7);ctx.bezierCurveTo(-11,-3,-4,4,0,8);ctx.bezierCurveTo(1,3,9,-5,0,-7);ctx.fill();ctx.restore()
 }
 for(let i=0;i<5;i++){
  let x=1650-(t*37+i*43+395)%1800,y=169+Math.sin(t*.7+i)*13+i*8
  ctx.save();ctx.translate(x,y);ctx.scale(.9-i*.085,.9-i*.085)
  let wing=13*Math.sin(t*4.5+i)
  ctx.fillStyle=Math.hypot(x-lx,y-ly)<325?'#ffdf99':'#aaa9a6'
  ctx.beginPath();ctx.moveTo(-19,wing);ctx.quadraticCurveTo(-5,-5,0,1);ctx.quadraticCurveTo(6,-6,18,wing-4);ctx.quadraticCurveTo(5,-1,0,5);ctx.closePath();ctx.fill();ctx.restore()
 }
}
function renderSea(dt){
 let exploring=t-active<4&&mx>=0
 let X=exploring?mx:800+335*Math.sin(.38*t),Y=exploring?my:398+90*Math.sin(.61*t)
 let f=1-Math.exp(-dt*12);lx+=(X-lx)*f;ly+=(Y-ly)*f
 beat=pulse();magnification+=(zoomGoal-magnification)*(1-Math.exp(-dt*2.5))
 if(!down){
  if(target){
   let a=Math.atan2(-target.x,target.z),b=Math.atan2(-target.y,Math.hypot(target.x,target.z))
   let v=1-Math.exp(-dt*6)
   turn(a*v,b*v)
   if(Math.abs(a)+Math.abs(b)<.002)target=null
  }else{
   let idle=auto&&t-active>3
   turn((speed+(idle?.085:0))*dt,(pitchSpeed+(idle?.038*Math.cos(t*.21):0))*dt)
   speed*=Math.exp(-dt*4);pitchSpeed*=Math.exp(-dt*4)
  }
 }
 climate(dt);ctx.fillStyle="#02091563";ctx.fillRect(0,0,1600,900)
 lg.clearRect(0,0,780,780);lg.drawImage(scene,390-lx,390-ly)
 lg.globalCompositeOperation='screen';for(let s=0;s<4;s++){lg.globalAlpha=weights[s]*(exploring?.31:.1);halo(lg,390,390,293,palettes[s][2])}lg.globalAlpha=1;halo(lg,390,390,140,exploring?'#ffdd8630':'#ffdd8612')
 lg.globalCompositeOperation='destination-in';lg.fillStyle=mask;lg.fillRect(0,0,780,780);lg.globalCompositeOperation='source-over'
 ctx.drawImage(lamp,lx-390,ly-390)
 const all=list===archive
 const nodes=cloud.slice().sort((a,b)=>b.z-a.z)
 focusNode=nodes[0]
 const projected=[]
 for(const p of nodes){
  let {i:j,z,a}=p
  if(z<-.07){p.opacity=0;continue}
  slip(a);if(!a.tile)continue
  let depth=Math.max(0,z)
  let x=800+p.x*655*(magnification>1?1+(magnification-1)*.47:magnification)+15*Math.sin(t*.46+j)
  let y=414+p.y*249*Math.min(magnification,1.22)+14*Math.cos(t*.53+j)+beat*16*Math.sin(j*17+t*3)
  let light=Math.max(0,1-Math.hypot(x-lx,y-ly)/330)
  let scale=( .19+.054*noise(j,42)+.86*depth**3.25)*(all?.65:1)*magnification*(1+.064*beat);scale=Math.min(scale,530/a.H)
  if(x< -190||x>1790||y< -50||y>890)continue
  let tilt=.048*Math.sin(j*51+t*.23)
  if(down?.lens&&down.item.a===a)({x,y,scale,tilt}=down.item)
  y=Math.max(129+a.H*scale/2,Math.min(723-a.H*scale/2,y))
  let w=(a.W+a.H*Math.abs(tilt))*scale/2+10,h=(a.H+a.W*Math.abs(tilt))*scale/2+8
  let alpha=Math.min(1,(.15+.95*depth**1.65)*Math.min(1,(z+.07)*8))
  // Taper the edges instead of letting inscriptions drift through the painted branches.
  let edge=Math.min(x-w,1600-x-w)
  alpha*=sat((edge-64)/134)
  if(alpha<.06){p.opacity=0;continue}
  projected.push({x,y,w,h,scale,a,tilt,alpha,light,j,z,p})
 }
 // Pack the most legible inscriptions first. Back rows disappear before they cross a near stroke.
 const visible=[]
 for(let item of projected){
  let {p,x,y,w,h}=item
  let gap=1
  for(let q of visible){
   let dx=Math.abs(x-q.x)-w-q.w,dy=Math.abs(y-q.y)-h-q.h
   gap=Math.min(gap,(Math.max(dx,dy)-(all?12:24))/34)
  }
  if(gap<=0){p.opacity=0;continue}
  item.alpha*=Math.min(1,gap)
  if(item.alpha>.065){
   // Ease returning layers in, but release a blocked space immediately.
   p.opacity=visible.length===0?item.alpha:Math.min(item.alpha,(p.opacity??item.alpha)+dt*2.9)
   item.alpha=p.opacity
   visible.push(item)
  }else p.opacity=0
 }
 let selected=exploring&&visible.find(q=>Math.abs(lx-q.x)<q.w&&Math.abs(ly-q.y)<q.h&&q.alpha>.17)
 // Use a separate low-resolution ink wash, cutting clear windows around the foreground.
 wash.clearRect(0,0,800,450)
 let far=[]
 for(let p of back){
  let {i,a}=p
  if(p.z>0||i%3!==0)continue
  slip(a);if(!a.tile)continue
  let s=.11+.11*noise(i,23),x=800+p.x*614+22*Math.sin(t*.5+i),y=425+p.y*237+24*Math.cos(t*.27+i)
  let w=a.W*s/2,h=a.H*s/2
  if(y-h<130||y+h>710||visible.some(q=>Math.abs(q.x-x)<q.w+w+30&&Math.abs(q.y-y)<q.h+h+30))continue
  if(far.some(q=>Math.abs(q.x-x)<q.w+w+8&&Math.abs(q.y-y)<q.h+h+6))continue
  far.push({x,y,w,h})
  wash.globalAlpha=(.095+.06*noise(i,6))*Math.min(1,(.28-p.z)*5)
  wash.drawImage(a.tile,(x-w)/2,(y-h)/2,w,h)
 }
 wash.globalAlpha=1;wash.globalCompositeOperation='destination-out'
 for(let q of visible){
  wash.globalAlpha=Math.min(1,q.alpha*4)
  wash.fillRect((q.x-q.w)/2,(q.y-q.h)/2,q.w,q.h)
 }
 wash.globalCompositeOperation='source-over'
 ctx.save();ctx.filter='blur(2.25px)';ctx.drawImage(wash.canvas,0,0,1600,900);ctx.restore()
 river(dt)
 // Paint the moving scenery beneath the ink. Use the current frame for collision tests.
 hit=visible.filter(v=>v.alpha>.17).reverse()
 if(!down?.lens)weather(dt)
 if(exploring&&!down?.lens)aura()
 else tail.length=0
 hit=[]
 for(let item of visible.reverse()){
  let {a,x,y,tilt,scale,z,alpha,light,j}=item
  if(selected===item){alpha=1;light=1}
  else if(selected)alpha*=.77
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt)
  if(z>.58||item===selected){
   ctx.save();ctx.scale(1,Math.max(1,a.H/(a.W+110)))
   ctx.globalAlpha=alpha;halo(ctx,0,0,(a.W*.73+90)*scale,'#020811ee');ctx.restore()
  }
  ctx.globalAlpha=alpha
  if(z<.73&&item!==selected)ctx.filter='blur('+(.73-z)*3.6+'px)'
  paintSignal(item)
  ctx.filter='none'
  if(a.ink&&!down?.lens&&z>.48){
   let k=.10+light*.28+.18*beat+.065*Math.sin(t*1.4+j)
   ctx.scale(scale,scale);scatter(a,k,alpha)
  }
  ctx.restore();if(item.alpha>.17)hit.push(item)
 }
 if(down&&!down.drag&&down.item&&!down.air&&performance.now()-down.time>340)down.lens=true
 if(down?.lens)magnify()
 if(exploring&&!down?.lens){
  ctx.strokeStyle='#ffe6ad';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(lx,ly,12,0,tau);ctx.stroke()
 }
 let fade=ctx.createLinearGradient(0,0,0,900)
 for(let [pos,col] of [[0,'#05090cf5'],[.17,'#05090c00'],[.77,'#05090c00'],[.87,'#05090cee'],[1,'#05090c']])fade.addColorStop(pos,col)
 ctx.fillStyle=fade;ctx.fillRect(0,0,1600,900)
}





// Render a short pentatonic loop from the animation cues on first playback.
function makeSong(){
 const rate=16000,n=rate*64,buf=new ArrayBuffer(44+n*2),v=new DataView(buf)
 function tag(at,s){for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i))}
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [off,num] of [[4,n*2+36],[16,16],[24,rate],[28,rate*2],[40,n*2]])v.setUint32(off,num,true)
 for(const [off,num] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(off,num,true)
 const samples=new Float32Array(n)
 cues.forEach(([at,vol],i)=>{
  const freq=220*2**([0,7,12,14,16,19,16,12,9,7,4,2][i%12]/12)
  for(let j=0;j<rate*1.4;j++){
   const t=j/rate,a=t*freq*Math.PI*2
   samples[(Math.round(at*rate)+j)%n]+=vol*(Math.sin(a)+.3*Math.sin(2*a))*Math.exp(-4*t)*Math.min(1,t*120)
  }
 })
 samples.forEach((x,i)=>v.setInt16(44+2*i,Math.tanh(x)*19000,true))
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
}

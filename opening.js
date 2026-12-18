// All thumbnails and tracing stencils use the supplied photographs.
const glyphCache=new Map()
function glyph(src,size){
 let key=src+'@'+size
 if(glyphCache.has(key))return glyphCache.get(key)
 const ready=new Promise(resolve=>{
  const im=new Image()
  im.onload=()=>{
   let s=surface(size,size),q=s.getContext('2d'),k=(size-4)/Math.max(im.width,im.height)
   let w=Math.round(im.width*k),h=Math.round(im.height*k)
   q.drawImage(im,0,0,w,h)
   let d=q.getImageData(0,0,w,h),v=d.data,edge=[]
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x===1||y===1||x===w-2||y===h-2)edge.push(v[4*(x+w*y)])
   edge.sort((a,b)=>a-b)
   let paper=edge[edge.length>>1]
   for(let i=0;i<v.length;i+=4){
    let value=v[i],a=paper>120?paper-value:value-paper
    v[i]=255;v[i+1]=241;v[i+2]=201;v[i+3]*=Math.min(1,Math.max(0,(a-12)/128))
   }
   q.clearRect(0,0,size,size);q.putImageData(d,(size-w)>>1,(size-h)>>1);resolve(s)
  }
  im.onerror=()=>resolve(null)
  im.src='data:image/webp;base64,'+glyphFiles[src]
 })
 if(size>80){
  const large=[...glyphCache.keys()].filter(k=>k.endsWith('@'+size))
  if(large.length>=12)glyphCache.delete(large[0])
 }
 glyphCache.set(key,ready);return ready
}
const cards=archive.flatMap(a=>Object.values(a.chars).map(group=>group[0]))
let stamps=[],opening=0
Promise.all(cards.map(p=>glyph(p,80))).then(a=>stamps=a.filter(Boolean))
const sphere=Array.from({length:680},(_,i)=>{
 const y=1-(i+.5)/340,r=Math.sqrt(1-y*y),a=i*2.3999632
 return [r*Math.sin(a),y,r*Math.cos(a)]
})
function replay(){
 opening=0;active=t;down=null;target=null;speed=pitchSpeed=0
 document.body.classList.add('opening')
}
function skipIntro(){opening=11;document.body.classList.remove('opening');active=t}
function globe(dt){
 if(!stamps.length)return
 opening+=dt
 const p=Math.max(0,Math.min(1,(opening-3.3)/3.45)),e=p*p*(3-2*p)
 let r=287*(1+4.9*e*e),a=opening*.32,C=Math.cos(a),S=Math.sin(a)
 ctx.save();ctx.globalAlpha=1-Math.max(0,(e-.37)/.63)
 ctx.fillStyle='#01070e';ctx.fillRect(0,0,1600,900)
 ctx.translate(800,436)
 halo(ctx,0,0,r*1.68,'#075e62ee')
 let base=ctx.globalAlpha
 for(let i=0;i<620;i++){
  let v=(i*71.13+t*.03),d=(330+noise(i,3)*560)*(1+e)
  ctx.fillStyle=i%3?'#729991':'#ffd888';ctx.globalAlpha=base*(.24+.22*Math.sin(v+t))
  ctx.fillRect(d*Math.cos(v),d*Math.sin(v),1.9,1.9)
 }
 ctx.globalAlpha=base
 for(let j=0;j<3;j++){
  ctx.save();ctx.rotate(-.34+j*.21)
  ctx.beginPath();ctx.ellipse(0,0,r*(1.45+j*.08),r*(.22+j*.09),0,0,tau)
  ctx.strokeStyle='#f7cc7349';ctx.stroke()
  let k=t*.54+j*2.1;halo(ctx,Math.cos(k)*r*(1.45+j*.08),Math.sin(k)*r*(.22+j*.09),14,'#ffe7a7')
  ctx.restore()
 }
 ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle='#021117de';ctx.fill()
 ctx.strokeStyle='#8de4d788';ctx.lineWidth=1.6;ctx.shadowColor='#68e5da';ctx.shadowBlur=17;ctx.stroke();ctx.shadowBlur=0
 const sorted=sphere.map(([x,y,z],i)=>[x*C+z*S,y,z*C-x*S,i]).sort((a,b)=>a[2]-b[2])
 for(let [x,y,z,i] of sorted){
  let u=x*r,v=y*r
  if(Math.abs(u)>950||Math.abs(v)>610)continue
  let s=r*(.045+.092*Math.max(0,z))*(.85+.25*noise(i,27))
  ctx.globalAlpha=base*(z<0?.082:.24+.76*z)
  ctx.drawImage(stamps[Math.floor(noise(i,8)*stamps.length)],u-s/2,v-s/2,s,s)
 }
 ctx.globalAlpha=base;ctx.restore()
 tunnel(Math.max(0,Math.min((opening-4.4)/1.65,(9.4-opening)/2.5)));if(opening>=9.4)skipIntro()
}
let surge=0,oldX=-1,oldY=0,dir=1
function sense(dt){
 let dx=mx-oldX,dy=my-oldY
 surge*=Math.exp(-dt*7)
 if(oldX>=0&&t-active<.45&&Math.hypot(dx,dy)>1){
  surge=Math.min(1,surge+Math.hypot(dx,dy)/75);dir=dx<0?-1:1
 }
 oldX=mx;oldY=my
}
function paintSignal(item){
 let {a,scale,x,y}=item,w=a.W*scale,h=a.H*scale
 if(!a.ink||surge<.04||down?.lens||Math.abs(x-mx)>w/2+84||Math.abs(y-my)>h/2+120){
  ctx.drawImage(a.tile,-w/2,-h/2,w,h);return
 }
 let alpha=ctx.globalAlpha
 for(let j=0;j<36;j++){
  let yy=h*(j/36-.5),power=surge*Math.max(0,1-Math.abs(yy+y-my)/115)
  let shift=power*(noise(j,4)-.34)*25*dir
  let args=[a.tile,0,a.tile.height*j/36,a.tile.width,a.tile.height/36,-w/2+shift,yy,w,h/36+.3]
  if(power>.12){
   ctx.save();ctx.globalAlpha=alpha*power*.52;ctx.filter='sepia(1) saturate(6) hue-rotate(128deg)';ctx.translate(-shift*.68-6,0);ctx.drawImage(...args);ctx.restore()
  }
  ctx.drawImage(...args)
 }
}
function tunnel(amount){
 if(amount<=0||!stamps.length)return
 ctx.save();ctx.translate(800,445)
 let strength=Math.min(1,amount)
 ctx.globalAlpha=strength*.84;ctx.fillStyle="#031433";ctx.fillRect(-800,-445,1600,900);ctx.globalAlpha=strength;halo(ctx,0,0,890,'#006ccebf');halo(ctx,0,0,305,'#009deade');halo(ctx,0,0,72,'#fffbd9')
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<430;i++){
  let d=(noise(i,22)+t*.155)%1,angle=i*2.4+t*.21+d*.7
  let r=35+965*d**3,x=Math.cos(angle)*r,y=Math.sin(angle)*r*.77
  ctx.globalAlpha=strength*(.18+.75*d)
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  if(i%3){
   ctx.fillStyle=i%5?'#58c9ff88':'#ffc468';ctx.fillRect(0,0,2+r*.08,1.1+d)
  }else{
   let w=10+150*d**3
   ctx.rotate(1.57);ctx.shadowColor=i%2?"#49e2ff":"#f8ab56";ctx.shadowBlur=d*9;ctx.drawImage(stamps[Math.floor(noise(i,8)*stamps.length)],-w/2,-w/2,w,w)
  }
  ctx.restore()
 }
 ctx.restore()
}


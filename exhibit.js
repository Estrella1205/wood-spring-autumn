let overview=false,chosenMap=null,flying=false,farPage=-1,zoomGoal=1,magnification=.54
const located=archive.filter(a=>a.pos),unknown=archive.filter(a=>!a.pos)
function changeZoom(delta){
 if(overview)return
 active=t
 zoomGoal=Math.max(.54,Math.min(1.65,zoomGoal+delta))
}
c.addEventListener('wheel',e=>{e.preventDefault();changeZoom(-Math.sign(e.deltaY)*.15)},{passive:false})
function setMap(on){
 if(flying)return
 overview=on;active=t;down=null;target=null;speed=pitchSpeed=0
 document.body.classList.toggle('overview',on)
 plan.hidden=!on
 mapBtn.textContent=on?'返回文字海':'方位全览'
 if(on)populate(-1)
}
function populate(page){
 if(flying)return
 farPage=page;grid.replaceChildren()
 grid.classList.toggle('unknown',page>=0)
 mapSwitch.textContent=page<0?'未标方位 · '+unknown.length:'已标方位 · '+located.length
 mapPage.hidden=page<0
 mapPage.textContent='下一页　'+(page+1)+' / '+Math.ceil(unknown.length/24)
 function strip(a){
  const b=document.createElement('button'),img=new Image(),label=document.createElement('span')
  img.src=a.ink||a.wood||a.photo
  if(a.ink&&!['1707','4242','2492','6332'].includes(a.id))img.className='ivory'
  label.textContent=a.id;b.append(img,label)
  b.onpointerenter=()=>mapCaption.textContent=a.id+'　'+a.era+'　'+(a.pos||'方位未标注')
  b.onfocus=b.onpointerenter;b.onclick=()=>fly(b,a)
  return b
 }
 mapCaption.textContent=page<0?'按方位与行次分组　·　轻触木片放大':'方位未标注　·　轻触木片放大'
 if(page>=0){unknown.slice(page*24,page*24+24).forEach(a=>grid.append(strip(a)));return}
 for(let zone of ['後左','後右','前左','前右']){
  const group=document.createElement('div'),name=document.createElement('strong')
  name.textContent=zone;group.append(name)
  let pieces=located.filter(a=>a.pos.startsWith(zone))
  const rank=a=>{let m=a.pos.match(/(下?)([一二三四五六])行$/);return m?(m[1]?0:1+'一二三四五六'.indexOf(m[2])):9}
  pieces.sort((a,b)=>rank(a)-rank(b)||a.pos.localeCompare(b.pos,'zh')).forEach(a=>group.append(strip(a)))
  grid.append(group)
 }
}
function fly(b,a){
 if(flying)return
 flying=true;chosenMap=b;b.onpointerenter()
 const r=b.getBoundingClientRect(),g=grid.getBoundingClientRect()
 grid.style.transformOrigin=(r.left+r.width/2-g.left)+'px '+(r.top+r.height/2-g.top)+'px'
 const dx=innerWidth/2-r.left-r.width/2,dy=innerHeight*.47-r.top-r.height/2
 b.classList.add('picked')
 grid.style.transform='translate('+dx+'px,'+dy+'px) scale(2.85)'
 setTimeout(()=>{show(a);flying=false},820)
}
function resetPlan(){
 if(chosenMap){grid.style.transform='none';chosenMap.classList.remove('picked');chosenMap=null}
}
let tail=[]
function aura(){
 ctx.save();ctx.globalCompositeOperation='lighter'
 tail.unshift([lx,ly]);if(tail.length>10)tail.pop()
 tail.forEach(([x,y],i)=>{ctx.globalAlpha= .095*(1-i/10);halo(ctx,x,y,45-i*1.4,'#ffbe52ad')})
 ctx.translate(lx,ly)
 for(let i=0;i<2;i++){
  let a=t*(i%2?-1:1)*(.78+i*.21)+i*2.4,r=43+i*16+Math.sin(t*2.4+i)*8+beat*14
  ctx.save();ctx.rotate(a);ctx.scale(1,.8+.15*Math.sin(t+i))
  for(let j=0;j<28;j++){
   ctx.globalAlpha=(1-j/28)*.53;ctx.strokeStyle=i%2?'#43d9cd':'#ffc665';ctx.lineWidth=1.6-j*.04
   ctx.beginPath();ctx.arc(0,0,r,-(j+1)*.069,-j*.069+.01);ctx.stroke()
  }
  ctx.globalAlpha=.92;halo(ctx,r,0,14,i%2?'#68fff6':'#ffba37')
  ctx.fillStyle='#fff3b9';ctx.beginPath();ctx.arc(r,0,2.3,0,tau);ctx.fill()
  ctx.restore()
 }
 ctx.restore()
}
function pulse(){
 if(song.paused)return 0
 let v=0
 for(let [at,strength] of cues){
  const d=song.currentTime-at
  if(d<0)break
  if(d<.95)v+=strength*Math.exp(-d*5)
 }
 return Math.min(1,v)
}


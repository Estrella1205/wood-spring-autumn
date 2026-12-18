const palettes=[['#a33d68','#26bb91','#ffaacb'],['#0069b8','#00caa0','#a8f378'],['#b23b0a','#e29426','#ff762b'],['#264cad','#739abf','#d2faff']]
let season=0,weights=[1,0,0,0],since=0
function seasonTo(i){
 season=i;blooms.length=0;markSeason();since=active=t
 document.querySelectorAll('#seasons button').forEach((b,j)=>b.classList.toggle('on',i===j))
}
const views=[],scene=surface(1600,900),land=scene.getContext('2d')
const captions=['桃雨春山','荷风流萤','丹枫晚照','寒江映雪']
function markSeason(){
 let nav=document.getElementById('seasons')
 nav.dataset.poem=captions[season]
 nav.style.setProperty('--tone',['#993452','#006d59','#b74210','#295e94'][season])
}
markSeason()
function climate(dt){
 if(t-Math.max(since,active)>36)seasonTo((season+1)%4)
 let sum=0
 for(let i=0;i<4;i++){
  weights[i]+=((season===i?1:0)-weights[i])*(1-Math.exp(-dt*1.45))
  if(weights[i]<.004)continue
  sum+=weights[i];land.globalAlpha=weights[i]/sum
  land.drawImage(views[i]??=paintLandscape(i),0,0)
 }
 ctx.drawImage(scene,0,0)
 ctx.save()
 for(let j=0;j<73;j++){
  let x=(j*373+55*Math.sin(t*.62+j)+1600)%1600,y=(j*179+t*(28+j%41))%900
  if(weights[3]>.01){ctx.globalAlpha=weights[3]*.46;ctx.fillStyle='#eaffff';ctx.beginPath();ctx.arc(x,y,1+j%4*.55,0,tau);ctx.fill()}
  if(weights[1]>.01&&j<19){ctx.globalAlpha=weights[1]*(.5+.5*Math.sin(2*t+j));halo(ctx,x,578+96*Math.sin(j+t*.38),12,'#ebff66');ctx.fillStyle='#fff890';ctx.fillRect(x,578+96*Math.sin(j+t*.38),3,3)}
 }
 ctx.restore()
}

const sprites=Array.from({length:11},(_,i)=>({i,x:rand()*1600,y:110+rand()*590,vx:0,vy:0,cd:0}))
const blooms=[]
function blossom(){
 if(details.flower)ctx.drawImage(details.flower,-23,-16,46,32)
}
function frost(age){
 const u=age/.86
 ctx.globalAlpha=(1-u)**2
 halo(ctx,0,0,26,'#b8eeffb0')
 ctx.strokeStyle='#d6faff';ctx.lineWidth=1.7
 for(let j=0;j<6;j++){
  ctx.rotate(tau/6)
  let d=4+(1-(1-u)**3)*(18+j%3*6)
  ctx.beginPath();ctx.moveTo(0,d-6);ctx.lineTo(0,d+4);ctx.moveTo(-3,d-2);ctx.lineTo(0,d+1);ctx.lineTo(3,d-2);ctx.stroke()
  ctx.fillStyle='#ffffff';ctx.fillRect(5,d*.62,2.5,2.5)
 }
}
function weather(dt){
 for(let p of sprites){
  let {i}=p,bird=i%12===0
  let vx=(bird?134+35*Math.sin(t*.81+i):20+24*Math.sin(t+i))+p.vx,vy=(bird?45*Math.cos(i+t*1.42)+19*Math.sin(t*.6+i):24+i%7*4)+p.vy
  if(!bird){vx+=weights[0]*(47*Math.cos(i+t*.64)+22*Math.sin(t*.82))+weights[2]*(47+65*Math.sin(t*.91))-weights[3]*(16+24*Math.sin(t+i)-10*Math.sin(.55*t+i));vy+=weights[0]*16*Math.sin(t*1.8+i)+weights[1]*(-27-i%7*4+39*Math.cos(i+t*1.7))+weights[2]*26+weights[3]*17}
  p.vx*=Math.exp(-dt*2.2);p.vy*=Math.exp(-dt*2.2)
  p.x+=vx*dt;p.y+=vy*dt
  if(p.x>1630||p.x< -35||p.y>755||p.y<48){p.x=bird?-25:rand()*1600;p.y=bird?180+rand()*340:season===1?565+rand()*130:63;p.vx=p.vy=0}
  let item=under(p.x,p.y)
  if(item&&p.cd<t){
   let {x,y,tilt,scale,a}=item
   let u=((p.x-x)*Math.cos(tilt)+(p.y-y)*Math.sin(tilt))/scale
   let v=((p.y-y)*Math.cos(tilt)-(p.x-x)*Math.sin(tilt))/scale
   if(a.dust.some(([X,Y])=>(X-u)**2+(Y-v)**2<(11/scale)**2)){
    p.cd=t+1.1;p.vx=(p.x<x?-1:1)*195;p.vy=-135
    const ice=!bird&&season===3
    blooms.push({x:p.x,y:p.y,at:t,ice,flower:!bird&&season===0})
    if(ice){p.x=rand()*1600;p.y=55;p.vx=p.vy=0;continue}
   }
  }
  ctx.save();ctx.translate(p.x,p.y)
  for(let s=0;s<4;s++){
   if(weights[s]<.015)continue
   ctx.save();ctx.globalAlpha=weights[s]*.67*sat((p.y-100)/65)
   let color=palettes[s][2];ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=1.8
   if(bird){
    const im=i%2?details.swallow:details.finches
    if(im){
     let k=.66+.13*Math.cos(i+t*.45)
     ctx.rotate(.24*Math.sin(t*1.5+i)+.08*Math.sin(t*4+i))
     ctx.scale(k,k)
     ctx.drawImage(im,-im.width/2,-im.height/2)
    }
   }else{
    ctx.rotate(s===3?.34*Math.sin(t*.62+i)+i:s===0?1.3*Math.sin(t*1.56+i)+i:t*(1+weights[2]*1.5)+i*4)
    if(s===0){
     ctx.scale(.22+.78*Math.abs(Math.cos(t*2.34+i)),1)
     if(details.petal)ctx.drawImage(details.petal,-11,-6,22,12)
    }else if(s===1){
     ctx.globalAlpha*=.63+.36*Math.sin(t*3+i)
     halo(ctx,0,0,17,'#daff72bd');ctx.fillStyle='#fffda5';ctx.beginPath();ctx.arc(0,0,2,0,tau);ctx.fill()
    }else if(s===2){
     if(details.leaf)ctx.drawImage(details.leaf,-9,-10,18,20)
    }else for(let k=0;k<6;k++){ctx.rotate(tau/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,11);ctx.moveTo(-3,8);ctx.lineTo(0,5);ctx.lineTo(3,8);ctx.stroke()}
   }
   ctx.restore()
  }
  ctx.restore()
 }
 for(let i=blooms.length-1;i>=0;i--){
  let b=blooms[i],age=t-b.at
  if(age>(b.ice?.86:.92)){blooms.splice(i,1);continue}
  ctx.save();ctx.translate(b.x,b.y);if(b.ice){frost(age);ctx.restore();continue}ctx.globalAlpha=1-age/.92;ctx.rotate(age)
  let k=Math.min(1,age*4)*.83;ctx.scale(k,k)
  if(b.flower)blossom()
  ctx.globalAlpha*=.14;ctx.strokeStyle='#ffdf92';ctx.beginPath();ctx.arc(0,0,10+age*23,0,tau);ctx.stroke();ctx.restore()
 }
}

window.invalidatePaintings=()=>{views.length=0}

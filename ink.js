if(location.search.includes('td'))document.body.classList.add('td')
const ctx=c.getContext('2d'),tau=Math.PI*2,rich=archive.filter(a=>a.body&&a.ink)
let list=rich,speed=0,auto=true,t=0,last=0,down=null,mx=-900,my=0,active=-99,hit=[],current,target=null
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const bg=surface(1600,900),g=bg.getContext('2d')
let seed=841,rand=()=> (seed=seed*16807%2147483647)/2147483647
function halo(q,x,y,r,a){let grad=q.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,a);grad.addColorStop(1,'transparent');q.fillStyle=grad;q.fillRect(x-r,y-r,r*2,r*2)}
let sky=g.createLinearGradient(0,0,0,900)
;['#04141b','#15393e','#547874','#0d3238','#031015'].forEach((v,i)=>sky.addColorStop(i/4,v))
g.fillStyle=sky;g.fillRect(0,0,1600,900)
halo(g,1190,185,330,'#e3bf8255')
g.fillStyle='#ffedbed9';g.beginPath();g.arc(1190,185,59,0,tau);g.fill()
for(let j=0;j<8;j++){
 let ridge=Array(1601).fill(0)
 for(let n=512;n>=2;n/=2){
 let a=rand(),b=rand()
 for(let x=0;x<=1600;x++){if(x%n===0){a=b;b=rand()}ridge[x]+=Math.pow(n,.79)*(a+(b-a)*(x%n)/n)}
 }
 for(let x=0;x<1600;x++){
 let y=310+63*j-ridge[x]*1.25+110*Math.sin(x/490)+55*Math.sin(x/145+j*1.4)
 let f=g.createLinearGradient(0,y,0,y+245)
 f.addColorStop(0,'rgba(4,29,36,'+(.34+j*.076)+')');f.addColorStop(1,j<6?'#76aaa218':'#041419')
 g.fillStyle=f;g.fillRect(x,y,1,900-y)
 g.fillStyle='rgba(167,234,212,'+rand()*.34+')';g.fillRect(x,y,1,rand()*2)
 }
}
for(let i=0;i<2000;i++){g.fillStyle='rgba(197,226,207,'+rand()*.13+')';g.fillRect(rand()*1600,690+rand()*155,rand()*68,rand())}
for(let i=0;i<230000;i++){g.fillStyle=rand()<.5?'#ffffff09':'#0000000e';g.fillRect(rand()*1600,rand()*900,1.4,1.4)}
let shade=g.createLinearGradient(0,0,0,900);shade.addColorStop(0,'#010a10aa');shade.addColorStop(.2,'#00101722');shade.addColorStop(.76,'#00101744');shade.addColorStop(1,'#020e14ff');g.fillStyle=shade;g.fillRect(0,0,1600,900)
function text(q,str,x,y,size,color,font='SimLi'){q.fillStyle=color;q.font=size+'px '+font+',STLiti,serif';q.textAlign='center';q.textBaseline='middle';q.fillText(str,x,y)}
const motes=Array.from({length:220},()=>[rand()*1600,rand()*900,rand()*2])
const inkOnly=archive.filter(a=>a.ink)

function slip(a){
 if(a.loading)return
 a.loading=true
 const im=new Image()
 im.onload=()=>{
  const scale=Math.min(540/im.width,1050/im.height)
  const s=surface(Math.round(im.width*scale),Math.round(im.height*scale)),q=s.getContext('2d',{willReadFrequently:true})
  q.drawImage(im,0,0,s.width,s.height)
  a.W=s.width/2;a.H=s.height/2;a.dust=[]
  if(a.ink){
   const pixels=q.getImageData(0,0,s.width,s.height),p=pixels.data
   let opaque=true
   for(let i=3;i<p.length;i+=4)if(p[i]<245){opaque=false;break}
   // Non-transparent column F photos use local contrast to isolate dark strokes.
   for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){
    let i=(y*s.width+x)*4,A=p[i+3]
    if(opaque){
     let light=0
     for(let offset of [4,9,15,21])light=Math.max(light,p[i+Math.min(offset,s.width-1-x)*4],p[i+s.width*4*Math.min(offset,s.height-1-y)])
     A=Math.min(255,Math.max(0,(light-p[i]-14)*8))
    }
    p[i]=255;p[i+1]=244;p[i+2]=216;p[i+3]=A
    if(x%3===0&&y%3===0&&A>60&&rand()<A/200)a.dust.push([x/2-a.W/2,y/2-a.H/2,rand(),rand(),rand()])
   }
   q.putImageData(pixels,0,0)
  }
  a.tile=s
 }
 im.src=a.ink?'data:image/webp;base64,'+sources[a.ink]:a.wood||a.photo
}
function noise(i,s){
 let x=Math.sin(i*119.39+s*31.67)*8321.21
 return x-Math.floor(x)
}
function scatter(a,k,alpha){
 ctx.fillStyle='#ffdd97'
 ctx.globalAlpha=alpha*k*.65
 for(let j=0;j<a.dust.length;j+=23){
  let [x,y,r,b,f]=a.dust[j],v=k*(.4+r),theta=y*.018+t+f*3
  let X=x+v*((b-.5)*68+23*Math.sin(theta)),Y=y+v*(21*Math.cos(theta)-54*f)
  ctx.fillRect(X,Y,1+f*1.6,1+f*1.6)
 }
}
function under(x,y){
 return hit.slice().reverse().find(r=>Math.abs(x-r.x)<r.w&&Math.abs(y-r.y)<r.h)
}
function magnify(){
 let r=under(mx,my)||down.item
 if(!r)return
 let {a,x,y,scale,tilt}=r
 let px=mx,py=my,best=Infinity
 // In blank areas of an L-shaped inscription, guide the lens to the nearest stroke.
 const co=Math.cos(tilt)*scale,si=Math.sin(tilt)*scale
 for(let [u,v] of a.dust){
  let tx=x+co*u-si*v,ty=y+si*u+co*v,d=(tx-mx)**2+(ty-my)**2
  if(d<best){best=d;px=tx;py=ty}
 }
 if(best<24**2){px=mx;py=my}
 let X=Math.min(1455,Math.max(145,mx)),Y=my>325?my-166:my+166
 ctx.save()
 ctx.beginPath();ctx.arc(X,Y,132,0,tau)
 ctx.fillStyle='#081b21';ctx.fill()
 ctx.strokeStyle='#e4c994';ctx.lineWidth=2;ctx.stroke();ctx.clip()
 ctx.translate(X,Y)
 let m=Math.max(2.4,1.9/scale)
 ctx.scale(m,m);ctx.translate(x-px,y-py);ctx.rotate(tilt);ctx.scale(scale,scale)
 ctx.drawImage(a.tile,-a.W/2,-a.H/2,a.W,a.H)
 ctx.restore()
 ctx.beginPath();ctx.arc(px,py,13,0,tau);ctx.strokeStyle='#f8db94';ctx.stroke()
}
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.05,(now-last)/1000);last=now;t+=dt
 if(!club.hidden){if(t-active>120)exitClub();return}
 if(!veil.hidden){if(t-active>100){leaveStudio();dismiss()}return}
 if(opening<9.4){if(opening>6)renderSea(dt);globe(dt);if(opening<5.4)text(ctx,'木 上 春 秋',800,80,46,'#f9dfac','STXingkai');return}
 sense(dt)
 if(overview){if(t-active>90&&!flying)setMap(false);return}
 renderSea(dt)
 text(ctx,'木 上 春 秋',169,69,45,'#f5e6c5')
 ctx.fillStyle='#a23a29';ctx.fillRect(308,43,32,54);text(ctx,'漢',324,58,21,'#ffeac6');text(ctx,'隸',324,82,21,'#ffeac6')
 text(ctx,'定 陶 王 陵  ·  黄 肠 木 题 记',193,119,18,'#d9c6a0','KaiTi')
 text(ctx,focusNode.a.era+'   /   '+String(focusNode.i+1).padStart(2,'0')+'   —   '+list.length,1425,72,23,'#edd9b0','KaiTi')
 text(ctx,'四向旋转　 ·　 加减缩放　 ·　 长按观墨　 ·　 轻触看原迹',800,773,21,'#efdfc1','KaiTi')
}
window.addEventListener('load',()=>requestAnimationFrame(frame))
function press(x,y,id,air=false){
 if(opening<9.4){skipIntro();return}
 if(down)return
 mx=x;my=y;active=t;down={x,y,px:x,py:y,item:under(x,y),id,air,time:performance.now()}
 speed=pitchSpeed=0;target=null
}
function glide(x,y,id){
 if(down&&id!==down.id)return
 mx=x;my=y;active=t
 if(!down||down.lens)return
 if(Math.hypot(mx-down.x,my-down.y)>(down.air?38:12))down.drag=true
 if(down.drag){
  let dx=(mx-down.px)*tau/2500,dy=(my-down.py)*tau/1850
  turn(dx,dy)
  speed=Math.max(-2,Math.min(2,dx*15));pitchSpeed=Math.max(-2,Math.min(2,dy*15))
  down.px=mx;down.py=my
 }
}
function release(id){
 if(!down||down.id!==id)return
 if(!down.drag&&!down.lens&&down.item)show(down.item.a)
 down=null
}
c.onpointerdown=e=>{press(e.clientX*1600/innerWidth,e.clientY*900/innerHeight,e.pointerId);c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>glide(e.clientX*1600/innerWidth,e.clientY*900/innerHeight,e.pointerId)
c.onpointerup=e=>release(e.pointerId)
c.onpointercancel=()=>down=null
function step(d){active=t;target=cloud[((target||focusNode).i+d+list.length)%list.length];speed=pitchSpeed=0}
function toggle(){list=list===rich?archive:rich;mode.textContent=list===rich?'全部木片':'精选原迹';resetSea();active=t}
function pause(){auto=!auto;play.textContent=auto?'暂停流转':'自动流转';speed=pitchSpeed=0}
function dismiss(){resetPlan();veil.hidden=zoom.hidden=true;active=t}
function enlarge(src,filter=''){big.style.filter=filter;big.hidden=false;pair.hidden=true;big.src=src;zoom.hidden=false}
veil.onclick=e=>{if(e.target===veil)dismiss()}
document.addEventListener('pointerdown',()=>active=t)
function show(a){
 startTrace.hidden=compareBtn.hidden=true;current=a;veil.hidden=false;cut.hidden=!a.ink;tabs[1].hidden=!a.wood;selectView(a.ink?cut:tabs[a.wood?1:0])
 titleText.textContent=a.era+' · '+a.id+'　'+a.pos
 bodyText.textContent=a.body||'本件未附释文，可点按左侧图像放大细看。'
 more.hidden=true;bodyText.scrollTop=0;keys.replaceChildren();gallery.replaceChildren();hint.textContent=a.body?'点选单字，细看隶书写法':''
 for(let [ch,urls] of Object.entries(a.chars)){
 let b=document.createElement('button');keys.append(b);b.textContent=ch
 b.onclick=()=>{choose(ch,urls);for(let j of keys.children)j.classList.toggle('on',j===b);let page=0;more.hidden=urls.length<=10;more.onclick=()=>{page=(page+1)%Math.ceil(urls.length/10);paint()};function paint(){hint.textContent='「'+ch+'」  收录 '+urls.length+' 式　·　点图放大'+(urls.length>10?("　"+(page+1)+"/"+Math.ceil(urls.length/10)):"");gallery.replaceChildren();for(let src of urls.slice(page*10,page*10+10)){let im=new Image();im.src=src;im.onclick=()=>enlarge(src);gallery.append(im)}}paint();startTrace.hidden=false;traceStart()}
 }
}
onkeydown=e=>{if(!studio.hidden){if(e.key==='Escape')leaveStudio();return}if(!club.hidden){if(e.key==='Escape')exitClub();return}if(e.key==='Escape'){if(overview&&veil.hidden)setMap(false);else zoom.hidden?dismiss():zoom.hidden=true}if(veil.hidden&&!overview){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);if(e.key==='Enter')show(focusNode.a)}}


let scrollOrigin
bodyText.onpointerdown=e=>{scrollOrigin=[e.clientY,bodyText.scrollTop];bodyText.setPointerCapture(e.pointerId)}
bodyText.onpointermove=e=>{if(scrollOrigin)bodyText.scrollTop=scrollOrigin[1]+scrollOrigin[0]-e.clientY}
bodyText.onpointercancel=bodyText.onpointerup=()=>scrollOrigin=null

let forms=[],chosen='',leftIndex=0,rightIndex=1
function choose(ch,urls){
 forms=urls;chosen=ch;leftIndex=0;rightIndex=1
 compareBtn.hidden=urls.length<2
}
function compareForms(){
 if(forms.length<2)return
 big.hidden=true;pair.hidden=false;zoom.hidden=false
 pairTitle.textContent='「'+chosen+'」 同字异写'
 for(let [pic,num,i] of [[formA,numA,leftIndex],[formB,numB,rightIndex]]){
  pic.src=forms[i];num.textContent='第 '+(i+1)+' 式  /  '+forms.length
 }
}
function advance(side){
 if(forms.length===2){[leftIndex,rightIndex]=[rightIndex,leftIndex]}
 else if(side===0){do{leftIndex=(leftIndex+1)%forms.length}while(leftIndex===rightIndex)}
 else{do{rightIndex=(rightIndex+1)%forms.length}while(leftIndex===rightIndex)}
 compareForms()
}



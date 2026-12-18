const handLayer=document.getElementById('handDot')
const bones=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]
function marker(type,attrs){
 const node=document.createElementNS('http://www.w3.org/2000/svg',type)
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
 handLayer.append(node);return node
}
const tether=marker('path',{stroke:'#f9cf85','stroke-width':1,'stroke-dasharray':'2 4'})
const joints=marker('path',{fill:'none',stroke:'#ffdf9b','stroke-width':1.55,'stroke-linejoin':'round'})
const knuckles=Array.from({length:21},(_,i)=>marker('circle',{r:i===8?4.5:i%4===0?3.4:2.35,fill:i%4===0?'#fff4d6':'#ecc888'}))
const pointerRing=marker('circle',{fill:'none',stroke:'#ffde98',r:9,'stroke-width':1.6})
let smoothed=null
function drawHand(pts,u,v,closed){
 const aspect=stream?.getVideoTracks()[0]?.getSettings().aspectRatio||4/3
 const raw=pts.map(p=>[(pts[8].x-p.x)*aspect,p.y-pts[8].y])
 const scale=106/Math.max(.04,...raw.map(([x,y])=>Math.hypot(x,y)))
 smoothed=raw.map(([x,y],i)=>smoothed?[smoothed[i][0]*.35+x*scale*.65,smoothed[i][1]*.35+y*scale*.65]:[x*scale,y*scale])
 const size=Math.max(84,Math.min(156,innerHeight*.155)),unit=size/106
 const edges=(axis,start,end)=>{
  let values=smoothed.map(p=>p[axis]*unit)
  return Math.min(end-7-Math.max(...values),Math.max(7-Math.min(...values),start))-start
 }
 const dx=edges(0,u,innerWidth)/unit,dy=edges(1,v,innerHeight)/unit
 const points=smoothed.map(([x,y])=>[x+dx,y+dy])
 handLayer.removeAttribute('hidden')
 Object.assign(handLayer.style,{left:u+'px',top:v+'px',width:size+'px',height:size+'px'})
 tether.setAttribute('d','M0 0L'+points[8].join(' '))
 joints.setAttribute('d',bones.map(path=>'M'+path.map(i=>points[i].join(' ')).join('L')).join(''))
 joints.setAttribute('stroke',closed?'#84f2d9':'#ffdf9b')
 knuckles.forEach((k,i)=>{k.setAttribute('cx',points[i][0]);k.setAttribute('cy',points[i][1])})
 pointerRing.setAttribute('fill',closed?'#8cf6deaa':'none')
 pointerRing.setAttribute('stroke',closed?'#b5fff1':'#ffe3aa')
}
let stream,tracker,busy=false,pinched=false,airX=0,airY=0,airEl,tracked=0
const tip=s=>{notice.hidden=!s;notice.textContent=s}
function loadLocal(name){
 return new Promise((resolve,reject)=>{let e=document.createElement('script');e.src='hands/'+name;e.onload=resolve;e.onerror=reject;document.head.append(e)})
}
async function initHands(){
 if(tracker)return
 await loadLocal('hands.js');await loadLocal('local.js')
 let paths={}
 for(const [file,b64] of Object.entries(models)){
  let data=atob(b64),arr=new Uint8Array(data.length)
  for(let i=0;i<arr.length;i++)arr[i]=data.charCodeAt(i)
  paths[file]=URL.createObjectURL(new Blob([arr],{type:file.endsWith('.js')?'text/javascript':file.endsWith('.wasm')?'application/wasm':'application/octet-stream'}))
 }
 window.models=null
 let h=new Hands({locateFile:f=>paths[f]||new URL('hands/'+f,location.href).href})
 h.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.67,minTrackingConfidence:.62})
 h.onResults(res=>{if(stream)hand(res.multiHandLandmarks?.[0])})
 await h.initialize();tracker=h
}
let airControl=null
function clearHand(){
 airControl?.onpointercancel?.();airControl=null
 if(down?.air)down=null;if(airEl===pad)writing=false
 pinched=false;airEl=null;tracked=0;smoothed=null;handLayer.setAttribute('hidden','')
}
function hand(pts){
 if(!pts){if(performance.now()-tracked>350)clearHand();return}
 let x=Math.max(0,Math.min(.999,(.86-pts[8].x)/.72)),y=Math.max(0,Math.min(.999,(pts[8].y-.12)/.73))
 airX=tracked?airX*.53+x*.47:x;airY=tracked?airY*.53+y*.47:y;tracked=performance.now()
 const dist=(a,b)=>Math.hypot(pts[a].x-pts[b].x,pts[a].y-pts[b].y)
 let closed=dist(4,8)<dist(5,17)*(pinched?.58:.32)
 let u=innerWidth*airX,v=innerHeight*airY,el=document.elementFromPoint(u,v)
 drawHand(pts,u,v,closed)
 if(!closed&&!pinched&&el!==c)active=t
 if(closed&&!pinched){airEl=el;if(el===c)press(airX*1600,airY*900,-1,true)}
 if(closed&&!pinched)airControl=el?.closest('.wheel,.pick')
 if(airControl){
  const evt={clientX:u,clientY:v,target:airEl,pointerId:-1}
  if(!pinched)airControl.onpointerdown(evt)
  else if(closed)airControl.onpointermove(evt)
  else{airControl.onpointerup(evt);airControl=null;airEl=null}
  pinched=closed;active=t;return
 }
 if(airEl===pad){
  const event={clientX:u,clientY:v,pointerId:-1}
  if(closed&&!pinched)pad.onpointerdown(event)
  else if(closed)pad.onpointermove(event)
  else pad.onpointerup(event)
 }
 if(closed&&airEl===c||!closed&&!pinched&&el===c)glide(airX*1600,airY*900,-1)
 if(!closed&&pinched){if(airEl===c)release(-1);else if(airEl===el)airEl?.click();airEl=null}
 pinched=closed
}
function stopCam(){
 stream?.getTracks().forEach(tr=>tr.stop());stream=null;clearHand();tip('');camBtn.textContent='隔空手势'
}
async function camera(){
 if(stream){stopCam();return}
 if(busy)return
 busy=true;tip('正在准备本机手势识别…')
 try{
  const video=document.createElement('video');video.muted=true;video.playsInline=true
  stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false})
  let session=stream;video.srcObject=session
  await video.play();await initHands()
  if(stream!==session)return
  camBtn.textContent='关闭手势';tip('食指提灯　·　捏合拖动旋转　·　捏合后松开点选')
  while(stream===session){
   await tracker.send({image:video});await new Promise(r=>setTimeout(r,25))
  }
 }catch(e){
  console.warn(e);stopCam();tip('手势未启动，请用 Chrome 打开本地展屏并允许摄像头。仍可触摸或拖动。')
  setTimeout(()=>{if(!stream)tip('')},6000)
 }finally{busy=false}
}
window.addEventListener('pagehide',stopCam)


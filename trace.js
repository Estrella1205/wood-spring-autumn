const brush=pad.getContext('2d')
let sample=0,writing=false,strokeCount=0,lastInk,serial=0
async function traceStart(i=0){
 sample=(i+forms.length)%forms.length
 let seq=++serial
 studio.hidden=false;writing=false;clearPad()
 guide.textContent='「'+chosen+'」 第 '+(sample+1)+' 式　/　'+forms.length
 stencil.style.visibility='hidden'
 let pic=await glyph(forms[sample],640)
 if(seq!==serial)return
 stencil.width=640;stencil.height=640
 stencil.getContext('2d').drawImage(pic,0,0)
 stencil.style.visibility='visible'
 stencil.animate([{opacity:0,transform:'scale(.19) rotate(-13deg)'},{opacity:.9,transform:'scale(1.08)'},{opacity:.32,transform:'none'}],650)
}
function clearPad(){
 brush.clearRect(0,0,640,640);strokeCount=0;writing=false;finish.disabled=true;brushTip.textContent='沿淡墨临写，写完后点「落印」'
}
function brushXY(e){let r=pad.getBoundingClientRect();return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*640/r.height]}
pad.onpointerdown=e=>{
 if(e.pointerId>=0)pad.setPointerCapture(e.pointerId)
 writing=true;lastInk=brushXY(e);brush.lineCap='round';brush.strokeStyle='#201d17';brush.lineJoin='round'
}
pad.onpointermove=e=>{
 if(!writing)return
 let v=brushXY(e),d=Math.hypot(v[0]-lastInk[0],v[1]-lastInk[1])
 brush.lineWidth=Math.max(7,23-d*.35);brush.beginPath();brush.moveTo(...lastInk);brush.lineTo(...v);brush.stroke()
 strokeCount+=d;finish.disabled=strokeCount<35;lastInk=v;active=t
}
pad.onpointerup=pad.onpointercancel=()=>writing=false
function leaveStudio(){studio.hidden=true;writing=false;serial++}
function stampIt(){
 if(finish.disabled)return
 finish.disabled=true;let seq=serial
 let q=brush.getImageData(0,0,640,640).data,r=pad.getBoundingClientRect()
 for(let sign of [-1,1]){
  let ch=document.createElement('div');ch.className='collide';ch.textContent=chosen;studio.append(ch)
  ch.animate([{transform:'translateX('+sign*39+'vw) scale(.36)',opacity:0},{opacity:1,offset:.65},{transform:'translateX(0) scale(1.3)',opacity:1}],{duration:560,easing:'ease-in'}).onfinish=()=>ch.remove()
 }
 setTimeout(()=>{
  if(studio.hidden||seq!==serial||!strokeCount)return
  burst(pad)
  for(let y=0;y<640;y+=9)for(let x=0;x<640;x+=9)if(q[(y*640+x)*4+3]>80){
   let z=document.createElement('i');z.className='spark';z.style.left=r.left+x*r.width/640+'px';z.style.top=r.top+y*r.height/640+'px'
   studio.append(z);z.animate([{opacity:1},{opacity:0,transform:'translate('+(x-320+rand()*150-75)+'px,'+(y-320+rand()*150-75)+'px)'}],880).onfinish=()=>z.remove()
  }
  pad.animate([{opacity:1},{opacity:.08},{opacity:1}],1300)
  brushTip.textContent='墨迹已成　·　可换一式再试'
 },560)
}

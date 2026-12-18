const sat=v=>Math.max(0,Math.min(1,v))
function ornament(symbol,color){
 const el=surface(80,80),q=el.getContext('2d')
 q.fillStyle=color;q.font='66px serif';q.textAlign='center';q.textBaseline='middle'
 q.fillText(symbol,40,42)
 return el
}
const details={
 flower:ornament('✿','#ffb4c5'),petal:ornament('❧','#ffd9e2'),leaf:ornament('❧','#ff9735'),
 swallow:ornament('﹀','#daf3ed'),finches:ornament('﹀','#a4cbcf')
}
function museumLayer(q,s){
 q.save()
 if(s===2){q.translate(1600,0);q.scale(-1,1)}
 q.translate(0,s===1?635:240)
 const tone=['#ffa9c0','#78d9ad','#f98137','#e44b48'][s]
 q.globalAlpha=.64
 for(let i=0;i<5;i++){
  q.save();q.rotate((i-2)*.19)
  q.beginPath();q.moveTo(-12,45);q.quadraticCurveTo(85,10,212-i*22,-50)
  q.strokeStyle='#12232b';q.lineWidth=4;q.stroke()
  for(let j=0;j<7;j++){
   q.save();q.translate(205-i*22-j*20,-46+j*11);q.rotate(i+j)
   q.fillStyle=tone
   for(let k=0;k<(s===0||s===3?5:1);k++){
    q.rotate(2*Math.PI/5);q.beginPath();q.ellipse(0,6,4,s===3?4:s===0?7:16,0,0,Math.PI*2);q.fill()
   }
   q.restore()
  }
  q.restore()
 }
 q.restore()
}

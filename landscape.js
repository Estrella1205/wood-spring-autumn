/* Four ink washes share a ridgeline. Paint once, then dissolve between cached layers. */
function paintLandscape(s){
 const q=surface(1600,900).getContext('2d')
 let n=729,r=()=> (n=n*16807%2147483647)/2147483647
 const colors=[
 ['#301729','#c67282','#fbbba3','#642f50','#22333a','#ffc6bd'],
 ['#001522','#006664','#69dbaa','#045259','#002331','#dbffb5'],
 ['#300c1d','#ce4016','#ffb546','#852407','#361322','#ffda75'],
 ['#081737','#3272a6','#c8f5ff','#225180','#071935','#ecffff']
 ][s], [night,sky,haze,hill,ink,light]=colors
 function wash(y,h,...c){
  let a=q.createLinearGradient(0,y,0,y+h)
  c.forEach((v,j)=>a.addColorStop(j/(c.length-1),v));return a
 }
 function oval(x,y,a,b,c,angle=0){q.fillStyle=c;q.beginPath();q.ellipse(x,y,a,b,angle,0,tau);q.fill()}
 q.fillStyle=wash(0,660,night,sky,haze,ink);q.fillRect(0,0,1600,900)
 const sun=[1250,303,1290,1220][s],sy=[245,220,305,183][s]
 halo(q,sun,sy,310,light);oval(sun,sy,s===2?76:s===1?36:51,s===2?76:s===1?36:51,light)

 for(let j=0;j<6;j++){
  let ridge=new Float32Array(1600)
  for(let m=256;m>=2;m/=2){
   let a=r(),b=r()
   for(let x=0;x<1600;x++){if(x%m===0){a=b;b=r()}ridge[x]+=m**.84*(a+(b-a)*(x%m)/m)}
  }
  for(let x=0;x<1600;x++){
   let y=376+55*j-ridge[x]+74*Math.cos(x/237+3)+39*Math.sin(x/79+j*1.8)+87*Math.exp(-((x-sun)**2)/35000)
   q.fillStyle=wash(y,220,(j<3?hill:ink)+['85','99','aa','bb','dc','ff'][j],j<4?haze+'10':ink)
   q.fillRect(x,y,1,660-y)
   let f=r()
   q.fillStyle=light+(s===3?'b8':'3a');q.fillRect(x,y,1,(s===3?4+3*Math.sin(x/19)+3*Math.cos(x/8):1)+f**4*6)
  }
 }
 q.save();q.translate(0,1316);q.scale(1,-1)
 q.drawImage(q.canvas,0,448,1600,210,0,448,1600,210);q.restore()
 q.fillStyle=wash(650,240,ink+'66',night);q.fillRect(0,650,1600,250)
 for(let j=0;j<2600;j++){
  let x=r()*1600,y=r()*200+650
  q.globalAlpha=r()*(Math.abs(x-sun)<r()*150?.64:.13);q.fillStyle=light;q.fillRect(x,y,3+r()*59,r()*2)
 }
 q.globalAlpha=1

 for(let j=0;j<82000;j++){q.fillStyle=r()<.5?'#ffffff0c':'#00000013';q.fillRect(r()*1600,r()*900,1.7,1.7)}
 let veil=q.createLinearGradient(0,0,1600,0)
 for(let [p,a] of [[0,'18'],[.16,'76'],[.36,'b2'],[.64,'b2'],[.84,'76'],[1,'18']])veil.addColorStop(p,'#040916'+a)
 q.fillStyle=veil;q.fillRect(0,0,1600,900)
 museumLayer(q,s)
 return q.canvas
}


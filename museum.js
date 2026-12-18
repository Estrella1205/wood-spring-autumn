// Original CC0 sheets are embedded so file:// and Web Render use the same pixels.
const prints=[],details={},sat=v=>Math.max(0,Math.min(1,v))
const readyPrints=Promise.all(paintings.map(async(src,i)=>{
 const im=new Image();im.src=src;await im.decode();prints[i]=im
})).then(()=>{prepareDetails();window.invalidatePaintings?.()})
// Feather edges and map the paper colour to transparency while preserving pigment.
function detail(id,box,paper,threshold,gain,edge,adjust){
 let [x,y,w,h]=box,el=surface(w,h),q=el.getContext('2d')
 q.drawImage(prints[id],-x,-y)
 const frame=q.getImageData(0,0,w,h),d=frame.data
 for(let j=0;j<h;j++)for(let k=0;k<w;k++){
  const n=(j*w+k)*4,r=d[n],g=d[n+1],b=d[n+2]
  const l=r-paper[0],m=g-paper[1],z=b-paper[2]
  let diff=Math.max(Math.abs(m),Math.abs(l-z)*1.4,Math.abs(l-m)*1.5,Math.abs(m-z)*1.2)
  let a=sat((diff-threshold)/gain)*sat(Math.min(k,j,w-k,h-j)/edge)
  let v=adjust?adjust(k+x,j+y,r,g,b,a):[r,g,b,a]
  d[n]=v[0];d[n+1]=v[1];d[n+2]=v[2];d[n+3]=255*sat(v[3])
 }
 q.putImageData(frame,0,0);return el
}
function prepareDetails(){
 const inside=(x,y,cx,cy,w,h)=>((x-cx)/w)**2+((y-cy)/h)**2<1
 let silk=[161,128,89]
 details.willow=detail(0,[0,0,704,208],silk,16,44,12,(x,y,r,g,b,a)=>[r,g,b,a*sat((204-y)/48)])
 details.spring=detail(1,[25,70,809,631],[231,224,217],9,19,10,(x,y,r,g,b,a)=>{
  if(inside(x,y,410,454,34,49)||inside(x,y,400,486,29,26)||inside(x,y,400,503,16,14))a=1
  if(x>658&&y<300)a=0
  if(r>180&&g-b>36)return [255,g*.67,b*.85+69,a]
  return [r,g,b,a]
 })
 details.lotus=detail(2,[39,121,830,564],[210,196,180],15,30,10,(x,y,r,g,b,a)=>{
  if(inside(x,y,564,300,38,16)||inside(x,y,601,314,10,14))a=1
  if(y<178&&x>270&&x<520)a=0
  if(g-b>25&&r-g<46)return [r*.62,g*1.25,b*1.52,a]
  return [r*1.05,g,b,a]
 })
 details.autumn=detail(3,[173,63,533,476],[131,95,70],14,23,15,(x,y,r,g,b,a)=>{
  a*=sat((325-Math.hypot(x-377,y-335))/12)
  a*=sat((449-y)/39)*sat((130-r)/28)
  return [253-r*.58,144-g*.82,b*.32,a]
 })
 details.plum=detail(4,[23,29,568,584],[245,234,220],12,25,9,(x,y,r,g,b,a)=>{
  if(inside(x,y,232,255,47,58)||inside(x,y,214,216,29,30))a=1
  a*=sat((565-y)/80)
  if(y>415&&x>225)a=0
  if((x>340||y>355)&&r>b+18&&r>154)return [226,g*.36,b*.46,a]
  return [r,g,b,a]
 })
 details.perch=detail(4,[242,412,430,446],[244,234,220],15,40,14,(x,y,r,g,b,a)=>[r,g,b,(inside(x,y,521,596,30,73)?1:a)*sat((x-245)/86)*sat((y-425)/42)])
 details.pine=detail(5,[24,68,845,610],[227,221,217],11,29,10,(x,y,r,g,b,a)=>{
  if(y<315&&x>659)a=0
  return [r,g,b,a]
 })
 details.swallow=detail(0,[6,267,82,80],silk,17,34,3,(x,y,r,g,b,a)=>[r*1.55,g*1.35,b*1.3,a])
 details.finches=detail(0,[137,134,82,53],silk,17,33,4,(x,y,r,g,b,a)=>[r*1.18,g*1.15,b*1.1,a])
 details.flower=detail(0,[292,607,96,68],[113,100,70],35,52,7,(x,y,r,g,b,a)=>[r*1.28,g*1.09,b*1.08,a*sat((r-g-13)/25)])
 details.leaf=detail(5,[322,117,39,44],[227,221,217],14,36,3,(x,y,r,g,b,a)=>[r*1.25,g*.69,b*.38,a])
 details.petal=detail(2,[505,383,61,31],[210,196,180],20,50,4,(x,y,r,g,b,a)=>[255,g+57,b+60,a*sat((r-g-35)/48)])
}
function museumLayer(q,s){
 if(!details.petal)return
 function place(im,x,y,k,alpha=1,flip=false){
  q.save();q.translate(x,y);q.scale(flip?-k:k,k);q.globalAlpha=alpha;q.drawImage(details[im],0,0);q.restore()
 }
 q.save()
 q.filter='saturate(.64) blur(.65px)'
 if(s===0)place('spring',-119,140,.61,.69)
 if(s===1)place('lotus',-104,392,.61,.67)
 if(s===2)place('autumn',1240,90,.86,.72)
 if(s===3){
  q.translate(14,144);q.rotate(.25);place('plum',0,0,.62,.67)
 }
 q.restore()
}

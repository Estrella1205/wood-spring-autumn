/* All sample bitmaps are drawn locally. No font files or scans are bundled. */
function sampleImage(w,h,paint){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 paint(el.getContext('2d'))
 return el.toDataURL()
}
function sampleText(str,bg,font,size=164){
 return sampleImage(228,210*str.length,q=>{
  if(bg){q.fillStyle=bg;q.fillRect(0,0,228,q.canvas.height)}
  q.fillStyle='#241c17';q.font=size+'px '+font+',serif'
  q.textAlign='center';q.textBaseline='middle'
  Array.from(str).forEach((ch,i)=>q.fillText(ch,114,110+i*210))
 })
}
const sampleLines=[
 '春風入畫','桃雨沾衣','燕歸簷下','柳拂春溪','雲開見山','花落閒庭','新茶初暖','清露盈枝',
 '荷風送香','竹影搖窗','小舟聽雨','螢火照溪','青山入夢','白鷺凌波','池上新荷','清泉漱石',
 '秋水長天','雁過平沙','桂香滿院','霜染千林','紅葉題詩','月照松間','晚鐘入雲','金風送爽',
 '雪落寒江','梅開小院','松間聽雪','圍爐夜話','疏影橫窗','寒星映水','踏雪尋梅','瑞雪迎春'
]
const sampleForms=new Map()
const archive=sampleLines.map((body,i)=>{
 const chars={}
 for(const ch of body){
  if(!sampleForms.has(ch))sampleForms.set(ch,['SimLi,STLiti','KaiTi,STKaiti','SimSun,Songti SC'].map(f=>sampleText(ch,'#f3e8ce',f)))
  chars[ch]=sampleForms.get(ch)
 }
 return {id:String(i+1).padStart(2,'0'),era:'示例 · '+'春夏秋冬'[i>>3],body,chars,
  pos:i<24?['後左','後右','前左','前右'][i%4]+'一二三四五六'[i>>2]+'行':'',
  ink:sampleText(body,null,'SimLi,STLiti'),wood:sampleText(body,'#ca965d','SimLi,STLiti'),
  photo:sampleText(body,'#e9dbbf','KaiTi,STKaiti')}
})

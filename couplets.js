const blessings=[
 ['春滿庭院','福盈家門','春满庭院','福盈家门','春意洒满院子，福气也来到家中。','“满”和“盈”都写出了丰足。上联写眼前春景，下联借春景送出阖家幸福的祝愿。'],
 ['年年如意','歲歲平安','年年如意','岁岁平安','愿每一年都平安顺遂，心愿都能实现。','“岁岁”和“年年”重复使用时间词，把一次祝愿延伸到往后的每一年。'],
 ['松風送壽','鶴舞迎春','松风送寿','鹤舞迎春','松间清风送来长寿的祝福，白鹤起舞迎接新春。','松树常青，白鹤轻盈。一静一动的两幅景象，寄托了对长辈健康长寿的祝愿。'],
 ['書香滿室','才氣盈門','书香满室','才气盈门','屋里处处有读书的气息，家中人才辈出。','“室”和“门”由内向外呼应。以书香喻勤学，以才气寄望学有所成。']
]
let verse,solved,locks
const paper=v=>'<div class="paper"><span>'+v[0]+'</span><span>'+v[1]+'</span></div>'
function lessons(){document.querySelectorAll('.dragWord').forEach(e=>e.remove());
 active=t;skipIntro();club.hidden=false;document.body.classList.add('studying')
 library.innerHTML='<h1>隶 书 祈 福</h1><div class="shelf">'+blessings.map((v,i)=>'<button onclick="learn('+i+')">'+paper(v)+'<small>开始学习　›</small></button>').join('')+'</div><h3>择一卷，读一联</h3>'
}
function exitClub(){document.querySelectorAll('.dragWord').forEach(e=>e.remove());club.hidden=true;document.body.classList.remove('studying');active=t;library.replaceChildren()}
function learn(i){
 verse=blessings[i]
 library.innerHTML='<div class="lesson">'+paper(verse)+'<div><h2>'+verse[2]+'　'+verse[3]+'</h2><h3>白话译文</h3><div>'+verse[4]+'</div><h3>联中寓意</h3><div>'+verse[5]+'</div><button class="gold" onclick="puzzle()">开始体验　›</button></div></div>'
}
function puzzle(){
 solved=0;locks=[0,0]
 library.innerHTML='<h1>转 盘 成 联</h1><div id="rings"></div><div class="scrolls"></div><h3 id="say">转动两盘，把九点钟的金圈字或盘心字拖入卷轴，也可轻点选字</h3><button id="again" onclick="lessons()" hidden>再选一联</button>'
 for(let side of [1,0]){
  const area=document.createElement('div')
  area.className='dial '+(side?'west':'east')
  area.innerHTML='<div class="wheel"></div><button class="pick"></button><small></small>'
  rings.append(area)
  let strip=document.createElement('div')
  strip.className='strip';strip.innerHTML='<label>'+(side?'下联':'上联')+'</label>'+Array.from(verse[2+side]).map(x=>'<div>'+x+'</div>').join('')
  library.querySelector('.scrolls').append(strip)
  let wheel=area.firstChild,pick=area.children[1],meaning=area.lastChild
  const dict=new Map()
  for(let v of [verse,...blessings])for(let n of [side,1-side])Array.from(v[n]).forEach((ch,i)=>dict.set(ch,v[2+n][i]))
  const all=[...dict],choices=Array.from({length:12},(_,i)=>all[(i*5+2)%12])
  const step=tau/12,letters=choices.map(([ch])=>{let k=document.createElement('span');k.textContent=ch;wheel.append(k);return k})
  let angle=0,pos=0,drag=null
  function draw(){
   pos=((Math.round(-angle/step)%12)+12)%12
   letters.forEach((k,j)=>{
    let a=angle+step*j
    k.style.left=(50-39*Math.cos(a))+'%';k.style.top=(50-39*Math.sin(a))+'%'
    k.classList.toggle('lit',pos===j)
   })
   pick.textContent=choices[pos][0];meaning.textContent='简体 · '+choices[pos][1]
  }
  function polar(e){let r=wheel.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)}
  wheel.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,angle:polar(e),idx:letters.indexOf(e.target),travel:0};if(e.pointerId>=0)wheel.setPointerCapture(e.pointerId)}
  wheel.onpointermove=e=>{if(!drag)return
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(drag.idx===pos&&drag.travel<.05&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.1&&!drag.float){
    drag.float=document.createElement('span');drag.float.className='dragWord';drag.float.textContent=choices[pos][0];document.body.append(drag.float)
   }
   if(drag.float){drag.float.style.left=e.clientX+'px';drag.float.style.top=e.clientY+'px';return}
   let a=polar(e),delta=a-drag.angle;angle+=delta;drag.travel+=Math.abs(delta);drag.angle=a;draw()}
  wheel.onpointerup=e=>{
   if(!drag)return
   if(drag.float){
    const r=strip.getBoundingClientRect()
    if(e.clientX>=r.left-26&&e.clientX<=r.right+26&&e.clientY>=r.top-25&&e.clientY<=r.bottom+25)put()
    drag.float.remove();drag=null;return
   }
   angle=drag.travel<.06&&drag.idx>=0?-drag.idx*step:Math.round(angle/step)*step
   drag=null;draw()
  }
  wheel.onpointercancel=()=>{drag?.float?.remove();drag=null}
  wheel.onwheel=e=>{angle+=Math.sign(e.deltaY)*step;draw()}
  letters.forEach((k,j)=>k.onclick=e=>{if(!e.isTrusted){angle=-j*step;draw()}})
  function put(){
   let n=locks[side]
   if(n>=4)return
   if(choices[pos][0]!==verse[side][n]){
    say.textContent='再找一找'+(side?'下':'上')+'联的「'+verse[2+side][n]+'」'
    pick.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],220);return
   }
   let slot=strip.children[n+1];slot.textContent=choices[pos][0];slot.classList.add('sealed')
   locks[side]++;solved++;say.textContent='已入卷　'+solved+' / 8'
   if(solved===8){
    say.textContent='佳联已成　·　'+verse[2]+'，'+verse[3];again.hidden=false
    for(let s of library.querySelectorAll('.sealed'))burst(s)
   }
  }
  let token=null
  pick.onpointerdown=e=>{token=[e.clientX,e.clientY];if(e.pointerId>=0)pick.setPointerCapture(e.pointerId)}
  pick.onpointermove=e=>{if(token)pick.style.transform='translate('+(e.clientX-token[0])+'px,'+(e.clientY-token[1])+'px)'}
  pick.onpointerup=e=>{
   if(!token)return
   const r=strip.getBoundingClientRect()
   if(Math.hypot(e.clientX-token[0],e.clientY-token[1])<13||e.clientX>r.left-16&&e.clientX<r.right+16&&e.clientY>r.top-15&&e.clientY<r.bottom+15)put()
   token=null;pick.style.transform=''
  }
  pick.onpointercancel=()=>{token=null;pick.style.transform=''}
  pick.onclick=e=>{if(!e.isTrusted)put()}
  draw()
 }
}
function burst(el){
 let r=el.getBoundingClientRect()
 for(let i=0;i<32;i++){
  let star=document.createElement('i'),a=i*tau/32,d=45+rand()*150
  star.className='spark';star.style.left=r.left+r.width/2+'px';star.style.top=r.top+r.height/2+'px'
  document.body.append(star)
  star.animate([{opacity:1},{transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) scale(.2)',opacity:0}],{duration:840+rand()*760,easing:'ease-out'}).onfinish=()=>star.remove()
 }
}

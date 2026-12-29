// The demo uses only an in-memory set of sample shortcuts.
;(()=>{
const desk=$('.desktop'),drawer=$('#drawer'),grid=$('.slots'),hint=$('#hint'),help=$('#demoHelp')
const arrows=all('[data-edge]'),pager=all('.flip button'),before=$('#before')
const backgrounds=['coast','dawn','peak','city']
const hues=['35 84 98','83 67 42','67 40 79','28 48 91']
const titles=['工作','常用','娛樂','資料夾']
const labels=['文件 簡報 表格 會議 筆記 專案 合約 設計 素材','信箱 通訊 行事曆 相機 地圖 旅行 計算機 相簿','影片 音樂 遊戲 電視 電影 漫畫 新聞 閱讀 運動','下載 照片 生活 票券 備份 帳單 行程 工作']
const swatches=backgrounds.map((name,i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label',['海岸','晨霧','晚霞','夜景'][i]+'桌布')
 b.style.backgroundImage='url(media/'+name+'.jpg)'
 b.onclick=()=>wall(i)
 $('.palette-mini').append(b)
 return b
})
let data,pages,side=-1,page=0,selected=null,drag,swipe,timer,wheel=0,floating=false,shownHint=false
const helpText='拖曳排列，或點兩格交換'
function wall(i){
 desk.querySelector('img').src='media/'+backgrounds[i]+'.jpg'
 desk.dataset.theme=backgrounds[i]
 desk.style.setProperty('--tone',hues[i])
 swatches.forEach((b,n)=>press(b,i===n))
}
function showTip(){
 hint.hidden=shownHint||!beforeView.hidden
 hint.textContent=matchMedia('(pointer:coarse)').matches||innerWidth<850?'點右側箭頭，或往左滑。':'試著把滑鼠移到螢幕右邊。'
}
function cancelDrag(){
 if(drag){drag.copy?.remove();drag=null}
 grid.querySelector('.over')?.classList.remove('over')
 swipe=null
}
function closePanel(){
 clearTimeout(timer);timer=0
 cancelDrag()
 drawer.hidden=true;side=-1;selected=null;floating=false
 desk.dataset.side=''
 arrows.forEach(a=>press(a,false))
}
const beforeView=$('.desktop .icons')
function mode(original){
 closePanel()
 beforeView.hidden=!original
 if(original)icons(beforeView)
 before.textContent=original?'整理後':'整理前'
 press(before,original)
 $('.edges').hidden=original
 showTip()
}
function reset(){
 data=labels.map((list,i)=>Array.from({length:24},(_,j)=>{
   const name=j<12?list.split(' ')[j]:j<21?names[(i*10+j-12+16)%names.length]:null
   return name?{name,img:(j*7+i*3)%12}:null
 }))
 pages=[0,0,0,0];shownHint=false;wall(0);mode(false)
}
function render(){
 const group=data[side]
 $('.bar b').textContent=titles[side]+'　'+(page+1)+' / 2'
 grid.replaceChildren()
 for(let n=page*12;n<page*12+12;n++){
   const entry=group[n],btn=document.createElement('button')
   btn.dataset.slot=n
   btn.setAttribute('aria-label',entry?.name||'空位 '+(n%12+1))
   press(btn,n===selected)
   if(entry){
    const img=new Image()
    img.src='media/icon'+entry.img+'.png';img.alt='';img.draggable=false
    btn.append(img,entry.name)
   }
   btn.onclick=e=>{if(!e.detail)choose(n,true)}
   grid.append(btn)
 }
 press(pager[1],page===0);press(pager[2],page===1)
 help.textContent=selected===null?helpText:'選好「'+group[selected].name+'」，請選新位置'
}
function choose(n,keyboard=false){
 if(selected===null){if(!data[side][n])return;selected=n}
 else{
   const items=data[side]
   ;[items[selected],items[n]]=[items[n],items[selected]]
   selected=null
 }
 render()
 if(keyboard)grid.querySelector('[data-slot="'+n+'"]').focus()
}
function openPanel(i,hover=false){
 clearTimeout(timer);timer=0
 if(!beforeView.hidden||!demo.open)return
 if(side===i){if(!hover)floating=false;return}
 cancelDrag()
 shownHint=true;hint.hidden=true
 floating=hover;side=i;page=pages[i];selected=null
 desk.dataset.side=i
 arrows.forEach((b,n)=>press(b,i===n))
 drawer.hidden=false
 render()
}
function flip(p){
 if(side<0||p===page)return
 cancelDrag();pages[side]=page=p;render()
}
pager.forEach((b,i)=>b.onclick=()=>flip(i===1?0:i===2?1:1-page))
drawer.addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)+Math.abs(e.deltaX)<2||performance.now()-wheel<350||drag)return
 wheel=performance.now();flip(1-page)
},{passive:true})
drawer.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();flip(1-page);pager[page+1].focus()}
}
grid.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 const btn=e.target.closest('[data-slot]')
 if(!btn)return
 clearTimeout(timer);timer=0
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,n:Number(btn.dataset.slot),btn}
 grid.setPointerCapture(e.pointerId)
}
function slotAt(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]')}
grid.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const d=drag
 if(!d.copy){
   if(!data[side][d.n]||Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return
   d.copy=d.btn.querySelector('img').cloneNode()
   d.copy.className='ghostIcon'
   desk.append(d.copy)
 }
 d.copy.style.left=e.clientX+'px';d.copy.style.top=e.clientY+'px'
 grid.querySelector('.over')?.classList.remove('over')
 slotAt(e)?.classList.add('over')
}
grid.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 const d=drag,slot=slotAt(e),dx=e.clientX-d.x
 cancelDrag()
 if(!d.copy&&Math.abs(dx)>40)flip(1-page)
 else if(slot){if(d.copy)selected=d.n;choose(Number(slot.dataset.slot))}
}
grid.onpointercancel=cancelDrag
drawer.addEventListener('pointerdown',e=>{
 if(!drag&&!e.target.closest('button'))swipe=e.clientX
})
demo.addEventListener('pointerup',e=>{
 if(swipe!=null&&Math.abs(e.clientX-swipe)>38)flip(1-page)
 swipe=null
})
let startPoint
desk.onpointerdown=e=>{
 startPoint=null
 if(e.pointerType==='touch'&&side<0&&beforeView.hidden&&e.target===desk)startPoint={x:e.clientX,y:e.clientY}
 if(e.target===desk||e.target.matches('.desktop > .bg')){
   if(side>=0){swipe=e.clientX;return}
 }
}
desk.addEventListener('pointerup',e=>{
 if(startPoint&&side<0){
   const dx=e.clientX-startPoint.x,dy=e.clientY-startPoint.y
   startPoint=null
   if(Math.max(Math.abs(dx),Math.abs(dy))>=36)openPanel(Math.abs(dx)>Math.abs(dy)?(dx>0?0:1):(dy>0?2:3))
 }else if(swipe!=null&&Math.abs(e.clientX-swipe)<=12&&e.target===desk)closePanel()
})
desk.onpointermove=e=>{
 if(e.pointerType!=='mouse'||drag||!beforeView.hidden||e.target.closest('.demoHead,.palette-mini,.edges'))return
 const x=e.clientX,y=e.clientY,w=desk.clientWidth,h=desk.clientHeight
 const hit=x<18?0:x>w-18?1:y<18?2:y>h-18?3:-1
 if(hit>=0){openPanel(hit,true);return}
 if(floating&&!drawer.contains(e.target)){
   if(!timer)timer=setTimeout(()=>{if(!drag&&floating)closePanel();timer=0},320)
 }else{clearTimeout(timer);timer=0}
}
drawer.onpointerenter=()=>{clearTimeout(timer);timer=0}
arrows.forEach((b,i)=>{
 b.onclick=()=>side===i&&!floating?closePanel():openPanel(i)
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag)openPanel(i,true)}
})
$('.bar button').onclick=closePanel
before.onclick=()=>mode(beforeView.hidden)
$('#reset').onclick=reset
$('.exit-demo').onclick=()=>dismiss()
demo.addEventListener('close',closePanel)
all('[data-demo]').forEach(b=>b.onclick=()=>{
 openLayer(demo,b)
 if(!data)reset()
 else mode(false)
})
})()

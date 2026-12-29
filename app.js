'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const names='文件 相片 行事曆 簡報 遊戲 通訊 報價單 截圖 音樂 備份 影片 表格 設計 旅行 提案 筆記 會議 帳單 相簿 教材 暫存 預算 排程 聯絡人 分享 工作 地圖 桌布 紀錄 參考 下載 掃描 專案 輸出 計畫 草稿 圖庫 網頁 常用 合約 雲端 收據 路線 訂單 進度 企劃 錄音 書籤'.split(' ')
const phone=matchMedia('(max-width:850px),(max-aspect-ratio:1/1)')
for(const group of all('.icons')){
 for(let j=0;j<60;j++){
   const el=document.createElement('span'),pic=new Image()
   pic.src='media/icon'+(j*7%12)+'.png';pic.alt=''
   el.style.setProperty('--delay',(.14+.024*(j*7%17))+'s')
   el.style.setProperty('--side',j%10<5?'-65vw':'65vw')
   el.append(pic,names[j%names.length]);group.append(el)
 }
}
const clutter=all('.stage .icons span'),nav=$('header'),edge=all('.edge'),tabs=all('.dots button'),deck=$('#explore')
const press=(btn,on)=>btn.setAttribute('aria-pressed',String(on))
function reveal(idx){
 $('.stage').dataset.edge=idx
 $('.stage').classList.toggle('manual',hand)
 edge.forEach((el,j)=>el.classList.toggle('shown',j===idx))
 tabs.forEach((el,j)=>press(el,j===idx))
 $('.dogWords').style.opacity=idx===4?'1':'0'
}
let last=scrollY,queued=false,hand=false
const clamp=n=>Math.min(1,Math.max(0,n))
function scrollPage(){
 queued=false
 const y=scrollY
 nav.classList.toggle('glass',y>65)
 if(Math.abs(y-last)>4){
   nav.classList.toggle('away',y>80&&y>last)
   last=y
 }
 const r=deck.getBoundingClientRect()
 if(r.bottom<0||r.top>innerHeight)return
 const p=reduced ? .98 : clamp(-r.top/Math.max(1,r.height-$('.stage').offsetHeight))
 const n=phone.matches?6:10
 clutter.forEach((el,j)=>{
   const k=clamp((p-.031-(j*5%13)*.006)*6)
   el.style.opacity=1-k
   el.style.transform='translateX('+((j%n<n/2?-1:1)*65*k*k)+'vw)'
 })
 $('.stage .icons').style.opacity=1-clamp(p*4)
 const [first,next]=all('.dogWords h2')
 first.style.opacity=clamp((p-.14)*11)*clamp((.4-p)*13)
 next.style.opacity=clamp((p-.40)*14)
 if(!hand)reveal(p>.52&&p<.92?Math.floor((p-.52)*10)%4:4)
}
function refresh(){if(!queued)requestAnimationFrame(scrollPage);queued=true}
addEventListener('scroll',()=>{hand=false;refresh()},{passive:true})
addEventListener('resize',refresh);scrollPage()
nav.onfocusin=()=>nav.classList.remove('away')
addEventListener('pointermove',e=>{if(e.clientY<38)nav.classList.remove('away')})
tabs.forEach((b,i)=>b.onclick=()=>{hand=true;reveal(i)})
let hover=false
$('.stage').addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||dialog.open)return
 const {width,height,left,top}=$('.stage').getBoundingClientRect()
 const x=e.clientX-left,y=e.clientY-top
 const idx=x<20?0:x>width-20?1:y<20?2:y>height-20?3:-1
 if(idx>=0){hover=true;hand=true;reveal(idx)}
 else if(hover&&x>width*.27&&x<width*.73&&y>height*.25&&y<height*.75){hover=false;hand=true;reveal(4)}
})
const walls=all('.wall'),choices=all('.choices [aria-pressed]'),cycle=$('#cycle')
let selected=0,auto=!reduced,inview=false,loop
function select(i){
 selected=i
 walls.forEach((w,j)=>{w.classList.toggle('active',j===i);press(choices[j],j===i)})
}
function rotate(){
 clearInterval(loop)
 if(auto&&inview&&!document.hidden&&!$('dialog').open)loop=setInterval(()=>select((selected+1)%4),4300)
 cycle.textContent=auto?'Ⅱ':'▶'
 cycle.setAttribute('aria-label',auto?'暫停輪播':'播放輪播')
}
new IntersectionObserver(([e])=>{inview=e.isIntersecting;rotate()},{threshold:.25}).observe($('.styles'))
cycle.onclick=()=>{auto=!auto;rotate()}
choices.forEach((el,i)=>el.onclick=()=>{auto=false;select(i);rotate()})
document.addEventListener('visibilitychange',rotate)
const work=$('.work'),trigger=$('.worktoggle')
let slide
function panel(open){
 clearTimeout(slide)
 work.classList.toggle('go',open)
 slide=setTimeout(()=>work.classList.toggle('open',open),open&&!reduced?850:0)
 trigger.textContent=open?'收起捷徑 ←':'滑到右側，開啟捷徑 →'
 press(trigger,open)
}
new IntersectionObserver(([e],observer)=>{if(e.isIntersecting){if(!reduced)panel(true);observer.disconnect()}},{threshold:.5}).observe($('.screen'))
trigger.onclick=()=>panel(!work.classList.contains('go'))
$('.screen').onpointermove=e=>{if(e.offsetX>$('.screen').clientWidth*.95&&!work.classList.contains('go'))panel(true)}
const dialog=$('dialog'),video=$('#clip'),end=$('.ending'),fallback=$('.fallback')
addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented||dialog.open)return
 const bounds=deck.getBoundingClientRect()
 if(bounds.top<=1&&bounds.bottom>=innerHeight/2)$('.exit-demo').click()
})
function play(){
 if(!dialog.open)dialog.showModal()
 rotate()
 end.hidden=true;fallback.hidden=true
 const source=innerWidth>innerHeight?'media/SceneWide.mp4':'media/SceneTall.mp4'
 if(video.getAttribute('src')!==source)video.src=source
 fallback.href=source
 video.currentTime=0
 video.play().catch(()=>{if(dialog.open&&video.error)fallback.hidden=false})
}
for(const btn of all('#watch,#replay,#again'))btn.onclick=play
$('#close').onclick=()=>dialog.close()
const pauseVideo=()=>{if(!video.paused)video.pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseVideo()})
window.addEventListener('pagehide',pauseVideo)
video.addEventListener('play',()=>{if(!dialog.open||document.hidden)pauseVideo()})
dialog.addEventListener('close',()=>{pauseVideo();rotate()})
video.onended=()=>{end.hidden=false;$('#again').focus()}
video.onerror=()=>{fallback.hidden=false}
$('.ending a').onclick=()=>dialog.close()
function showSecurity(){if(location.hash==='#security')$('#security').open=true}
$('.caution a').onclick=()=>{$('#security').open=true}
addEventListener('hashchange',showSecurity);showSecurity()
$('#share').onclick=async()=>{
 const url=$('link[rel=canonical]').href
 try{await navigator.clipboard.writeText(url);$('#status').textContent='已複製，可以貼到 LINE 了'}
 catch{window.prompt('請複製這個網址',url)}
}

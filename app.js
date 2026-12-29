'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const names='文件 相片 行事曆 簡報 遊戲 通訊 報價單 截圖 音樂 備份 影片 表格 設計 旅行 提案 筆記 會議 帳單 相簿 教材 暫存 預算 排程 聯絡人 分享 工作 地圖 桌布 紀錄 參考 下載 掃描 專案 輸出 計畫 草稿 圖庫 網頁 常用 合約 雲端 收據 路線 訂單 進度 企劃 錄音 書籤'.split(' ')
const press=(el,state)=>el.setAttribute('aria-pressed',String(state))
const dialog=$('#film'),demo=$('#demo'),video=$('#clip'),end=$('.ending'),fallback=$('.fallback'),loading=$('#loading')
const nav=$('header')
const platform=navigator.userAgentData?.platform||navigator.platform||''
const handheld=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(/Mac/i.test(platform)&&navigator.maxTouchPoints>1)
document.body.classList.toggle('handheld',handheld)
document.body.classList.toggle('windows',/^Win/i.test(platform))
let last=scrollY
function updateNav(){
 const y=Math.max(0,scrollY)
 nav.classList.toggle('glass',y>65)
 if(Math.abs(y-last)>5||y<10){
   nav.classList.toggle('away',y>80&&y>last)
   last=y
 }
}
addEventListener('scroll',updateNav,{passive:true})
updateNav()
nav.onfocusin=()=>nav.classList.remove('away')
addEventListener('pointermove',e=>{if(e.clientY<32&&!$('dialog[open]'))nav.classList.remove('away')})
function icons(group){
 if(group.childElementCount)return
 for(let j=0;j<60;j++){
   const el=document.createElement('span'),pic=new Image()
   pic.src='media/icon'+(j*7%12)+'.png';pic.alt=''
   el.append(pic,names[j%names.length]);group.append(el)
 }
}
icons($('.comparison .icons'))
const slider=$('.comparison input')
function compare(v){
 slider.value=v
 slider.parentNode.style.setProperty('--split',v+'%')
 slider.setAttribute('aria-valuetext','整理前 '+v+'%')
}
slider.oninput=()=>compare(slider.value)
all('[data-split]').forEach(b=>b.onclick=()=>compare(b.dataset.split))
const walls=all('.wall'),choices=all('.choices [aria-pressed]'),cycle=$('#cycle')
let selected=0,auto=!reduced,inview=false,loop
function select(i){
 selected=i
 walls.forEach((w,j)=>{w.classList.toggle('active',j===i);press(choices[j],j===i)})
}
function rotate(){
 clearInterval(loop)
 if(auto&&inview&&!document.hidden&&!$('dialog[open]'))loop=setInterval(()=>select((selected+1)%4),4300)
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
 trigger.textContent=open?'收起捷徑 ←':'查看面板'
 press(trigger,open)
}
trigger.onclick=()=>panel(!work.classList.contains('go'))


let returnSpot,returnFocus,afterBack
function openLayer(layer,button){
 const prior=$('dialog[open]')
 if(prior===layer)return
 if(!prior){
   returnSpot=scrollY
   returnFocus=button
   history.pushState({photoLayer:true},'',location.href)
 }else{
   video.pause()
   prior.close()
 }
 layer.showModal()
 rotate()
}
function dismiss(done){
 afterBack=done
 video.pause()
 if(history.state?.photoLayer)history.back()
 else leave()
}
function leave(){
 const layer=$('dialog[open]')
 if(!layer)return
 video.pause()
 layer.close()
 rotate()
 returnFocus?.focus({preventScroll:true})
 const task=afterBack
 afterBack=null
 requestAnimationFrame(()=>{
   if(task)task()
   else window.scrollTo(0,returnSpot)
 })
}
addEventListener('popstate',leave)
for(const layer of [dialog,demo]){
 layer.oncancel=e=>{e.preventDefault();dismiss()}
}
function play(e){
 openLayer(dialog,e.currentTarget)
 end.hidden=true;fallback.hidden=true;loading.hidden=false
 const source=innerWidth>innerHeight?'media/SceneWide.mp4':'media/SceneTall.mp4'
 if(video.getAttribute('src')!==source)video.src=source
 fallback.href=source
 video.currentTime=0
 video.play().catch(()=>{loading.hidden=true;if(dialog.open&&video.error)fallback.hidden=false})
}
for(const btn of all('#watch,#replay,#again'))btn.onclick=play
$('#close').onclick=()=>dismiss()
video.onwaiting=()=>{loading.hidden=video.paused}
for(const event of ['playing','canplay','pause'])video.addEventListener(event,()=>loading.hidden=true)
const pauseVideo=()=>{if(!video.paused)video.pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseVideo()})
window.addEventListener('pagehide',pauseVideo)
video.addEventListener('play',()=>{if(!dialog.open||document.hidden)pauseVideo()})
video.onended=()=>{end.hidden=false;$('#again').focus()}
video.onerror=()=>{loading.hidden=true;fallback.hidden=false}
dialog.onkeydown=e=>{
 if(e.code==='Space'&&end.hidden&&!e.repeat&&e.target!==video){
   e.preventDefault()
   if(video.paused)video.play().catch(()=>{})
   else video.pause()
 }
}
$('.ending a').onclick=e=>{e.preventDefault();dismiss(()=>$('#download').scrollIntoView())}
function showSecurity(){if(location.hash==='#security')$('#security').open=true}
$('.caution a').onclick=()=>{$('#security').open=true}
addEventListener('hashchange',showSecurity);showSecurity()

const site=$('link[rel=canonical]').href
const copy='桌面太亂？相片桌面把捷徑收到螢幕四邊，滑鼠靠近就出現。Windows 免安裝，手機也能先玩線上體驗。'
const statusText=$('#status')
$('#line').href='https://line.me/R/share?text='+encodeURIComponent(copy+'\n'+site)
async function copyLink(includeText=false){
 const text=includeText?copy+'\n'+site:site
 try{
   await navigator.clipboard.writeText(text)
   statusText.textContent=includeText?'已複製介紹與網址，可以貼給朋友。':'已複製網址，可貼到 LINE。'
 }catch{window.prompt('複製分享內容',text)}
}
$('#share').onclick=()=>copyLink()
async function share(self){
 if(navigator.share){
   try{
     await navigator.share({title:'相片桌面 PhotoDesk',text:self?'在 Windows 電腦上開啟相片桌面官網':copy,url:site})
     return
   }catch(e){if(e.name==='AbortError')return}
 }
 await copyLink(!self)
}
$('#send').onclick=()=>share(true)
$('#native').onclick=()=>share(false)

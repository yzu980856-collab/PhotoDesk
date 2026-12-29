const $ = s => document.querySelector(s)
const tabs = [...document.querySelectorAll('.tabs button')]
const titles = '文件 相片 行事曆 簡報 遊戲 通訊 報價單 截圖 音樂 備份 影片 表格 設計 旅行 提案 筆記 會議 帳單 相簿 教材 暫存 預算 排程 聯絡人 分享 工作 地圖 桌布 紀錄 參考 下載 掃描 專案 輸出 計畫 草稿 圖庫 網頁 常用 合約 雲端 收據 路線 訂單 進度 企劃 錄音 書籤'.split(' ')
titles.forEach((name,i)=>{
 const el=document.createElement('span'),icon=document.createElement('b')
 icon.textContent=['▤','◇','▦','◩','☆','◫','▥'][i%7]
 icon.style.background=['#1078ac','#bc5d36','#27846e','#9657ae','#da9322'][i%5]
 el.append(icon,name); $('#mess').append(el)
})
tabs.forEach((btn,i)=>btn.onclick=()=>{
 $('#desktop').dataset.mode=String(i)
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===btn)))
})
const clip=$('#clip')
function show(time){
 clip.scrollIntoView({block:'center'})
 if(time!==undefined)clip.currentTime=time
 clip.play().catch(()=>{if(clip.error) $('.backup').textContent='瀏覽器無法播放，點此單獨開啟影片 ↗'})
}
$('#watch').onclick=e=>{e.preventDefault();show()}
document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>show(Number(b.dataset.time)))
$('#share').onclick=async()=>{
 const url=$('link[rel=canonical]').href
 try{await navigator.clipboard.writeText(url);$('#status').textContent='已複製，可以貼到 LINE 了'}
 catch{window.prompt('請複製這個網址',url)}
}

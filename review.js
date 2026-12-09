/* 杰初 AI 設計師：6. 設計師審核與前台呈現（內部試做）
   屋主在報告頁的「視覺美學渲染圖」（範例圖）確認風格 → 送交合作設計師審核 → 前台顯示「等待報價中」
   → 設計師在設計師工作台審核通過 → 前台才顯示負責設計師與報價。
   資料：共用資料庫的 review（跟 report、case 一樣屬於會員個人資料）。
   前台：#rReview（7a6e8b00…html 報告頁）；設計師端：#stReview（studio.html 屋主諮詢）。 */
(function(){
"use strict";
/* 設計師名單：設計師後台（d7953e1c…html）管理，存在共用資料 designers；還沒開過設計師後台時用預設三位 */
var DEF=[{id:"d1",name:"陳以安",firm:"以安空間設計",yrs:12,status:"active"},{id:"d2",name:"林知夏",firm:"夏木設計工作室",yrs:8,status:"active"},{id:"d3",name:"王澄",firm:"澄境室內設計",yrs:15,status:"active"}];
var DESIGNERS=DEF,DN={};
function loadDz(){var L=(window.dbShared&&dbShared().designers)||DEF;DN={};L.forEach(function(d){DN[d.id]=d;});DESIGNERS=L.filter(function(d){return d.status==="active";});}
loadDz();
var esc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var money=function(n){return "NT$ "+Math.round(n||0).toLocaleString("zh-TW");};
var now=function(){return new Date().toLocaleString("zh-TW",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});};
var total=function(r){return (r&&r.items||[]).reduce(function(s,i){return s+(+i.q||0)*(+i.p||0);},0);};
var get=function(){return (window.dbGet&&dbGet().review)||null;};
var put=function(rv){if(window.dbSet)dbSet({review:rv});};
var styleOf=function(){var r=window.dbGet&&dbGet().report;return r&&r.renders&&r.renders[0]?r.renders[0].style:"";};
var toast=function(t){var e=document.getElementById("toast");if(!e){alert(t);return;}e.textContent=t;e.classList.add("on");e.style.opacity=1;clearTimeout(e._rv);e._rv=setTimeout(function(){e.classList.remove("on");e.style.opacity="";},2800);};
var logIt=function(rv,t){rv.log=rv.log||[];rv.log.push({at:now(),t:t});};
var ST={pending:["等待報價中","#9A5B12","#FBF0E0"],reviewing:["等待報價中・設計師審核中","#9A5B12","#FBF0E0"],approved:["設計師已審核・已報價","#2F7A4F","#E6F3EA"],returned:["設計師請你調整","#A23B2C","#F9E7E3"]};
var chip=function(s){var x=ST[s];return x?'<span class="rv-chip" style="color:'+x[1]+';background:'+x[2]+'">'+x[0]+'</span>':"";};
var css=document.createElement("style");
css.textContent=".rv-chip{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;padding:4px 12px;border-radius:999px;white-space:nowrap}.rv-chip::before{content:'';width:7px;height:7px;border-radius:50%;background:currentColor}"
 +".rv-card{border:1px solid #E4DED4;border-radius:16px;background:#fff;padding:22px;display:flex;flex-direction:column;gap:14px}"
 +".rv-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.rv-sp{justify-content:space-between}"
 +".rv-mute{color:#6B655C;font-size:14px;margin:0}.rv-h{margin:0;font-family:'Noto Serif TC',serif;font-size:21px}"
 +".rv-btn{min-height:46px;padding:0 20px;border-radius:10px;border:0;background:#C4521F;color:#fff;font:inherit;font-weight:700;cursor:pointer}.rv-btn.k{background:#1F1D1A;color:#fff}.rv-btn.k:hover{background:#3A3631}.rv-btn.g{background:#fff;color:#1F1D1A;border:1px solid #CFC7BA}.rv-btn.d{background:#fff;color:#A23B2C;border:1px solid #E5C2BB}"
 +".rv-ta{width:100%;min-height:70px;border:1px solid #CFC7BA;border-radius:10px;padding:10px 12px;font:inherit;font-size:14px;box-sizing:border-box;resize:vertical}"
 +".rv-lock{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.rv-lock div{border:1px dashed #CFC7BA;border-radius:12px;padding:14px;color:#6B655C;font-size:14px}.rv-lock b{display:block;color:#1F1D1A}"
 +".rv-wait{display:flex;gap:16px;align-items:center}.rv-bell{width:48px;height:48px;flex:none;border-radius:50%;background:#FBEDE5;color:#C4521F;display:flex;align-items:center;justify-content:center}.rv-bell svg{width:24px;height:24px}.rv-ring{width:40px;height:40px;flex:none;border-radius:50%;border:4px solid #F2EEE8;border-top-color:#C4521F;animation:rvsp 1.2s linear infinite}@keyframes rvsp{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.rv-ring{animation:none}}"
 +".rv-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:18px}"
 +".rv-av{width:54px;height:54px;flex:none;border-radius:50%;background:#1F1D1A;color:#F7F4EF;display:grid;place-items:center;font:700 22px 'Noto Serif TC',serif}"
 +".rv-q{width:100%;border-collapse:collapse;font-size:14.5px}.rv-q td,.rv-q th{padding:9px 6px;border-bottom:1px solid #E4DED4;text-align:left;vertical-align:top}.rv-q .n{text-align:right;white-space:nowrap}.rv-q tfoot td{font-weight:700;font-size:17px;border-bottom:0}"
 +".rv-ban{border-radius:12px;padding:12px 16px;font-size:14.5px}"
 +".rv-qi{display:grid;grid-template-columns:minmax(0,2fr) 110px 70px 70px 120px 30px;gap:8px;align-items:center}.rv-qi input{width:100%;box-sizing:border-box;border:1px solid #CFC7BA;border-radius:8px;padding:8px;font:inherit;font-size:14px}.rv-qi .s{text-align:right;font-weight:700;font-size:14px}.rv-qi.h{font-size:12px;color:#6B655C;font-weight:700}"
 +".rv-cx{margin-left:auto;flex:none;width:36px;height:36px;border:0;border-radius:50%;background:none;color:#6B655C;display:grid;place-items:center;cursor:pointer}.rv-cx:hover{background:#EFEAE2;color:#1F1D1A}.rv-cx:focus-visible{outline:2px solid #C4521F;outline-offset:2px}.rv-x{border:0;background:none;font-size:18px;color:#6B655C;cursor:pointer}.rv-log{font-size:12.5px;color:#6B655C;display:grid;gap:2px;border-left:2px solid #E4DED4;padding-left:10px}"
 +"#rReview:empty,#stReview:empty{display:none}"+".rv-steps{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:0;padding:0;list-style:none;counter-reset:st}.rv-steps li{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px;color:#9A938A;text-align:center}.rv-steps li::before{counter-increment:st;content:counter(st);width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#F2EEE8;color:#9A938A;font-weight:700;font-size:13px;position:relative;z-index:1}.rv-steps li::after{content:'';position:absolute;top:14px;left:calc(50% + 18px);right:calc(-50% + 18px);height:2px;background:#E4DED4}.rv-steps li:last-child::after{display:none}.rv-steps li.done{color:#4A4540}.rv-steps li.done::before{content:'✓';background:#E6F3EA;color:#2F7A4F}.rv-steps li.done::after{background:#9CC7AC}.rv-steps li.cur{color:#1F1D1A;font-weight:700}.rv-steps li.cur::before{background:#C4521F;color:#fff}.rv-steps li.err::before{background:#A23B2C;color:#fff;content:'!'}"+".rv-info{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.rv-info div{background:#F7F4EF;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.6}.rv-info span{display:block;font-size:12.5px;color:#6B655C}"+".rv-next{margin:0;padding:0;list-style:none;display:grid;gap:8px;font-size:14.5px;line-height:1.7;color:#4A4540}.rv-next li{display:flex;gap:10px}.rv-next i{flex:none;width:22px;height:22px;border-radius:50%;background:#FBF0E0;color:#9A5B12;font:700 12px/22px sans-serif;text-align:center;font-style:normal}"+".rv-more summary{cursor:pointer;color:#C4521F;font-weight:700;font-size:14px}.rv-more[open] summary{margin-bottom:10px}.rv-lnk{border:0;background:none;padding:0;color:#6B655C;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer}"+"#rRenders.rv-mini{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))!important;gap:12px!important}#rRenders.rv-mini .rsk,#rRenders.rv-mini figcaption{display:none}#rRenders.rv-mini .rlk,#rRenders.rv-mini .rchip{font-size:11px}"
 +"@media(max-width:760px){.rv-info{grid-template-columns:minmax(0,1fr)}.rv-steps li{font-size:11.5px}.rv-steps li::after{left:calc(50% + 15px);right:calc(-50% + 15px)}.rv-two,.rv-lock{grid-template-columns:minmax(0,1fr)}.rv-qi{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 30px}.rv-qi .nm,.rv-qi .s{grid-column:1/3}.rv-qi .s{text-align:left}.rv-qi.h{display:none}}";
css.textContent+="#rvFab{position:fixed;right:24px;bottom:24px;z-index:90;display:flex;flex-direction:column;align-items:flex-end;gap:12px;font-family:'Noto Sans TC',sans-serif}"
 +".rv-fb{width:60px;height:60px;border-radius:50%;border:0;background:#C4521F;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 24px rgba(31,29,26,.25);transition:transform .15s}.rv-fb:hover{transform:scale(1.06)}.rv-fb:focus-visible{outline:3px solid #1F1D1A;outline-offset:3px}"
 +".rv-fbn{position:absolute;right:-2px;bottom:44px;min-width:22px;height:22px;border-radius:11px;background:#1F1D1A;color:#fff;font:700 12px/22px sans-serif;text-align:center;border:2px solid #fff;pointer-events:none}"
 +".rv-fbt{opacity:0;transition:opacity .15s;position:absolute;right:72px;bottom:10px;background:#fff;border:1px solid #E4DED4;border-radius:12px;padding:6px 12px;font-size:13.5px;font-weight:700;color:#1F1D1A;white-space:nowrap;box-shadow:0 4px 14px rgba(31,29,26,.1);pointer-events:none}#rvFab:hover .rv-fbt,.rv-fb:focus-visible~.rv-fbt{opacity:1}.rv-fbt em{display:block;font-style:normal;font-weight:400;font-size:12px;color:#6B655C}"
 +".rv-pop{width:min(400px,calc(100vw - 32px));box-shadow:0 16px 48px rgba(31,29,26,.25);border-radius:16px}.rv-pop .rv-chat{max-height:min(560px,calc(100vh - 140px))}.rv-pop .rv-chat{max-height:min(620px,calc(100vh - 120px))}.rv-pop .rv-chb{flex:1;min-height:160px;max-height:none}"
 +"@media(max-width:760px){#rvFab{right:16px;bottom:16px}.rv-fbt{display:none}.rv-pop{width:calc(100vw - 32px)}}";
document.head.appendChild(css);

function quote(r){return '<table class="rv-q"><thead><tr><th>項目</th><th class="n">數量</th><th class="n">小計</th></tr></thead><tbody>'+r.items.map(function(i){return '<tr><td>'+esc(i.n)+'<div class="rv-mute" style="font-size:12.5px">'+money(i.p)+' / '+esc(i.u)+'</div></td><td class="n">'+esc(i.q)+' '+esc(i.u)+'</td><td class="n">'+money(i.q*i.p)+'</td></tr>';}).join("")+'</tbody><tfoot><tr><td colspan="2">合計（含稅）</td><td class="n">'+money(total(r))+'</td></tr></tfoot></table>';}
function logs(rv){return rv.log&&rv.log.length?'<div class="rv-log">'+rv.log.slice().reverse().map(function(l){return '<span>'+esc(l.at)+'　'+esc(l.t)+'</span>';}).join("")+'</div>':"";}

/* ================= 屋主前台：範例圖下方 ================= */
/* 「接受報價，預約丈量」按鈕先隱藏（流程改為先付款）；要恢復改成 true */
var SHOW_BOOK=false;
var STEPS=["確認風格","設計師審核","收到報價","設計稿報價","付款","彩色渲染圖","預約丈量"];
function steps(cur,err){return '<ol class="rv-steps" aria-label="進度">'+STEPS.map(function(t,i){var c=i<cur?"done":i===cur?(err?"cur err":"cur"):"";return '<li class="'+c+'"'+(i===cur?' aria-current="step"':'')+'>'+t+'</li>';}).join("")+'</ol>';}
window.__clientReview=function(){var box=document.getElementById("rReview");if(!box)return;loadDz();
  var sty=styleOf(),rv=get(),h="",gal=document.getElementById("rRenders");if(!sty){box.innerHTML="";return;}
  var sent=rv&&rv.status!=="returned";if(gal)gal.classList.toggle("rv-mini",!!sent&&!rv.paid);
  if(!rv||rv.status==="returned"){
    h='<div class="rv-card">'+steps(0,!!rv)+(rv?'<div class="rv-ban" style="background:#F9E7E3;color:#6D2419"><b>設計師 '+esc(DN[rv.reviewer]?DN[rv.reviewer].name:"")+' 請你調整後再送一次</b><br>'+esc(rv.returnNote)+'</div>':"")
     +'<div class="rv-row rv-sp"><h3 class="rv-h">喜歡上面這組「'+esc(sty)+'」範例圖的方向嗎？</h3></div>'
     +'<p class="rv-mute">確認後會送交杰初合作設計師，設計師看過你的回答與範例圖，會給你意見和初步報價。通常 1–3 個工作天內回覆，回覆後會通知你。</p>'
     +(function(){var k=needs(null,sty);return '<details class="rv-more"><summary>你和邱大師數位學生聊出的需求（'+k.length+' 項）</summary><div class="rv-sum" style="font-size:13.5px">'+k.join("")+'</div><p class="rv-mute" style="font-size:12.5px;margin:6px 0 0">這些會和範例圖一起交給設計師。想補充的，寫在下面就好。</p></details>';})()
     +'<textarea class="rv-ta" id="rvNote" placeholder="想讓設計師知道的事（選填），例如：長輩偶爾來住、想保留舊餐桌">'+esc(rv?rv.note:"")+'</textarea>'
     +(function(){var H=window.__homeFill&&window.__homeFill();if(!H||H.filled>=H.all)return '';return '<p class="rv-mute" style="font-size:13.5px;margin:0">房屋資料已填 '+H.filled+' / '+H.all+' 項，補完整一點，設計師報價會更準。 <a href="#member-account-house" style="color:#C4521F;font-weight:700">去補充 ›</a>（不補也可以先送）</p>';})()
     +'<div class="rv-row"><button class="rv-btn" data-rv="submit">確認「'+esc(sty)+'」，送設計師報價</button><a class="rv-lnk" href="#consult">想換風格，先回去跟邱大師的數位學生多聊幾題</a></div></div>';
  }else if(rv.status==="pending"||rv.status==="reviewing"){var rd=rv.status==="reviewing",d=rd&&DN[rv.reviewer];
    h='<div class="rv-card">'+steps(1)
     +'<div class="rv-row rv-sp"><div class="rv-wait"><div class="rv-bell" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></div><div><h3 class="rv-h">'+(rd?"設計師正在看你的需求":"已送出，等待設計師回報")+'</h3><p class="rv-mute">'+(rd?(d?esc(d.name)+"設計師已接下你的案子，":"設計師已接下你的案子，")+"正在整理給你的意見與初步報價":"杰初正在依你的風格與需求，安排合適的合作設計師")+'。你可以先離開這頁，有結果時我們會通知你。</p></div></div>'+chip(rv.status)+'</div>'
     +'<div class="rv-info"><div><span>送審風格</span><b>'+esc(rv.style)+'</b></div><div><span>送出時間</span><b>'+esc(rv.submittedAt)+'</b></div><div><span>預計回覆</span><b>1–3 個工作天內</b></div></div>'
     +'<div><b style="font-size:15px">接下來會發生什麼</b><ol class="rv-next" style="margin-top:8px">'
     +'<li><i>1</i><span>設計師看過你和邱大師數位學生的對話、範例圖與備註。</span></li>'
     +'<li><i>2</i><span>設計師給你意見，並附上初步報價（設計費與主要項目）。</span></li>'
     +'<li><i>3</i><span>我們用你註冊時的方式（簡訊、LINE 或 Email）通知你回來看結果。</span></li></ol></div>'
     +'<details class="rv-more"'+(rv.note?'':'')+'><summary>'+(rv.note?"你給設計師的備註（可補充）":"補充說明給設計師")+'</summary><textarea class="rv-ta" id="rvNote2" placeholder="例如：長輩偶爾來住、想保留舊餐桌">'+esc(rv.note)+'</textarea><div class="rv-row" style="margin-top:8px"><button class="rv-btn g" data-rv="note">更新備註</button></div></details>'
     +'</div>';
  }else{var r=rv.rv,d=DN[rv.reviewer];
    var two=twoCol(rv,d);
    if(rv.paid){var dn=esc(d.name);
      /* 付款後：依流程把「現在要做的事」（和設計師約丈量）放最上面，報價與付款收進明細 */
      var bk=rv.bookOk;h='<div class="rv-card">'+steps(bk?7:rv.bookReq?6:5)+'<div class="rv-row rv-sp"><h3 class="rv-h">'+(bk?'已約好現場丈量：'+esc(bk.when):rv.bookReq?'已送出丈量時間，等'+dn+'設計師確認':'付款完成，'+dn+'設計師接手你的案子了')+'</h3><span style="display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="rv-chip" style="background:#E6F3EA;color:#2F7A4F">'+(bk?'已約丈量':rv.bookReq?'等待確認丈量':'已付款')+'</span><a href="#member-pay" title="報價與付款明細'+(rv.order?'（訂單 '+esc(rv.order.no)+'）':'')+'" style="color:#C4521F;font-weight:700;font-size:13px;text-decoration:none;white-space:nowrap">付款明細 ›</a></span></div>'
       +handoff(rv,d)+'</div>';}
    else h='<div class="rv-card">'+steps(rv.accepted?3:2)+'<div class="rv-row rv-sp"><h3 class="rv-h">設計師回報了：審核結果與報價</h3>'+chip("approved")+'</div>'+two+works(d)+'</div>';}
  box.innerHTML=h;try{if(sessionStorage.getItem("jc-chat")&&rv&&rv.status==="approved"){sessionStorage.removeItem("jc-chat");ASK_OPEN=true;}}catch(x){}fab();};
/* 右下角客服鈕：收到報價後、付款前才出現；點開是「問設計師」小視窗 */
function fab(){var box=document.getElementById("rReview"),rv=get(),f=document.getElementById("rvFab");
  var here=(box&&box.offsetParent!==null)||(ASK_OPEN&&/^#member/.test(location.hash));/* 會員中心：按「和設計師對話」就地彈出，不換頁 */
  var on=here&&rv&&rv.status==="approved"&&!rv.accepted&&DN[rv.reviewer];
  if(!on){if(f)f.remove();if(!(box&&box.offsetParent!==null))ASK_OPEN=false;return;}
  if(!f){f=document.createElement("div");f.id="rvFab";document.body.appendChild(f);}
  var d=DN[rv.reviewer],left=ASK_MAX-preUsed(rv),ms=rv.msgs||[],wait=ms.length&&ms[ms.length-1].from!=="d";
  var pd=!!rv.paid,ta=document.getElementById(pd?"rvMsg":"rvAskT"),draft=ta?ta.value:"",pk=document.getElementById("rvPick"),pkOn=pk&&pk.style.display==="flex",pkV=pkOn&&document.getElementById("rvWhen").value,newD=pd&&ms.length>SEEN&&ms[ms.length-1].from==="d";if(ASK_OPEN)SEEN=ms.length;
  f.innerHTML=(ASK_OPEN?'<div class="rv-pop" role="dialog" aria-label="'+(pd?'和':'問')+esc(d.name)+'設計師'+(pd?'的對話':'')+'">'+(pd?postChat(rv,d):preAsk(rv,d))+'</div>':'')
   +(ASK_OPEN?'':'<button class="rv-fb" data-rv="ask" aria-label="'+(pd?'和設計師對話、預約丈量':'問設計師，還可以問 '+left+' 次')+'">'
     +'<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2.5" y="12.5" width="4" height="6" rx="1.6"/><rect x="17.5" y="12.5" width="4" height="6" rx="1.6"/><path d="M19.5 18.5c0 1.6-1.6 2.5-4 2.5h-2"/></svg>'
   +'</button>')+(!ASK_OPEN?(pd?'<span class="rv-fbt">和'+esc(d.name)+'設計師對話<em>約丈量時間、補充需求</em></span>'+(newD?'<span class="rv-fbn">1</span>':'')
     :'<span class="rv-fbt">問設計師<em>'+(left?'還可以問 '+left+' 次':'提問已用完')+'</em></span>'+(left?'<span class="rv-fbn">'+left+'</span>':'')):'');
  var t2=document.getElementById(pd?"rvMsg":"rvAskT");if(t2&&draft)t2.value=draft;
  if(pkOn){var p2=document.getElementById("rvPick");if(p2){p2.style.display="flex";document.getElementById("rvWhen").value=pkV||"";}}
  var ab=document.getElementById(pd?"rvChat":"rvAskB");if(ab)ab.scrollTop=ab.scrollHeight;}
window.addEventListener("hashchange",function(){setTimeout(fab,60);});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&ASK_OPEN){ASK_OPEN=false;fab();var b=document.querySelector(".rv-fb");if(b)b.focus();}});
/* 會員中心「付款紀錄」：設計稿訂單（報價與付款明細） */
window.__rvOrder=function(){loadDz();var rv=get();if(!rv||!rv.paid||!rv.rv||!DN[rv.reviewer])return null;var d=DN[rv.reviewer],o=rv.order||{};
  return {no:o.no||"",at:o.at||rv.paid,amt:o.amt||total(rv.rv),item:"設計稿設計費・"+d.name+"設計師",
    html:'<div class="rv-row rv-sp" style="margin-bottom:12px"><h2 style="margin:0">設計稿訂單'+(o.no?'　<span class="rv-mute" style="font-size:14px;font-weight:400">'+esc(o.no)+'</span>':'')+'</h2><a href="#result" style="color:#C4521F;font-weight:700;font-size:14px">回到報告與設計師對話 ›</a></div>'+twoCol(rv,d)};};
/* 會員中心首頁「我的案子」：依目前進度回傳標題、說明、按鈕（和報告頁同一套 7 步） */
window.__rvSteps=steps;window.__rvStepNames=STEPS;
window.__rvSummary=function(){loadDz();var D=(window.dbGet&&dbGet())||{},rv=get(),sty=styleOf(),d=rv&&rv.reviewer&&DN[rv.reviewer],S={d:null};
  if(!sty&&!D.report){S.cur=0;S.title="從和邱大師的數位學生聊聊開始";S.desc="回答幾題關於你的家和生活習慣，就能拿到風格概念報告和範例圖。";S.ctas=[["開始對話","#consult",1]];S.idle=1;return S;}
  if(!rv){S.cur=0;S.title="確認喜歡的風格，送設計師報價";S.desc="你的風格概念報告已經完成。確認風格後，杰初合作設計師會給你意見和初步報價。";S.ctas=[["去報告確認風格","#result",1]];return S;}
  if(rv.status==="returned"){S.cur=0;S.err=1;S.title="設計師請你調整後再送一次";S.desc=rv.returnNote||"";S.ctas=[["去報告調整","#result",1]];return S;}
  if(rv.status==="pending"||rv.status==="reviewing"){S.cur=1;S.title=rv.status==="reviewing"&&d?d.name+"設計師正在看你的需求":"已送出，等待設計師審核與報價";S.desc="送審風格「"+rv.style+"」，"+rv.submittedAt+" 送出。通常 1–3 個工作天內回覆，有回報會通知你。";S.ctas=[["看送審內容","#result",0]];return S;}
  S.d=d;var t=total(rv.rv),left=ASK_MAX-preUsed(rv);
  if(!rv.paid){S.cur=2;S.title="設計師回報了：初步報價 "+money(t);S.desc=d.name+"設計師已審核你的「"+rv.style+"」風格，報價 "+(rv.rv.valid||30)+" 天內有效。接受報價、付款後就能拿到彩色渲染圖，並和設計師約丈量。";
    S.ctas=[["看報價與付款","#result",1],[left?"問設計師（剩 "+left+" 次）":"付款前提問已用完","chat",0]];return S;}
  var bk=rv.bookOk;S.cur=bk?7:rv.bookReq?6:5;S.title=bk?"已約好現場丈量："+bk.when:rv.bookReq?"已送出丈量時間，等"+d.name+"設計師確認":"付款完成，"+d.name+"設計師接手你的案子了";
  S.desc=bk?d.name+"設計師會在約好的時間到府丈量，約 1–2 小時。有變動可以直接在對話裡告訴設計師。":rv.bookReq?"設計師確認後會通知你。有變動可以直接在對話裡告訴設計師。":"下一步：和設計師約現場丈量時間。你和數位學生聊出的需求已經交給設計師，不用再說一次。";
  S.ctas=[[rv.bookReq?"和設計師對話":"和設計師約丈量","chat",1],["看報告與彩色渲染圖","#result",0]];S.order=rv.order;return S;};
document.addEventListener("click",function(e){var g=e.target.closest("[data-rvgo]");if(!g)return;e.preventDefault();loadDz();var rv=get();
  if(/^#member/.test(location.hash)&&rv&&rv.status==="approved"&&!rv.accepted&&DN[rv.reviewer]){ASK_OPEN=true;fab();var ta=document.getElementById(rv.paid?"rvMsg":"rvAskT");if(ta)ta.focus({preventScroll:true});return;}
  try{sessionStorage.setItem("jc-chat","1");}catch(x){}location.hash="#result";});
if(/^#member/.test(location.hash)&&window.__member)setTimeout(window.__member,0);
if(window.__report){var orig=window.__report;window.__report=function(){orig.apply(this,arguments);window.__clientReview();};}



/* 設計師＋報價（兩欄）：報告頁與會員中心「付款紀錄」共用 */
function twoCol(rv,d){var r=rv.rv;
    var two='<div class="rv-two"><div style="display:flex;flex-direction:column;gap:14px">'
     +'<div class="rv-row" style="flex-wrap:nowrap"><div class="rv-av">'+esc(d.name.slice(0,1))+'</div><div><span class="rv-mute" style="font-size:12.5px">負責設計師</span><div style="font:700 19px \'Noto Serif TC\',serif">'+esc(d.name)+'</div><span class="rv-mute" style="font-size:13px">'+esc(d.firm)+'・'+d.yrs+' 年經驗・杰初合作設計師</span>'+(d.intro?'<p style="margin:6px 0 0;font-size:14px;color:#4A4540">'+esc(d.intro)+'</p>':'')+'</div></div>'
     +'<div><b>確認風格</b>　'+esc(rv.style)+'</div><div><b>設計師意見</b><p style="margin:4px 0 0;font-size:15px;line-height:1.8">'+esc(r.note)+'</p></div>'
     +(r.adjust?'<div><b>建議調整</b><p style="margin:4px 0 0;font-size:15px;line-height:1.8">'+esc(r.adjust)+'</p></div>':"")+'</div>'
     +'<div><div class="rv-row rv-sp"><b>報價</b><span class="rv-mute" style="font-size:13px">'+esc(r.at)+' 報價・'+r.valid+' 天內有效</span></div>'+quote(r)
     +'<p class="rv-mute" style="font-size:12.5px;margin-top:8px">初步報價，實際金額以現場丈量後的正式報價單為準。</p>'
     +(rv.paid?'<div class="rv-ban" style="background:#E6F3EA;color:#1C4D31;margin-top:12px"><b>你已於 '+esc(rv.paid)+' 完成付款</b>'+(rv.order?'（訂單 '+esc(rv.order.no)+'，'+money(rv.order.amt)+(rv.order.method?'，'+esc(rv.order.method):'')+'）':'')+'。'+(rv.order&&rv.order.inv?'電子發票：'+esc(rv.order.inv.type==="手機條碼"?"手機條碼 "+rv.order.inv.code:rv.order.inv.type==="公司統編"?"統編 "+rv.order.inv.code:"寄到 "+rv.order.inv.email)+'。':'')+'</div>'
 :rv.accepted?'<div class="rv-ban" style="background:#E6F3EA;color:#1C4D31;margin-top:12px"><b>你已於 '+esc(rv.accepted)+' 接受報價</b>，杰初業務會聯絡你安排現場丈量。</div>'
 :'<div class="rv-row" style="margin-top:12px">'+(SHOW_BOOK?'<button class="rv-btn g" data-rv="accept">接受報價，預約丈量</button>':'')+'<button class="rv-btn" data-rv="pay">接受報價，付款取得設計稿</button><button class="rv-btn g" data-rv="ask">有問題，問設計師'+(function(){var l=ASK_MAX-preUsed(rv);return l===ASK_MAX?'':l?'（剩 '+l+' 次）':'（提問已用完）';})()+'</button></div>')+'</div></div>';
    return two;}
/* 設計師作品：3D 效果圖 ↔ 完工實景（設計師後台「我的公開資料」上傳 d.works；沒有時用示範圖） */
var DEMO_WORKS={d1:[["living","客廳・中古屋翻新"],["dining","餐廳・收納整合"]],d2:[["bed","主臥・自然療癒"],["green","客廳・植物與木質"]],d3:[["green","客廳・大理石主牆"],["living","客廳・老屋改造"]]};
function works(d){var W=(d.works&&d.works.length)?d.works.map(function(w){return {b:w.img3d,a:w.real,t:w.title||"",ds:w.desc||""};}):(DEMO_WORKS[d.id]||DEMO_WORKS.d1).map(function(w){return {b:"img/"+w[0]+"_3d.jpg",a:"img/"+w[0]+"_real.jpg",t:w[1],demo:true};});
  var demo=W.some(function(w){return w.demo;});
  return '<div style="border-top:1px solid #E4DED4;padding-top:18px;display:flex;flex-direction:column;gap:12px"><div class="rv-row rv-sp"><h3 class="rv-h" style="font-size:19px">'+esc(d.name)+'設計師的作品：3D 效果圖 → 完工實景</h3><span class="rv-mute" style="font-size:13px">左右拖曳比較</span></div>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px">'+W.slice(0,4).map(function(w){return '<figure style="margin:0;display:grid;gap:6px"><div class="cmp"><div class="b"><img src="'+esc(w.b)+'" alt="'+esc(w.t)+' 3D 效果圖" loading="lazy"></div><div class="a"><img src="'+esc(w.a)+'" alt="'+esc(w.t)+' 完工實景" loading="lazy"></div><div class="h"></div><span class="tg l">3D 效果圖</span><span class="tg r">完工實景</span><input type="range" min="0" max="100" value="50" aria-label="拖曳比較"></div><figcaption style="font-size:14px;color:#4A4540"><b style="color:#1F1D1A">'+esc(w.t)+'</b>'+(w.ds?'<br><span style="font-size:13px;line-height:1.7">'+esc(w.ds)+'</span>':'')+'</figcaption></figure>';}).join("")+'</div>'
   +(demo?'<p class="rv-mute" style="font-size:12px">示範圖片；設計師在設計師後台「我的公開資料」上傳作品後，這裡會自動換成他的作品。</p>':'')+'</div>';}
/* 付款後：設計師已拿到屋主和邱大師數位學生聊出的需求，屋主不用重講，只補丈量前還缺的資訊 */
var HINTS=[["需求有變動","跟之前和邱大師數位學生聊的相比，有變動的是：＿＿"]];
var KNOW=[["成員","居住成員"],["房屋","屋況"],["地點坪數","地點與坪數"],["地址","詳細地址"],["建物類型","建物類型"],["權狀坪數","權狀坪數"],["室內實坪","室內實坪"],["格局","格局"],["樓層","樓層"],["座向","採光面／座向"],["陽台","陽台"],["車位","車位"],["室內高度","室內高度"],["漏水壁癌","漏水／壁癌"],["水電管線","水電管線"],["裝修規定","大樓裝修規定"],["施工居住","施工期間"],["主要困擾","主要困擾"],["生活重心","生活重心"],["預算","預算範圍"],["時程","希望入住"],["平面圖","平面圖／照片"]];
/* 屋主和邱大師數位學生聊出的需求（送審前、付款後共用） */
function needs(rv,sty){var F=(window.dbGet&&dbGet().front)||{},A=F.A||{};rv=rv||{style:sty};
  var known=KNOW.filter(function(k){return A[k[0]]&&A[k[0]].length;}).map(function(k){return '<div><span>'+k[1]+'</span><b>'+esc([].concat(A[k[0]]).join("、"))+'</b></div>';});
  var R=(window.dbGet&&dbGet().report)||{},kw=[].concat(R.keywords||[]).map(function(k){return typeof k==="string"?k:(k&&k.name)||"";}).filter(Boolean);
  if(kw.length)known.unshift('<div><span>風格關鍵字</span><b>'+esc(kw.join("、"))+'</b></div>');
  if(R.idea)known.unshift('<div><span>中心思想</span><b>'+esc(String(R.idea).replace(/^「|」$/g,""))+'</b></div>');
  known.unshift('<div><span>確認風格</span><b>'+esc(rv.style)+'</b></div>');if(F.photo)known.push('<div><span>已上傳照片</span><b>1 張</b></div>');if(rv.note)known.push('<div><span>你的備註</span><b>'+esc(rv.note)+'</b></div>');
  (rv.adj||[]).forEach(function(x){known.push('<div><span>彩色圖想調整</span><b>'+esc(x.t)+'</b></div>');});
  return known;}
function convo(){var F=(window.dbGet&&dbGet().front)||{},A=F.A||{},Qs=((window.getKB&&getKB().questions)||[]).filter(function(q){return A[q.key]&&A[q.key].length;});if(!Qs.length)return '';
  return '<details class="rv-more"><summary>看我和邱大師數位學生的對話（'+Qs.length+' 題）</summary><div class="rv-chb" style="border-radius:12px;max-height:380px">'+Qs.map(function(q){return '<div class="rv-m l"><div class="rv-av sm" style="background:#C4521F">邱</div><div><span class="bb">'+esc(q.q)+'</span></div></div><div class="rv-m r"><div><span class="bb">'+esc([].concat(A[q.key]).join("、"))+'</span></div></div>';}).join('')+(F.photo?'<div class="rv-sys">已上傳 1 張現況照片</div>':'')+'</div></details>';}
/* 付款前問設計師：最多 3 次（每則屋主訊息算 1 次）；存在 rv.msgs（pre:true），付款後的對話會接著顯示 */
var ASK_MAX=3,ASK_OPEN=false,SEEN=0;
function preUsed(rv){return ((rv&&rv.msgs)||[]).filter(function(m){return m.pre&&m.from!=="d";}).length;}
function bubbles(ms,d){return ms.map(function(m){var me=m.from!=="d";return me?'<div class="rv-m r"><div><span class="bb">'+esc(m.t).replace(/\n/g,"<br>")+'</span><span class="tm">'+esc(m.at)+'・已送出</span></div></div>'
  :'<div class="rv-m l"><div class="rv-av sm">'+esc(d.name.slice(0,1))+'</div><div><span class="bb">'+esc(m.t).replace(/\n/g,"<br>")+'</span><span class="tm">'+esc(m.at)+'</span></div></div>';}).join("");}
function preAsk(rv,d){var ms=rv.msgs||[],used=preUsed(rv),left=ASK_MAX-used,nm=esc(d.name);
  return '<div class="rv-chat" id="rvAsk"><div class="rv-chd"><div class="rv-av sm">'+esc(d.name.slice(0,1))+'</div><div><b>問'+nm+'設計師</b><span>付款前可以先問 '+ASK_MAX+' 次，設計師通常 1–3 個工作天內回覆</span></div><span class="rv-chip" style="margin-left:auto;font-size:12px;padding:3px 10px;'+(left?'color:#9A5B12;background:#FBF0E0':'color:#6B655C;background:#F2EEE8')+'">還可以問 '+left+' 次</span><button class="rv-cx" style="margin-left:4px" data-rv="askx" aria-label="關閉對話" title="關閉"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>'
   +'<div class="rv-chb" id="rvAskB">'+(ms.length?bubbles(ms,d):'<div class="rv-sys" style="color:#6B655C;background:#fff">對報價、設計費或風格有疑問，都可以先問</div>')
   +(ms.length&&ms[ms.length-1].from!=="d"?'<div class="rv-sys">已通知'+nm+'設計師，回覆後會通知你</div>':'')+'</div>'
   +(left>0?'<div class="rv-chf"><div class="rv-chi"><textarea class="rv-ta" id="rvAskT" rows="2" placeholder="例如：設計費包含幾次修改？丈量要另外收費嗎？"></textarea><button class="rv-btn" data-rv="asksend" aria-label="送出問題">送出</button></div><span class="rv-mute" style="font-size:12.5px">一次問清楚比較划算：每送出一則算 1 次，可以把幾個問題寫在同一則。</span></div>'
   :'<div class="rv-chf"><p class="rv-mute" style="font-size:13.5px;margin:0"><b style="color:#1F1D1A">付款前的 '+ASK_MAX+' 次提問已經用完。</b>接受報價付款後，就能在這裡和'+nm+'設計師不限次數討論。</p></div>')+'</div>';}
function handoff(rv,d){var nm=esc(d.name),ms=rv.msgs||[],known=needs(rv);
  return '<div style="display:flex;flex-direction:column;gap:14px">'
   +'<p class="rv-mute" style="margin:0;line-height:1.8">你喜歡的樣子，接下來由'+nm+'設計師把它變成量身打造的設計稿。你和邱大師的數位學生聊出的需求，是依邱大師的設計理念一題一題整理出來的，已經完整交給設計師，不用再說一次；丈量前補上下面幾件事，那天就能直接開始討論。</p>'
   +'<details class="rv-more" open><summary>設計師已經知道的事（'+known.length+' 項）</summary><div class="rv-sum" style="font-size:13.5px">'+known.join("")+'</div><p class="rv-mute" style="font-size:12.5px;margin-top:6px">有變動的話，點右下角的客服鈕告訴設計師就好。</p></details>'
   +'<div class="rv-ban" style="background:#F7F4EF;color:#1F1D1A;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span><b>彩色圖有想調整的地方？</b><br><span class="rv-mute" style="font-size:13.5px">跟邱大師的數位學生說，它會依邱大師的理念整理好，交給設計師。</span></span><button class="rv-btn g" data-rv="adj">跟數位學生說 →</button></div>'
   +'<div class="rv-ban" style="background:#FBF0E0;color:#1F1D1A;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span><b>和'+nm+'設計師對話、預約丈量時間</b><br><span class="rv-mute" style="font-size:13.5px">點右下角的客服鈕就能找到設計師，通常 1–3 個工作天內回覆。</span></span><span style="display:flex;flex-wrap:wrap;gap:8px">'+(rv.bookOk||rv.bookReq?'':'<button class="rv-btn" data-rv="bookpage">📅 預約丈量時間</button>')+'<button class="rv-btn'+(rv.bookOk||rv.bookReq?'':' g')+'" data-rv="ask">打開對話</button></span></div></div>';}
/* 付款後的設計師對話（右下角小視窗）：付款前的提問排在前面，接著是「已付款」分隔與設計師招呼 */
function postChat(rv,d){var nm=esc(d.name),ms=rv.msgs||[],pre=ms.filter(function(m){return m.pre;}),post=ms.filter(function(m){return !m.pre;});
  return '<div class="rv-chat"><div class="rv-chd"><div class="rv-av sm">'+esc(d.name.slice(0,1))+'</div><div><b>和'+nm+'設計師的對話</b><span>通常 1–3 個工作天內回覆，回覆後會通知你</span></div><button class="rv-cx" data-rv="askx" aria-label="關閉對話" title="關閉"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>'
   +'<div class="rv-chb" id="rvChat">'
   +bubbles(pre,d)+(pre.length?'<div class="rv-sys" style="color:#6B655C;background:#fff">'+esc(rv.paid)+'・已付款，'+nm+'設計師接手</div>':'')
   +'<div class="rv-m l"><div class="rv-av sm">'+esc(d.name.slice(0,1))+'</div><div><span class="bb">你好，我是'+nm+'。你和邱大師數位學生聊的需求、確認的風格和彩色圖我都看過了。丈量前想先跟你約時間，有任何想法或問題也可以直接在這裡問我。</span><span class="tm">'+esc(rv.paid)+'・自動訊息</span></div></div>'
   +bubbles(post,d)
   +(post.length&&post[post.length-1].from!=="d"?'<div class="rv-sys">已通知'+nm+'設計師，回覆後會通知你</div>':'')
   +'</div>'
   +'<div class="rv-chf"><div class="rv-row" style="gap:6px">'+HINTS.map(function(h,k){return '<button class="rv-qk" data-rvh="'+k+'">'+h[0]+'</button>';}).join("")+'<button class="rv-qk" data-rv="book">📅 預約丈量時間</button></div>'
   +'<div id="rvNeed" style="display:none;flex-direction:column;gap:8px;background:#FBF0E0;border-radius:10px;padding:10px 12px;font-size:13.5px;line-height:1.7"><b style="font-size:14px">約丈量前，請先補上這幾項</b><span id="rvNeedL"></span><span class="rv-mute" style="font-size:12.5px">設計師要知道地址、樓層、格局和大樓裝修規定，才能安排丈量。</span><div class="rv-row" style="gap:8px"><button class="rv-btn" data-rv="needgo" style="min-height:38px;padding:0 14px">去補充 ›</button><button class="rv-lnk" data-rv="needx">取消</button></div></div>'
   +'<div id="rvPick" style="display:none;flex-direction:column;gap:8px;background:#F7F4EF;border-radius:10px;padding:10px 12px"><b style="font-size:14px">選一個方便丈量的時間</b><div class="rv-row" style="gap:8px"><input type="datetime-local" id="rvWhen" step="1800" style="height:40px;flex:1;min-width:0;border:1px solid #CFC7BA;border-radius:8px;padding:0 8px;font:inherit;font-size:16px;background:#fff"><button class="rv-btn" data-rv="when" style="min-height:40px;padding:0 14px">帶入訊息</button><button class="rv-lnk" data-rv="whenx">取消</button></div><span class="rv-mute" style="font-size:12px">丈量約 1–2 小時，設計師會再跟你確認。</span></div>'
   +'<div class="rv-chi"><textarea class="rv-ta" id="rvMsg" rows="2" placeholder="輸入訊息，例如：小孩的房間想改成可以放上下舖。"></textarea><button class="rv-btn" data-rv="msg" aria-label="傳送訊息">傳送</button></div></div></div>';}
/* ================= 設計師工作台：屋主諮詢裡的審核與報價 ================= */
var who=function(){try{return localStorage.getItem("jc-rv-who")||"d1";}catch(e){return "d1";}};
function readEdit(rv){var b=document.getElementById("stReview"),r={note:b.querySelector("#rvRn").value.trim(),adjust:b.querySelector("#rvRa").value.trim(),valid:Math.max(1,+b.querySelector("#rvRv").value||30),items:[]};
  b.querySelectorAll(".rv-qi[data-i]").forEach(function(row){var o={};row.querySelectorAll("[data-k]").forEach(function(i){o[i.dataset.k]=i.type==="number"?(+i.value||0):i.value.trim();});r.items.push(o);});
  rv.edit=r;return r;}
window.__studioReview=function(){var box=document.getElementById("stReview");if(!box)return;loadDz();var rv=get(),me=who(),h;
  var sel='<label class="rv-row" style="gap:8px;font-size:14px">登入設計師（示範）<select id="rvWho" style="border:1px solid #CFC7BA;border-radius:8px;padding:6px 8px;font:inherit">'+DESIGNERS.map(function(d){return '<option value="'+d.id+'"'+(d.id===me?" selected":"")+'>'+d.name+'・'+d.firm+'</option>';}).join("")+'</select></label>';
  h='<div class="rv-card" style="margin-top:18px"><div class="rv-row rv-sp"><h3 class="rv-h">風格審核與報價</h3>'+(rv?chip(rv.status):"")+'</div>'+sel;
  if(!rv){box.innerHTML=h+'<p class="rv-mute">屋主還沒在報告頁的範例圖確認風格送審。送出後會出現在這裡。</p></div>';return;}
  var ppl=(window.dbGet&&dbGet().member)||{};
  h+='<p style="margin:0;font-size:15px">屋主 <b>'+esc(ppl.name||"")+'</b> 確認的風格：<b>'+esc(rv.style)+'</b>・'+esc(rv.submittedAt)+' 送出'+(rv.note?'<br><span class="rv-mute">屋主補充：'+esc(rv.note)+'</span>':"")+'</p>';
  if(rv.status==="pending")h+='<div class="rv-row"><button class="rv-btn" data-rv="start">開始審核</button><span class="rv-mute">屋主前台會顯示「等待報價中・設計師審核中」。</span></div>';
  else if(rv.status==="returned")h+='<div class="rv-ban" style="background:#F9E7E3;color:#6D2419">已退回屋主：'+esc(rv.returnNote)+'</div><p class="rv-mute">屋主調整後重新送審，會再回到這裡。</p>';
  else if(rv.status==="approved"){var r=rv.rv;h+='<div class="rv-ban" style="background:#E6F3EA;color:#1C4D31"><b>'+esc(DN[rv.reviewer].name)+' 已審核通過，屋主前台已顯示設計師與報價</b>　'+esc(r.at)+'</div><div><b>審核意見</b><p class="rv-mute" style="margin-top:4px">'+esc(r.note)+'</p></div>'+quote(r)
    +(rv.reviewer===me?'<div class="rv-row"><button class="rv-btn d" data-rv="revoke">撤回並重新報價</button><span class="rv-mute">撤回後屋主前台回到「等待報價中」。</span></div>':"");}
  else if(rv.reviewer!==me)h+='<div class="rv-ban" style="background:#FBF0E0;color:#5D380B">此案由 <b>'+esc(DN[rv.reviewer].name)+'</b> 審核中，只有審核人能通過或退回。</div>';
  else{var e=rv.edit||{note:"",adjust:"",valid:30,items:[{n:"室內設計費",q:30,u:"坪",p:6000},{n:"工程預估",q:1,u:"式",p:0}]};
    h+='<div class="rv-ban" style="background:#FBF0E0;color:#5D380B">審核人：<b>'+esc(DN[me].name)+'</b>。按「審核通過」後，屋主前台才會顯示你的姓名與以下報價。</div>'
     +'<label style="display:grid;gap:6px;font-size:14px;font-weight:700">審核意見（屋主看得到）<textarea class="rv-ta" id="rvRn" placeholder="這個風格放在屋主的房子可不可行、要注意什麼">'+esc(e.note)+'</textarea></label>'
     +'<label style="display:grid;gap:6px;font-size:14px;font-weight:700">建議調整（選填）<textarea class="rv-ta" id="rvRa" style="min-height:52px">'+esc(e.adjust)+'</textarea></label>'
     +'<div style="display:grid;gap:8px"><b style="font-size:14px">報價</b><div class="rv-qi h"><span>項目</span><span>單價</span><span>數量</span><span>單位</span><span style="text-align:right">小計</span><span></span></div>'
     +e.items.map(function(i,k){return '<div class="rv-qi" data-i="'+k+'"><input class="nm" data-k="n" value="'+esc(i.n)+'" aria-label="項目"><input type="number" min="0" data-k="p" value="'+esc(i.p)+'" aria-label="單價"><input type="number" min="0" data-k="q" value="'+esc(i.q)+'" aria-label="數量"><input data-k="u" value="'+esc(i.u)+'" aria-label="單位"><span class="s">'+money(i.q*i.p)+'</span><button class="rv-x" data-rvdel="'+k+'" aria-label="刪除">×</button></div>';}).join("")
     +'<div class="rv-row rv-sp"><button class="rv-btn g" data-rv="add" style="min-height:36px">＋ 新增項目</button><b>合計 <span id="rvTot">'+money(total(e))+'</span></b></div></div>'
     +'<label style="display:grid;gap:6px;font-size:14px;font-weight:700;max-width:200px">報價有效天數<input type="number" id="rvRv" min="1" value="'+esc(e.valid)+'" style="border:1px solid #CFC7BA;border-radius:8px;padding:8px;font:inherit"></label>'
     +'<div class="rv-row"><button class="rv-btn" data-rv="approve">審核通過，公開到屋主前台</button><button class="rv-btn d" data-rv="return">退回屋主修改</button></div>';}
  box.innerHTML=h+logs(rv)+'</div>';};

/* ================= 事件 ================= */
function openPick(){var pk=document.getElementById("rvPick");if(!pk)return;var H=window.__homeFill&&window.__homeFill(),nd=document.getElementById("rvNeed");
  if(H&&H.miss.length&&nd){nd.style.display="flex";document.getElementById("rvNeedL").textContent=H.miss.join("、");pk.style.display="none";return;}if(nd)nd.style.display="none";pk.style.display="flex";var w=document.getElementById("rvWhen"),d=new Date(),pad=function(n){return String(n).padStart(2,"0");};d.setDate(d.getDate()+1);d.setHours(19,0,0,0);var f=function(x){return x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate())+"T"+pad(x.getHours())+":"+pad(x.getMinutes());};var n=new Date();w.min=f(n);if(!w.value)w.value=f(d);w.focus();}
document.addEventListener("click",function(e){var hb=e.target.closest("[data-rvh]");if(hb&&HINTS[+hb.dataset.rvh][0]==="方便丈量的時間"){openPick();return;}if(hb){var mb=document.getElementById("rvMsg");if(mb){var h=HINTS[+hb.dataset.rvh][1];mb.value=(mb.value?mb.value.replace(/\s+$/,"")+"\n":"")+h;mb.focus();var i=mb.value.lastIndexOf("＿＿");if(i>=0)mb.setSelectionRange(i,i+2);}return;}
  var t=e.target.closest("[data-rv],[data-rvdel]");if(!t)return;var a=t.dataset.rv,rv=get(),r;
  if(a==="submit"){var sty=styleOf();if(!sty)return;var n=document.getElementById("rvNote");
    rv={status:"pending",style:sty,note:n?n.value.trim():"",submittedAt:now(),log:(rv&&rv.log)||[]};logIt(rv,"屋主確認「"+sty+"」風格並送審");put(rv);window.__clientReview();toast("已送交設計師，等待報價中。");return;}
  if(a==="accept"){if(!rv||rv.status!=="approved")return;rv.accepted=now();logIt(rv,"屋主接受報價");put(rv);window.__clientReview();toast("已接受報價，杰初業務會聯絡你安排丈量。");return;}
  if(a==="msg"){if(!rv||!rv.paid)return;var mb=document.getElementById("rvMsg"),tx=mb?mb.value.trim():"";if(!tx){toast("先寫幾句想跟設計師說的話，或點上面的提示帶入。");if(mb)mb.focus();return;}
    rv.msgs=rv.msgs||[];rv.msgs.push({at:now(),t:tx});if(tx.indexOf("想預約現場丈量")>=0)rv.bookReq=now();logIt(rv,"屋主傳訊息給設計師："+tx.slice(0,30));put(rv);mb.value="";window.__clientReview();var cb=document.getElementById("rvChat");if(cb)cb.scrollTop=cb.scrollHeight;toast("已傳給設計師，回覆後會通知你。");return;}
  if(a==="adj"){try{sessionStorage.setItem("jc-adj","1");}catch(x){}location.hash="#consult";return;}
  if(a==="book"){if(!rv||!rv.paid)return;openPick();return;}
  /* 報告頁上的「預約丈量時間」：打開對話面板並直接進到選時間（資料不齊時先列出要補的項目） */
  if(a==="bookpage"){if(!rv||!rv.paid)return;ASK_OPEN=true;fab();openPick();return;}
  if(a==="needx"){var nd0=document.getElementById("rvNeed");if(nd0)nd0.style.display="none";return;}
  if(a==="needgo"){ASK_OPEN=false;fab();location.hash="#member-account-house";return;}
  if(a==="whenx"){var pk0=document.getElementById("rvPick");if(pk0)pk0.style.display="none";return;}
  if(a==="when"){var w=document.getElementById("rvWhen"),v=w&&w.value;if(!v){toast("先選日期和時間。");if(w)w.focus();return;}
    var dt=new Date(v),pad=function(n){return String(n).padStart(2,"0");},txt=dt.getFullYear()+"/"+pad(dt.getMonth()+1)+"/"+pad(dt.getDate())+" "+pad(dt.getHours())+":"+pad(dt.getMinutes());
    var mb2=document.getElementById("rvMsg");if(mb2){var line="想預約現場丈量，方便的時間是："+txt;mb2.value=(mb2.value.replace(/\s+$/,"")?mb2.value.replace(/\s+$/,"")+"\n":"")+line;mb2.focus();}
    document.getElementById("rvPick").style.display="none";toast("已帶入時間，按「傳送」送給設計師。");return;}
  if(a==="pay"){if(!rv||rv.status!=="approved")return;payOpen(rv);return;}
  if(a==="ask"){if(!rv||rv.status!=="approved")return;ASK_OPEN=true;fab();var ta=document.getElementById(rv.paid?"rvMsg":"rvAskT");if(ta)ta.focus({preventScroll:true});return;}
  if(a==="askx"){ASK_OPEN=false;fab();var fb=document.querySelector(".rv-fb");if(fb)fb.focus({preventScroll:true});return;}
  if(a==="asksend"){if(!rv||rv.status!=="approved"||rv.paid)return;if(preUsed(rv)>=ASK_MAX){toast("付款前的 "+ASK_MAX+" 次提問已經用完。");return;}var at=document.getElementById("rvAskT"),q=at?at.value.trim():"";if(!q){toast("先寫下想問設計師的問題。");if(at)at.focus();return;}
    rv.msgs=rv.msgs||[];rv.msgs.push({at:now(),t:q,pre:true});var lf=ASK_MAX-preUsed(rv);logIt(rv,"屋主付款前提問（第 "+(ASK_MAX-lf)+" 次）："+q.slice(0,30));put(rv);at.value="";window.__clientReview();toast(lf?"已送給設計師，還可以問 "+lf+" 次。":"已送給設計師。付款前的提問次數已用完。");return;}
  if(a==="note"){if(!rv)return;var n2=document.getElementById("rvNote2");rv.note=n2?n2.value.trim():"";logIt(rv,"屋主更新給設計師的備註");put(rv);window.__clientReview();toast("已更新備註，設計師會看到。");return;}
  if(a==="cancel"){if(!rv||rv.status!=="pending")return;put(null);window.__clientReview();toast("已取消送審，可以重新選擇風格。");return;}
  if(!rv)return;
  if(a==="start"){rv.status="reviewing";rv.reviewer=who();logIt(rv,DN[rv.reviewer].name+" 接案，開始審核");}
  else if(a==="add"){readEdit(rv).items.push({n:"",q:1,u:"式",p:0});}
  else if(t.dataset.rvdel!=null){readEdit(rv).items.splice(+t.dataset.rvdel,1);}
  else if(a==="approve"){r=readEdit(rv);r.items=r.items.filter(function(i){return i.n&&i.q*i.p>0;});
    if(!r.note){put(rv);toast("請填寫審核意見。");return;}if(!total(r)){put(rv);toast("請至少填一個有金額的報價項目。");return;}
    r.at=now();rv.rv=r;delete rv.edit;rv.status="approved";logIt(rv,DN[rv.reviewer].name+" 審核通過，公開報價 "+money(total(r)));toast("已公開到屋主前台。");}
  else if(a==="return"){r=readEdit(rv);var why=prompt("退回原因（屋主會看到）",r.adjust||"");if(why==null){put(rv);return;}why=why.trim();if(!why){toast("請填寫退回原因。");return;}
    rv.returnNote=why;rv.status="returned";logIt(rv,DN[rv.reviewer].name+" 退回屋主："+why);toast("已退回屋主。");}
  else if(a==="revoke"){if(!confirm("撤回後屋主前台會回到「等待報價中」，確定？"))return;rv.edit=rv.rv;delete rv.rv;rv.status="reviewing";logIt(rv,DN[rv.reviewer].name+" 撤回報價，重新審核");}
  put(rv);window.__studioReview();window.__clientReview();});
document.addEventListener("input",function(e){if(!e.target.closest(".rv-qi"))return;var rv=get(),r=readEdit(rv);
  document.querySelectorAll("#stReview .rv-qi[data-i]").forEach(function(row,k){row.querySelector(".s").textContent=money(r.items[k].q*r.items[k].p);});document.getElementById("rvTot").textContent=money(total(r));});
document.addEventListener("change",function(e){if(e.target.id==="rvWho"){try{localStorage.setItem("jc-rv-who",e.target.value);}catch(x){}window.__studioReview();}});

/* ================= 付款頁（示範）：一律回傳成功 =================
   正式版：後端建立訂單 → 導到藍新金流付款頁 → Notify 驗簽、金額、訂單號 → 標記已付款並開通彩色渲染。 */
var PAYM=[["card","信用卡","一次付清"],["atm","ATM 轉帳","取得虛擬帳號"],["cvs","超商代碼","7 天內至超商繳費"]];
css.textContent+=".rv-pm{position:fixed;inset:0;z-index:120;background:rgba(31,29,26,.5);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Noto Sans TC',sans-serif}.rv-pb{background:#fff;border-radius:18px;width:min(480px,100%);max-height:92vh;overflow:auto;padding:26px;display:flex;flex-direction:column;gap:16px;color:#1F1D1A}"
 +".rv-ph{display:flex;align-items:center;justify-content:space-between;gap:10px}.rv-ph small{font-size:12px;color:#6B655C;display:flex;align-items:center;gap:6px}.rv-sum{background:#F7F4EF;border-radius:12px;padding:14px 16px;display:grid;gap:6px;font-size:14px}.rv-sum div{display:flex;justify-content:space-between;gap:10px}.rv-sum div b{text-align:right}.rv-sum .t{border-top:1px solid #E4DED4;padding-top:8px;margin-top:2px;font-weight:700;font-size:18px}"
 +".rv-pms{display:grid;gap:8px}.rv-pms label{display:flex;align-items:center;gap:10px;border:1px solid #CFC7BA;border-radius:10px;padding:12px 14px;cursor:pointer;font-size:15px}.rv-pms label:has(input:checked){border-color:#C4521F;background:#FBF1EA}.rv-pms small{margin-left:auto;color:#6B655C;font-size:12.5px}.rv-pms input{accent-color:#C4521F;width:18px;height:18px}"
 +".rv-inv{display:grid;gap:10px}.rv-inv .seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.rv-inv .seg label{display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid #CFC7BA;border-radius:10px;padding:10px 6px;font-size:14px;cursor:pointer;text-align:center}.rv-inv .seg label:has(input:checked){border-color:#C4521F;background:#FBF1EA;font-weight:700}.rv-inv .seg input{position:absolute;opacity:0;pointer-events:none}.rv-inv .f{display:flex;flex-direction:column;gap:6px;font-size:14px}.rv-inv .f input{height:44px;border:1px solid #CFC7BA;border-radius:8px;padding:0 12px;font:inherit;font-size:16px}.rv-inv [hidden]{display:none!important}.rv-perr{color:#A23B2C;font-size:14px;min-height:1em}"
 +".rv-chat{border:1px solid #E4DED4;border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column}.rv-chd{display:flex;gap:10px;align-items:center;padding:12px 16px;border-bottom:1px solid #EFEAE2;background:#FBFAF7}.rv-chd b{display:block;font-size:15px}.rv-chd span{font-size:12.5px;color:#6B655C}.rv-av.sm{width:34px;height:34px;font-size:14px;flex:none}.rv-chb{display:flex;flex-direction:column;gap:12px;padding:16px;max-height:420px;overflow:auto;background:#F7F4EF}.rv-m{display:flex;gap:8px;max-width:82%}.rv-m>div:last-child{display:flex;flex-direction:column;gap:3px}.rv-m .bb{padding:10px 14px;font-size:14.5px;line-height:1.7;word-break:break-word}.rv-m .tm{font-size:11.5px;color:#9A938A}.rv-m.l{align-self:flex-start}.rv-m.l .bb{background:#fff;border:1px solid #E4DED4;border-radius:4px 14px 14px 14px;color:#1F1D1A}.rv-m.r{align-self:flex-end}.rv-m.r>div{align-items:flex-end}.rv-m.r .bb{background:#1F1D1A;color:#F7F4EF;border-radius:14px 4px 14px 14px}.rv-sys{align-self:center;font-size:12px;color:#2F7A4F;background:#E6F3EA;padding:4px 12px;border-radius:999px}.rv-chf{display:flex;flex-direction:column;gap:10px;padding:12px 16px;border-top:1px solid #EFEAE2}.rv-qk{min-height:34px;padding:0 12px;border-radius:999px;border:1px solid #CFC7BA;background:#fff;font:inherit;font-size:13px;color:#4A4540;cursor:pointer}.rv-qk:hover{background:#F7F4EF}.rv-chi{display:flex;gap:8px;align-items:flex-end}.rv-chi .rv-ta{min-height:48px;flex:1;margin:0}.rv-chi .rv-btn{min-height:48px;flex:none}"
 +".rv-ok{width:64px;height:64px;border-radius:50%;background:#E6F3EA;color:#2F7A4F;display:grid;place-items:center;font-size:32px;margin:6px auto 0}.rv-ctr{text-align:center}.rv-big{width:100%;min-height:50px;font-size:16px}";
function payOpen(rv){var d=DN[rv.reviewer]||{name:""},r=rv.rv,amt=total(r),box=document.createElement("div");box.className="rv-pm";box.id="rvPay";
  box.innerHTML='<div class="rv-pb" role="dialog" aria-modal="true" aria-labelledby="rvPt"><div class="rv-ph"><h3 class="rv-h" id="rvPt">確認付款</h3><small>🔒 安全付款・示範</small></div>'
   +'<div class="rv-sum"><div><span>設計師</span><b>'+esc(d.name)+'</b></div><div><span>風格</span><b>'+esc(rv.style)+'</b></div>'+r.items.map(function(i){return '<div><span>'+esc(i.n)+'　'+esc(i.q)+' '+esc(i.u)+'</span><span>'+money(i.q*i.p)+'</span></div>';}).join("")+'<div class="t"><span>應付金額</span><span>'+money(amt)+'</span></div></div>'
   +'<div><b style="font-size:15px">付款方式</b><div class="rv-pms" style="margin-top:8px">'+PAYM.map(function(m,k){return '<label><input type="radio" name="rvPm" value="'+m[0]+'"'+(k?'':' checked')+'>'+m[1]+'<small>'+m[2]+'</small></label>';}).join("")+'</div></div>'
   +invBlock()
   +'<span class="rv-perr" id="rvPerr" role="alert"></span>'
   +'<p class="rv-mute" style="font-size:13px">示範版不會實際扣款，也不需要輸入卡號，按下付款一律成功。正式版會前往藍新金流付款頁完成付款。</p>'
   +'<div class="rv-row" style="justify-content:flex-end"><button class="rv-btn g" data-pay="close">取消</button><button class="rv-btn" data-pay="go">確認付款 '+money(amt)+'</button></div></div>';
  document.body.appendChild(box);box.querySelector('[data-pay="go"]').focus();}

/* 電子發票：付款前選擇（手機條碼載具／寄到 Email／公司統編），預設帶入會員中心的發票設定 */
var INVT=[["mobile","手機條碼"],["email","寄到 Email"],["biz","公司統編"]];
function invBlock(){var m=(window.dbShared&&dbShared().member)||{},v=m.inv||{},t=v.type==="公司統編"?"biz":v.type==="手機條碼"&&v.code?"mobile":"email";
  return '<div class="rv-inv"><b style="font-size:15px">電子發票</b><div class="seg">'+INVT.map(function(x){return '<label><input type="radio" name="rvInv" value="'+x[0]+'"'+(x[0]===t?' checked':'')+'>'+x[1]+'</label>';}).join("")+'</div>'
   +'<label class="f" data-inv="mobile"'+(t==="mobile"?'':' hidden')+'>手機條碼載具<input id="rvInvM" value="'+esc(v.type==="手機條碼"?v.code||"":"")+'" placeholder="/ABC1234" autocapitalize="characters"></label>'
   +'<label class="f" data-inv="email"'+(t==="email"?'':' hidden')+'>寄送 Email<input id="rvInvE" type="email" value="'+esc(m.email||"")+'" placeholder="name@example.com"></label>'
   +'<div data-inv="biz" style="display:grid;gap:10px"'+(t==="biz"?'':' hidden')+'><label class="f">統一編號<input id="rvInvB" inputmode="numeric" maxlength="8" value="'+esc(v.type==="公司統編"?v.code||"":"")+'" placeholder="8 碼數字"></label><label class="f">公司抬頭<input id="rvInvT" value="'+esc(v.title||"")+'" placeholder="例如：杰初美學科技股份有限公司"></label><label class="f">發票寄送 Email<input id="rvInvBE" type="email" value="'+esc(m.email||"")+'" placeholder="name@example.com"></label></div>'
   +'<label style="display:flex;gap:8px;align-items:center;font-size:13.5px;color:#4A4540"><input type="checkbox" id="rvInvSave" checked style="width:16px;height:16px;accent-color:#C4521F">記住這次的發票設定</label></div>';}
function invRead(bx){var t=(bx.querySelector('input[name="rvInv"]:checked')||{}).value,v=function(id){var e=bx.querySelector("#"+id);return e?e.value.trim():"";},em=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(t==="mobile"){var c=v("rvInvM").toUpperCase();if(!/^\/[0-9A-Z.+\-]{7}$/.test(c))return {err:"手機條碼是「/」開頭共 8 碼，例如 /ABC1234。",f:"rvInvM"};return {type:"手機條碼",code:c,show:"手機條碼載具 "+c};}
  if(t==="email"){var e=v("rvInvE");if(!em.test(e))return {err:"請填寫收發票的 Email。",f:"rvInvE"};return {type:"Email",email:e,show:"電子發票寄到 "+e};}
  var b=v("rvInvB"),ti=v("rvInvT"),be=v("rvInvBE");if(!/^\d{8}$/.test(b))return {err:"統一編號是 8 碼數字。",f:"rvInvB"};if(!ti)return {err:"請填寫公司抬頭。",f:"rvInvT"};if(!em.test(be))return {err:"請填寫發票寄送 Email。",f:"rvInvBE"};
  return {type:"公司統編",code:b,title:ti,email:be,show:"公司統編 "+b+"（"+ti+"）・寄到 "+be};}
document.addEventListener("change",function(e){if(e.target.name!=="rvInv")return;var bx=document.getElementById("rvPay");if(!bx)return;bx.querySelectorAll("[data-inv]").forEach(function(x){x.hidden=x.dataset.inv!==e.target.value;});var f=bx.querySelector('[data-inv="'+e.target.value+'"] input');if(f)f.focus();});
function payClose(){var b=document.getElementById("rvPay");if(b)b.remove();}
document.addEventListener("click",function(e){var t=e.target.closest("[data-pay]");var bx=document.getElementById("rvPay");if(!bx)return;if(!t){if(e.target===bx)payClose();return;}var a=t.dataset.pay,rv=get();
  if(a==="close"){payClose();return;}
  if(a==="go"){if(!rv||rv.status!=="approved"){payClose();return;}var iv=invRead(bx);if(iv.err){var pe=bx.querySelector("#rvPerr");pe.textContent=iv.err;var ff=bx.querySelector("#"+iv.f);if(ff)ff.focus();return;}
    if(bx.querySelector("#rvInvSave")&&bx.querySelector("#rvInvSave").checked&&window.dbShared){var dd=dbShared(),mm=dd.member;if(mm){mm.inv=iv.type==="手機條碼"?{type:"手機條碼",code:iv.code}:iv.type==="公司統編"?{type:"公司統編",code:iv.code,title:iv.title}:(mm.inv||{type:"手機條碼",code:""});if(iv.email&&!mm.email)mm.email=iv.email;try{localStorage.setItem(window.STORE,JSON.stringify(dd));}catch(x){}}}
    var pm=(bx.querySelector('input[name="rvPm"]:checked')||{}).value||"card",pn=PAYM.filter(function(m){return m[0]===pm;})[0][1],amt=total(rv.rv);
    bx.querySelector(".rv-pb").innerHTML='<div class="rv-ctr" style="padding:30px 0"><div class="rv-ring" style="margin:0 auto 14px" aria-hidden="true"></div><h3 class="rv-h">付款處理中…</h3><p class="rv-mute">請不要關閉視窗</p></div>';
    setTimeout(function(){var no="JC"+new Date().toISOString().slice(2,10).replace(/-/g,"")+String(Math.floor(Math.random()*9000)+1000);
      rv.paid=now();rv.order={no:no,amt:amt,method:pn,at:rv.paid,inv:{type:iv.type,code:iv.code||"",title:iv.title||"",email:iv.email||""}};logIt(rv,"屋主付款成功（示範）："+no+"・"+pn+"・"+money(amt));put(rv);
      var rp=window.dbGet&&dbGet().report;if(rp&&rp.renders&&rp.renders.length){rp.fresh=true;rp.gen=rp.renders.length;window.dbSet({report:rp});}
      bx.querySelector(".rv-pb").innerHTML='<div class="rv-ok" aria-hidden="true">✓</div><div class="rv-ctr"><h3 class="rv-h">付款成功</h3><p class="rv-mute" style="margin-top:6px">設計師會開始為你準備設計稿，杰初也會聯絡你安排現場丈量。</p></div>'
       +'<div class="rv-sum"><div><span>訂單編號</span><b>'+no+'</b></div><div><span>付款方式</span><b>'+pn+'</b></div><div><span>付款時間</span><b>'+esc(rv.paid)+'</b></div><div><span>電子發票</span><b style="text-align:right">'+esc(iv.show)+'</b></div><div class="t"><span>已付金額</span><span>'+money(amt)+'</span></div></div>'
       +'<button class="rv-btn rv-big" data-pay="done">看我家的彩色渲染圖</button>';bx.querySelector('[data-pay="done"]').focus();},1400);return;}
  if(a==="done"){payClose();if(window.__report)window.__report();else window.__clientReview();var g=document.getElementById("rRenders");if(g)g.scrollIntoView({behavior:"smooth",block:"start"});}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&document.getElementById("rvPay")&&!document.querySelector("#rvPay .rv-ring"))payClose();});
addEventListener("storage",function(e){if(e.key===window.STORE){window.__clientReview();window.__studioReview();}});
window.__clientReview();window.__studioReview();
})();

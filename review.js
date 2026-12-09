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
 +".rv-btn{min-height:46px;padding:0 20px;border-radius:10px;border:0;background:#C4521F;color:#fff;font:inherit;font-weight:700;cursor:pointer}.rv-btn.g{background:#fff;color:#1F1D1A;border:1px solid #CFC7BA}.rv-btn.d{background:#fff;color:#A23B2C;border:1px solid #E5C2BB}"
 +".rv-ta{width:100%;min-height:70px;border:1px solid #CFC7BA;border-radius:10px;padding:10px 12px;font:inherit;font-size:14px;box-sizing:border-box;resize:vertical}"
 +".rv-lock{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.rv-lock div{border:1px dashed #CFC7BA;border-radius:12px;padding:14px;color:#6B655C;font-size:14px}.rv-lock b{display:block;color:#1F1D1A}"
 +".rv-wait{display:flex;gap:16px;align-items:center}.rv-ring{width:40px;height:40px;flex:none;border-radius:50%;border:4px solid #F2EEE8;border-top-color:#C4521F;animation:rvsp 1.2s linear infinite}@keyframes rvsp{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.rv-ring{animation:none}}"
 +".rv-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:18px}"
 +".rv-av{width:54px;height:54px;flex:none;border-radius:50%;background:#1F1D1A;color:#F7F4EF;display:grid;place-items:center;font:700 22px 'Noto Serif TC',serif}"
 +".rv-q{width:100%;border-collapse:collapse;font-size:14.5px}.rv-q td,.rv-q th{padding:9px 6px;border-bottom:1px solid #E4DED4;text-align:left;vertical-align:top}.rv-q .n{text-align:right;white-space:nowrap}.rv-q tfoot td{font-weight:700;font-size:17px;border-bottom:0}"
 +".rv-ban{border-radius:12px;padding:12px 16px;font-size:14.5px}"
 +".rv-qi{display:grid;grid-template-columns:minmax(0,2fr) 110px 70px 70px 120px 30px;gap:8px;align-items:center}.rv-qi input{width:100%;box-sizing:border-box;border:1px solid #CFC7BA;border-radius:8px;padding:8px;font:inherit;font-size:14px}.rv-qi .s{text-align:right;font-weight:700;font-size:14px}.rv-qi.h{font-size:12px;color:#6B655C;font-weight:700}"
 +".rv-x{border:0;background:none;font-size:18px;color:#6B655C;cursor:pointer}.rv-log{font-size:12.5px;color:#6B655C;display:grid;gap:2px;border-left:2px solid #E4DED4;padding-left:10px}"
 +"#rReview:empty,#stReview:empty{display:none}"
 +"@media(max-width:760px){.rv-two,.rv-lock{grid-template-columns:minmax(0,1fr)}.rv-qi{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 30px}.rv-qi .nm,.rv-qi .s{grid-column:1/3}.rv-qi .s{text-align:left}.rv-qi.h{display:none}}";
document.head.appendChild(css);

function quote(r){return '<table class="rv-q"><thead><tr><th>項目</th><th class="n">數量</th><th class="n">小計</th></tr></thead><tbody>'+r.items.map(function(i){return '<tr><td>'+esc(i.n)+'<div class="rv-mute" style="font-size:12.5px">'+money(i.p)+' / '+esc(i.u)+'</div></td><td class="n">'+esc(i.q)+' '+esc(i.u)+'</td><td class="n">'+money(i.q*i.p)+'</td></tr>';}).join("")+'</tbody><tfoot><tr><td colspan="2">合計（未稅）</td><td class="n">'+money(total(r))+'</td></tr></tfoot></table>';}
function logs(rv){return rv.log&&rv.log.length?'<div class="rv-log">'+rv.log.slice().reverse().map(function(l){return '<span>'+esc(l.at)+'　'+esc(l.t)+'</span>';}).join("")+'</div>':"";}

/* ================= 屋主前台：範例圖下方 ================= */
window.__clientReview=function(){var box=document.getElementById("rReview");if(!box)return;loadDz();
  var sty=styleOf(),rv=get(),h="";if(!sty){box.innerHTML="";return;}
  if(!rv||rv.status==="returned"){
    h='<div class="rv-card">'+(rv?'<div class="rv-ban" style="background:#F9E7E3;color:#6D2419"><b>設計師 '+esc(DN[rv.reviewer]?DN[rv.reviewer].name:"")+' 請你調整後再送一次</b><br>'+esc(rv.returnNote)+'</div>':"")
     +'<div class="rv-row rv-sp"><h3 class="rv-h">喜歡這組範例圖的方向嗎？</h3></div>'
     +'<p class="rv-mute">確認「<b style="color:#1F1D1A">'+esc(sty)+'</b>」風格後，會送交杰初合作設計師審核並報價。設計師審核通過後，這裡會顯示負責設計師與報價。</p>'
     +'<textarea class="rv-ta" id="rvNote" placeholder="想讓設計師知道的事（選填），例如：長輩偶爾來住、想保留舊餐桌">'+esc(rv?rv.note:"")+'</textarea>'
     +'<div class="rv-row"><button class="rv-btn" data-rv="submit">確認「'+esc(sty)+'」風格，送設計師報價</button><span class="rv-mute">想換風格，可以先回去跟 AI 大師多聊幾題。</span></div></div>';
  }else if(rv.status==="pending"||rv.status==="reviewing"){
    h='<div class="rv-card"><div class="rv-row rv-sp"><div class="rv-wait"><div class="rv-ring" aria-hidden="true"></div><div><h3 class="rv-h">等待報價中</h3><p class="rv-mute">'+(rv.status==="reviewing"?"設計師正在審核你的「"+esc(rv.style)+"」方向":"已送出「"+esc(rv.style)+"」，等待設計師審核")+'・'+esc(rv.submittedAt)+' 送出</p></div></div>'+chip(rv.status)+'</div>'
     +'<div class="rv-lock"><div><b>負責設計師</b>設計師審核通過後顯示</div><div><b>報價</b>設計師審核通過後顯示</div></div>'
     +'<p class="rv-mute" style="font-size:13px">審核通過後會用 LINE 通知你。</p></div>';
  }else{var r=rv.rv,d=DN[rv.reviewer];
    h='<div class="rv-card"><div class="rv-row rv-sp"><h3 class="rv-h">設計師審核結果與報價</h3>'+chip("approved")+'</div>'
     +'<div class="rv-two"><div style="display:flex;flex-direction:column;gap:14px">'
     +'<div class="rv-row" style="flex-wrap:nowrap"><div class="rv-av">'+esc(d.name.slice(0,1))+'</div><div><span class="rv-mute" style="font-size:12.5px">負責設計師</span><div style="font:700 19px \'Noto Serif TC\',serif">'+esc(d.name)+'</div><span class="rv-mute" style="font-size:13px">'+esc(d.firm)+'・'+d.yrs+' 年經驗・杰初合作設計師</span>'+(d.intro?'<p style="margin:6px 0 0;font-size:14px;color:#4A4540">'+esc(d.intro)+'</p>':'')+'</div></div>'
     +'<div><b>確認風格</b>　'+esc(rv.style)+'</div><div><b>設計師意見</b><p style="margin:4px 0 0;font-size:15px;line-height:1.8">'+esc(r.note)+'</p></div>'
     +(r.adjust?'<div><b>建議調整</b><p style="margin:4px 0 0;font-size:15px;line-height:1.8">'+esc(r.adjust)+'</p></div>':"")+'</div>'
     +'<div><div class="rv-row rv-sp"><b>報價</b><span class="rv-mute" style="font-size:13px">'+esc(r.at)+' 報價・'+r.valid+' 天內有效</span></div>'+quote(r)
     +'<p class="rv-mute" style="font-size:12.5px;margin-top:8px">初步報價，實際金額以現場丈量後的正式報價單為準。</p>'
     +(rv.accepted?'<div class="rv-ban" style="background:#E6F3EA;color:#1C4D31;margin-top:12px"><b>你已於 '+esc(rv.accepted)+' 接受報價</b>，杰初業務會聯絡你安排現場丈量。</div>':'<div class="rv-row" style="margin-top:12px"><button class="rv-btn" data-rv="accept">接受報價，預約丈量</button><button class="rv-btn g" data-rv="ask">有問題，問設計師</button></div>')+'</div></div></div>';}
  box.innerHTML=h;};
if(window.__report){var orig=window.__report;window.__report=function(){orig.apply(this,arguments);window.__clientReview();};}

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
document.addEventListener("click",function(e){var t=e.target.closest("[data-rv],[data-rvdel]");if(!t)return;var a=t.dataset.rv,rv=get(),r;
  if(a==="submit"){var sty=styleOf();if(!sty)return;var n=document.getElementById("rvNote");
    rv={status:"pending",style:sty,note:n?n.value.trim():"",submittedAt:now(),log:(rv&&rv.log)||[]};logIt(rv,"屋主確認「"+sty+"」風格並送審");put(rv);window.__clientReview();toast("已送交設計師，等待報價中。");return;}
  if(a==="accept"){if(!rv||rv.status!=="approved")return;rv.accepted=now();logIt(rv,"屋主接受報價");put(rv);window.__clientReview();toast("已接受報價，杰初業務會聯絡你安排丈量。");return;}
  if(a==="ask"){toast("示範：開啟與設計師的對話。");return;}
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
addEventListener("storage",function(e){if(e.key===window.STORE){window.__clientReview();window.__studioReview();}});
window.__clientReview();window.__studioReview();
})();

/* 杰初 AI 大師設計師：使用者 / RD 切換元件（前台、後台共用）
   notes（後台用）：說明文字只給 RD 看。使用者版隱藏；RD 版的互動原型裡以藍底「RD 註解」顯示，並把每個區塊加上編號。
   hidden:true（前台用）：使用者畫面不顯示切換鈕，只有網址加 ?mode=rd 才進 RD 版，RD 版裡才出現切換鈕。
   使用者：實際畫面（可操作）。RD：整頁換成交接文件（內嵌原型、各頁規格、現況 vs 改版對照）。
   規格與對照資料寫在各頁自己的 RDKit.init({...}) 設定裡，跟畫面放在同一個檔案，改畫面時順手改規格。
   網址參數：?mode=rd 直接開 RD 版；?embed=1 只渲染畫面、不顯示切換鈕（RD 文件內嵌用）。 */
(function(){
"use strict";
var Q=new URLSearchParams(location.search),EMBED=Q.get("embed")==="1";
var esc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var CSS=[
".vsw{position:fixed;right:20px;bottom:20px;z-index:2147483000;display:flex;align-items:center;gap:14px;background:#fff;color:#0f172a;border:2px solid #2f6bf6;border-radius:16px;padding:10px 16px 10px 14px;box-shadow:0 14px 40px rgba(47,107,246,.28),0 2px 8px rgba(15,23,42,.12);font:14px/1.45 'Noto Sans TC',system-ui,sans-serif;animation:vswIn .5s ease-out,vswPulse 1.6s ease-out .5s 2}",
"@keyframes vswIn{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}",
"@keyframes vswPulse{0%{box-shadow:0 0 0 0 rgba(47,107,246,.55),0 14px 40px rgba(47,107,246,.28)}100%{box-shadow:0 0 0 16px rgba(47,107,246,0),0 14px 40px rgba(47,107,246,.28)}}",
"@media(prefers-reduced-motion:reduce){.vsw{animation:none}}",
".vsw b{display:flex;align-items:center;gap:6px;font-size:15px;white-space:nowrap;color:#1f57db}",
".vsw b::before{content:'';width:10px;height:10px;border-radius:50%;background:#2f6bf6;box-shadow:0 0 0 3px #e3ecfe}",
".vsw .seg{display:flex;gap:3px;background:#eceef2;border-radius:12px;padding:4px}",
".vsw .seg button{border:0;background:transparent;color:#475569;font:700 15px 'Noto Sans TC',system-ui,sans-serif;padding:9px 20px;border-radius:9px;cursor:pointer;min-width:86px}",
".vsw .seg button:hover{color:#1f57db}",
".vsw .seg button[aria-pressed=true]{background:#2f6bf6;color:#fff;box-shadow:0 3px 8px rgba(47,107,246,.4)}",
".vsw .seg button:focus-visible{outline:2px solid #2f6bf6;outline-offset:2px}",
".vsw .vh2{color:#475569;max-width:250px;font-size:13px}",
"@media(max-width:820px){.vsw{right:12px;bottom:calc(12px + env(safe-area-inset-bottom));padding:4px;gap:0;border-radius:14px}.vsw b,.vsw .vh2{display:none}.vsw .seg{padding:3px}.vsw .seg button{min-width:0;padding:8px 14px;font-size:14px}body:not(.rdk-rd){padding-bottom:76px}html.rdk-embed body{padding-bottom:0}}",
".vsw[hidden]{display:none!important}",
"body.rdk-rd>*:not(.rdd):not(.vsw):not(script):not(style){display:none!important}",
"body.rdk-rd{background:#eceef2!important;overflow:auto!important}",
".rdd{--rb:#2f6bf6;--rbl:#eef3fe;--ink:#0f172a;--mute:#64748b;--line:#e4e9f0;background:#eceef2;color:var(--ink);min-height:100vh;padding-bottom:120px;font:15px/1.7 'Noto Sans TC',system-ui,sans-serif;text-align:left}",
".rdd[hidden]{display:none}.rdd *{box-sizing:border-box}",
".rdd .top{background:linear-gradient(135deg,#0a1b3d,#14306e 55%,#2f6bf6);color:#fff;padding:40px 24px 34px;margin-bottom:28px}",
".rdd .top .in,.rdd .wrap{max-width:1040px;margin:0 auto}.rdd .wrap{padding:0 24px}",
".rdd .top h1{font:700 clamp(25px,3.4vw,33px)/1.25 'Noto Sans TC',sans-serif;margin:0 0 10px;color:#fff}",
".rdd .top p{margin:0;opacity:.88;max-width:72ch}",
".rdd .meta{margin-top:16px;display:flex;flex-wrap:wrap;gap:8px}.rdd .meta span{background:rgba(255,255,255,.15);border-radius:20px;padding:4px 13px;font-size:13px}",
".rdd .toc{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 22px;margin-bottom:30px}",
".rdd .toc b{display:block;margin-bottom:8px;font-size:14px;color:var(--mute)}",
".rdd .toc ol{margin:0;padding-left:20px;columns:2;column-gap:32px}.rdd .toc a{color:inherit;text-decoration:none;font-size:14px}.rdd .toc a:hover{color:var(--rb)}",
".rdd h2{font:700 21px/1.3 'Noto Sans TC',sans-serif;margin:48px 0 14px;padding-bottom:10px;border-bottom:2px solid var(--line);scroll-margin-top:16px;color:var(--ink)}",
".rdd h2 .n{display:inline-grid;place-items:center;width:28px;height:28px;background:var(--rb);color:#fff;border-radius:8px;font-size:14px;margin-right:10px;vertical-align:2px}",
".rdd h3{font:700 17px 'Noto Sans TC',sans-serif;margin:0;color:var(--ink)}",
".rdd p{margin:.6rem 0}",
".rdd table{width:100%;border-collapse:collapse;margin:12px 0;background:#fff;border:1px solid var(--line);font-size:14px}",
".rdd th,.rdd td{padding:9px 12px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}",
".rdd th{background:#f1f5fa;font-weight:700;color:var(--mute);font-size:13px;white-space:nowrap}",
".rdd code{font:12.5px ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--rbl);padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}",
".rdd .tg{display:inline-block;font-size:12px;font-weight:700;padding:2px 9px;border-radius:20px;white-space:nowrap;background:var(--rbl);color:var(--rb)}",
".rdd .tg.add{background:#f4efff;color:#7c3aed}.rdd .tg.chg{background:#e8effe;color:#2f6bf6}.rdd .tg.keep{background:#eef1f5;color:#64748b}.rdd .tg.rm{background:#fdecec;color:#e5484d}",
".rdd .tg.wait{background:#fdf4e3;color:#b45309}.rdd .tg.p2{background:#f4efff;color:#7c3aed}",
".rdd .note2{border:1px solid var(--line);border-left:4px solid var(--rb);background:#fff;border-radius:10px;padding:12px 16px;margin:16px 0}",
".rdd .demo{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px;margin:16px 0}",
".rdd .demo .bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;font-size:14px;color:var(--mute)}",
".rdd .demo select{font:inherit;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:#fff;color:var(--ink)}",
".rdd .demo iframe{width:100%;height:780px;border:1px solid var(--line);border-radius:12px;background:#fff;display:block}",
".rdd .demo.phone iframe{width:430px;max-width:100%;height:860px;margin:0 auto}",
".rdd .pg{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin:14px 0;scroll-margin-top:16px}",
".rdd .pg.cur{border-color:var(--rb);box-shadow:0 0 0 2px rgba(47,107,246,.22)}",
".rdd .pg .hd{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-bottom:6px}",
".rdd .pg .hd .rt{color:var(--mute);font-size:13px}",
".rdd .pg .open{margin-left:auto;border:1px solid var(--rb);color:var(--rb);background:transparent;border-radius:8px;padding:4px 12px;font:600 13px 'Noto Sans TC',sans-serif;cursor:pointer}",
".rdd .pg .cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 24px}",
".rdd .pg h4{font-size:13px;color:var(--rb);margin:12px 0 4px;letter-spacing:.03em}",
".rdd .pg ul{margin:0;padding-left:18px;font-size:14px}.rdd .pg li{margin:2px 0}",
".rdd .pg table{margin:4px 0 0}.rdd .pg .kv td:first-child{white-space:nowrap;color:var(--mute);width:1%}",
".rdd .pg .chg{margin-top:12px;border-top:1px dashed var(--line);padding-top:8px}",
".rdd .pg .chg table td:first-child{width:1%;white-space:nowrap}",
".rdd .sum{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.rdd .sum div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 16px;min-width:110px}.rdd .sum b{display:block;font-size:24px;line-height:1.2}",
".rdd ul.tick{list-style:none;padding-left:0}.rdd ul.tick li{padding-left:22px;position:relative;margin:6px 0}.rdd ul.tick li::before{content:'▸';position:absolute;left:4px;color:var(--rb);font-weight:800}",
".rdd footer{margin-top:50px;padding-top:20px;border-top:1px solid var(--line);color:var(--mute);font-size:13px}",
"@media(max-width:760px){.rdd .toc ol{columns:1}.rdd .pg .cols{grid-template-columns:minmax(0,1fr)}.rdd .demo iframe{height:640px}}"
].join("\n");


var NCSS=[
"html:not(.rdk-annot) .rdn{display:none!important}",
".rdk-annot .rdn{display:block!important;background:#eef3fe!important;border:1px dashed #2f6bf6!important;color:#1f57db!important;border-radius:8px;padding:6px 10px!important;margin:6px 0!important;font-size:13px!important;line-height:1.6!important;opacity:1!important}",
".rdk-annot .rdn::before{content:'RD 註解';display:inline-block;background:#2f6bf6;color:#fff;font:700 11px/1 'Noto Sans TC',sans-serif;padding:3px 6px;border-radius:4px;margin-right:6px;vertical-align:1px}",
".rdk-annot #main{counter-reset:rdb}",
".rdk-annot .rdb{position:relative;outline:2px dashed rgba(47,107,246,.75);outline-offset:4px;counter-increment:rdb}",
".rdk-annot .rdb::after{content:'#' counter(rdb) ' ' attr(data-rdname);position:absolute;top:-13px;left:12px;z-index:5;background:#2f6bf6;color:#fff;font:700 12px/1 'Noto Sans TC',sans-serif;padding:5px 8px;border-radius:6px;white-space:nowrap;pointer-events:none;box-shadow:0 2px 6px rgba(47,107,246,.35)}"
].join("\n");
function notes(cfg,annot){var N=cfg.notes;if(!N)return;
  var st=document.createElement("style");st.textContent=NCSS;document.head.appendChild(st);
  if(annot)document.documentElement.classList.add("rdk-annot");
  var name=function(b){if(N.name){var x=N.name(b);if(x)return x;}var h=b.querySelector("h1,h2,h3");return h?h.textContent.trim().replace(/\s+/g," ").slice(0,24):"區塊";};
  var mark=function(){(N.sel||[]).forEach(function(q){document.querySelectorAll(q).forEach(function(el){el.classList.add("rdn");});});
    if(N.match)document.querySelectorAll(N.matchSel||"p.note").forEach(function(el){if(!el.classList.contains("rdn")&&N.match.test(el.textContent))el.classList.add("rdn");});
    if(annot&&N.blocks){var all=[].slice.call(document.querySelectorAll(N.blocks));all.filter(function(b){return !all.some(function(o){return o!==b&&o.contains(b);});}).forEach(function(b){b.classList.add("rdb");var n=name(b);if(b.getAttribute("data-rdname")!==n)b.setAttribute("data-rdname",n);});}};
  var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(mark,30);}).observe(document.body,{childList:true,subtree:true});mark();}

var TAG={"新增":"add","改":"chg","沿用":"keep","移除":"rm"};
function tag(t){return '<span class="tg '+(TAG[t]||"")+'">'+esc(t)+'</span>';}
function li(a){return (a||[]).map(function(x){return "<li>"+x+"</li>";}).join("");}

var RDKit={esc:esc,tag:tag,EMBED:EMBED};
/* 各頁規格卡：groups=[[群組名,[view...]]]，spec[view]={t,r,perm,d[],f[[k,v]],rules[],api[],p2}，changes=[{v,el,now,next,tag}] */
RDKit.pages=function(cfg,from){var spec=cfg.spec,chg=cfg.changes||[];
  return cfg.groups.map(function(g){return g[1].map(function(v){var S=spec[v];if(!S)return "";var C=chg.filter(function(c){return c.v===v;});
    var tags={};C.forEach(function(c){tags[c.tag]=(tags[c.tag]||0)+1;});
    var open=(cfg.openable||[]).indexOf(v)>=0;
    return '<section class="pg'+(v===from?" cur":"")+'" id="rd-'+v+'"><div class="hd"><span class="tg">'+esc(g[0])+'</span><h3>'+esc(S.t)+'</h3><span class="rt"><code>view='+esc(v)+'</code> · '+esc(S.r)+'</span>'
      +(v===from?'<span class="tg wait">你剛才在這頁</span>':'')+(S.p2?'<span class="tg p2">第二階段</span>':'')
      +Object.keys(tags).map(function(t){return tag(t+" "+tags[t]).replace('class="tg ','class="tg '+(TAG[t]||"")+' ');}).join("")
      +(open?'<button class="open" data-rdopen="'+esc(v)+'">在原型開啟</button>':'')+'</div>'
      +'<div class="cols"><div><h4>權限</h4><ul><li>'+(S.perm||cfg.permDefault||"所有角色")+'</li></ul><h4>資料來源</h4><ul>'+li(S.d)+'</ul>'
      +(S.api&&S.api.length?'<h4>建議 API</h4><ul>'+S.api.map(function(x){return "<li><code>"+esc(x)+"</code></li>";}).join("")+'</ul>':'')+'</div>'
      +'<div>'+(S.f&&S.f.length?'<h4>主要欄位</h4><table class="kv">'+S.f.map(function(x){return "<tr><td>"+x[0]+"</td><td>"+x[1]+"</td></tr>";}).join("")+'</table>':'')
      +'<h4>規則</h4><ul>'+li(S.rules)+'</ul></div></div>'
      +(C.length?'<div class="chg"><h4>這頁的改版</h4><table><thead><tr><th>狀態</th><th>元素</th><th>現況</th><th>改版</th></tr></thead><tbody>'+C.map(function(c){return "<tr><td>"+tag(c.tag)+"</td><td>"+c.el+"</td><td>"+c.now+"</td><td>"+c.next+"</td></tr>";}).join("")+'</tbody></table></div>':'')
      +'</section>';}).join("");}).join("");};
/* 現況 vs 改版對照總表 */
RDKit.compare=function(cfg){var chg=cfg.changes||[];
  if(!chg.length)return '<div class="note2">目前還在規劃中，尚未正式交付 RD，所以還沒有改版項目。正式交付後，之後的每一項調整寫進設定的 <code>changes</code>，這裡和各頁規格卡會自動出現對照（新增／改／移除／沿用）。</div>';
  var cnt={};chg.forEach(function(c){cnt[c.tag]=(cnt[c.tag]||0)+1;});
  var name=function(v){return v==="*"?"全站":(cfg.spec[v]?cfg.spec[v].t:v);};
  return '<div class="sum">'+["新增","改","移除","沿用"].filter(function(t){return cnt[t];}).map(function(t){return '<div>'+tag(t)+'<b>'+cnt[t]+'</b></div>';}).join("")+'</div>'
   +'<table><thead><tr><th>頁面</th><th>元素</th><th>現況</th><th>改版</th><th>狀態</th></tr></thead><tbody>'
   +chg.map(function(c){return '<tr><td>'+(c.v!=="*"&&cfg.spec[c.v]?'<a href="#rd-'+esc(c.v)+'" style="color:inherit">'+esc(name(c.v))+'</a>':esc(name(c.v)))+'</td><td>'+c.el+'</td><td>'+c.now+'</td><td>'+c.next+'</td><td>'+tag(c.tag)+'</td></tr>';}).join("")+'</tbody></table>';};

RDKit.init=function(cfg){
  notes(cfg,EMBED&&Q.get("rd")==="1");
  if(EMBED){document.documentElement.classList.add("rdk-embed");return;}
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  var KEY="jc_vmode_"+(cfg.key||"page"),mode="user";
  try{mode=Q.get("mode")==="rd"?"rd":cfg.hidden?"user":Q.get("mode")==="user"?"user":(localStorage.getItem(KEY)==="rd"?"rd":"user");}catch(e){}
  var doc=document.createElement("div");doc.className="rdd";doc.id="rdDoc";doc.hidden=true;document.body.appendChild(doc);
  var sw=document.createElement("div");sw.className="vsw";sw.setAttribute("role","group");sw.setAttribute("aria-label","檢視模式");
  sw.innerHTML='<b>'+esc(cfg.label||"檢視")+'</b><div class="seg"><button type="button" data-vmode="user">使用者</button><button type="button" data-vmode="rd">RD</button></div><span class="vh2"></span>';
  document.body.appendChild(sw);
  var from=null,file=location.pathname.split("/").pop()||"index.html";
  var frameSrc=function(v){return file+"?embed=1"+(cfg.notes?"&rd=1":"")+(cfg.frameHash?cfg.frameHash(v):"");};
  function build(){from=cfg.current?cfg.current():null;var n=0,S=cfg.sections(RDKit,from).filter(Boolean);
    var first=(cfg.openable||[]).indexOf(from)>=0?from:(cfg.openable||[])[0];
    var proto={id:"proto",t:"互動原型（可直接操作）",html:'<div class="demo'+(cfg.phone?" phone":"")+'"><div class="bar">'+((cfg.openable||[]).length?'<label for="rdJump">跳到頁面</label><select id="rdJump">'+cfg.openable.map(function(v){return '<option value="'+esc(v)+'"'+(v===first?" selected":"")+'>'+esc(cfg.spec[v]?cfg.spec[v].t:v)+'</option>';}).join("")+'</select>':'')+'<span>原型與使用者版共用同一份資料，在這裡操作會反映到使用者版。'+(cfg.notes?'藍色虛線＋編號＝畫面區塊；藍底「RD 註解」＝只給 RD 看的說明，使用者版不顯示。':'')+'</span></div><iframe id="rdFrame" title="互動原型" src="'+esc(frameSrc(first))+'"></iframe></div>'};
    var cmp={id:"compare",t:"現況 vs 改版對照",html:'<p>現況＝'+esc(cfg.baseline||"正式交付 RD 的版本")+'；改版＝交付後的調整。各頁規格卡也會列出該頁的改版項目。</p>'+RDKit.compare(cfg)};
    S.splice(1,0,proto,cmp);
    doc.innerHTML='<header class="top"><div class="in"><h1>'+esc(cfg.title)+'</h1><p>'+(cfg.desc||"")+'</p><div class="meta">'+(cfg.meta||[]).map(function(m){return "<span>"+m+"</span>";}).join("")+'</div></div></header>'
     +'<div class="wrap"><nav class="toc" aria-label="目錄"><b>目錄</b><ol>'+S.map(function(s){return '<li><a href="#rd-'+s.id+'">'+esc(s.t)+'</a></li>';}).join("")+'</ol></nav>'
     +S.map(function(s){n++;return '<h2 id="rd-'+s.id+'"><span class="n">'+n+'</span>'+esc(s.t)+'</h2>'+s.html;}).join("")
     +'<footer>'+esc(cfg.title)+' · 原型與規格以本檔為準，資料為示意。</footer></div>';}
  function apply(){var rd=mode==="rd";document.body.classList.toggle("rdk-rd",rd);sw.hidden=!!cfg.hidden&&!rd;
    sw.querySelectorAll("[data-vmode]").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-vmode")===mode));});
    sw.querySelector(".vh2").textContent=rd?"RD 版：交接文件（含內嵌原型、規格與改版對照）。":"使用者版：實際畫面（可操作）。";
    if(rd){build();doc.hidden=false;}else{doc.hidden=true;doc.innerHTML="";}
    if(cfg.onMode)cfg.onMode(mode);}
  function set(m){mode=m;try{localStorage.setItem(KEY,m);var u=new URL(location.href);if(m==="rd")u.searchParams.set("mode","rd");else u.searchParams.delete("mode");history.replaceState(history.state,"",u);}catch(e){}apply();window.scrollTo(0,0);}
  sw.addEventListener("click",function(e){var b=e.target.closest("[data-vmode]");if(b&&b.getAttribute("data-vmode")!==mode)set(b.getAttribute("data-vmode"));});
  doc.addEventListener("click",function(e){var o=e.target.closest("[data-rdopen]");if(!o)return;var v=o.getAttribute("data-rdopen"),f=document.getElementById("rdFrame"),j=document.getElementById("rdJump");if(j)j.value=v;if(f){f.src=frameSrc(v);f.scrollIntoView({behavior:"smooth",block:"start"});}});
  doc.addEventListener("change",function(e){if(e.target.id==="rdJump"){var f=document.getElementById("rdFrame");if(f)f.src=frameSrc(e.target.value);}});
  doc.addEventListener("click",function(e){var a=e.target.closest('a[href^="#rd-"]');if(!a)return;e.preventDefault();var t=document.getElementById(a.getAttribute("href").slice(1));if(t)t.scrollIntoView({behavior:"smooth",block:"start"});});
  apply();
  return {set:set,mode:function(){return mode;}};};
window.RDKit=RDKit;
})();

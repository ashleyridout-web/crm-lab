/* ===================== LIFECYCLE UI ===================== */
let LV={run:null,tab:"overview",seq:"welcome",draft:{}};
const SRC_NAME={popup:"Offer pop-up",lead:"Lead magnet",footer:"Footer form"};
const OFFER_NAME={none:"Newsletter only, no offer",pct10:"10% off first box",pct15:"15% off first box",freeship:"Free shipping",gift:"Free gift with first box"};
const TIMING_NAME={immediate:"Straight away",delay:"After 10 seconds",scroll:"Half-way down the page",exit:"On exit intent"};
const LEAD_NAME={guide:"Symptom guide (PDF)",mealplan:"Hormone-friendly meal plan",quiz:"Symptom quiz with results"};
const DEST_NAME={welcome:"Pop-up welcome sequence",lead:"Lead magnet sequence",list:"Main list only"};
const SEQ_NAME={welcome:"Pop-up welcome",lead:"Lead magnet nurture",onboard:"New customer onboarding",winback:"Win-back"};
const SEQ_DESC={welcome:"Sent to people who sign up through the offer pop-up.",lead:"Sent to lead-magnet sign-ups, but only if the lead magnet is routed here.",onboard:"Sent to every new subscriber after their first order. Measured by retention, not sales.",winback:"Sent to customers after they cancel."};
const PTYPES=[["value","Value / teaching"],["story","Founder or customer story"],["proof","Reviews and proof"],["offer","Offer"],["urgency","Offer ending soon"]];
const CTYPES=[["education","How to get results"],["checkin","Check-in"],["story","Customer story"],["upsell","Add-on offer"]];
const SUBJ=[["plain","Plain"],["curiosity","Curiosity"],["benefit","Benefit-led"],["personal","Personal"]];
const AUD_NAME={all:"Everyone on the list",warm:"Engaged and at-risk (skip lapsed)",engaged:"Engaged only (opened in last 30 days)"};
const SAVE_NAME={none:"No save offer",pause:"Offer to pause",skip:"Offer to skip next box",discount:"20% off next 3 boxes"};
const SUNSET_NAME={off:"Mail everyone",180:"Suppress half of lapsed (180 days)",90:"Suppress all lapsed (90 days)"};
const CFG_COST={"popup.offer":.5,"popup.timing":.5,"popup.dest":.5,"popup.on":.5,"lead.type":3,"lead.dest":.5,"lead.on":.5,"doi":1,"sunset":1,"pause":3,"saveOffer":1,"preRenewal":1};
const opts=(list,v)=>{let l=list;if(v!=null&&v!==""&&!list.some(([k])=>String(k)===String(v))){const t=list.find(([k,n])=>String(n).includes(String(k)));const lab=t?String(t[1]).replace(String(t[0]),String(v)):String(v);l=[...list,[v,lab]];if(!isNaN(+v)&&list.every(([k])=>!isNaN(+k)))l.sort((a,b)=>+a[0]-+b[0]);}return l.map(([k,n])=>`<option value="${k}" ${String(k)===String(v)?"selected":""}>${esc(n)}</option>`).join("")};
const objOpts=(o,v)=>opts(Object.entries(o),v);
const fmtD=x=>(Math.round(x*100)/100).toString().replace(/\.0+$/,"");
function seqCost(cur,dr){let c=0;if(!cur.emails.length&&dr.emails.length)c+=1;dr.emails.forEach((e,i)=>{const o=cur.emails[i];if(!o)c+=.5;else if(o.gap!==e.gap||o.type!==e.type||o.subj!==e.subj)c+=.25});if(cur.discount!==dr.discount)c+=.25;return c}
function pend(G,path){const q=[...G.queue].reverse().find(q=>q.patch.kind==="cfg"&&q.patch.path===path);return q?q.patch.value:undefined}
function cfgVal(G,path){const p=pend(G,path);return p!==undefined?p:path.split(".").reduce((o,k)=>o[k],G.cfg)}
function eta(G,i){let c=0;for(let j=0;j<=i;j++)c+=G.queue[j].left;return G.week+Math.max(1,Math.ceil(c/(G.cap||LIFE.cap)-1e-9))}
function saveLife(){LV.run.d=Date.now();LV.run.week=LV.run.G.week;saveRun(LV.run)}
function lq(label,cost,patch){const G=LV.run.G;G.queue.push({label,cost,left:cost,patch,qw:G.week});G.log.push({w:G.week,t:`Queued: ${label} (${fmtD(cost)} day${cost===1?"":"s"})`});saveLife();renderLife()}
function startLife(mid,surp){const G=lifeNew(mid);if(surp){const MM=LMISSIONS.find(m=>m.id===mid);G.surpOn=true;G.surp=pickSurprises(G,MM.weeks)}const run={kind:"life",id:"l"+Date.now(),d:Date.now(),biz:"rooted",mission:mid,G,chat:[],done:false,week:0,surp:!!surp};LV={run,tab:"overview",seq:"welcome",draft:{}};saveRun(run);renderLife();show("life")}
function openLifeRun(run){LV={run,tab:"overview",seq:"welcome",draft:{}};cur={run};renderLife();show("life")}
function lifeAdvance(n){
 const G=LV.run.G,M=LMISSIONS.find(m=>m.id===LV.run.mission);
 for(let i=0;i<n&&G.week<M.weeks;i++)lifeWeek(G);
 if(G.week>=M.weeks&&M.check){const c=M.check(G);LV.run.ok=c.ok;LV.run.goalVal=c.val}
 if(G.week>=M.weeks&&!M.check)LV.run.ok=null;
 saveLife();renderLife();window.scrollTo(0,0);
}
function last4(G,f){const r=G.rows.slice(-4);return r.reduce((a,x)=>a+f(x),0)}
function cohortRate(G,src){let n=0,o=0;for(let w=1;w<=G.week-4;w++){const c=G.coh[src][w];if(c){n+=c.n;o+=c.o}}return n?o/n:null}
function lifeTile(l,v,d,cls){return `<div class="tile"><span class="l">${l}</span><span class="v">${v}</span>${d?`<span class="d ${cls||"flat"}">${d}</span>`:""}</div>`}
function renderLife(){
 const run=LV.run,G=run.G,M=LMISSIONS.find(m=>m.id===run.mission),H=M.weeks,done=G.week>=H;
 const c=M.check?M.check(G):null;
 const qDays=G.queue.reduce((a,q)=>a+q.left,0);
 const tabs=[["overview","Overview"],["acq","Acquisition"],["seq","Sequences"],["camp","Campaigns"],["cust","Customers"],["tests","A/B tests"],["changes",`Build queue${G.queue.length?" ("+G.queue.length+")":""}`]];
 $("v-life").innerHTML=`<div class="top"><div><div class="eyebrow">Rooted · Lifecycle mission${G.surpOn?" · Surprise mode":""}</div><h1>${esc(M.title)}</h1></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-home>All missions</button></div></div>
 ${G.week===0?`<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>The situation</h3><p>${esc(M.brief)}</p><p class="muted" style="font-size:14px">Each week your team has ${(G.cap||LIFE.cap)} days to build things. Changes join the build queue and go live when the team gets to them. Campaign plans change straight away. Advance a week at a time, check the data, and adjust as you go.</p>${G.surpOn?`<p class="muted" style="font-size:14px">Surprise mode is on. Things will happen during this run that you don't control. Some you'll hear about from colleagues; others will only show up in the data.</p>`:""}</div>`:""}
 ${(G.inbox||[]).filter(x=>x.w===G.week).map(x=>`<div class="card" style="display:flex;flex-direction:column;gap:6px;border-color:var(--accent)"><div class="eyebrow">New message · week ${x.w}</div><p><b>${esc(x.from)}:</b> ${esc(x.text)}</p></div>`).join("")}
 ${M.goal?`<div class="goal"><b>Goal</b><span>${esc(M.goal)}</span><span class="muted" style="font-size:13.5px">${G.week?`Now: ${esc(c.val)}`:"Starting point shown in the dashboards below."}</span></div>`:""}
 ${done?`<div class="banner ${M.check?(run.ok?"ok":"no"):"ok"}"><div style="flex:1"><div class="big">${M.check?(run.ok?"Mission complete":"Not there yet"):"Year complete"}</div><div>${esc(run.goalVal||"")}</div></div>${SAMPLE?`<button class="btn primary" id="lifeCoach">${run.chat.length?"Continue the debrief":"Debrief with Sam →"}</button>`:""}</div>`:""}
 <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;position:sticky;top:calc(8px + env(safe-area-inset-top,0px));z-index:4">
  <div><div style="font-family:var(--display);font-weight:800;font-size:20px">Week ${G.week} <span class="muted" style="font-weight:600;font-size:15px">of ${H}</span></div><div class="muted" style="font-size:13px">${G.bf&&G.week<G.bf.week?`Black Friday ${G.bf.week-G.week===1?"next week":"in "+(G.bf.week-G.week)+" weeks"} · `:""}Team: ${(G.cap||LIFE.cap)} days a week · ${qDays?`${fmtD(qDays)} days queued`:"queue empty"}</div></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">${done?"":`<button class="btn" id="adv1">Advance 1 week</button><button class="btn primary" id="adv4">Advance ${Math.min(4,H-G.week)} weeks</button>`}</div></div>
 <div class="seg" id="lifeTabs" style="background:var(--panel);border:1px solid var(--line)">${tabs.map(([k,n])=>`<button data-tab="${k}" class="${LV.tab===k?"on":""}">${n}</button>`).join("")}</div>
 <div id="lifeBody" style="display:flex;flex-direction:column;gap:14px"></div>`;
 $("v-life").querySelector("[data-home]").onclick=()=>{renderHome();show("home")};
 if($("adv1")){$("adv1").onclick=()=>lifeAdvance(1);$("adv4").onclick=()=>lifeAdvance(4)}
 if($("lifeCoach"))$("lifeCoach").onclick=()=>{cur={run};openCoach(run)};
 $("lifeTabs").onclick=e=>{const b=e.target.closest("[data-tab]");if(b){LV.tab=b.dataset.tab;renderLife()}};
 ({overview:lOverview,acq:lAcq,seq:lSeq,camp:lCamp,cust:lCust,tests:lTests,changes:lChanges})[LV.tab](G,M);
}
function lOverview(G,M){
 const r=G.rows,L=r.at(-1),F=r[0],P=r.length>1?r.at(-2):F;
 const ch4=avgLast(r,"churn",4),sg=x=>x.sign.popup+x.sign.lead+x.sign.footer;
 const dlt=(a,b,up=true,f=x=>(x>=0?"+":"")+(x*100).toFixed(1)+"%")=>{const v=b?a/b-1:0;return [f(v)+" vs week 0",Math.abs(v)<.003?"flat":(v>0)===up?"up":"down"]};
 const t1=dlt(L.mrr,F.mrr),t2=dlt(L.S,F.S);
 $("lifeBody").innerHTML=`${M.diag?diagHTML(G,M):""}<div class="tiles">
 ${lifeTile("MRR",gbp(L.mrr),...t1)}${lifeTile("Active subscribers",num(L.S),...t2)}
 ${lifeTile("New subscribers last week",num(L.first),`week 0: ${num(F.first)}`)}${lifeTile("Monthly churn (4-week avg)",pct(ch4),`week 0: ${pct(F.churn)}`)}
 ${lifeTile("Sign-ups last week",num(sg(L)),`week 0: ${num(sg(F))}`)}${lifeTile("Email list",num(L.list),`${pct(L.eng/L.list,0)} engaged`)}
 ${lifeTile("Inbox placement",pct(L.inbox),`week 0: ${pct(F.inbox)}`)}${lifeTile("Spam complaints",pct(L.complaint,3),"per send, last week",L.complaint>.001?"down":"flat")}</div>
 <div class="charts">${[["mrr","MRR",gbp],["first","New subscribers per week",num],["churn","Monthly churn rate",x=>pct(x)],["sg","Sign-ups per week",num],["inbox","Inbox placement",x=>pct(x)],["complaint","Spam complaints per send",x=>pct(x,3)]].map(([k,l])=>`<div class="chart" data-lk="${k}"><h4>${l}</h4><div class="cv"></div></div>`).join("")}</div>
 ${G.surpOn&&G.week>=M.weeks?surpReveal(G):""}${(G.inbox||[]).length?`<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Messages</h3>${[...G.inbox].reverse().map(x=>`<div class="ev"><span class="m">W${x.w}</span><span><b>${esc(x.from)}:</b> ${esc(x.text)}</span></div>`).join("")}</div>`:""}
 <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Recent activity</h3>${G.log.length?G.log.slice(-8).reverse().map(l=>`<div class="ev"><span class="m">W${l.w}</span><span>${esc(l.t)}</span></div>`).join(""):`<p class="muted">Nothing yet. Explore the tabs, queue changes, then advance.</p>`}</div>`;
 const fm={mrr:gbp,first:num,churn:x=>pct(x),sg:num,inbox:x=>pct(x),complaint:x=>pct(x,3)};
 const rows=r.map(x=>({...x,sg:sg(x)}));
 $("lifeBody").querySelectorAll(".chart").forEach(el=>lineOne(el,rows,el.dataset.lk,fm[el.dataset.lk]));
 if(M.diag)wireDiag(G);
}
const BENCH=[
 ["Inbox placement","90% or higher"],
 ["Spam complaints","under 0.08% per send (0.1% is the danger line)"],
 ["Campaign open rate","30% or higher"],
 ["Campaigns per week","2 to 3 for a subscription brand"],
 ["Campaign mix","no more than 40% promos, discounts of 10 to 15%"],
 ["Engaged share of the list","55% or higher"],
 ["Pop-up opt-in","3 to 5% of visitors, with deal seekers under 40% of sign-ups"],
 ["Lead magnet sign-ups buying within 30 days","2% or higher"],
 ["Welcome or nurture unsubscribes","under 0.5% per email on average"],
 ["Monthly churn","under 6% overall, under 18% in month 1"],
 ["Cancellation flow","a pause, skip or save offer keeps 10 to 20% of people who try to cancel"],
 ["Win-back","every cancelled customer gets at least one email asking them back"]
];
function diagHTML(G,M){
 const done=G.week>=M.weeks,h=G.hidden||[],dg=G.diagnosis;
 const bench=`<details class="card"><summary style="cursor:pointer;font-family:var(--display);font-weight:700">Benchmarks for a subscription brand like Rooted</summary><div class="tablewrap" style="margin-top:10px"><table><tbody>${BENCH.map(([a,b])=>`<tr><td style="font-family:var(--body)">${a}</td><td style="font-family:var(--body)">${b}</td></tr>`).join("")}</tbody></table></div></details>`;
 if(done){
  const wrong=(dg||[]).filter(x=>!h.includes(x)),broke=PROBLEMS.filter(p=>!h.includes(p.id)&&!p.fixed(G));
  return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>What was actually wrong</h3>${h.map(id=>{const p=PROBLEMS.find(x=>x.id===id),fx=p.fixed(G),dd=(dg||[]).includes(id);return `<div style="border-top:1px solid var(--line);padding-top:8px"><b>${esc(p.area)}</b><p style="font-size:14px;margin:4px 0">${esc(p.what)}</p><span class="pill ${fx?"done":"new"}">${fx?"Fixed":"Not fixed"}</span> <span class="pill ${dd?"done":"tried"}">${dd?"In your diagnosis":"Missed in diagnosis"}</span></div>`}).join("")}
  ${wrong.length?`<p class="muted" style="font-size:14px">Also in your diagnosis but healthy: ${wrong.map(id=>esc(PROBLEMS.find(p=>p.id===id).area)).join(", ")}.</p>`:""}
  ${broke.length?`<p style="font-size:14px">Healthy areas that ended up below standard: ${broke.map(p=>esc(p.area)).join(", ")}.</p>`:""}</div>${bench}`;
 }
 if(dg)return `<div class="card" style="display:flex;flex-direction:column;gap:6px"><h3>Your diagnosis</h3><p>Locked in at week ${G.diagW}: ${dg.map(id=>esc(PROBLEMS.find(p=>p.id===id).area)).join(", ")}.</p><p class="muted" style="font-size:13.5px">You'll see what was really wrong at the end of week ${M.weeks}.</p></div>${bench}`;
 return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Your diagnosis</h3><p class="muted" style="font-size:14px">Pick the three areas you think are underperforming. Lock it in whenever you're ready (earlier scores better in the debrief); it can't be changed afterwards.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px">${PROBLEMS.map(p=>`<label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink);font-size:14px"><input type="checkbox" data-dg="${p.id}"> ${esc(p.area)}</label>`).join("")}</div>
 <div><button class="btn primary" id="dgLock" disabled>Lock in diagnosis</button></div></div>${bench}`;
}
function wireDiag(G){
 const b=$("dgLock");if(!b)return;
 const boxes=[...$("lifeBody").querySelectorAll("[data-dg]")];
 boxes.forEach(x=>x.onchange=()=>{const n=boxes.filter(y=>y.checked).length;b.disabled=n!==3;b.textContent=n===3?"Lock in diagnosis":`Lock in diagnosis (${n} of 3 picked)`});
 b.onclick=()=>{const pick=boxes.filter(y=>y.checked).map(y=>y.dataset.dg);if(pick.length!==3)return;G.diagnosis=pick;G.diagW=G.week;G.log.push({w:G.week,t:"Diagnosis locked in: "+pick.map(id=>PROBLEMS.find(p=>p.id===id).area).join(", ")});saveLife();renderLife()};
}

function surpResp(G,ev){const S=SURPRISES.find(s=>s.id===ev.id);if(ev.id==="flow")return ev.fixedW?{w:ev.fixedW,t:"Sequence rebuilt or re-routed (went live)"}:null;const from=ev.m??ev.s,l=G.log.find(l=>l.w>=from&&S.rel&&S.rel.test(l.t)&&!/^(Went live|Cancelled|Test ended)/.test(l.t));return l?{w:l.w,t:l.t}:null}
function surpWhat(ev){const S=SURPRISES.find(s=>s.id===ev.id);return S.what.replace("{s}",ev.s).replace("{e}",ev.e).replace("{seq}",ev.seq?SEQ_NAME[ev.seq].toLowerCase():"")}
function surpReveal(G){return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>What happened this run</h3>${(G.surp||[]).map(ev=>{const S=SURPRISES.find(s=>s.id===ev.id),r=surpResp(G,ev);return `<div style="border-top:1px solid var(--line);padding-top:8px;display:flex;flex-direction:column;gap:4px"><div><b>${esc(S.title)}</b> <span class="pill ${S.kind==="told"?"tried":"new"}">${S.kind==="told"?"You were told":"Silent"}</span></div><p style="font-size:14px;margin:0">${ev.none?"An ESP update broke a sequence trigger in week "+ev.s+", but nothing was routed into a sequence at the time, so it had no effect.":esc(surpWhat(ev))}</p><p style="font-size:14px;margin:0"><b>Your first related change:</b> ${r?`week ${r.w}${S.kind==="silent"?` (${r.w-ev.s>=0?r.w-ev.s:0} week${r.w-ev.s===1?"":"s"} after it started)`:""}: ${esc(r.t)}`:"none"}</p><p class="muted" style="font-size:13.5px;margin:0">A strong response: ${esc(S.strong)}</p></div>`}).join("")}</div>`}
function lineOne(el,rows,k,f){
 const W=320,H=140,ml=50,mr=10,mt=8,mb=22,n=rows.length-1;
 if(n<1){el.querySelector(".cv").innerHTML=`<p class="muted" style="font-size:13px;padding:30px 0;text-align:center">Advance a week to start the trend.</p>`;return}
 const vals=rows.map(r=>r[k]);let lo=Math.min(...vals),hi=Math.max(...vals);if(hi-lo<Math.abs(hi)*.02){hi+=Math.abs(hi)*.02||.001;lo-=Math.abs(lo)*.02||.001}const pd=(hi-lo)*.12;lo-=pd;hi+=pd;if(lo<0&&Math.min(...vals)>=0)lo=0;
 const x=i=>ml+(W-ml-mr)*i/n,y=v=>mt+(H-mt-mb)*(1-(v-lo)/(hi-lo));
 let g="";for(let t=0;t<=3;t++){const v=lo+(hi-lo)*t/3;g+=`<line x1="${ml}" x2="${W-mr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${ml-6}" y="${y(v)+4}" text-anchor="end" font-size="10" font-family="IBM Plex Mono,monospace" fill="var(--muted)">${shortF(f(v))}</text>`}
 const step=Math.max(1,Math.ceil(n/6));for(let i=0;i<=n;i+=step)g+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle" font-size="10" font-family="IBM Plex Mono,monospace" fill="var(--muted)">W${rows[i].w}</text>`;
 g+=`<path d="${rows.map((r,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(r[k]).toFixed(1)).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(n)}" cy="${y(rows[n][k])}" r="4" fill="var(--accent)" stroke="var(--panel)" stroke-width="2"/><line class="hl" x1="0" x2="0" y1="${mt}" y2="${H-mb}" stroke="var(--muted)" opacity="0"/>`;
 el.querySelector(".cv").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
 const svg=el.querySelector("svg"),hl=svg.querySelector(".hl");let tt=null;
 const mv=ev=>{const rc=svg.getBoundingClientRect(),sx=(ev.clientX-rc.left)/rc.width*W,i=clamp(Math.round((sx-ml)/((W-ml-mr)/n)),0,n);hl.setAttribute("x1",x(i));hl.setAttribute("x2",x(i));hl.setAttribute("opacity",".6");if(!tt){tt=document.createElement("div");tt.className="tt";el.appendChild(tt)}tt.textContent=`Week ${rows[i].w}: ${f(rows[i][k])}`;tt.style.left=Math.min((x(i)/W)*rc.width+12,el.clientWidth-tt.offsetWidth-6)+"px";tt.style.top="28px"};
 svg.addEventListener("pointermove",mv);svg.addEventListener("pointerdown",mv);svg.addEventListener("pointerleave",()=>{hl.setAttribute("opacity","0");if(tt){tt.remove();tt=null}});
}
const shortF=s=>s.replace(/,(\d{3})$/,"k").replace(/£(\d+),(\d)\d\dk?$/,"£$1.$2k");
function lAcq(G){
 const W=G.srcW.slice(-4),sum=(s,k)=>W.reduce((a,x)=>a+x[k][s],0);
 const dest={popup:G.cfg.popup.on?DEST_NAME[G.cfg.popup.dest]:"Switched off",lead:G.cfg.lead.on?DEST_NAME[G.cfg.lead.dest]:"Switched off",footer:"Main list only"};
 const ds={popup:LT.popDs[G.cfg.popup.offer],lead:.1,footer:.15};
 const row=s=>{const se=sum(s,"seen"),si=sum(s,"sign"),cr=cohortRate(G,s);return `<tr><td style="font-family:var(--body)">${SRC_NAME[s]}${s==="popup"?`<br><span class="muted" style="font-size:12px">${esc(OFFER_NAME[G.cfg.popup.offer])} · ${esc(TIMING_NAME[G.cfg.popup.timing])}</span>`:s==="lead"?`<br><span class="muted" style="font-size:12px">${esc(LEAD_NAME[G.cfg.lead.type])}</span>`:""}</td><td>${W.length?num(se):"–"}</td><td>${W.length?num(si):"–"}</td><td>${se?pct(si/se,2):"–"}</td><td style="font-family:var(--body);text-align:left;white-space:normal">${esc(dest[s])}</td><td>${cr==null?`<span class="muted">from week 5</span>`:pct(cr,1)}</td><td>${pct(ds[s],0)}</td></tr>`};
 const pv=k=>cfgVal(G,"popup."+k),lv=k=>cfgVal(G,"lead."+k);
 const tp=G.tests.find(t=>t.kind==="popup"&&t.status!=="done");
 $("lifeBody").innerHTML=`<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Sign-up sources, last 4 weeks</h3><div class="tablewrap"><table><thead><tr><th>Source</th><th>Shown to</th><th>Sign-ups</th><th>Opt-in rate</th><th style="text-align:left">Goes to</th><th>Bought within 30 days</th><th>Deal seekers</th></tr></thead><tbody>${["popup","lead","footer"].map(row).join("")}</tbody></table></div>
 <p class="muted" style="font-size:13px">"Bought within 30 days" covers sign-ups at least four weeks old. "Deal seekers" estimates the share who mainly want a discount, and they cancel faster.</p></div>
 <div class="grid3">
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Offer pop-up</h3>
  <label>Status<select id="pOn">${opts([["true","On"],["false","Off"]],String(pv("on")))}</select></label>
  <label>Offer<select id="pOffer">${objOpts(OFFER_NAME,pv("offer"))}</select></label>
  <label>When it shows<select id="pTime">${objOpts(TIMING_NAME,pv("timing"))}</select></label>
  <label>Sign-ups go to<select id="pDest">${objOpts(DEST_NAME,pv("dest"))}</select></label>
  <button class="btn primary" id="pSave">Queue changes</button>
  <details><summary style="cursor:pointer;font-weight:600">A/B test the pop-up</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${tp?`<p class="muted">A pop-up test is already ${tp.status}. See the A/B tests tab.</p>`:`<p class="muted" style="font-size:13px">Half of visitors see version B. Costs 1 day to set up.</p><label>Version B offer<select id="bOffer">${objOpts(OFFER_NAME,G.cfg.popup.offer)}</select></label><label>Version B timing<select id="bTime">${objOpts(TIMING_NAME,G.cfg.popup.timing)}</select></label><button class="btn" id="pTest">Queue test</button>`}</div></details></div>
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Lead magnet</h3>
  <label>Status<select id="lOn">${opts([["true","On"],["false","Off"]],String(lv("on")))}</select></label>
  <label>What it is<select id="lType">${objOpts(LEAD_NAME,lv("type"))}</select></label>
  <label>Sign-ups go to<select id="lDest">${objOpts(DEST_NAME,lv("dest"))}</select></label>
  <p class="muted" style="font-size:13px">A new lead magnet takes 3 days to create. Routing changes take half a day. A sequence with no emails sends people straight to the main list.</p>
  <button class="btn primary" id="lSave">Queue changes</button></div>
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>List rules</h3>
  <label>Double opt-in<select id="dOi">${opts([["false","Off"],["true","On"]],String(cfgVal(G,"doi")))}</select></label>
  <label>Sunset<select id="sUn">${objOpts(SUNSET_NAME,cfgVal(G,"sunset"))}</select></label>
  <p class="muted" style="font-size:13px">Double opt-in: about a quarter fewer sign-ups, better quality, fewer complaints. Sunset: stops campaigns to lapsed people (no open in 90 days).</p>
  <button class="btn primary" id="rSave">Queue changes</button></div></div>`;
 const q=(pairs,btn)=>{let n=0;for(const [path,val,label] of pairs){if(String(val)!==String(cfgVal(G,path))){lq(label,CFG_COST[path],{kind:"cfg",path,value:val});n++}}lnote(btn,n?`Added ${n} change${n>1?"s":""} to the build queue. ${n>1?"They go":"It goes"} live once the team builds ${n>1?"them":"it"} (see the Build queue tab).`:"Nothing changed.",!n)};
 $("pSave").onclick=()=>q([["popup.on",$("pOn").value==="true",`Pop-up ${$("pOn").value==="true"?"on":"off"}`],["popup.offer",$("pOffer").value,`Pop-up offer: ${OFFER_NAME[$("pOffer").value]}`],["popup.timing",$("pTime").value,`Pop-up timing: ${TIMING_NAME[$("pTime").value]}`],["popup.dest",$("pDest").value,`Pop-up sign-ups go to: ${DEST_NAME[$("pDest").value]}`]],"pSave");
 $("lSave").onclick=()=>q([["lead.on",$("lOn").value==="true",`Lead magnet ${$("lOn").value==="true"?"on":"off"}`],["lead.type",$("lType").value,`New lead magnet: ${LEAD_NAME[$("lType").value]}`],["lead.dest",$("lDest").value,`Lead magnet sign-ups go to: ${DEST_NAME[$("lDest").value]}`]],"lSave");
 $("rSave").onclick=()=>q([["doi",$("dOi").value==="true",`Double opt-in ${$("dOi").value==="true"?"on":"off"}`],["sunset",$("sUn").value,`Sunset: ${SUNSET_NAME[$("sUn").value]}`]],"rSave");
 if($("pTest"))$("pTest").onclick=()=>{const B={offer:$("bOffer").value,timing:$("bTime").value};if(B.offer===G.cfg.popup.offer&&B.timing===G.cfg.popup.timing){toast("Version B must differ from the live pop-up.");return}const id="t"+(++G.tid);G.tests.push({id,kind:"popup",B,status:"queued",a:{n:0,x:0},b:{n:0,x:0},label:`Pop-up: ${OFFER_NAME[G.cfg.popup.offer]}, ${TIMING_NAME[G.cfg.popup.timing].toLowerCase()} vs ${OFFER_NAME[B.offer]}, ${TIMING_NAME[B.timing].toLowerCase()}`,metric:"Sign-ups per visitor"});lq("A/B test: pop-up",1,{kind:"test",tid:id})};
}
function lnote(id,t,bad){const b=$(id);if(!b){toast(t);return}const w=b.parentNode,p=[...w.children].every(c=>c.tagName==="BUTTON")?w:b;const old=p.parentNode.querySelector(":scope > .lnote");if(old)old.remove();const s=document.createElement("p");s.className="lnote";s.setAttribute("role","status");s.style.cssText=`margin:0;padding:8px 10px;border-radius:8px;font-size:14px;border:1px solid ${bad?"var(--bad)":"var(--good)"};color:var(--ink);background:var(--panel2)`;s.textContent=(bad?"":"✓ ")+t;p.insertAdjacentElement("afterend",s)}
function toast(t){const d=document.createElement("div");d.className="tt";d.style.position="fixed";d.style.left="50%";d.style.bottom="calc(24px + env(safe-area-inset-bottom,0px))";d.style.transform="translateX(-50%)";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
function seqTable(G,id,v){
 const s=G.sstats[id+":"+v]||[],seq=v==="A"?G.seqs[id]:(G.tests.find(t=>t.kind==="seq"&&t.target===id&&t.status!=="done")||{}).B;
 if(!seq||!seq.emails.length)return `<p class="muted">No emails in this sequence yet.</p>`;
 const cust=SEQ_KIND[id]==="customer";let day=0;
 return `<div class="tablewrap"><table><thead><tr><th>Email</th><th>Day</th><th>Type</th><th>Subject</th><th>Sent</th><th>Open</th><th>Click</th><th>Unsub</th><th>${cust?"Add-on orders":"Orders"}</th><th>Revenue</th></tr></thead><tbody>${seq.emails.map((e,i)=>{day+=e.gap;const x=s[i];const tn=(cust?CTYPES:PTYPES).find(t=>t[0]===e.type);return `<tr><td>${i+1}</td><td>${day}</td><td style="font-family:var(--body)">${esc(tn?tn[1]:e.type)}</td><td style="font-family:var(--body)">${esc(SUBJ.find(t=>t[0]===e.subj)[1])}</td><td>${x?num(x.sent):"–"}</td><td>${x&&x.sent?pct(x.open/x.sent):"–"}</td><td>${x&&x.sent?pct(x.click/x.sent,2):"–"}</td><td>${x&&x.sent?pct(x.unsub/x.sent,2):"–"}</td><td>${x?fmtD(Math.round(x.orders*10)/10):"–"}</td><td>${x?gbp(x.rev):"–"}</td></tr>`}).join("")}</tbody></table></div>`;
}
function lSeq(G){
 const id=LV.seq,cur=G.seqs[id],dr=LV.draft[id]||(LV.draft[id]=dc(cur)),cust=SEQ_KIND[id]==="customer",T=cust?CTYPES:PTYPES;
 const tr=G.tests.find(t=>t.kind==="seq"&&t.target===id&&t.status!=="done");
 const inQ=G.queue.some(q=>q.patch.kind==="seq"&&q.patch.id===id);
 const cost=seqCost(cur,dr);
 $("lifeBody").innerHTML=`<div class="seg" id="seqPick">${Object.keys(SEQ_NAME).map(k=>`<button data-sq="${k}" class="${k===id?"on":""}">${SEQ_NAME[k]}${G.seqs[k].emails.length?` <small style="opacity:.7">· ${G.seqs[k].emails.length}</small>`:` <small style="opacity:.7">· none</small>`}</button>`).join("")}</div>
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h3>${SEQ_NAME[id]}</h3><span class="muted" style="font-size:13px">Stats since week ${G.since[id]}${!cust?` · offer code ${cur.discount}% off`:""}</span></div><p class="muted" style="font-size:14px">${SEQ_DESC[id]}</p>
 ${tr?`<h3 style="font-size:15px">Version A (live)</h3>`:""}${seqTable(G,id,"A")}${tr?`<h3 style="font-size:15px">Version B (${tr.status})</h3>${seqTable(G,id,"B")}`:""}</div>
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h3>Edit the sequence</h3><span class="muted" style="font-size:13px">${inQ?"A change to this sequence is already in the build queue.":""}</span></div>
 <p class="muted" style="font-size:13px">New sequence 1 day, each new email half a day, each changed email a quarter of a day. Edits apply to people who join after it goes live.</p>
 <div id="seqEd" style="display:flex;flex-direction:column;gap:8px">${dr.emails.map((e,i)=>`<div class="lever" style="grid-template-columns:auto repeat(3,minmax(0,1fr)) auto;gap:8px;padding:8px 0"><b style="font-family:var(--mono)">${i+1}</b><label style="font-size:12px">Days after ${i?"previous":"joining"}<input type="number" min="0" max="30" value="${e.gap}" data-i="${i}" data-f="gap" style="width:100%"></label><label style="font-size:12px">Type<select data-i="${i}" data-f="type">${opts(T,e.type)}</select></label><label style="font-size:12px">Subject line<select data-i="${i}" data-f="subj">${opts(SUBJ,e.subj)}</select></label><button class="linkbtn" data-del="${i}" aria-label="Remove email ${i+1}">Remove</button></div>`).join("")||`<p class="muted">No emails. Add one to build this sequence.</p>`}</div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="btn" id="addE">+ Add email</button>${cust?"":`<label style="font-size:13px;display:flex;gap:6px;align-items:center">Offer code<select id="sDisc">${opts([0,5,10,15,20,25].map(x=>[x,x+"% off"]),dr.discount)}</select></label>`}<button class="linkbtn" id="resetD">Reset to live version</button></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="qSeq" ${cost?"":"disabled"}>Queue as the live version (${fmtD(cost)} days)</button>${cur.emails.length&&!tr&&!cust?`<button class="btn" id="tSeq" ${cost?"":"disabled"}>A/B test against live (${fmtD(cost+1)} days)</button>`:""}</div></div>`;
 $("seqPick").onclick=e=>{const b=e.target.closest("[data-sq]");if(b){LV.seq=b.dataset.sq;renderLife()}};
 $("seqEd").addEventListener("change",e=>{const t=e.target;if(!t.dataset.f)return;const em=dr.emails[+t.dataset.i];em[t.dataset.f]=t.dataset.f==="gap"?clamp(Math.round(+t.value||0),0,30):t.value;renderLife()});
 $("seqEd").addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(b){dr.emails.splice(+b.dataset.del,1);renderLife()}});
 $("addE").onclick=()=>{dr.emails.push({gap:dr.emails.length?3:0,type:cust?"education":"value",subj:"benefit"});renderLife()};
 if($("sDisc"))$("sDisc").onchange=e=>{dr.discount=+e.target.value;renderLife()};
 $("resetD").onclick=()=>{LV.draft[id]=dc(cur);renderLife()};
 $("qSeq").onclick=()=>{if(!cost)return;lq(`${SEQ_NAME[id]} sequence: ${dr.emails.length} email${dr.emails.length===1?"":"s"}`,cost,{kind:"seq",id,seq:dc(dr)});LV.draft[id]=null};
 if($("tSeq"))$("tSeq").onclick=()=>{const tid="t"+(++G.tid);G.tests.push({id:tid,kind:"seq",target:id,B:dc(dr),status:"queued",a:{n:0,x:0,u:0},b:{n:0,x:0,u:0},label:`${SEQ_NAME[id]}: live sequence vs new version`,metric:"Buyers per person entering"});lq(`A/B test: ${SEQ_NAME[id]} sequence`,cost+1,{kind:"test",tid});LV.draft[id]=null};
}
function lCamp(G){
 const cp=G.cfg.camp,L=G.rows.at(-1),log=G.camplog.slice(0,15),wk=G.camplog.filter(c=>c.w>G.week-4);
 const agg=k=>wk.reduce((a,c)=>a+c[k]*(k==="sent"||k==="orders"||k==="rev"?1:c.sent),0);
 const sent=agg("sent"),ts=G.tests.find(t=>t.kind==="subj"&&t.status!=="done");
 const sh=[0,10,20,30,40,50,60,70,80,90,100].map(x=>[x,x+"%"]);
 $("lifeBody").innerHTML=`<div class="tiles">${lifeTile("Campaigns, last 4 weeks",num(wk.length))}${lifeTile("Emails sent",num(sent))}${lifeTile("Open rate",sent?pct(agg("open")/sent):"–")}${lifeTile("Click rate",sent?pct(agg("click")/sent,2):"–")}${lifeTile("Unsubscribes",sent?pct(agg("unsub")/sent,2):"–")}${lifeTile("Orders from campaigns",num(agg("orders")))}</div>
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>List health</h3><div style="display:flex;height:16px;border-radius:99px;overflow:hidden">${[["eng","var(--good)"],["risk","var(--warn)"],["lapsed","var(--bad)"]].map(([k,c])=>`<div style="width:${L[k]/L.list*100}%;background:${c}"></div>`).join("")}</div><div class="legend"><span>Engaged ${num(L.eng)} (opened in 30 days)</span><span>At risk ${num(L.risk)} (30 to 90 days)</span><span>Lapsed ${num(L.lapsed)} (90+ days)</span></div></div>
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Campaign plan</h3><p class="muted" style="font-size:13px">Planning costs no build time. A new plan starts next week.</p>
 <div class="grid3" style="gap:10px"><label>Campaigns per week<select id="cK">${opts([0,1,2,3,4,5,6,7].map(x=>[x,x]),cp.perWeek)}</select></label><label>Who gets them<select id="cA">${objOpts(AUD_NAME,cp.audience)}</select></label><label>Promo discount<select id="cD">${opts([0,5,10,15,20,25,30].map(x=>[x,x+"% off"]),cp.discount)}</select></label><label>Value / teaching share<select id="cV">${opts(sh,cp.value)}</select></label><label>Product-focused share<select id="cP">${opts(sh,cp.product)}</select></label><label>Promo share<select id="cR">${opts(sh,cp.promo)}</select></label><label>Subject line style<select id="cS">${opts(SUBJ,cp.subj)}</select></label></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="cSave">Use this plan from next week</button></div>
 <details><summary style="cursor:pointer;font-weight:600">A/B test subject line style</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${ts?`<p class="muted">A subject line test is already ${ts.status}.</p>`:`<label>Version B style<select id="sB">${opts(SUBJ,cp.subj==="plain"?"curiosity":"plain")}</select></label><button class="btn" id="sTest">Queue test (half a day)</button>`}</div></details></div>
 ${G.bf?bfCard(G):""}
 <div class="card"><h3 style="margin-bottom:8px">Recent campaigns</h3>${log.length?`<div class="tablewrap"><table><thead><tr><th>Week</th><th>Type</th><th>Audience</th><th>Sent</th><th>Open</th><th>Click</th><th>Unsub</th><th>Orders</th><th>Revenue</th></tr></thead><tbody>${log.map(c=>`<tr><td>${c.w}</td><td style="font-family:var(--body)">${{value:"Value",product:"Product",promo:"Promo"}[c.type]}</td><td>${num(c.aud)}</td><td>${num(c.sent)}</td><td>${pct(c.open)}</td><td>${pct(c.click,2)}</td><td>${pct(c.unsub,2)}</td><td>${fmtD(Math.round(c.orders*10)/10)}</td><td>${gbp(c.rev)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="muted">No campaigns sent yet. Advance a week.</p>`}</div>`;
 $("cSave").onclick=()=>{const n={perWeek:+$("cK").value,audience:$("cA").value,discount:+$("cD").value,value:+$("cV").value,product:+$("cP").value,promo:+$("cR").value,subj:$("cS").value};if(n.perWeek>0&&n.value+n.product+n.promo===0){lnote("cSave","Set at least one campaign type share above 0%.",true);return}if(Object.keys(n).every(k=>String(n[k])===String(cp[k]))){lnote("cSave","That's already your plan, so nothing changed.",true);return}G.cfg.camp=n;G.log.push({w:G.week,t:`Campaign plan: ${n.perWeek}/week to ${AUD_NAME[n.audience].toLowerCase()}, mix ${n.value}/${n.product}/${n.promo} value/product/promo, ${n.discount}% promo discount, ${n.subj} subject lines`});saveLife();renderLife();lnote("cSave",`Plan saved: ${n.perWeek}/week to ${AUD_NAME[n.audience].toLowerCase()}. It starts when you advance to week ${G.week+1}.`)};
 if($("bfSave"))$("bfSave").onclick=()=>{const n={disc:+$("bfD").value,sends:+$("bfK").value,aud:$("bfA").value,existing:$("bfE").value==="true"},o=G.bf.plan;if(Object.keys(n).every(k=>String(n[k])===String(o[k]))){lnote("bfSave","That's already the plan, so nothing changed.",true);return}G.bf.plan=n;G.log.push({w:G.week,t:`Black Friday plan: ${n.disc}% off, ${n.sends} email${n.sends===1?"":"s"} in sale week to ${AUD_NAME[n.aud].toLowerCase()}, ${n.existing?"existing subscribers can use the code":"new customers only"}`});saveLife();renderLife();lnote("bfSave","Black Friday plan saved. It runs in week "+G.bf.week+".")};
 if($("sTest"))$("sTest").onclick=()=>{const B={subj:$("sB").value};if(B.subj===cp.subj){toast("Version B must differ.");return}const id="t"+(++G.tid);G.tests.push({id,kind:"subj",B,status:"queued",a:{n:0,x:0},b:{n:0,x:0},label:`Campaign subject lines: ${cp.subj} vs ${B.subj}`,metric:"Open rate"});lq("A/B test: campaign subject lines",.5,{kind:"test",tid:id})};
}
function bfCard(G){const P=G.bf.plan,bw=G.bf.week,lock=G.week>=bw,r=G.rows[bw];
 return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Black Friday plan (week ${bw})</h3>
 ${lock?`<p>Ran in week ${bw}: ${P.disc}% off, ${P.sends} email${P.sends===1?"":"s"} to ${esc(AUD_NAME[P.aud].toLowerCase())}, ${P.existing?"existing subscribers could use the code":"new customers only"}.</p>${r?`<p class="muted" style="font-size:14px">Sale week: ${num(r.first)} new subscribers (week 0: ${num(G.rows[0].first)}), revenue ${gbp(r.rev)} (week 0: ${gbp(G.rows[0].rev)}), spam complaints ${pct(r.complaint,3)}.</p>`:""}`:
 `<p class="muted" style="font-size:13px">In sale week your normal campaign plan is replaced by these sale emails. Shoppers are in a buying mood and traffic roughly doubles. Planning costs no build time; the plan locks when the sale starts.</p>
 <div class="grid3" style="gap:10px"><label>Discount<select id="bfD">${opts([0,10,15,20,25,30,40].map(x=>[x,x+"% off"]),P.disc)}</select></label><label>Emails in sale week<select id="bfK">${opts([1,2,3,4,5,6].map(x=>[x,x]),P.sends)}</select></label><label>Who gets them<select id="bfA">${objOpts(AUD_NAME,P.aud)}</select></label><label>Existing subscribers<select id="bfE">${opts([["true","Can use the code on their next box"],["false","New customers only"]],String(P.existing))}</select></label></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="bfSave">Save Black Friday plan</button></div>`}</div>`}
function lCust(G){
 const b=G.subs,S=b.reduce((a,x)=>a+x,0),q=onboardQ(G.seqs.onboard),C=G.cfg;
 const rate=i=>LT.churnM[i]*(i<3?q:1)*(C.preRenewal?.95:1)*(C.pause?.9:1)*(i<2?1+G.dsc*.7:1+G.dsc*.25)*(1-LT.save[C.saveOffer]);
 const R=G.reasons,rt=R.notice+R.price+R.much+R.other;
 const l4=G.rows.slice(-4),canc=l4.reduce((a,r)=>a+r.cancels,0),sv=l4.reduce((a,r)=>a+r.saves,0),re=l4.reduce((a,r)=>a+r.reacts,0);
 $("lifeBody").innerHTML=`<div class="tiles">${lifeTile("Active subscribers",num(S))}${lifeTile("Cancellation attempts, 4 weeks",num(canc))}${lifeTile("Saved by save offer",canc?pct(sv/canc,0):"–",num(sv)+" people")}${lifeTile("Won back, 4 weeks",num(re))}${lifeTile("Failed payments, 4 weeks",num(l4.reduce((a,r)=>a+(r.failed||0),0)),"renewals that didn't go through")}${lifeTile("Discount-acquired share",pct(G.dsc,0),"of subscribers")}</div>
 <div class="card"><h3 style="margin-bottom:8px">Subscribers by tenure</h3><div class="tablewrap"><table><thead><tr><th>Tenure</th><th>Subscribers</th><th>Share</th><th>Monthly churn now</th></tr></thead><tbody>${["Month 1","Month 2","Month 3","Months 4 to 6","Month 7+"].map((n,i)=>`<tr><td style="font-family:var(--body)">${n}</td><td>${num(b[i])}</td><td>${pct(b[i]/S,0)}</td><td>${pct(rate(i))}</td></tr>`).join("")}</tbody></table></div><p class="muted" style="font-size:13px;margin-top:8px">Most subscription brands lose the most people in the first three months.</p></div>
 <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Why people cancel${G.week?"":" (from week 1)"}</h3>${rt?[["notice","Didn't notice a difference"],["price","Too expensive"],["much","Have too much product"],["other","Other"]].map(([k,n])=>`<div style="display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr) 48px;gap:8px;align-items:center;font-size:14px"><span>${n}</span><div style="height:12px;background:var(--panel2);border-radius:99px;overflow:hidden"><div style="height:100%;width:${R[k]/rt*100}%;background:var(--accent)"></div></div><span style="font-family:var(--mono);font-size:12.5px;text-align:right">${pct(R[k]/rt,0)}</span></div>`).join(""):`<p class="muted">Cancellation survey answers show up after the first week.</p>`}</div>
 <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Retention settings</h3>
 <div class="grid3" style="gap:10px"><label>Pause option<select id="kP">${opts([["false","Off"],["true","On (3 days to build)"]],String(cfgVal(G,"pause")))}</select></label><label>Save offer when cancelling<select id="kS">${objOpts(SAVE_NAME,cfgVal(G,"saveOffer"))}</select></label><label>Pre-renewal reminder<select id="kR">${opts([["false","Off"],["true","On (1 day)"]],String(cfgVal(G,"preRenewal")))}</select></label></div>
 <p class="muted" style="font-size:13px">Paused subscribers aren't billed. Discount saves keep people but cost 60% of a box each and attract more cancellations later. The onboarding and win-back sequences are in the Sequences tab.</p>
 <button class="btn primary" id="kSave">Queue changes</button></div>`;
 $("kSave").onclick=()=>{const pairs=[["pause",$("kP").value==="true",`Pause option ${$("kP").value==="true"?"on":"off"}`],["saveOffer",$("kS").value,`Save offer: ${SAVE_NAME[$("kS").value]}`],["preRenewal",$("kR").value==="true",`Pre-renewal reminder ${$("kR").value==="true"?"on":"off"}`]];let n=0;for(const [p,v,l] of pairs)if(String(v)!==String(cfgVal(G,p))){lq(l,CFG_COST[p],{kind:"cfg",path:p,value:v});n++}lnote("kSave",n?`Added ${n} change${n>1?"s":""} to the build queue (see the Build queue tab).`:"Nothing changed.",!n)};
}
function zconf(a,b){if(!a.n||!b.n)return null;const pA=a.x/a.n,pB=b.x/b.n,p=(a.x+b.x)/(a.n+b.n),se=Math.sqrt(p*(1-p)*(1/a.n+1/b.n));if(!se)return null;const z=Math.abs(pB-pA)/se;const t=1/(1+.2316419*z),d=.3989423*Math.exp(-z*z/2),pr=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return 1-2*pr}
function lTests(G){
 const T=[...G.tests].reverse();
 $("lifeBody").innerHTML=`<div class="card"><p class="muted" style="font-size:14px">Set up tests from the Acquisition, Sequences and Campaigns tabs. Each runs on half the traffic, list or sign-ups. The usual bar is 95% confidence. Small samples swing about, so give tests time, especially sequence tests, which need sign-ups to finish the sequence.</p></div>
 ${T.length?T.map(t=>{const c=zconf(t.a,t.b),pA=t.a.n?t.a.x/t.a.n:0,pB=t.b.n?t.b.x/t.b.n:0,up=pA?pB/pA-1:0,dp=t.kind==="seq"?2:t.kind==="popup"?2:1;
  return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h3>${esc(t.label)}</h3><span class="pill ${t.status==="running"?"tried":t.status==="done"?"done":"new"}">${t.status==="running"?`Running since week ${t.startW}`:t.status==="done"?esc(t.result||"Finished"):"In build queue"}</span></div>
  ${t.status==="queued"?"":`<div class="tablewrap"><table><thead><tr><th>Version</th><th>${t.kind==="seq"?"People entered":t.kind==="popup"?"Visitors":"Emails delivered"}</th><th>${t.kind==="seq"?"Buyers":t.kind==="popup"?"Sign-ups":"Opens"}</th><th>${esc(t.metric)}</th>${t.kind==="seq"?"<th>Unsub per person</th>":""}</tr></thead><tbody><tr><td>A (live)</td><td>${num(t.a.n)}</td><td>${fmtD(Math.round(t.a.x*10)/10)}</td><td>${pct(pA,dp)}</td>${t.kind==="seq"?`<td>${t.a.n?pct((t.a.u||0)/t.a.n,1):"–"}</td>`:""}</tr><tr><td>B</td><td>${num(t.b.n)}</td><td>${fmtD(Math.round(t.b.x*10)/10)}</td><td>${pct(pB,dp)}</td>${t.kind==="seq"?`<td>${t.b.n?pct((t.b.u||0)/t.b.n,1):"–"}</td>`:""}</tr></tbody></table></div>
  <p style="font-size:14px">${t.a.n&&t.b.n?`B is <b>${up>=0?"+":""}${(up*100).toFixed(1)}%</b> against A. Confidence that the difference is real: <b>${c==null?"–":pct(c,0)}</b>${c!=null&&c<.95?" (not yet at 95%)":""}.`:"Waiting for data."}</p>
  ${t.status==="running"?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-roll="${t.id}">Roll out B</button><button class="btn" data-keep="${t.id}">Keep A and end the test</button></div>`:""}`}</div>`}).join(""):`<div class="card"><p class="muted">No tests yet.</p></div>`}`;
 $("lifeBody").onclick=e=>{const r=e.target.closest("[data-roll]"),k=e.target.closest("[data-keep]");if(!r&&!k)return;const t=G.tests.find(x=>x.id===(r||k).dataset[r?"roll":"keep"]);if(!t||t.status!=="running")return;const c=zconf(t.a,t.b),pA=t.a.n?t.a.x/t.a.n:0,pB=t.b.n?t.b.x/t.b.n:0;
  if(r){if(t.kind==="popup")Object.assign(G.cfg.popup,t.B);else if(t.kind==="seq"){G.seqs[t.target]=dc(t.B);G.since[t.target]=G.week;delete G.sstats[t.target+":A"];fixFlow(G,t.target)}else G.cfg.camp.subj=t.B.subj}
  t.status="done";t.endW=G.week;t.conf=c??0;t.correct=r?pB>pA:pB<=pA;t.result=`${r?"Rolled out B":"Kept A"} in week ${G.week}${c!=null?` at ${pct(c,0)} confidence`:""}`;G.log.push({w:G.week,t:`Test ended: ${t.label}. ${t.result}.`});saveLife();renderLife()};
}
function lChanges(G){
 $("lifeBody").innerHTML=`<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Build queue</h3><p class="muted" style="font-size:13.5px">Your team has ${(G.cap||LIFE.cap)} days a week. Items are built in order, so put the most important first.</p>${G.queue.length?G.queue.map((q,i)=>`<div class="mrow" style="cursor:default"><span><b>${esc(q.label)}</b><br><span class="muted" style="font-size:13px">${fmtD(q.cost)} days${q.left<q.cost?` · ${fmtD(q.cost-q.left)} done`:""} · live in week ${eta(G,i)}</span></span><span style="display:flex;gap:6px">${i>0?`<button class="btn" data-up="${i}" aria-label="Move up">↑</button>`:""}${q.left===q.cost?`<button class="btn" data-x="${i}">Cancel</button>`:""}</span></div>`).join(""):`<p class="muted">Nothing queued.</p>`}</div>
 <div class="card" style="display:flex;flex-direction:column;gap:6px"><h3>Decision log</h3>${G.log.length?[...G.log].reverse().map(l=>`<div class="ev"><span class="m">W${l.w}</span><span>${esc(l.t)}</span></div>`).join(""):`<p class="muted">Your decisions will be logged here, and Sam reads them in the debrief.</p>`}</div>`;
 $("lifeBody").onclick=e=>{const u=e.target.closest("[data-up]"),x=e.target.closest("[data-x]");if(u){const i=+u.dataset.up;[G.queue[i-1],G.queue[i]]=[G.queue[i],G.queue[i-1]];saveLife();renderLife()}if(x){const i=+x.dataset.x,q=G.queue[i];if(q.patch.kind==="test"){const t=G.tests.find(t=>t.id===q.patch.tid);if(t)G.tests.splice(G.tests.indexOf(t),1)}G.queue.splice(i,1);G.log.push({w:G.week,t:"Cancelled: "+q.label});saveLife();renderLife()}};
}
function seqOutline(s,cust){let d=0;return s.emails.length?s.emails.map(e=>{d+=e.gap;return `day ${d} ${e.type} (${e.subj})`}).join(", ")+(cust?"":`; code ${s.discount}% off`):"none (people go straight to the main list)"}
function cfgOutline(c){return `Pop-up: ${c.popup.on?`${OFFER_NAME[c.popup.offer]}, ${TIMING_NAME[c.popup.timing].toLowerCase()}, to ${DEST_NAME[c.popup.dest].toLowerCase()}`:"off"}. Lead magnet: ${c.lead.on?`${LEAD_NAME[c.lead.type]}, to ${DEST_NAME[c.lead.dest].toLowerCase()}`:"off"}. Double opt-in ${c.doi?"on":"off"}. Sunset: ${SUNSET_NAME[c.sunset]}. Campaigns: ${c.camp.perWeek}/week to ${AUD_NAME[c.camp.audience].toLowerCase()}, mix ${c.camp.value}/${c.camp.product}/${c.camp.promo} value/product/promo, ${c.camp.discount}% promo discount, ${c.camp.subj} subjects. Pause ${c.pause?"on":"off"}. Save offer: ${SAVE_NAME[c.saveOffer]}. Pre-renewal reminder ${c.preRenewal?"on":"off"}.`}
function lifeSummary(run){
 const G=run.G,M=LMISSIONS.find(m=>m.id===run.mission),r=G.rows,H=G.week;
 const S0=G.start||lifeNew(run.mission);
 const cps=[...new Set([0,Math.floor(H/4),Math.floor(H/2),Math.floor(H*3/4),H])].filter(w=>r[w]);
 const sg=x=>x.sign.popup+x.sign.lead+x.sign.footer;
 const lines=[["MRR",x=>gbp(x.mrr)],["Active subscribers",x=>num(x.S)],["New subscribers that week",x=>num(x.first)],["Monthly churn",x=>pct(x.churn)],["Sign-ups that week",x=>num(sg(x))],["Engaged share of list",x=>pct(x.eng/x.list,0)],["Inbox placement",x=>pct(x.inbox)],["Spam complaints per send",x=>pct(x.complaint,3)]];
 const tbl=lines.map(([n,f])=>`- ${n}: ${cps.map(w=>`week ${w} ${f(r[w])}`).join(" | ")}`).join("\n");
 const src=["popup","lead","footer"].map(s=>{const cr=cohortRate(G,s);return `- ${SRC_NAME[s]}: ${num(G.src[s].sign)} sign-ups over the run, opt-in ${G.src[s].seen?pct(G.src[s].sign/G.src[s].seen,2):"n/a"}, bought within 30 days ${cr==null?"n/a":pct(cr)}`}).join("\n");
 const seqs=Object.keys(SEQ_NAME).map(k=>`- ${SEQ_NAME[k]}: start ${seqOutline(S0.seqs[k],SEQ_KIND[k]==="customer")}. Now: ${seqOutline(G.seqs[k],SEQ_KIND[k]==="customer")}`).join("\n");
 const tests=G.tests.map(t=>{const c=zconf(t.a,t.b);return `- ${t.label}: A ${t.a.n?pct(t.a.x/t.a.n,2):"n/a"} vs B ${t.b.n?pct(t.b.x/t.b.n,2):"n/a"} (${t.metric}), confidence ${c==null?"n/a":pct(c,0)}, ${t.status==="done"?t.result:t.status}`}).join("\n")||"- None";
 return `BUSINESS: Rooted, a DTC women's health supplement subscription at £29 a month, gross margin 68%. CRM owns email, retention and the website sign-up points.
MISSION (lifecycle, played week by week, ${M.weeks} weeks): ${M.title}. ${M.brief}
${M.goal?`GOAL: ${M.goal}. OUTCOME: ${run.ok?"Complete":"Not achieved"}. ${run.goalVal||""}`:"MODE: Sandbox, no goal."}
Weeks played: ${H}. Team capacity: ${(G.cap||LIFE.cap)} build days a week; changes queue and go live when built.
STARTING SETUP: ${cfgOutline(S0.cfg)}
SETUP NOW: ${cfgOutline(G.cfg)}
SEQUENCES:
${seqs}
KPIs AT CHECKPOINTS:
${tbl}
SIGN-UP SOURCES:
${src}
A/B TESTS:
${tests}
${M.diag?`HEALTH CHECK: the three hidden weak areas were ${(G.hidden||[]).map(id=>{const p=PROBLEMS.find(x=>x.id===id);return `${p.area} (${p.what}) [${p.fixed(G)?"fixed by the end":"NOT fixed"}]`}).join("; ")}. His diagnosis: ${G.diagnosis?`locked in at week ${G.diagW}: ${G.diagnosis.map(id=>PROBLEMS.find(p=>p.id===id).area).join(", ")}`:"never locked in"}. Healthy areas that ended below standard: ${PROBLEMS.filter(p=>!(G.hidden||[]).includes(p.id)&&!p.fixed(G)).map(p=>p.area).join(", ")||"none"}. Ask how he spotted each one (or what he looked at instead), and what evidence would have pointed to anything he missed.
`:""}${M.id==="L4"?"TURNAROUND: the predecessor mailed the whole list (including 30k+ lapsed) five times a week with 80% promos and curiosity subjects, so reputation and inbox placement were collapsing. The pop-up dumped 15%-off sign-ups straight onto the list, lead-magnet sign-ups got four hard offers in four days, onboarding was two upsells, the save offer was a heavy discount and win-back offered 40% off. The key judgement: promos were genuinely driving orders, so the fix was mainly who they went to (hygiene) before cutting volume, then retention and acquisition. Ask what he fixed first and why, and what he kept from the predecessor.\n":""}${G.surpOn?`SURPRISE MODE: he chose to play with random events he didn't control. Told events arrived as colleague messages; silent ones only showed in the data. Events this run:
${(G.surp||[]).map(ev=>{const S=SURPRISES.find(s=>s.id===ev.id),r=surpResp(G,ev);return `- ${S.title} [${S.kind==="told"?`told by ${S.from} in week ${ev.m}`:"silent"}], weeks ${ev.s} to ${ev.e}: ${ev.none?"no effect (nothing routed into a sequence)":surpWhat(ev)} Setup when it started: ${ev.snap?cfgOutline(ev.snap):"n/a"} His first related change: ${r?`week ${r.w}: ${r.t}`:"none"}. Strong response: ${S.strong}`}).join("\n")}
For each silent event, ask when he noticed and which number tipped him off (or, if he missed it, what he would watch for next time). For told events, ask how he weighed the message against the data, especially if the founder asked him to match a discount.
`:""}${M.id==="L6"?`BLACK FRIDAY: sale in week ${G.bf.week}. Inherited plan: 40% off, 5 emails to everyone, existing subscribers could use the code. His plan: ${G.bf.plan.disc}% off, ${G.bf.plan.sends} emails to ${AUD_NAME[G.bf.plan.aud].toLowerCase()}, ${G.bf.plan.existing?"existing subscribers included":"new customers only"}. Model rules: sale week doubles traffic and lifts buying intent; sale emails to lapsed people spike complaints; a code for existing subscribers gives away revenue on boxes they'd have paid for anyway; customers acquired at deeper discounts cancel much faster in the following weeks. Ask how he chose the discount and audience, what he expected the sale cohort to do afterwards, and whether he'd have argued with the founder about running it at all.
`:""}${M.id==="L7"?`TESTS: ${G.tests.map(t=>`${t.label}: ${t.status==="done"?`ended week ${t.endW} at ${pct(t.conf||0,0)} confidence, ${t.correct?"right call":"WRONG call"}`:t.status}`).join("; ")||"none"}. Model rules: subject-line tests get huge samples so they settle fast; pop-up tests take weeks; sequence tests rarely reach 95% in 16 weeks because few people enter them. Ask how he chose what to test, how he handled tests that weren't reaching significance, and what he'd do with a result that contradicted best practice.
`:""}${M.id==="L8"?"HALF THE TEAM: 1.5 build days a week. Campaign plan changes cost nothing; sequences and settings cost build days. Ask how he ranked the backlog, what he deliberately left broken, and why.\n":""}${M.id==="L9"?"MONTH-ONE CLIFF: inherited instant 15%-off pop-up, 3-offer welcome, promo-heavy 25%-off campaigns, onboarding of two upsells, no save offer. Month-1 churn is driven by the onboarding experience, discount-driven sign-ups, and what happens when someone tries to cancel. Ask how he found where people were dropping out, and how he protected sign-ups while fixing retention.\n":""}DECISION LOG (week: action):
${G.log.map(l=>`- W${l.w}: ${l.t}`).join("\n")||"- No decisions logged"}
NOTE: Simplified simulation. Its rules include: lead-magnet sign-ups have content intent and respond badly to early hard offers; value, story and proof emails build trust that lifts later offer conversion; tight gaps raise unsubscribes; promo campaigns drive orders but lapsed and at-risk mailing hurts deliverability; onboarding with education and a check-in in the first 5 weeks cuts month 1 to 3 churn; pause and save offers keep subscribers but cost revenue; discount-acquired customers churn faster; tests split traffic 50/50 and confidence comes from a two-proportion z-test.`;
}
function renderLifeHome(){
 const runs=RUNS.filter(r=>r.kind==="life");
 $("lifeList").innerHTML=LMISSIONS.map(m=>{const rs=runs.filter(r=>r.mission===m.id),open=rs.find(r=>(r.week??r.G?.week??0)<m.weeks),won=rs.some(r=>r.ok);
  return `<div class="card biz"><div style="display:flex;justify-content:space-between;gap:8px"><span class="tag">${m.weeks} weeks</span>${won?`<span class="pill done">Complete</span>`:rs.length?`<span class="pill tried">${rs.length} ${rs.length===1?"run":"runs"}</span>`:""}</div><div><h2>${esc(m.title)}</h2><p class="muted" style="font-size:14px">${esc(m.goal||m.brief)}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${open?`<button class="btn primary" data-lcont="${esc(open.id)}">Continue (week ${open.week??open.G.week})</button><button class="btn" data-lnew="${m.id}">Start again</button>`:`<button class="btn primary" data-lnew="${m.id}">Start</button>`}</div><label style="display:flex;flex-direction:row;align-items:center;gap:8px;font-size:13.5px;color:var(--muted);cursor:pointer"><input type="checkbox" data-surp="${m.id}"> Surprise mode for a new start</label></div>`}).join("");
}
document.addEventListener("click",e=>{const n=e.target.closest("[data-lnew]"),c=e.target.closest("[data-lcont]");if(n){const t=document.querySelector(`[data-surp="${n.dataset.lnew}"]`);startLife(n.dataset.lnew,!!(t&&t.checked))}if(c){const r=RUNS.find(x=>x.id===c.dataset.lcont);if(r)openLifeRun(r)}});
/* ===================== END LIFECYCLE UI ===================== */

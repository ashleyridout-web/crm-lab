/* ===================== LIFECYCLE ENGINE (Rooted, weekly) ===================== */
const LIFE={price:29,gm:.68,addon:15,cap:3};
const LT={
 popSeen:{immediate:.7,delay:.55,scroll:.4,exit:.35},
 popTime:{immediate:.8,delay:1,scroll:1.05,exit:1.15},
 popOpt:{none:.015,pct10:.045,pct15:.052,freeship:.038,gift:.05},
 popDs:{none:.15,pct10:.45,pct15:.55,freeship:.35,gift:.3},
 popIntent:{none:.8,pct10:1,pct15:1,freeship:.95,gift:1.05},
 popDisc:{none:0,pct10:10,pct15:15,freeship:5,gift:5},
 leadOpt:{guide:.025,mealplan:.03,quiz:.045},
 leadIntent:{guide:.75,mealplan:.85,quiz:1.3},
 ptype:{value:{click:.09,conv:.02,unsub:.0012,trust:1},story:{click:.07,conv:.05,unsub:.0016,trust:.8},proof:{click:.08,conv:.08,unsub:.002,trust:.6},offer:{click:.12,conv:.22,unsub:.004,trust:0},urgency:{click:.1,conv:.24,unsub:.007,trust:-.3}},
 ctype:{education:{click:.1,unsub:.001},checkin:{click:.08,unsub:.0008},story:{click:.07,unsub:.001},upsell:{click:.09,unsub:.003}},
 subj:{plain:.97,curiosity:1.08,benefit:1.03,personal:1.05},
 subjClick:{plain:1,curiosity:.92,benefit:1.08,personal:1.02},
 cOpen:{eng:.38,risk:.12,lapsed:.03},
 cComp:{eng:.0003,risk:.0012,lapsed:.0035},
 camp:{value:{click:.06,conv:.025,unsub:.0015},product:{click:.07,conv:.045,unsub:.002},promo:{click:.09,conv:.05,unsub:.003}},
 churnM:[.22,.15,.11,.08,.05],
 age:[1/4.33,1/4.33,1/4.33,1/13,0],
 save:{none:0,pause:.15,skip:.12,discount:.22}
};
const SEQ_KIND={welcome:"prospect",lead:"prospect",onboard:"customer",winback:"winback"};
const dc=o=>JSON.parse(JSON.stringify(o));
function lifeBlank(){return {
 week:0,
 cfg:{popup:{on:true,offer:"pct15",timing:"immediate",dest:"welcome"},lead:{on:true,type:"guide",dest:"list"},doi:false,sunset:"off",
  camp:{perWeek:3,value:10,product:30,promo:60,audience:"all",discount:15,subj:"plain"},pause:false,saveOffer:"none",preRenewal:false},
 seqs:{welcome:{discount:15,emails:[{gap:0,type:"offer",subj:"benefit"},{gap:1,type:"offer",subj:"plain"},{gap:2,type:"urgency",subj:"plain"}]},
  lead:{discount:10,emails:[]},onboard:{discount:0,emails:[]},winback:{discount:20,emails:[{gap:7,type:"offer",subj:"plain"}]}},
 list:{eng:14000,risk:9000,lapsed:19000,ds:.35,intent:.8},
 subs:[700,550,450,1100,2400],dsc:.3,rep:78,pendReact:0,
 pipe:[],recent:[],coh:{popup:{},lead:{},footer:{}},since:{welcome:0,lead:0,onboard:0,winback:0},
 sstats:{},src:{popup:{seen:0,sign:0},lead:{seen:0,sign:0},footer:{seen:0,sign:0}},srcW:[],
 camplog:[],queue:[],tests:[],log:[],rows:[],reasons:{notice:0,price:0,much:0,other:0},seed:12345,tid:0,inbox:[]
}}
/* ---- surprise mode ---- */
const SURPRISES=[
 {id:"gmail",kind:"silent",title:"Gmail tightened its spam filtering",len:0,rel:/engaged|Sunset/i,
  what:"From week {s}, Gmail filtered much harder on engagement, so mailing people who rarely open did far more damage to inbox placement than before.",
  strong:"Notice inbox placement sliding with no change on your side, then narrow campaigns to engaged (and at-risk) people and tighten the sunset rule."},
 {id:"bots",kind:"silent",title:"Bot sign-up attack",len:6,rel:/Double opt-in on|engaged only|Sunset/i,
  what:"In weeks {s} to {e}, bots filled the sign-up forms with fake addresses, including spam traps. Sign-ups and opt-in rates jumped but none of them were real people, and mailing the traps damaged sender reputation.",
  strong:"Spot sign-ups and opt-in rates jumping with no change on your side while 30-day buyers fall, turn on double opt-in, and keep campaigns away from the unengaged part of the list."},
 {id:"flow",kind:"silent",title:"A sequence trigger broke",len:0,
  what:"In week {s}, an ESP update broke the trigger for the {seq} sequence. New sign-ups skipped it and went straight onto the main list until it was rebuilt.",
  strong:"Notice the sequence's Sent numbers stop growing and its orders dry up, then rebuild or re-queue the sequence."},
 {id:"payfail",kind:"silent",title:"Card payments started failing",len:4,rel:/Pre-renewal reminder on/i,
  what:"In weeks {s} to {e}, a payment processor problem made far more renewals fail, so subscribers dropped off without choosing to cancel.",
  strong:"Spot churn jumping while the cancellation reasons stay the same, find the failed payments on the Customers tab, and turn on pre-renewal reminders so people update their cards."},
 {id:"stock",kind:"told",title:"Stock shortage",from:"Priya (Ops)",lead:1,len:3,rel:/Campaign plan|Pop-up|onboarding/i,
  msg:"Heads up: the hormone blend is out of stock from next week for about three weeks. New orders will ship two to three weeks late. Existing subscribers are covered from reserve stock.",
  what:"In weeks {s} to {e}, new orders shipped late, so far more first-month customers cancelled.",
  strong:"Tell new customers what's happening: an early onboarding email (within a few days of ordering, not an upsell) sets expectations about the delay and stops most of the extra cancellations. Don't pile on extra promos to new people while you can't ship to them."},
 {id:"comp",kind:"told",title:"Competitor sale",from:"Hannah (Founder)",lead:0,len:4,rel:/discount|Save offer|Campaign plan|Pause option/i,
  msg:"Bloom Daily has just launched 40% off the first box, running for a month. Our conversion is going to take a hit. Should we match it?",
  what:"In weeks {s} to {e}, a competitor's 40%-off offer cut conversion and pulled price-sensitive subscribers away.",
  strong:"Hold price rather than start a discount war (deeper discounts train the list and bring in deal-seekers who churn), protect existing subscribers with a pause or save offer, and lean on value and proof."},
 {id:"press",kind:"told",title:"Press feature",from:"Tom (Marketing)",lead:1,len:2,rel:/Pop-up|Lead magnet|welcome|nurture/i,
  msg:"Great news: we're the lead feature in The Midlife Edit newsletter next week (about 400k readers). Expect a big traffic spike for a week or two.",
  what:"In weeks {s} to {e}, a press feature brought a big spike of high-intent visitors.",
  strong:"Before the spike lands, make sure the pop-up and lead magnet capture well and route into strong sequences, so the extra traffic turns into subscribers."}
];
function routedSeq(G){for(const s of ["popup","lead"]){const c=G.cfg[s];if(c.on&&c.dest!=="list"&&G.seqs[c.dest].emails.length)return c.dest}return null}
function pickSurprises(G,H){
 const n=H<=10?(Math.random()<.5?1:2):H<=16?2:H<=26?3:4;
 const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const pool=sh(SURPRISES.map(s=>s.id)),kind=id=>SURPRISES.find(s=>s.id===id).kind;
 let pick=pool.slice(0,n);
 for(const k of ["silent","told"])if(n>=2&&!pick.some(id=>kind(id)===k)){const add=pool.find(id=>kind(id)===k&&!pick.includes(id));const i=pick.findIndex(id=>kind(id)!==k&&pick.filter(x=>kind(x)===kind(id)).length>1);pick[i>=0?i:pick.length-1]=add}
 pick=sh(pick);
 return pick.map((id,i)=>{const S=SURPRISES.find(s=>s.id===id),lo=2+Math.floor((H-5)*i/n),hi=2+Math.floor((H-5)*(i+1)/n)-1,s=lo+Math.floor(Math.random()*Math.max(1,hi-lo+1));
  return {id,s,e:S.len?Math.min(H,s+S.len-1):H,m:S.kind==="told"?Math.max(1,s-S.lead):null}});
}
function fixFlow(G,seqId,isRoute){for(const ev of G.surp||[])if(ev.id==="flow"&&ev.seq&&!ev.fixedW&&G.week>=ev.s&&(isRoute||seqId===ev.seq))ev.fixedW=G.week}
function surpFx(G,w){
 const x={traffic:1,intent:1,conv:1,churn:1,ch0:1,gmail:false,bots:0,pay:0,flow:null};
 for(const ev of G.surp||[]){
  const S=SURPRISES.find(s=>s.id===ev.id),on=w>=ev.s&&w<=ev.e;
  if(S.kind==="told"&&w===ev.m)(G.inbox||(G.inbox=[])).push({w,from:S.from,text:S.msg,id:ev.id});
  if(w===ev.s){ev.snap=dc(G.cfg);if(ev.id==="flow"){ev.seq=routedSeq(G);if(!ev.seq)ev.none=true}}
  if(ev.id==="gmail"&&w>=ev.s)x.gmail=true;
  if(ev.id==="bots"&&on)x.bots=1;
  if(ev.id==="payfail"&&on)x.pay=1;
  if(ev.id==="flow"&&ev.seq&&w>=ev.s&&!ev.fixedW)x.flow=ev.seq;
  if(ev.id==="stock"&&w>=ev.s&&w<=ev.e+2)x.ch0=1+1.8*(G.seqs.onboard.emails.length&&G.seqs.onboard.emails[0].gap<=3&&G.seqs.onboard.emails[0].type!=="upsell"?.35:1);
  if(ev.id==="comp"&&on){x.conv*=.8;x.churn*=1.12}
  if(ev.id==="press"&&on){x.traffic*=w===ev.s?2.5:1.6;x.intent*=1.1}
 }
 return x;
}
function onboardQ(seq){
 if(!seq.emails.length)return 1;
 let day=0,edu=0,chk=0,story=0,early=0;
 for(const e of seq.emails){day+=e.gap;if(day<=35){if(e.type==="education")edu++;if(e.type==="checkin"&&day>=14)chk=1;if(e.type==="story")story=1}if(e.type==="upsell"&&day<14)early=1}
 return clamp(1-.05*Math.min(edu,3)-.05*chk-.02*story+.05*early,.78,1.06);
}
function stat(G,key,i){const a=G.sstats[key]||(G.sstats[key]=[]);return a[i]||(a[i]={sent:0,open:0,click:0,unsub:0,orders:0,rev:0})}
function enterSeq(G,seqId,n,meta,day){
 const seq=G.seqs[seqId];
 const t=G.tests.find(x=>x.kind==="seq"&&x.status==="running"&&x.target===seqId);
 const parts=t?[["A",n/2,seq],["B",n/2,t.B]]:[["A",n,seq]];
 for(const [v,m,s] of parts){
  if(!s.emails.length)continue;
  if(t){t[v==="A"?"a":"b"].n+=m}
  G.pipe.push({seq:seqId,v,tid:t?t.id:null,n:m,emails:dc(s.emails),disc:s.discount,idx:0,next:day+s.emails[0].gap,trust:0,offer:false,openSum:0,sent:0,w:G.week,...meta});
 }
}
function toList(G,n,meta){
 const L=G.list,tot=L.eng+L.risk+L.lapsed;
 L.ds=(L.ds*tot+n*meta.ds)/(tot+n);L.intent=(L.intent*tot+n*meta.intent)/(tot+n);
 const e=meta.eng??.65;L.eng+=n*e;L.risk+=n*(1-e);
 if(meta.src&&G.coh[meta.src])G.recent.push({src:meta.src,w:meta.cw??G.week,n:n*e});
}
function credit(G,src,cw,o){if(G.coh[src]&&cw!=null&&G.week-cw<4){const c=G.coh[src][cw];if(c)c.o+=o}}
function lifeWeek(G){
 const R=()=>{G.seed=(G.seed*1664525+1013904223)>>>0;return G.seed/4294967296},N=a=>1+(R()-.5)*a;
 const w=++G.week,d0=(w-1)*7,d1=w*7,C=G.cfg;
 // build queue
 let cap=G.cap||LIFE.cap;const live=[];
 while(cap>1e-9&&G.queue.length){const q=G.queue[0],use=Math.min(cap,q.left);q.left-=use;cap-=use;if(q.left<=1e-9){G.queue.shift();applyPatch(G,q.patch);live.push(q.label)}else break}
 live.forEach(l=>G.log.push({w,t:"Went live: "+l}));
 const SX=surpFx(G,w);
 const BF=G.bf&&w===G.bf.week?G.bf.plan:null;if(BF)SX.conv*=1.5;
 const ib=clamp(.6+(G.rep-40)/60*.39,.4,.985);
 const T={sends:0,opens:0,compl:0,unsub:0,lapsedSent:0,riskSent:0};
 const orders=[];
 const sessions=14000*N(.08)*SX.traffic*(BF?2:1);
 G.recent=G.recent.filter(r=>w-r.w<4);
 // capture
 const sign={popup:0,lead:0,footer:0},seen={popup:0,lead:0,footer:0};
 for(const s of ["popup","lead","footer"])G.coh[s][w]={n:0,o:0};
 if(C.popup.on){
  const tp=G.tests.find(t=>t.kind==="popup"&&t.status==="running");
  const vs=tp?[["a",C.popup,.5],["b",{...C.popup,...tp.B},.5]]:[["a",C.popup,1]];
  for(const [v,p,sh] of vs){
   const sn=sessions*sh*LT.popSeen[p.timing],sg=sn*LT.popOpt[p.offer]*LT.popTime[p.timing]*(C.doi?.75:1)*N(.1);
   if(tp){tp[v].n+=sessions*sh;tp[v].x+=sg}
   seen.popup+=sn;sign.popup+=sg;
   const meta={src:"popup",intent:LT.popIntent[p.offer]*(C.doi?1.08:1)*SX.intent,ds:LT.popDs[p.offer]};
   const inst=LT.popDisc[p.offer]>0?sg*.035*meta.intent*SX.conv:0;
   if(inst){orders.push({n:inst,disc:LT.popDisc[p.offer],ds:meta.ds,src:"popup",cw:w});G.coh.popup[w].o+=inst}
   const rest=sg-inst;
   if(p.dest!=="list"&&G.seqs[p.dest].emails.length&&SX.flow!==p.dest)enterSeq(G,p.dest,rest,meta,d0+3);else toList(G,rest,{...meta,cw:w});
  }
 }
 if(C.lead.on){
  const sn=sessions*.3,sg=sn*LT.leadOpt[C.lead.type]*(C.doi?.75:1)*N(.1);seen.lead+=sn;sign.lead+=sg;
  const meta={src:"lead",intent:LT.leadIntent[C.lead.type]*(C.doi?1.08:1)*SX.intent,ds:.1};
  if(C.lead.dest!=="list"&&G.seqs[C.lead.dest].emails.length&&SX.flow!==C.lead.dest)enterSeq(G,C.lead.dest,sg,meta,d0+3);else toList(G,sg,{...meta,cw:w});
 }
 {const sg=sessions*.003*N(.1);seen.footer+=sessions;sign.footer+=sg;toList(G,sg,{src:"footer",intent:.7,ds:.15,cw:w})}
 if(SX.bots){const b=14000*.02*(C.doi?.03:1)*N(.3),bp=C.popup.on?b*.5:0;sign.popup+=bp;sign.footer+=b-bp;toList(G,b,{src:"footer",intent:0,ds:0,eng:0,cw:w});G.trap=(G.trap||0)+b}
 if(G.trap){const cp0=C.camp,lapF0={off:1,"180":.5,"90":0}[C.sunset],tm=cp0.perWeek?G.trap*(cp0.audience==="engaged"?0:cp0.audience==="warm"?.5:.5+.5*lapF0):0;G.rep-=tm/1000*2;G.trap*=.92}
 for(const s in sign){G.coh[s][w].n=sign[s];G.src[s].seen+=seen[s];G.src[s].sign+=sign[s]}
 G.srcW.push({w,seen:{...seen},sign:{...sign}});if(G.srcW.length>60)G.srcW.shift();
 // prospect + winback sequences
 let reacts=0,upsellRev=0;
 const runPipe=kinds=>{
  for(const c of G.pipe){
   if(!kinds.includes(SEQ_KIND[c.seq]))continue;
   while(c.idx<c.emails.length&&c.next<d1&&c.n>.01){
    const e=c.emails[c.idx],key=c.seq+":"+c.v,st=stat(G,key,c.idx),del=c.n*ib;
    if(SEQ_KIND[c.seq]==="customer"){
     const op=clamp(.62*Math.pow(.93,c.idx)*LT.subj[e.subj],.1,.85),ct=LT.ctype[e.type]||LT.ctype.education;
     const cl=del*op*ct.click*LT.subjClick[e.subj],up=e.type==="upsell"?cl*.12:0,un=del*ct.unsub;
     st.sent+=c.n;st.open+=del*op;st.click+=cl;st.unsub+=un;st.orders+=up;st.rev+=up*LIFE.addon;upsellRev+=up*LIFE.addon;
     T.sends+=c.n;T.opens+=del*op;T.unsub+=un;T.compl+=un*.08;
    } else {
     const pt=LT.ptype[e.type]||LT.ptype.value;
     const op=clamp(.55*Math.pow(.9,c.idx)*LT.subj[e.subj]*(c.idx>0&&e.gap<2?.92:1)*(.7+.3*Math.min(1.5,c.intent)),.04,.8);
     const cl=del*op*pt.click*LT.subjClick[e.subj];
     const isOffer=e.type==="offer"||e.type==="urgency";
     const conv=SX.conv*pt.conv*(e.type==="urgency"&&!c.offer?.4:1)*c.intent*(1+.12*c.trust)*(isOffer?1+c.disc/100*1.5:1)*(!isOffer&&c.ds>.3?1-c.ds*.3:1)*(c.src==="lead"&&isOffer&&c.trust<1.5?.55:1);
     const o=Math.min(c.n*.5,cl*conv);
     const ur=pt.unsub+(c.idx>0&&e.gap<2?.003:0)+(c.src==="lead"&&isOffer&&c.idx===0?.004:0)+Math.max(0,c.idx-6)*.0008+(c.src==="cancel"?.002:0);
     const un=del*ur;
     st.sent+=c.n;st.open+=del*op;st.click+=cl;st.unsub+=un;st.orders+=o;st.rev+=o*LIFE.price*(1-(isOffer?c.disc:0)/100);
     T.sends+=c.n;T.opens+=del*op;T.unsub+=un;T.compl+=un*.1;
     if(c.tid){const t=G.tests.find(x=>x.id===c.tid);if(t){const s2=t[c.v==="A"?"a":"b"];s2.x+=o;s2.u=(s2.u||0)+un}}
     if(c.seq==="winback")reacts+=o;
     else{orders.push({n:o,disc:isOffer?c.disc:0,ds:c.ds,src:c.src,cw:c.w});credit(G,c.src,c.w,o)}
     c.n-=o+un;c.trust+=pt.trust*op/.4;if(e.type==="offer")c.offer=true;
     c.openSum+=op;c.sent++;
    }
    c.idx++;if(c.idx<c.emails.length)c.next+=c.emails[c.idx].gap;
   }
  }
  G.pipe=G.pipe.filter(c=>{
   if(!kinds.includes(SEQ_KIND[c.seq]))return true;
   if(c.idx>=c.emails.length||c.n<=.01){if(SEQ_KIND[c.seq]==="prospect"&&c.n>.01)toList(G,c.n,{src:c.src,intent:c.intent,ds:c.ds,eng:clamp((c.openSum/Math.max(1,c.sent))*1.3,.2,.85),cw:c.w});return false}
   return true});
 };
 runPipe(["prospect","winback"]);
 // campaigns
 const cp=BF?{...C.camp,perWeek:BF.sends,value:0,product:0,promo:100,discount:BF.disc,audience:BF.aud}:C.camp,k=cp.perWeek,L=G.list;
 const tot=cp.value+cp.product+cp.promo||1,share={value:cp.value/tot,product:cp.product/tot,promo:cp.promo/tot};
 const types=[];if(k>0){const raw=Object.entries(share).map(([t,s])=>[t,s*k]);const base=raw.map(([t,x])=>[t,Math.floor(x),x-Math.floor(x)]);let left=k-base.reduce((a,b)=>a+b[1],0);base.sort((a,b)=>b[2]-a[2]);for(const b of base){if(left>0){b[1]++;left--}for(let i=0;i<b[1];i++)types.push(b[0])}}
 const tiers=["eng"];if(cp.audience!=="engaged")tiers.push("risk");if(cp.audience==="all")tiers.push("lapsed");
 const lapF={off:1,"180":.5,"90":0}[C.sunset];
 const opt=2+(cp.audience==="engaged"?1.5:cp.audience==="warm"?.7:0)+share.value*1.2;
 const F=1+.15*Math.pow(Math.max(0,k-opt),1.3);
 const ts=G.tests.find(t=>t.kind==="subj"&&t.status==="running");
 let cOrdersEng=0;
 for(const t of types){
  let aud=0,sent=0,opens=0,clicks=0,uns=0,ord=0;
  for(const tier of tiers){
   const n=L[tier]*(tier==="lapsed"?lapF:1);if(n<1)continue;
   const del=n*ib;
   const sj=ts?[[cp.subj,.5,"a"],[ts.B.subj,.5,"b"]]:[[cp.subj,1,null]];
   let op=0,cl=0;
   for(const [s,sh,v] of sj){const o=del*sh*LT.cOpen[tier]*LT.subj[s]/Math.sqrt(F);op+=o;cl+=o*LT.camp[t].click*LT.subjClick[s];if(v){ts[v].n+=del*sh;ts[v].x+=o}}
   const conv=SX.conv*LT.camp[t].conv*L.intent*(t==="promo"?1+cp.discount/100*1.5:1-L.ds*.4);
   const o=cl*conv,un=del*LT.camp[t].unsub*F*(tier==="lapsed"?1.4:1),cm=del*LT.cComp[tier]*F*(t==="promo"?1.2:1);
   aud+=n;sent+=del;opens+=op;clicks+=cl;uns+=un;ord+=o;
   T.sends+=n;T.opens+=op;T.unsub+=un;T.compl+=cm;if(tier==="lapsed")T.lapsedSent+=n;if(tier==="risk")T.riskSent+=n;
   L[tier]=Math.max(0,L[tier]-un-o);
   if(tier==="risk"){const mv=op*.5;L.risk-=mv;L.eng+=mv}
   if(tier==="lapsed"){const mv=op*.5;L.lapsed-=mv;L.risk+=mv}
   if(tier==="eng")cOrdersEng+=o;
   orders.push({n:o,disc:t==="promo"?cp.discount:0,ds:L.ds,src:"list",cw:null});
  }
  G.camplog.unshift({w,type:t,aud,sent,open:sent?opens/sent:0,click:sent?clicks/sent:0,unsub:sent?uns/sent:0,orders:ord,rev:ord*LIFE.price*(1-(t==="promo"?cp.discount:0)/100),subj:cp.subj});
 }
 G.camplog=G.camplog.slice(0,40);
 {const rn=G.recent.reduce((a,r)=>a+r.n,0),fr=L.eng>0?Math.min(1,rn/L.eng):0,cr=cOrdersEng*fr;if(rn>0)for(const r of G.recent)credit(G,r.src,r.w,cr*r.n/rn)}
 const rel=clamp(.45+share.value*.35+(cp.audience!=="all"?.08:0)-(F-1)*.4,.1,.9);
 const e2r=L.eng*(k===0?.08:.05*(1.3-rel)),r2l=L.risk*.045;L.eng-=e2r;L.risk+=e2r-r2l;L.lapsed+=r2l;
 // organic
 orders.push({n:sessions*.0011*N(.1)*SX.conv,disc:0,ds:.2,src:"organic",cw:null});
 // subscriptions
 const newN=orders.reduce((a,o)=>a+o.n,0);
 const S0=G.subs.reduce((a,b)=>a+b,0);
 const dsIn=orders.reduce((a,o)=>a+o.n*(o.ds*.6+o.disc/100*1.5+.1),0);
 G.dsc=clamp((G.dsc*S0+dsIn)/(S0+newN),0,1);
 const q=onboardQ(G.seqs.onboard);
 let cancels=0,saves=0,ch0=0;
 for(let i=0;i<5;i++){
  const r=LT.churnM[i]/4.33*.95*(i<3?q:1)*(C.preRenewal?.95:1)*(C.pause?.9:1)*(i<2?1+G.dsc*.7:1+G.dsc*.25)*SX.churn*(i===0?SX.ch0:1)*(BF&&BF.existing?.9:1)*N(.1);
  const c=G.subs[i]*r,s=c*LT.save[C.saveOffer];if(i===0)ch0=G.subs[0]?(c-s)/G.subs[0]*4.33:0;G.subs[i]-=c-s;cancels+=c;saves+=s;
 }
 // Black Friday cohort: deal-seekers cancel fast after the discounted box
 let bfLost=0;if(G.bfc&&G.bfc.n>1&&w>G.bf.week&&w<=G.bf.week+12){bfLost=G.bfc.n*G.bfc.rate/4.33;G.bfc.n-=bfLost;let left=bfLost;for(let i=0;i<2&&left>0;i++){const t=Math.min(left,G.subs[i]);G.subs[i]-=t;left-=t}cancels+=bfLost}
 // failed renewals (involuntary churn, no survey answer)
 const failRate=.0008*(SX.pay?7:1)*(C.preRenewal?.6:1)*N(.2);let failed=0;
 for(let i=0;i<5;i++){const f=G.subs[i]*failRate;G.subs[i]-=f;failed+=f}
 const saveCost=(C.saveOffer==="discount"?saves*LIFE.price*.6:0)+(BF&&BF.existing?S0*LIFE.price*BF.disc/100*.25:0);
 if(BF&&BF.existing)G.dsc=clamp(G.dsc+.03*BF.disc/30,0,1);
 if(C.saveOffer==="discount")G.dsc=clamp(G.dsc+saves/Math.max(1,S0)*.4,0,1);
 for(let i=3;i>=0;i--){const m=G.subs[i]*LT.age[i];G.subs[i]-=m;G.subs[i+1]+=m}
 if(BF)G.bfc={n:newN,rate:.12+BF.disc/100*1.1};
 G.subs[0]+=newN+G.pendReact;const reactsIn=G.pendReact;G.pendReact=reacts;
 const vol=cancels-saves,net=vol+failed;
 {const rn=1.0*q,pr=.6*(1+G.dsc*1.5)*(SX.churn>1?1.8:1),mu=.5*(C.pause||C.saveOffer==="skip"||C.saveOffer==="pause"?.5:1),ot=.3,tt=rn+pr+mu+ot;G.reasons.notice+=vol*rn/tt;G.reasons.price+=vol*pr/tt;G.reasons.much+=vol*mu/tt;G.reasons.other+=vol*ot/tt}
 // customer sequences
 if(G.seqs.onboard.emails.length&&newN>0)G.pipe.push({seq:"onboard",v:"A",tid:null,n:newN,emails:dc(G.seqs.onboard.emails),disc:0,idx:0,next:d0+3+G.seqs.onboard.emails[0].gap,trust:0,offer:false,openSum:0,sent:0,w,src:"cust",intent:1,ds:G.dsc});
 if(net>0)enterSeq(G,"winback",net,{src:"cancel",intent:.45,ds:.5},d0+3);
 runPipe(["customer","winback"]);
 G.pendReact+=reacts;
 // deliverability
 const crate=T.sends?T.compl/T.sends:0,lapS=T.sends?T.lapsedSent/T.sends:0;
 const nonEng=T.sends?(T.lapsedSent+T.riskSent)/T.sends:0;
 const rt=clamp(100-Math.max(0,crate-.0003)*30000-lapS*30-(SX.gmail?(nonEng-lapS)*6+lapS*45:0),30,99);G.rep+=(rt-G.rep)*.15;
 const S=G.subs.reduce((a,b)=>a+b,0),paused=C.pause?.03:0;
 const firstRev=orders.reduce((a,o)=>a+o.n*LIFE.price*(1-o.disc/100),0)+reactsIn*LIFE.price*(1-G.seqs.winback.discount/100);
 const rev=S*LIFE.price/4.33*(1-paused)+firstRev+upsellRev-saveCost;
 const bySrc={};for(const o of orders)bySrc[o.src]=(bySrc[o.src]||0)+o.n;
 const row={w,sessions,sign:{...sign},eng:L.eng,risk:L.risk,lapsed:L.lapsed,list:L.eng+L.risk+L.lapsed,sends:T.sends,open:T.sends?T.opens/T.sends:0,unsub:T.sends?T.unsub/T.sends:0,complaint:crate,inbox:ib,first:newN,bySrc,reacts:reactsIn,cancels,saves,failed,ch0,S,mrr:S*LIFE.price*(1-paused),rev,margin:rev*LIFE.gm,churn:S0?net/S0*4.33:0,q,dsc:G.dsc};
 G.rows.push(row);
 return row;
}
function applyPatch(G,p){
 if(p.kind==="cfg"){let o=G.cfg;const ks=p.path.split(".");for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks.at(-1)]=p.value;if(/\.dest$/.test(p.path))fixFlow(G,null,true)}
 else if(p.kind==="seq"){G.seqs[p.id]=dc(p.seq);G.since[p.id]=G.week;delete G.sstats[p.id+":A"];fixFlow(G,p.id)}
 else if(p.kind==="test"){const t=G.tests.find(x=>x.id===p.tid);if(t&&t.status==="queued"){t.status="running";t.startW=G.week}}
}
/* ---- scenario set-ups ---- */
const HEALTHY=()=>({
 cfg:{popup:{on:true,offer:"gift",timing:"delay",dest:"welcome"},lead:{on:true,type:"quiz",dest:"lead"},doi:false,sunset:"180",
  camp:{perWeek:3,value:40,product:35,promo:25,audience:"warm",discount:10,subj:"benefit"},pause:true,saveOffer:"skip",preRenewal:true},
 seqs:{welcome:{discount:10,emails:[{gap:0,type:"value",subj:"benefit"},{gap:2,type:"story",subj:"personal"},{gap:3,type:"offer",subj:"benefit"},{gap:3,type:"proof",subj:"benefit"},{gap:2,type:"urgency",subj:"plain"}]},
  lead:{discount:10,emails:[{gap:0,type:"value",subj:"benefit"},{gap:2,type:"story",subj:"personal"},{gap:3,type:"proof",subj:"benefit"},{gap:3,type:"offer",subj:"benefit"},{gap:2,type:"urgency",subj:"plain"}]},
  onboard:{discount:0,emails:[{gap:2,type:"education",subj:"benefit"},{gap:5,type:"education",subj:"benefit"},{gap:7,type:"checkin",subj:"personal"},{gap:7,type:"story",subj:"personal"},{gap:9,type:"education",subj:"benefit"},{gap:14,type:"upsell",subj:"benefit"}]},
  winback:{discount:15,emails:[{gap:7,type:"value",subj:"personal"},{gap:7,type:"offer",subj:"benefit"}]}}
});
const offerish=e=>e.type==="offer"||e.type==="urgency";
const PROBLEMS=[
 {id:"popup",area:"Pop-up offer",what:"The pop-up shows 15% off the moment people land, so it pulls in deal-seekers who cancel early.",
  apply:G=>{G.cfg.popup.offer="pct15";G.cfg.popup.timing="immediate"},
  fixed:G=>G.cfg.popup.on&&G.cfg.popup.offer!=="pct15"&&G.cfg.popup.timing!=="immediate"},
 {id:"lead",area:"Lead magnet routing",what:"Quiz sign-ups skip the nurture sequence and go straight onto the main list.",
  apply:G=>{G.cfg.lead.dest="list"},
  fixed:G=>G.cfg.lead.dest!=="list"&&G.seqs[G.cfg.lead.dest].emails.length>=3&&!offerish(G.seqs[G.cfg.lead.dest].emails[0])},
 {id:"welcome",area:"Welcome sequence",what:"The pop-up welcome is three offers in three days, which burns trust and drives unsubscribes.",
  apply:G=>{G.seqs.welcome={discount:15,emails:[{gap:0,type:"offer",subj:"benefit"},{gap:1,type:"offer",subj:"plain"},{gap:1,type:"urgency",subj:"plain"}]}},
  fixed:G=>{const e=G.seqs.welcome.emails;return e.length>=3&&e.slice(1).every(x=>x.gap>=2)&&e.filter(offerish).length<=e.length/2}},
 {id:"onboard",area:"New customer onboarding",what:"There is no onboarding, so new customers hear nothing useful after buying and month 1 to 3 churn is high.",
  apply:G=>{G.seqs.onboard={discount:0,emails:[]}},
  fixed:G=>onboardQ(G.seqs.onboard)<=.92},
 {id:"freq",area:"Campaign frequency",what:"Five campaigns a week, so fatigue moves engaged readers to at-risk and unsubscribes climb.",
  apply:G=>{G.cfg.camp.perWeek=5},
  fixed:G=>G.cfg.camp.perWeek<=3},
 {id:"lapsed",area:"List hygiene",what:"Campaigns go to everyone, including people who haven't opened in months, with no sunset rule, so complaints rise and inbox placement falls.",
  apply:G=>{G.cfg.camp.audience="all";G.cfg.sunset="off"},
  fixed:G=>G.cfg.camp.audience!=="all"||G.cfg.sunset!=="off"},
 {id:"promo",area:"Campaign mix",what:"Campaigns are mostly 25%-off promos, which trains the list to wait for a code and lifts early churn.",
  apply:G=>{Object.assign(G.cfg.camp,{value:10,product:20,promo:70,discount:25})},
  fixed:G=>{const c=G.cfg.camp,t=c.value+c.product+c.promo||1;return c.promo/t<=.45&&c.discount<=20}},
 {id:"cancel",area:"Cancellation flow",what:"Nothing stands between a customer and the cancel button: no pause, no skip, no save offer and no renewal reminder.",
  apply:G=>{G.cfg.pause=false;G.cfg.saveOffer="none";G.cfg.preRenewal=false},
  fixed:G=>G.cfg.pause||G.cfg.saveOffer!=="none"||G.cfg.preRenewal},
 {id:"winback",area:"Win-back",what:"There is no win-back sequence, so cancelled customers are never asked back.",
  apply:G=>{G.seqs.winback={discount:20,emails:[]}},
  fixed:G=>G.seqs.winback.emails.length>=1}
];
function healthyBase(G){const h=HEALTHY();G.cfg=h.cfg;G.seqs=h.seqs;G.list={eng:20000,risk:8000,lapsed:9000,ds:.2,intent:1};G.subs=[900,800,720,2100,6000];G.dsc=.2;G.rep=92}
function turnaroundSetup(G){
 G.cfg={popup:{on:true,offer:"pct15",timing:"immediate",dest:"list"},lead:{on:true,type:"guide",dest:"welcome"},doi:false,sunset:"off",
  camp:{perWeek:5,value:0,product:20,promo:80,audience:"all",discount:25,subj:"curiosity"},pause:false,saveOffer:"discount",preRenewal:false};
 G.seqs={welcome:{discount:20,emails:[{gap:0,type:"offer",subj:"curiosity"},{gap:1,type:"urgency",subj:"curiosity"},{gap:1,type:"urgency",subj:"plain"},{gap:1,type:"offer",subj:"curiosity"}]},
  lead:{discount:10,emails:[]},onboard:{discount:0,emails:[{gap:3,type:"upsell",subj:"curiosity"},{gap:4,type:"upsell",subj:"plain"}]},winback:{discount:40,emails:[{gap:2,type:"offer",subj:"plain"},{gap:2,type:"urgency",subj:"plain"}]}};
 G.list={eng:9000,risk:11000,lapsed:31000,ds:.5,intent:.75};G.subs=[900,750,620,2000,5700];G.dsc=.45;G.rep=82;
}
function pickProblems(G){const ids=PROBLEMS.map(p=>p.id).sort(()=>Math.random()-.5),pick=[];for(const id of ids){if(pick.length>=3)break;if(id==="freq"&&pick.includes("lapsed")||id==="lapsed"&&pick.includes("freq"))continue;pick.push(id)}return pick}

const LMISSIONS=[
 {id:"L1",title:"Leads that never buy",weeks:10,brief:"Rooted launched a free 'Perimenopause symptom guide' three months ago. It brings in hundreds of sign-ups a month, but the founder says hardly any of them ever buy. Find out why, and fix it. You'll need to dig into the acquisition and sequence data first.",goal:"Lead-magnet sign-ups from weeks 3 to 6 buy within 30 days at 2% or more",check:G=>{const v=leadConv(G,3,6);return {ok:v>=.02,val:"Lead-magnet 30-day buyers (weeks 3 to 6 sign-ups): "+pct(v),now:v,fmt:x=>pct(x),target:.02}}},
 {id:"L2",title:"Win the quarter",weeks:13,brief:"The founder wants MRR growing again this quarter. You've inherited a promo-heavy setup: an instant 15%-off pop-up, a welcome sequence that's three offers in three days, three campaigns a week to everyone, and nothing at all for new customers after they buy. Prioritise.",goal:"MRR up 6% on week 0 by week 13, with spam complaints at or below 0.1% over the last 4 weeks",check:G=>{const r=G.rows,m0=r[0].mrr,v=r.at(-1).mrr/m0-1,c=avgLast(r,"complaint",4);return {ok:v>=.06&&c<=.001,val:`MRR ${v>=0?"+":""}${(v*100).toFixed(1)}% · complaints ${pct(c,3)}`,now:v,fmt:x=>(x>=0?"+":"")+(x*100).toFixed(1)+"%",target:.06}}},
 {id:"L3",title:"Year one",weeks:52,brief:"You've just joined Rooted as Head of CRM. You have a year. The board wants MRR up 30%, churn under control and a healthy sender reputation by the end of it. Plan, test and build in the right order.",goal:"By week 52: MRR up 30%, monthly churn at or below 8% (4-week average) and inbox placement at or above 90%",check:G=>{const r=G.rows,v=r.at(-1).mrr/r[0].mrr-1,ch=avgLast(r,"churn",4),ib=r.at(-1).inbox;return {ok:v>=.3&&ch<=.08&&ib>=.9,val:`MRR ${v>=0?"+":""}${(v*100).toFixed(1)}% · churn ${pct(ch)} · inbox ${pct(ib)}`,now:v,fmt:x=>(x>=0?"+":"")+(x*100).toFixed(1)+"%",target:.3}}},
 {id:"L4",title:"The turnaround",weeks:26,brief:"You've replaced Rooted's last CRM manager, who left suddenly. Their handover note says: 'Promos are what drive revenue here, so I sent more of them. Open rates were dipping, so I switched to curiosity subject lines. Everything runs on autopilot.' MRR has started slipping, and a customer has forwarded a complaint that our emails land in spam. Work out what was broken and what was actually working, decide what to fix first, and turn it around.",goal:"By week 26: inbox placement at or above 90%, spam complaints at or below 0.1% (4-week average) and MRR up at least 3% on week 0",check:G=>{const r=G.rows,v=r.at(-1).mrr/r[0].mrr-1,ib=r.at(-1).inbox,c=avgLast(r,"complaint",4);return {ok:ib>=.9&&c<=.001&&v>=.03,val:`Inbox ${pct(ib)} · complaints ${pct(c,3)} · MRR ${v>=0?"+":""}${(v*100).toFixed(1)}%`,now:v,fmt:x=>(x>=0?"+":"")+(x*100).toFixed(1)+"%",target:.03}},setup:turnaroundSetup},
 {id:"L5",title:"Health check",weeks:16,diag:true,brief:"The founder thinks Rooted's CRM is 'mostly fine, but something's off'. Most of the setup is good. Three areas are underperforming, and they're different every time you start this mission. Compare the data with the benchmarks on the Overview tab to find them, lock in your diagnosis, then fix them without breaking what already works.",goal:"By week 16: all three weak areas fixed, nothing that was working broken, and MRR no more than 3% below week 0",check:G=>{const h=G.hidden||[],f=h.filter(id=>PROBLEMS.find(p=>p.id===id).fixed(G)).length,br=PROBLEMS.filter(p=>!h.includes(p.id)&&!p.fixed(G)),dg=G.diagnosis,d=(dg||[]).filter(x=>h.includes(x)).length,v=G.rows.at(-1).mrr/G.rows[0].mrr-1;return {ok:f===h.length&&!br.length&&v>=-.03,val:`Fixed ${f} of ${h.length} weak areas${br.length?` · broke ${br.length} healthy area${br.length>1?"s":""} (${br.map(p=>p.area.toLowerCase()).join(", ")})`:""} · diagnosis ${dg?`${d} of ${h.length} right`:"not locked in"} · MRR ${v>=0?"+":""}${(v*100).toFixed(1)}%`,now:f,fmt:x=>x+" of "+h.length,target:h.length}},setup:G=>{healthyBase(G);G.hidden=pickProblems(G);G.hidden.forEach(id=>PROBLEMS.find(p=>p.id===id).apply(G))}},
 {id:"L6",title:"Black Friday",weeks:12,brief:"Black Friday is in week 8. Last year's plan is still saved: 40% off, five emails to the whole list in sale week, and the code open to existing subscribers too. It made a big week, but the founder thinks it hurt afterwards. Set the Black Friday plan on the Campaigns tab (it locks when the sale starts) and get the rest of the setup ready.",goal:"Sale week: at least 2.5x a normal week's new subscribers, revenue no lower than a normal week, spam complaints at or below 0.1%. By week 12: MRR up at least 2.5% on week 0 and monthly churn at or below 7.5% (4-week average)",check:G=>{const r=G.rows,bw=G.bf.week,b=r[bw],nx=b?b.first/r[0].first:0,sr=b?b.rev/r[0].rev:0,v=r.at(-1).mrr/r[0].mrr-1,ch=avgLast(r,"churn",4);return {ok:!!b&&nx>=2.5&&sr>=1&&b.complaint<=.001&&v>=.025&&ch<=.075,val:`Sale week ${b?`${nx.toFixed(1)}x new subscribers, ${sr.toFixed(2)}x revenue, complaints ${pct(b.complaint,3)}`:"not yet"} · MRR ${v>=0?"+":""}${(v*100).toFixed(1)}% · churn ${pct(ch)}`,now:v,fmt:x=>(x>=0?"+":"")+(x*100).toFixed(1)+"%",target:.025}},setup:G=>{healthyBase(G);G.bf={week:8,plan:{disc:40,sends:5,aud:"all",existing:true}}}},
 {id:"L7",title:"Prove it with tests",weeks:16,brief:"The founder has been burned by 'best practice' before and won't believe a change works without evidence. Rooted's setup has plenty of room to improve, but every claim you make needs a test behind it. Run A/B tests, give them enough data, and make the right call on each one. The founder won't accept any test you end below 95% confidence.",goal:"By week 16: at least 3 A/B tests ended at 95% confidence or more with the right call (roll out B only when it won), covering at least two different areas, no test ended below 95%, and MRR up at least 4% on week 0",check:G=>{const done=G.tests.filter(t=>t.status==="done"),good=done.filter(t=>t.conf>=.95&&t.correct),areas=new Set(good.map(t=>t.kind)).size,early=done.filter(t=>!(t.conf>=.95)).length,v=G.rows.at(-1).mrr/G.rows[0].mrr-1;return {ok:good.length>=3&&areas>=2&&!early&&v>=.04,val:`${good.length} of 3 tests called right at 95%+ · ${areas} area${areas===1?"":"s"}${early?` · ${early} ended below 95%`:""} · MRR ${v>=0?"+":""}${(v*100).toFixed(1)}%`,now:good,fmt:x=>x+" of 3",target:3}}},
 {id:"L8",title:"Half the team",weeks:16,brief:"Budget cuts: your developer has moved to the product team, so you get 1.5 build days a week instead of 3. Rooted's setup is promo-heavy with gaps everywhere (an instant 15%-off pop-up, three offers in three days for new sign-ups, campaigns to everyone, nothing for new customers, a lead magnet going nowhere). You can't fix it all. Choose.",goal:"By week 16: MRR up at least 7% on week 0, with spam complaints at or below 0.1% (4-week average)",check:G=>{const r=G.rows,v=r.at(-1).mrr/r[0].mrr-1,c=avgLast(r,"complaint",4);return {ok:v>=.07&&c<=.001,val:`MRR ${v>=0?"+":""}${(v*100).toFixed(1)}% · complaints ${pct(c,3)}`,now:v,fmt:x=>(x>=0?"+":"")+(x*100).toFixed(1)+"%",target:.07}},setup:G=>{G.cap=1.5}},
 {id:"L9",title:"The month-one cliff",weeks:12,brief:"Acquisition looks great: an instant 15%-off pop-up and promo-heavy campaigns bring in plenty of new subscribers. But a third of them leave within their first month, and the founder wants to know why before spending more on ads. Fix first-month retention without killing the sign-ups.",goal:"By week 12: month-1 churn at or below 20% (4-week average) while new subscribers stay at 85% or more of week 0's (4-week average)",check:G=>{const r=G.rows,c1=avgLast(r,"ch0",4),f=avgLast(r,"first",4)/r[0].first;return {ok:c1<=.2&&f>=.85,val:`Month-1 churn ${pct(c1)} · new subscribers ${pct(f,0)} of week 0`,now:c1,fmt:x=>pct(x),target:.2}},setup:G=>{G.cfg.popup={on:true,offer:"pct15",timing:"immediate",dest:"welcome"};G.cfg.camp={perWeek:3,value:10,product:20,promo:70,audience:"warm",discount:25,subj:"benefit"};G.cfg.sunset="180";G.seqs.welcome={discount:20,emails:[{gap:0,type:"offer",subj:"benefit"},{gap:1,type:"urgency",subj:"plain"},{gap:2,type:"offer",subj:"benefit"}]};G.seqs.onboard={discount:0,emails:[{gap:2,type:"upsell",subj:"benefit"},{gap:5,type:"upsell",subj:"plain"}]};G.list.ds=.55;G.list.intent=.9;G.dsc=.55;G.subs=[1200,800,600,1300,2600]}},
 {id:"LS",title:"Sandbox",weeks:52,brief:"Rooted as it is today, with no goal. Explore the data, run tests and see how changes play out over a year.",goal:null,check:null}
];
function avgLast(rows,k,n){const s=rows.slice(-n);return s.reduce((a,r)=>a+r[k],0)/s.length}
function leadConv(G,a,b){let n=0,o=0;for(let w=a;w<=b;w++){const c=G.coh.lead[w];if(c){n+=c.n;o+=c.o}}return n?o/n:0}
function lifeNew(mid){
 const G=lifeBlank();G.mission=mid;
 const MM=LMISSIONS.find(m=>m.id===mid);if(MM&&MM.setup)MM.setup(G);
 for(let i=0;i<10;i++)lifeWeek(G);
 const last=G.rows.at(-1);
 G.week=0;G.rows=[{...last,w:0}];G.log=[];G.camplog=[];G.sstats={};G.coh={popup:{},lead:{},footer:{}};G.src={popup:{seen:0,sign:0},lead:{seen:0,sign:0},footer:{seen:0,sign:0}};G.srcW=[];G.reasons={notice:0,price:0,much:0,other:0};
 G.pipe.forEach(c=>{c.w=-1;c.next-=70});G.recent=[];
 for(const k in G.since)G.since[k]=0;
 G.start={cfg:dc(G.cfg),seqs:dc(G.seqs)};
 return G;
}
/* ===================== END LIFECYCLE ENGINE ===================== */

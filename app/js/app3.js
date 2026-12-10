
/* ===== Application ===== */
{
const T=window.TALAQQI,app=document.getElementById("app"),nav=document.getElementById("nav");
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let P=T$.store.get("profile",{});
/* Accès administrateur : le lien personnel ?admin=<code> ouvre tous les niveaux, toutes les leçons et toutes les fonctions.
   Seule une empreinte PBKDF2 (300 000 tours) du code est écrite ici. ?admin=off revient au mode normal. */
const ADMIN_H="247a8c5385b03d7adf7e9832ba8866273dadedc7a5a34e9ebc034323ffb32606";
(async()=>{try{if(P.admin){P.admin=false;T$.store.set("profile",P)}   // ancien mode admin permanent : effacé
 const q=new URLSearchParams(location.search),a=q.get("admin");if(a===null)return;
 let ok=false;P.admin=false;if(a==="off"){try{sessionStorage.removeItem("tq_adm")}catch(e){}}else{const km=await crypto.subtle.importKey("raw",new TextEncoder().encode(a),"PBKDF2",false,["deriveBits"]);const d=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode("talaqqi-admin-v2"),iterations:300000},km,256);ok=[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,"0")).join("")===ADMIN_H;if(ok){try{sessionStorage.setItem("tq_adm","1")}catch(e){}}}
 T$.store.set("profile",P);q.delete("admin");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash);
 if(typeof toast==="function")toast(ok?"🔑 Mode administrateur activé":a==="off"?"Mode administrateur désactivé":"Code administrateur incorrect");
 if(P.done&&typeof home==="function")setTimeout(home,50)}catch(e){}})();
const EN=()=>P.lang==="en";
const S=()=>window.I18N[EN()?"en":"fr"];
const t=(k,v)=>{let s=S()[k];if(typeof s!=="string")return s;if(v)for(const x in v)s=s.split("{"+x+"}").join(v[x]);return s};
const tx=x=>EN()?(x.en||x.fr):x.fr;const tip=x=>EN()?(x.tipEn||x.tip||""):(x.tip||"");
const uT=u=>EN()?(u.titleEn||u.title):u.title,uG=u=>EN()?(u.goalEn||u.goal):u.goal;
const lvN=l=>EN()?(l.nameEn||l.name):l.name,lvS=l=>EN()?(l.shortEn||l.short):l.short;
const saveP=()=>T$.store.set("profile",P);
/* Prénom : le professeur appelle l'élève par son prénom (à l'écrit et à voix haute). */
const NM=()=>{const n=P.name?String(P.name).trim().split(/\s+/)[0]:"";return n?n.charAt(0).toLocaleUpperCase()+n.slice(1).toLocaleLowerCase():""};
const tn=(k,v)=>NM()&&S()[k+"_n"]?t(k+"_n",Object.assign({n:NM()},v||{})):t(k,v);
let nameJob=null;
function nameAr(){const n=NM();if(!n)return Promise.resolve("");if(P.nameAr&&P.nameFor===n)return Promise.resolve(P.nameAr);if(nameJob)return nameJob;
 nameJob=(async()=>{try{const j=await T$.ai([{role:"user",parts:[{text:`Write this first name in Arabic script, fully vowelled (harakat), the way an Arabic speaker would say it, and guess the gender. First name: "${n.replace(/"/g,"")}". Answer only JSON {"ar":"...","g":"m" or "f"}.`}]}],true,null,80);
  if(j&&j.ar&&/[\u0600-\u06FF]/.test(j.ar)&&j.ar.length<30){P.nameAr=j.ar.trim();P.nameG=j.g==="f"?"f":"m";P.nameFor=n;saveP()}}catch(e){}nameJob=null;return P.nameFor===n?P.nameAr||"":""})();return nameJob}
const who=w=>w==="s"&&NM()?NM():(window.FILMKIT.P[w]||{}).name||"";
/* L'élève du dessin animé porte le prénom de l'utilisateur (texte, traduction et, dès que le prénom arabe est connu, la voix). */
function personalizeFilms(){const n=NM();units.forEach(u=>(u.film||[]).forEach(f=>{if(!f._o)f._o={ar:f.ar,tr:f.tr,fr:f.fr,en:f.en};const o=f._o;
 f.fr=n&&o.fr?o.fr.replace(/Bilal/g,n):o.fr;f.en=n&&o.en?o.en.replace(/Bilal/g,n):o.en;f.tr=n&&o.tr?o.tr.replace(/Bilāl|Bilal/g,n):o.tr;
 f.ar=n&&P.nameAr&&P.nameFor===n&&o.ar?o.ar.replace(/بِلَال|بلال/g,P.nameAr):o.ar}))}
const praiseAr=a=>(P.nameG==="f"?"أَحْسَنْتِ يَا ":"أَحْسَنْتَ يَا ")+a+"!";
async function sayName(){try{const a=await nameAr();if(a)await T$.say(praiseAr(a),false,"t")}catch(e){}}
const units=[];T.levels.forEach(l=>l.units.forEach(u=>{u.level=l;units.push(u)}));
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
/* progression, XP, série, mots */
const prog=()=>T$.store.get("prog",{});
function setStar(uid,k){T$.store.set("lessonDay",today());if(k==="quiz")refPing("active");const p=prog();p[uid]=p[uid]||{};if(!p[uid][k]){p[uid][k]=true;T$.store.set("prog",p);addXP(15);quest("steps");try{sfx("combo")}catch(e){}}}
const starCount=uid=>{const s=prog()[uid]||{};return["film","learn","quiz"].filter(k=>s[k]).length};
const stats=()=>T$.store.get("stats",{xp:0,days:{}});
function devId(){let d=T$.store.get("dev","");if(!d){d=Math.random().toString(36).slice(2,10);T$.store.set("dev",d)}return d}
function addXP(n){if(P.boost>Date.now())n*=2;const s=stats();const d=devId(),day=today();s.dev=s.dev||{[d]:Object.assign({},s.days)};s.dev[d]=s.dev[d]||{};s.dev[d][day]=(s.dev[d][day]||0)+n;s.days[day]=(s.days[day]||0)+n;s.xp+=n;T$.store.set("stats",s);logH("xp",day,n);setTimeout(pushPing,500)}
const qd=()=>{const q=T$.store.get("quests",{});if(q.day!==today())return{day:today(),c:{},done:false};return q};
function quest(k,n){const q=qd();q.c[k]=(q.c[k]||0)+(n||1);T$.store.set("quests",q);questCheck()}
const QUESTS=()=>[["xp",30,"q_xp"],["steps",1,"q_steps"],Object.keys(deck()).length?["rev",5,"q_rev"]:["talk",3,"q_talk"]];
function questProgress(){const q=qd(),xpT=stats().days[today()]||0;return QUESTS().map(([k,n,lab])=>({k,n,lab,v:Math.min(n,k==="xp"?xpT:(q.c[k]||0))}))}
function questCheck(){const q=qd();if(q.done)return;if(questProgress().every(x=>x.v>=x.n)){q.done=true;T$.store.set("quests",q);const s=stats();s.xp+=15;s.days[today()]=(s.days[today()]||0)+15;T$.store.set("stats",s);toast(t("quests_done"))}}
function toast(m){const d=document.createElement("div");d.className="toast";d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),3200)}
const dk=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function streakFrom(d0){const s=stats(),fd=P.fzDays||{};let d=new Date(d0),n=0;for(let g=0;g<3650;g++){const k=dk(d);if(s.days[k]>0)n++;else if(!fd[k])break;d.setDate(d.getDate()-1)}return n}
function streak(){const d=new Date();if(!stats().days[today()])d.setDate(d.getDate()-1);return streakFrom(d)}
/* ===== Série « indulgente » (comme Duolingo) : gels ❄️, réparation, paliers fêtés, coffres surprise ===== */
const FZMAX=()=>isPrem()?3:2, MS=[3,7,14,30,50,100,200,365];
function streakGuard(){const s=stats(),fd=P.fzDays=P.fzDays||{};if(P.fz==null){P.fz=1;saveP()}                     // 1 gel offert au départ
 const d=new Date();d.setDate(d.getDate()-1);const miss=[];for(let g=0;g<30;g++){const k=dk(d);if(s.days[k]>0||fd[k])break;miss.push(k);d.setDate(d.getDate()-1)}
 if(!miss.length)return;const before=streakFrom(d);if(before<=0)return;
 if(miss.length<=P.fz){miss.forEach(k=>fd[k]=1);P.fz-=miss.length;saveP();setTimeout(()=>toast("❄️ "+t("fz_used",{n:miss.length,s:before})),1600)}
 else if(!P.lost||P.lost.at!==miss[0]){P.lost={n:before,days:miss,at:miss[0],until:Date.now()+48*36e5};saveP()}}
function lessonDone(){const d=today();P.lt=P.lt&&P.lt.d===d?P.lt:{d,n:0};P.lt.n++;
 if(P.lost&&Date.now()<P.lost.until&&P.lt.n>=2){const fd=P.fzDays=P.fzDays||{};P.lost.days.forEach(k=>fd[k]=1);const n=P.lost.n;P.lost=null;saveP();setTimeout(()=>{confetti();toast("🔥 "+t("rp_ok",{n:streak()}))},800)}
 saveP();setTimeout(msCheck,600)}
function msCheck(){const n=streak();P.ms=P.ms||[];const k=Math.floor(n/7);P.fzE=P.fzE||0;if(k<P.fzE)P.fzE=k;
 if(k>P.fzE){P.fz=Math.min(FZMAX(),(P.fz||0)+(k-P.fzE));P.fzE=k;saveP();toast("❄️ "+t("fz_won"))}
 const m=MS.filter(x=>x<=n&&!P.ms.includes(x));if(!m.length)return;P.ms.push(...m);saveP();msShow(Math.max(...m))}
function msShow(n){const med=n>=100?"🏆":n>=30?"🥇":n>=14?"🥈":n>=7?"🥉":"🎖️";const d=document.createElement("div");d.className="modal";
 const msg=t("ms_share",{n,u:"https://cherifx570.github.io/talaqqi/app/"});
 d.innerHTML=`<div class="card" style="width:min(420px,100%);text-align:center;display:grid;gap:12px;place-items:center">${mascot("medal",150)}<b style="font-size:46px;color:var(--sky)">🔥 ${n}</b><b style="font-size:22px">${esc(t("ms_t"))}</b><span style="font-size:42px">${med}</span><span class="muted">${esc(t("ms_p"))}</span><button class="btn main" id="msSh">📤 ${esc(t("ms_btn"))}</button><button class="btn ghost" id="msX">${esc(t("py_cont"))}</button></div>`;
 document.body.appendChild(d);confetti();$("msX").onclick=()=>d.remove();
 $("msSh").onclick=async()=>{try{if(navigator.share){await navigator.share({text:msg});return}}catch(e){return}open("https://wa.me/?text="+encodeURIComponent(msg),"_blank")}}
function luckyChest(then){const d=document.createElement("div");d.className="modal";
 d.innerHTML=`<div class="card" style="width:min(400px,100%);text-align:center;display:grid;gap:14px;place-items:center"><b style="font-size:21px">${esc(t("ch2_t"))}</b><span id="chBox" style="font-size:96px;line-height:1;animation:chShake .9s ease-in-out infinite">🎁</span><button class="btn main" id="chOpen">${esc(t("ch2_open"))}</button></div>`;
 document.body.appendChild(d);
 $("chOpen").onclick=()=>{const r=Math.random();let txt;
  if(r<.55){const x=[10,15,20,25][Math.floor(Math.random()*4)];addXP(x);txt=t("ch2_xp",{x})}
  else if(r<.75&&(P.fz||0)<FZMAX()){P.fz=(P.fz||0)+1;saveP();txt=t("ch2_fz")}
  else{P.boost=Date.now()+15*60e3;saveP();txt=t("ch2_boost")}
  $("chBox").style.animation="none";$("chBox").textContent=r<.55?"⭐":r<.75&&txt===t("ch2_fz")?"❄️":"⚡";
  $("chOpen").outerHTML=`<b style="font-size:19px">${esc(txt)}</b><button class="btn main" id="chGo">${esc(t("py_cont"))} ▶</button>`;confetti();
  $("chGo").onclick=()=>{d.remove();then&&then()}}}
/* Nūn, la mascotte : il réagit à ce que fait l'élève (content, fier, inquiet, endormi) */
function jamal(){const s=stats(),sk=streak(),h=new Date().getHours(),nm=NM()||"";
 if((P.lost&&Date.now()<P.lost.until)||(sk>0&&!s.days[today()]&&h>=17))return"";                       // déjà dans la carte inquiète
 const days=Object.keys(s.days).filter(k=>s.days[k]>0).sort(),last=days[days.length-1];
 const gap=last?Math.round((new Date(today())-new Date(last))/864e5):0;
 const [img,msg]=gap>=3?["sleep",t("jm_miss",{n:nm})]:s.days[today()]?["happy",t("jm_done",{n:nm})]:["happy",t(days.length?"jm_hi":"jm_first",{n:nm})];
 return`<div class="card" style="padding:10px 14px"><div style="display:flex;align-items:center;gap:12px"><span style="flex:none">${mascot(img==="sleep"?"sleep":"wave",78)}</span><div class="grow" style="background:var(--bg);border-radius:16px;padding:10px 12px;position:relative"><b style="font-size:13px;color:var(--sky)">Nūn 💧</b><div style="font-size:15px">${esc(msg)}</div></div></div></div>`}
function streakCards(){const sk=streak(),s=stats(),h=new Date().getHours();let o="";
 if(P.lost&&Date.now()<P.lost.until){const left=Math.max(1,Math.round((P.lost.until-Date.now())/36e5)),n=P.lt&&P.lt.d===today()?P.lt.n:0;
  o+=`<button class="card qxcard" id="rpGo" style="border:2px solid #E5484D">${mascot("sad",70)}<span class="grow"><b>${esc(t("rp_t",{n:P.lost.n}))}</b><span class="muted">${esc(t("rp_p",{h:left,d:n}))}</span></span><span class="qxgo">▶</span></button>`}
 else if(sk>0&&!s.days[today()]&&h>=17){const e=new Date();e.setHours(24,0,0,0);const m=Math.round((e-Date.now())/6e4);
  o+=`<button class="card qxcard" id="svGo" style="border:2px solid #F5A524">${mascot("sad",70)}<span class="grow"><b>${esc(t("sv_t",{n:sk,h:Math.floor(m/60),m:m%60}))}</b><span class="muted">${esc(t("sv_p"))}</span></span><span class="qxgo">▶</span></button>`}
 return o}
const isAdmin=()=>{try{return sessionStorage.getItem("tq_adm")==="1"}catch(e){return false}};   /* mode admin seulement pendant la visite ouverte avec le lien admin */const isPrem=()=>!!P.premium||isAdmin()||(P.premUntil||0)>Date.now();
const arT=s=>(P.nohar&&isPrem())?String(s).replace(/[\u064B-\u0650\u0652\u0670]/g,""):s;
const FONTS={naskh:["Noto Naskh Arabic","Noto+Naskh+Arabic:wght@400;600"],amiri:["Amiri","Amiri:wght@400;700"],sch:["Scheherazade New","Scheherazade+New:wght@400;700"],kufi:["Noto Kufi Arabic","Noto+Kufi+Arabic:wght@400;600"],plex:["IBM Plex Sans Arabic","IBM+Plex+Sans+Arabic:wght@400;600"]};
function applySettings(){const h=document.documentElement;const th=P.theme||"light";h.dataset.theme=th==="auto"?(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):th;
 const mt=document.querySelector('meta[name=theme-color]');if(mt)try{mt.content=getComputedStyle(h).getPropertyValue("--bg").trim()||"#0A1830"}catch(e){}
 h.dataset.accent=P.accent||"blue";h.dataset.skin=P.skin||"";h.classList.toggle("no-tr",P.showTr===false);h.classList.toggle("no-fr",P.showFr===false);h.style.setProperty("--ars",String(P.ars||1));
 const f=isPrem()&&FONTS[P.font]?P.font:"naskh";if(f!=="naskh"&&!document.getElementById("font-"+f)){const l=document.createElement("link");l.id="font-"+f;l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family="+FONTS[f][1]+"&display=swap";document.head.append(l)}
 h.style.setProperty("--arf",'"'+FONTS[f][0]+'","Noto Naskh Arabic",serif')}
try{matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{if(P.theme==="auto")applySettings()})}catch(e){}
const uLocked=u=>!isPrem()&&T.levels.indexOf(u.level)>=2;
const gate=(ok,fn)=>()=>ok()?fn():paywallScreen();
const goalXP=()=>(P.minutes||10)*5;
const deck=()=>T$.store.get("deck",{});
const IV=[0,0.007,1,3,7,16,35];
function addWord(x,saved){const d=deck();const k=x.ar;if(!d[k])d[k]={ar:x.ar,tr:x.tr||"",fr:x.fr||"",en:x.en||x.fr||"",box:1,due:Date.now(),saved:!!saved,added:Date.now()};else if(saved)d[k].saved=true;T$.store.set("deck",d)}
const dueWords=()=>Object.values(deck()).filter(w=>w.due<=Date.now());
/* icônes */
const I={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/></svg>',
 talk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
 reviewOld:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 2h12a2 2 0 0 1 2 2v12"/></svg>',
 review:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5.5c2.8-1.2 6.2-1.3 9.5.8 3.3-2.1 6.7-2 9.5-.8v13c-2.8-1.2-6.2-1.3-9.5.8-3.3-2.1-6.7-2-9.5-.8z"/><path d="M12 6.3v13"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
 back:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
 scan:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3"/></svg>',
 tr:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-3 7-6 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/></svg>',
 bookOld:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/></svg>',
 cardsOld:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 2h12a2 2 0 0 1 2 2v12"/></svg>',
 mic:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 send:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 flame:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E8C26A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-2 1-3 1.5-4 .5 1.5 1.5 2 2.5 2 0-2-1-4 0-6.5z"/></svg>',
 check:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0A1830" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
 abcOld:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
 storyOld:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/></svg>',
 root:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V11M12 11 6 5M12 11l6-6M12 15l-4-2M12 15l4-2"/><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/></svg>',
 head:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>',
 play:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
 abc:'<span class="abcic" aria-hidden="true">أ ب</span>',
 cards:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5.5c2.8-1.2 6.2-1.3 9.5.8 3.3-2.1 6.7-2 9.5-.8v13c-2.8-1.2-6.2-1.3-9.5.8-3.3-2.1-6.7-2-9.5-.8z"/><path d="M12 6.3v13"/><path d="M15 10.5l1.5 1.5 3-3"/></svg>',
 story:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3H7a3 3 0 0 0 0 6h1v9a3 3 0 0 0 3 3h8a2 2 0 0 0 2-2v-1"/><path d="M17 3a2 2 0 0 1 2 2v13"/><path d="M5 6h3M12 10h4M12 14h4"/><path d="M21 18h-6a2 2 0 0 0 0 3"/></svg>',
 gift:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9M7.5 8a2.5 2.5 0 1 1 4.5-1.5A2.5 2.5 0 1 1 16.5 8"/></svg>',
 book:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5c3-1.5 6-1.5 10 1 4-2.5 7-2.5 10-1v14c-3-1.5-6-1.5-10 1-4-2.5-7-2.5-10-1z"/><path d="M12 6v14"/></svg>',
 moon:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/><path d="M17 4l.6 1.4L19 6l-1.4.6L17 8l-.6-1.4L15 6l1.4-.6z"/></svg>',
 pen:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/><path d="m14 6 3 3"/></svg>',dict:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v16H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5A2.5 2.5 0 0 0 7.5 23H19v-5"/><circle cx="11.5" cy="9" r="3"/><path d="m13.7 11.2 2.3 2.3"/></svg>',pray:'<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M11.7 1.0 11.0 1.3 10.8 1.9 10.9 3.2 11.0 3.4 11.1 3.8 11.2 4.1 11.1 4.6 10.3 5.4 9.9 5.5 9.6 5.6 8.9 6.0 8.5 6.5 8.1 7.7 8.1 8.1 8.9 9.7 9.0 9.8 9.3 9.8 9.4 9.9 9.3 10.6 9.4 11.5 9.0 22.9 9.0 23.0 15.0 23.0 15.0 22.9 14.5 10.2 15.0 9.9 15.9 8.1 15.9 7.8 15.2 6.4 14.6 5.8 14.3 5.7 13.7 5.7 13.3 5.6 13.0 5.4 12.6 4.6 12.6 4.1 12.8 3.3 13.0 2.8 13.0 1.8 12.8 1.3 12.2 1.0Z"/></svg>',book:'<svg viewBox="0 0 32 40" width="22" height="27" fill="currentColor" aria-hidden="true"><path d="M11.6 6.6 C11.8 4 13.7 2.4 16 2.4 S20.2 4 20.4 6.6 Z"/><path d="M11.4 7.6 L20.6 7.6 C20.8 8.4 20.9 9.4 20.8 10.6 C20.6 13.6 19.6 15.9 16 17.2 C12.4 15.9 11.4 13.6 11.2 10.6 C11.1 9.4 11.2 8.4 11.4 7.6 Z"/><path d="M11.6 10.2 C12.2 12.4 13.8 13.6 16 13.7 C18.2 13.6 19.8 12.4 20.4 10.2" fill="none" style="stroke:var(--card2)" stroke-width="0.9" stroke-linecap="round"/><path d="M9.6 18.6 C11.4 17.6 13.4 17.2 16 17.2 C18.6 17.2 20.6 17.6 22.4 18.6 C23.6 19.3 24.3 20.4 24.4 21.8 L25.6 36.8 L6.4 36.8 L7.6 21.8 C7.7 20.4 8.4 19.3 9.6 18.6 Z"/><path d="M9.8 23.6 C11.8 24.7 13.9 25.2 16 25.2 C18.1 25.2 20.2 24.7 22.2 23.6" fill="none" style="stroke:var(--card2)" stroke-width="1.2" stroke-linecap="round"/><path d="M10.2 26 C12.1 26.9 14 27.3 16 27.3 C18 27.3 19.9 26.9 21.8 26" fill="none" style="stroke:var(--card2)" stroke-width="1.2" stroke-linecap="round"/><path d="M16 28.6 L16 36.8" fill="none" style="stroke:var(--card2)" stroke-width="0.9"/><rect x="4.5" y="37.8" width="23" height="1.6" rx="0.8" opacity="0.5"/></svg>',
 checkB:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" style="stroke:var(--sky)" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
};
const logo='<svg width="26" height="26" viewBox="0 0 56 56" aria-hidden="true"><path transform="translate(12.45 36) scale(0.0375 -0.0375)" d="M251 -252Q162 -252 115.0 -199.5Q68 -147 68 -47Q68 -30 70.5 -8.5Q73 13 79.0 40.0Q85 67 93 98L137 87Q123 40 123 7Q123 -64 155.0 -99.0Q187 -134 254 -134Q307 -134 348.5 -125.0Q390 -116 426.0 -96.5Q462 -77 497 -45Q462 21 437.0 68.5Q412 116 412 144Q412 182 436.5 213.5Q461 245 513 270Q513 269 518.5 234.0Q524 199 534 144L561 135Q661 268 740.5 334.0Q820 400 878 400Q903 400 932.5 386.0Q962 372 991.5 349.0Q1021 326 1045 297Q1081 255 1081 226Q1081 161 1039.0 110.0Q997 59 914 30Q830 0 741 0Q695 0 648.0 6.0Q601 12 551 23Q551 16 551.5 8.5Q552 1 552 -7Q552 -74 512.0 -131.0Q472 -188 403 -220Q369 -236 330.5 -244.0Q292 -252 251 -252ZM751 110Q823 110 886.0 127.0Q949 144 1022 179Q978 231 935.5 256.5Q893 282 854 282Q819 282 778.5 257.5Q738 233 699.0 196.0Q660 159 626 120Q663 116 694.5 113.0Q726 110 751 110Z" fill="#fff"/><circle cx="42.1" cy="13.2" r="3.2" fill="#F4C55A"/><g stroke="#F4C55A" stroke-width="2.6" stroke-linecap="round"><path d="M4.6 28v5"/><path d="M8.6 24.5v12"/><path d="M12.6 26.5v8"/></g></svg>';
const geo='<svg class="geo" width="240" height="240" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="1.5"><rect x="40" y="40" width="120" height="120"/><rect x="40" y="40" width="120" height="120" transform="rotate(45 100 100)"/><circle cx="100" cy="100" r="42"/></g></svg>';
let cleanup=()=>{};const reset=()=>{cleanup();cleanup=()=>{};T$.stop();window.scrollTo(0,0)};
function screen(html,tab){app.innerHTML=`<main class="screen">${html}</main>`;document.documentElement.lang=EN()?"en":"fr";setNav(tab)}
function setNav(tab){if(!tab){nav.hidden=true;return}nav.hidden=false;const keys=["home","path","talk","review","user"],labels=t("nav");
 nav.innerHTML=keys.map((k,i)=>`<button data-k="${k}" class="${k==="talk"?"navc":""}" ${k===tab?'aria-current="page"':""}>${k==="talk"?`<span class="navo">${I[k]}</span>`:I[k]}<span>${esc(labels[i])}</span></button>`).join("");
 nav.querySelectorAll("button").forEach(b=>b.onclick=()=>({home,path,talk:talkHome,review,user:()=>{PFV=0;profile()}})[b.dataset.k]())}

/* ===================== ACCUEIL PERSONNALISÉ (onboarding) ===================== */
const OB=["lang","welcome","name","level","minutes","commit","build","paywall"]; /* questionnaire court : seulement l'essentiel */
function onboarding(step){reset();const k=OB[step];const pct=Math.round(step/(OB.length-1)*100);
 const head=step>0&&k!=="build"?`<div class="top"><button class="iconbtn" id="obBack" aria-label="${esc(t("back"))}">${I.back}</button><div class="obbar"><i style="width:${pct}%"></i></div></div>`:"";
 const go=n=>onboarding(n),nx=()=>go(step+1);
 const ask=q=>`<div class="obq">${mascot("happy",72)}<div class="bubble">${esc(q)}</div></div>`;const PLANT=["🌱","🌿","🪴","🌳","🌴"];
 const single=(q,arr,field,sub)=>{screen(`${head}${ask(q)}${sub?`<p class="muted">${esc(sub)}</p>`:""}<div class="choices">${arr.map((x,i)=>`<button class="choice" data-i="${i}" aria-pressed="${P[field]===i}">${field==="level"?`<span class="plant">${PLANT[i]||"🌳"}</span>`:`<span class="box">${P[field]===i?I.check:""}</span>`}${esc(x)}</button>`).join("")}</div>`);
  app.querySelectorAll(".choice").forEach(b=>b.onclick=()=>{P[field]=+b.dataset.i;saveP();setTimeout(nx,160)})};
 const multi=(q,arr,field)=>{P[field]=P[field]||[];screen(`${head}${ask(q)}<p class="muted">${esc(t("ob_multi"))}</p><div class="choices">${arr.map((x,i)=>`<button class="choice" data-i="${i}" aria-pressed="${P[field].includes(i)}"><span class="box">${P[field].includes(i)?I.check:""}</span>${esc(x)}</button>`).join("")}</div><div class="grow"></div><button class="btn main" id="obNext" ${P[field].length?"":"disabled"}>${esc(t("next"))}</button>`);
  app.querySelectorAll(".choice").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;P[field]=P[field].includes(i)?P[field].filter(x=>x!==i):[...P[field],i];saveP();const on=P[field].includes(i);b.setAttribute("aria-pressed",on);b.querySelector(".box").innerHTML=on?I.check:"";$("obNext").disabled=!P[field].length});$("obNext").onclick=nx};
 if(k==="lang"){document.body.classList.add("splashBg");screen(`<div class="splash"><div class="grow"></div><div class="splogo">${logo.replace('width="26" height="26"','width="80" height="80"')}</div><div class="ar sptl">تَلَقِّي</div><h1 class="spname">Talaqqi</h1><p class="sptag">Comprends et parle l'arabe · Understand and speak Arabic</p><div class="spm">${mascot("wave",110)}</div><div class="grow"></div><p class="sptag" style="font-weight:800">Choisis ta langue · Choose your language</p><button class="btn spbtn" id="lf">🇫🇷 Français</button><button class="btn spbtn ghostw" id="le">🇬🇧 English</button></div>`);
  const leave=()=>document.body.classList.remove("splashBg");$("lf").onclick=()=>{P.lang="fr";saveP();leave();nx()};$("le").onclick=()=>{P.lang="en";saveP();leave();nx()};return}
 if(k==="welcome"){/* présentation animée : un téléphone qui fait défiler les fonctions (comme les meilleures applis) */
  const SC=[["🎓",t("wv1")],["🖼️",t("wv2")],["🎙️",t("wv3")],["🔥",t("wv4")],["📖",t("wv5")]];
  screen(`<div class="wv"><p class="wvv ar">وَقُل رَّبِّ زِدْنِي عِلْمًا</p>
   <div class="phm"><div class="phn"></div>
    <div class="phs on"><img class="pht" src="img/c/t-talk.webp" alt=""><div class="phb ar">أَهْلًا وَسَهْلًا!</div><div class="phbd"></div></div>
    <div class="phs"><div class="phw ar">قِطَّةٌ</div><div class="phg">${["apple","cat","camel","book"].map(f=>`<span class="${f==="cat"?"good":""}"><img src="img/w/${f}.webp" alt=""></span>`).join("")}</div></div>
    <div class="phs"><div class="phw ar">كَيْفَ حَالُكَ؟</div><div class="phmic">🎙️</div><div class="phwave">${"<i></i>".repeat(9)}</div><div class="phok">✓ ${esc(t("wv_ok"))}</div></div>
    <div class="phs"><div class="phday">${esc(t("wv_day"))} <b id="wvN">1</b></div><div class="phfire">🔥</div><div class="phpath">${[1,2,3,4,5].map(i=>`<i style="--d:${i*.35}s"></i>`).join("")}</div></div>
    <div class="phs"><img class="phq" src="img/w/quran.webp" alt=""><div class="phw ar phbis">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div></div>
   </div>
   <div class="wvchip" id="wvC">${SC[0][0]} ${esc(SC[0][1])}</div>
   <h1 class="h1 wvt">${esc(t("wel_a"))} <span class="welhi">${esc(t("wel_b"))}</span> ${esc(t("wel_c"))}</h1><p class="wvp">${esc(t("wel_p"))}</p>
   <button class="btn wvgo" id="obNext">${esc(t("wv_cta"))}</button></div>`);
  document.body.classList.add("splashBg");
  let k2=0,cnt=null;const sc=[...app.querySelectorAll(".phs")];
  const step=()=>{if(!$("wvC"))return clearInterval(iv);sc[k2].classList.remove("on");k2=(k2+1)%sc.length;sc[k2].classList.add("on");$("wvC").textContent=SC[k2][0]+" "+SC[k2][1];
   clearInterval(cnt);if(k2===3){let n=1;$("wvN").textContent=1;cnt=setInterval(()=>{n=Math.min(30,n+(n<10?1:3));if($("wvN"))$("wvN").textContent=n;if(n>=30)clearInterval(cnt)},90)}};
  const iv=setInterval(step,3200);
  $("obNext").onclick=()=>{clearInterval(iv);clearInterval(cnt);document.body.classList.remove("splashBg");nx()}}
 else if(k==="name"){screen(`${head}${ask(t("ob_name_q"))}<label for="nm" class="sr">${esc(t("ob_name_q"))}</label><input id="nm" class="txt" autocomplete="given-name" placeholder="${esc(t("ob_name_ph"))}" value="${esc(P.name||"")}"><div class="grow"></div><button class="btn main" id="obNext">${esc(t("next"))}</button>`);
  const f=()=>{const v=$("nm").value.trim();if(v){P.name=v.slice(0,30);saveP();personalizeFilms();nameAr().then(personalizeFilms);nx()}};$("obNext").onclick=f;$("nm").onkeydown=e=>{if(e.key==="Enter")f()}}
 else if(k==="goal")single(t("ob_goal_q"),t("goals"),"goal");
 else if(k==="blocks")multi(t("ob_block_q"),t("blocks"),"blocks");
 else if(k==="level")single(t("ob_level_q"),t("levels"),"level");
 else if(k==="age")single(t("ob_age_q"),t("ages"),"age",t("ob_age_p"));
 else if(k==="tried")single(t("ob_tried_q"),t("tried"),"tried");
 else if(k==="minutes"){single(t("ob_min_q"),t("mins"),"minIdx",t("ob_min_p"));app.querySelectorAll(".choice").forEach(b=>{const o=b.onclick;b.onclick=()=>{P.minutes=[5,10,15,20][+b.dataset.i];o()}})}
 else if(k==="time")single(t("ob_time_q"),t("times"),"time");
 else if(k==="commit"){screen(`${head}<div class="grow"></div><div class="hero">${geo}<span class="kicker">${esc(t("ob_commit_t").toUpperCase())}</span><h1 class="h1">${esc(t("ob_commit_p",{m:P.minutes||10}))}</h1></div><div class="grow"></div><button class="btn main" id="obNext">${esc(t("ob_commit_b"))}</button>`);$("obNext").onclick=nx}
 else if(k==="build"){const L=t("ob_build");screen(`<div class="grow"></div><div class="buildc">${mascot("think",110)}<b class="bpct" id="bpct">0%</b></div><h1 class="h1" style="text-align:center">${esc(t("ob_build_t"))}</h1><div class="bar"><i id="bb" style="width:0%;transition:width 3.2s linear"></i></div><div class="checks">${L.map((x,i)=>`<div id="ck${i}">${I.checkB}<span>${esc(x)}</span></div>`).join("")}</div><div class="grow"></div>`);
  requestAnimationFrame(()=>{$("bb").style.width="100%"});{let v=0;const iv=setInterval(()=>{v=Math.min(100,v+3);const e=$("bpct");if(e)e.textContent=v+"%";else clearInterval(iv);if(v>=100)clearInterval(iv)},95)}L.forEach((_,i)=>setTimeout(()=>{const e=$("ck"+i);if(e)e.classList.add("on")},500+i*700));const tm=setTimeout(nx,3500);cleanup=()=>clearTimeout(tm)}
 else if(k==="plan"){const start=startUnit();const fx=[];(P.blocks||[]).forEach(b=>fx.push(t("focus")[b===2?2:b===0?0:b===1?1:b===3?3:b===4?4:5].replace("{m}",P.minutes||10)));if(!fx.length)fx.push(t("focus")[4],t("focus")[3]);
  screen(`${head}<h1 class="h1">${esc(t("plan_t",{n:P.name||""}))}</h1>
  <div class="card"><div class="row"><div><span class="muted">${esc(t("plan_start"))}</span><b style="display:block">${esc(uT(start))}</b></div><div><span class="muted">${esc(t("plan_daily"))}</span><b style="display:block">${P.minutes||10} min</b></div></div></div>
  <div class="card"><b>${esc(t("plan_focus"))}</b>${[...new Set(fx)].slice(0,4).map(f=>`<div style="display:flex;gap:10px;align-items:center">${I.checkB}<span>${esc(f)}</span></div>`).join("")}</div>
  <div class="card"><div class="mile"><b>${esc(t("plan_m7"))}</b><span>${esc(t("m7"))}</span><b>${esc(t("plan_m30"))}</b><span>${esc(t("m30"))}</span><b>${esc(t("plan_m90"))}</b><span>${esc(t("m90"))}</span></div></div>
  <button class="btn main" id="obNext">${esc(t("next"))}</button>`);$("obNext").onclick=nx}
 else if(k==="paywall"){let sel=P.plan&&P.plan!=="life"?P.plan:"quarter";const pl=PLANS();
  screen(`${head}<h1 class="h1">${esc(t("pw_t"))}</h1>
  <div class="card" style="gap:8px">${[t("pw_l1"),t("pw_l2"),t("pw_l3"),t("pw_l4"),t("pw_l5")].map(x=>`<div style="display:flex;gap:10px;align-items:center">${I.checkB}<span>${esc(x)}</span></div>`).join("")}</div>
  <div class="timeline"><div><b>${esc(t("pw_today"))}</b><span>${esc(t("pw_today_p"))}</span></div><div><b>${esc(t("pw_d5"))}</b><span>${esc(t("pw_d5_p"))}</span></div><div><b>${esc(t("pw_d7"))}</b><span>${esc(t("pw_d7_p"))}</span></div></div>
  <div class="plans">${pl.map(p=>`<button class="plan" data-p="${p[0]}" aria-pressed="${sel===p[0]}">${p[0]==="quarter"?`<span class="badge">${esc(t("pw_best"))}</span>`:""}<span class="box" style="width:22px;height:22px;border-radius:50%;border:2px solid var(--sky);flex:none"></span><span style="flex:1"><b style="display:block">${esc(p[1])}</b><span class="muted">${esc(p[2])}</span></span></button>`).join("")}</div>
  <button class="btn main" id="trial">${esc(t("pw_cta"))}</button><button class="btn ghost" id="freeV">${esc(t("pw_free"))}</button><p class="muted" style="text-align:center;font-size:12px">${esc(t("pw_proto"))}</p>`);
  app.querySelectorAll(".plan").forEach(b=>b.onclick=()=>{sel=b.dataset.p;app.querySelectorAll(".plan").forEach(x=>x.setAttribute("aria-pressed",x.dataset.p===sel))});
  $("trial").onclick=()=>{P.plan=sel;P.premium=true;P.trialStart=Date.now();saveP();finish()};$("freeV").onclick=()=>{P.premium=false;saveP();finish()}}
 else if(k==="key"){screen(`${head}<h1 class="h1">${esc(t("key_t"))}</h1>${keyForm()}<button class="btn ghost" id="later">${esc(t("key_later"))}</button>`);bindKey(finish);$("later").onclick=finish}
 const bk=$("obBack");if(bk)bk.onclick=()=>go(Math.max(0,step-1-(OB[step-1]==="build"?1:0)))}
function startUnit(){return units[0]}
function boot(){const st=stats(),q=location.search;
 if(/share=1|defi|paid|admin|ref=/.test(q)||P.payPend||(st.days[today()]||0)>=goalXP())return home();
 const n=nextStep();if(n.kind!=="unit"||!n.u)return home();home();setTimeout(()=>lesson(n.u),60)}
function finish(){P.done=true;P.tour=true;P.start=startUnit().id;saveP();refPing("join");if((+P.level||0)>=2&&!P.placed)placement();else{home();setTimeout(()=>lesson(nextStep().u),60)}}
function keyForm(){return`<form class="card" id="keyCard"><span class="muted">${esc(t("key_p"))}</span><a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">${esc(t("key_make"))}</a><label for="keyIn" class="sr">Gemini</label><input id="keyIn" class="keyin" autocomplete="off" placeholder="${esc(t("key_ph"))}"><button class="btn main" type="submit">${esc(t("key_save"))}</button></form>`}
function bindKey(after){const f=$("keyCard");if(!f)return;f.onsubmit=e=>{e.preventDefault();const v=$("keyIn").value.trim();if(v){T$.key.set(v);after()}}}

/* ===================== ACCUEIL ===================== */
function nextUnit(){const n=nextStep();return n.u||n.l.units[0]}
/* Lanterne (fanous) : symbole de la série de Talaqqi — chaque jour d'étude allume une lanterne */
function lantern(lit=true,size=28){return `<svg class="lant${lit?" lit":""}" width="${size}" height="${size*1.25}" viewBox="0 0 40 50" aria-hidden="true"><path d="M20 2v5" stroke="${lit?"#B7791F":"#9AA8BD"}" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="2.6" r="2" fill="${lit?"#E0A100":"#9AA8BD"}"/><path d="M12 9h16l3 6H9z" fill="${lit?"#E0A100":"#B8C3D4"}"/><path d="M9 15h22l-2 22H11z" fill="${lit?"#FFE08A":"#DCE3EE"}" stroke="${lit?"#C98A00":"#A9B5C8"}" stroke-width="1.6"/>${lit?`<ellipse cx="20" cy="26" rx="5.5" ry="7.5" fill="#FFB020"/><ellipse cx="20" cy="27.5" rx="2.6" ry="4" fill="#FFF3C4"/>`:""}<path d="M15 15l-1 22M25 15l1 22M20 15v22" stroke="${lit?"#C98A00":"#A9B5C8"}" stroke-width="1" opacity=".7"/><path d="M11 37h18l-3 6H14z" fill="${lit?"#E0A100":"#B8C3D4"}"/><path d="M16 43h8v3h-8z" fill="${lit?"#B7791F":"#9AA8BD"}"/></svg>`}
function dayKey(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function weekRow(){const st=stats(),s0=weekStart(),L=t("wdays");let h='<div class="week">';for(let i=0;i<7;i++){const d=new Date(s0);d.setDate(s0.getDate()+i);const k=dayKey(d),done=(st.days||{})[k]>0,isT=k===today();h+=`<div class="wd${done?" on":""}${isT?" today":""}"><span>${L[i]}</span><i>${done?"🔥":isT?"•":""}</i></div>`}return h+"</div>"}
function streakModal(force){const sk=streak();const d=document.createElement("div");d.className="modal";
 d.innerHTML=`<div class="card modalc streakc" style="text-align:center"><div class="bigflame">🔥</div><b class="sknum">${sk}</b><b class="h2">${esc(t(sk>1?"sk_days":"sk_day",{n:sk}))}</b>${weekRow()}<span class="muted">${esc(t(force?"sk_keep":"sk_new"))}</span><button class="btn main" id="skOk">${esc(t("continue_b"))}</button></div>`;
 document.body.append(d);sfx("win");buzz([20,40,20]);if(!force)confetti();d.querySelector("#skOk").onclick=()=>{d.remove();checkBadges()}}
function checkStreak(){const st=stats();if(!((st.days||{})[today()]>0)||P.streakShown===today())return false;P.streakShown=today();saveP();streakModal(false);return true}
function fitHello(){const h=$("hname");if(!h)return;let f=21;h.style.fontSize=f+"px";while(h.scrollWidth>h.clientWidth&&f>13){f-=.5;h.style.fontSize=f+"px"}}
addEventListener("resize",()=>fitHello());
/* Téléchargement automatique du niveau en cours, seulement en Wi-Fi (jamais sur les données mobiles), une fois par jour. */
async function autoDl(){try{if(P.autoDl===false||!navigator.onLine)return;const c=navigator.connection;if(!c||c.type!=="wifi"||c.saveData)return;if(T$.store.get("autoDlDay","")===today())return;T$.store.set("autoDlDay",today());
 const files=await packFiles("level",curLevel().id);const st=await packStatus(files);if(st.have<st.total)await downloadPack(files,()=>{})}catch(e){}}
function home(){if(T$.updPending&&T$.updApply)return T$.updApply();streakGuard();setTimeout(msCheck,1200);setTimeout(saveRem,1500);if(/[?&]share=1/.test(location.search)&&P.done){history.replaceState(null,"",location.pathname);return daily()}reset();setTimeout(autoDl,6000);document.body.classList.toggle("isAdmin",isAdmin());const st=stats(),xpT=st.days[today()]||0,g=goalXP(),pct=Math.min(1,xpT/g),u=nextUnit(),due=dueWords().length,C=2*Math.PI*26;
 const qs=questProgress();const more=!!P.moreTools;
 const tools=[["tRoot","root",t("tool_root"),t("tool_root_p")],["tWr","pen",t("tool_wr"),t("tool_wr_p")],["tHf","head",t("tool_hf"),t("tool_hf_p")],["tDaily","talk",t("tool_daily"),t("tool_daily_p")]];
 const words=Object.keys(deck()).length,sk=streak();
 screen(`<div class="band"><header class="top"><div class="logo">${logo}</div><div class="grow hiw"><h1 class="hname" id="hname">${esc(NM()?t("hello",{n:NM()}):"Talaqqi")}</h1><p class="tagl">${esc(t("tagline"))}</p></div><button class="lchip" id="bsStreak" aria-label="${esc(t("bs_streak"))}"><span style="font-size:20px">🔥</span><b>${sk}</b>${P.fz?`<span style="font-size:13px;margin-left:5px;opacity:.95">❄️${P.fz}</span>`:""}</button></header><div class="bcenter"><b class="bxp">${xpT} <small>XP</small></b><span>${esc(t("bs_xp"))} · ${esc(t("goal_of",{g}))}</span><div class="bgoal"><i style="width:${Math.round(pct*100)}%"></i></div></div>${weekRow()}</div>
 ${P.defi?`<button class="card qxcard defcard" id="defGo"><span style="font-size:34px">⚔️</span><span class="grow"><b>${esc(t("df_card",{n:P.defi.n||"?"}))}</b><span class="muted">${esc(t("df_beat",{s:P.defi.s,t:P.defi.t}))}</span></span><span class="qxgo">▶</span></button>`:""}
 ${(()=>{const R=ramNow();return R&&(R.in||R.left<=30)?`<button class="card qxcard ramcard" id="ramCard"><span style="font-size:34px">🌙</span><span class="grow"><b>${esc(t("ram_t"))}</b><span class="muted">${esc(R.in?t("ram_day",{n:R.day}):t("ram_in",{n:R.left}))}</span></span><span class="qxgo">▶</span></button>`:""})()}
 ${jamal()}
 ${streakCards()}
 ${planCard()}
 <div class="qa" style="margin-top:12px">${[["tAbc","@abc",t("tool_abc")],["tDict","@dict",t("mots_t")],["tStory","book",t("tool_story")],["qaQ","quran",t("cor_t")]].map(x=>`<button class="qab" id="${x[0]}"><span class="qi">${x[1][0]==="@"?`<span style="display:grid;place-items:center;width:46px;height:46px;color:var(--sky)">${I[x[1].slice(1)]}</span>`:`<img src="img/w/${x[1]}.webp" alt="" width="46" height="46" decoding="async">`}</span><span>${esc(x[2])}</span></button>`).join("")}</div>
 <p class="muted" id="progLine" style="text-align:center;margin:8px 0 0"></p>
 ${navigator.onLine?"":netChip()}
 ${pushCard()}
 ${P.tour?`<div class="card tour"><b>${esc(t("tour_t",{n:NM()}))}</b><span class="muted" style="color:var(--ink)">${esc(t("tour_p"))}</span><button class="btn main" id="tourOk">${esc(t("tour_ok"))}</button></div>`:""}
 <div class="card"><div style="display:flex;align-items:center;gap:12px"><div class="ring" style="width:60px;height:60px"><svg width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="none" style="stroke:var(--bg2)" stroke-width="7"/><circle cx="30" cy="30" r="26" fill="none" style="stroke:var(--sky)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C*pct).toFixed(1)} ${C.toFixed(1)}"/></svg><span class="v" style="font-size:12px">${xpT}</span></div><div class="grow"><b>${esc(t("quests_t"))}</b><p class="muted">${esc(t("goal_today"))} : ${xpT} / ${g} ${esc(t("xp"))}</p></div></div>
  ${qs.map(q=>`<div class="quest${q.v>=q.n?" ok":""}"><span class="qc">${q.v>=q.n?"✓":""}</span><span class="grow">${esc(t(q.lab,{n:q.n}))}</span><span class="qn">${q.v}/${q.n}</span><div class="qbar"><i style="width:${q.v/q.n*100}%"></i></div></div>`).join("")}</div>
 <div class="card wod" id="wod"></div>
 <h2 class="h2">${esc(t("tools"))}</h2>
 <div class="tools">${tools.map(x=>`<button class="tool" id="${x[0]}">${x[1]==="qw300"?`<span class="ic icimg"><img src="img/w/qw300.webp" alt=""></span>`:`<span class="ic">${I[x[1]]}</span>`}<b>${esc(x[2])}</b><span>${esc(x[3])}</span></button>`).join("")}</div>`,"home");
 const on=(id,f)=>{if($(id))$(id).onclick=f};
 on("goL",()=>{const n=nextStep();n.kind==="exam"?exam(n.l):lesson(u)});on("tRev",review);on("tScan",gate(isPrem,scan));on("tTr",gate(isPrem,translator));on("tAbc",alphabet);on("tDict",dictionary);on("tWr",gate(isPrem,writing));on("tDaily",gate(isPrem,daily));on("tQw",qwords);on("tRef",invite);on("tRam",ramadan);on("ramCard",ramadan);on("tStory",stories);on("tRoot",roots);on("tHf",gate(isPrem,()=>handsfree(u)));
 setTimeout(()=>{if(!checkStreak())checkBadges()},700);fitHello();if($("bsStreak"))$("bsStreak").onclick=()=>streakModal(true);on("qaL",()=>{const n=nextStep();n.kind==="exam"?exam(n.l):lesson(u)});on("qaR",review);on("qaT",talkHome);on("qaQ",coran);on("rpGo",()=>lesson(nextStep().u));on("svGo",()=>lesson(nextStep().u));
 qwLoad().then(W=>{const k=qwKnown(),pct=Math.round(W.filter(w=>k[w.i]).reduce((a,w)=>a+w.n,0)/QW_TOTAL*1000)/10,el=$("progLine");if(el)el.innerHTML=`📈 ${esc(t("pg_line",{w:Object.keys(deck()).length,q:pct}))}`}).catch(()=>{});on("qxGo",express);on("mixGo",dailyMix);on("planL",()=>{const n=nextStep();n.kind==="exam"?exam(n.l):lesson(n.u)});on("defGo",express);on("moreT",()=>{P.moreTools=!more;saveP();home();const tl=app.querySelectorAll(".tools .tool");const tg=!more?tl[4]:$("moreT");if(tg)tg.scrollIntoView({block:!more?"start":"center",behavior:"instant"})});on("netChip",downloads);on("pushYes",async()=>{await enablePush();home()});on("pushNo",()=>{P.pushAsked=1;saveP();home()});wordOfDay();
 if($("tourOk"))$("tourOk").onclick=()=>{P.tour=false;saveP();lesson(u)}}

/* ===================== HORS LIGNE : téléchargements, connexion, synchronisation ===================== */
function logH(kind,a,b){if(kind==="xp")return;const h=T$.store.get("hist",[]);h.push({k:kind,a,b,at:Date.now()});if(h.length>400)h.splice(0,h.length-400);T$.store.set("hist",h)}
function offlineCard(){return`<div class="card offc"><b class="h2">📴 ${esc(t("off_t"))}</b><span class="muted">${esc(t("off_p"))}</span><div class="offlist">${t("off_ok").map(x=>`<span>✓ ${esc(x)}</span>`).join("")}</div></div>`}
function offlineScreen(title){reset();screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(title)}</h1></header>${offlineCard()}`,null);$("back").onclick=home;const back=()=>{window.removeEventListener("online",back);toast("📶 "+t("net_back"))};window.addEventListener("online",back)}
// ---- état de la connexion et de la sauvegarde
const SYNC={state:"idle",last:T$.store.get("synced",0)};
const dirty=()=>T$.store.get("dirty",0)>SYNC.last;
const syncReady=()=>!!(window.TALAQQI_PROXY&&window.TALAQQI_SYNC&&T$.store.get("synccode",""));
function netState(){if(!navigator.onLine)return"off";if(SYNC.state==="run")return"run";if(!syncReady())return"local";return dirty()?"wait":"ok"}
function netChip(){const st=netState();return`<button class="net net-${st}" id="netChip" aria-live="polite"><i></i>${esc(t("net_"+st))}</button>`}
function refreshNet(){const c=$("netChip");if(c)c.outerHTML=netChip();const n=$("netChip");if(n)n.onclick=downloads}
window.addEventListener("online",()=>{refreshNet();syncNow()});window.addEventListener("offline",refreshNet);
// ---- chaque modification locale est datée (fusion sans perte ni doublon)
{const _set=T$.store.set;const TR=["prog","stats","deck","stories","profile","fav"];
 T$.store.set=(k,v)=>{if(k==="deck"){const old=T$.store.get("deck",{});const del=T$.store.get("deckdel",{});const now=Date.now();
   for(const w in v){if(JSON.stringify(Object.assign({},v[w],{upd:0}))!==JSON.stringify(Object.assign({},old[w]||{},{upd:0})))v[w].upd=now;if(del[w])delete del[w]}
   for(const w in old)if(!v[w])del[w]=now;_set("deckdel",del)}
  if(k==="profile")v.upd=Date.now();_set(k,v);if(TR.includes(k)){_set("dirty",Date.now());clearTimeout(SYNC.tm);SYNC.tm=setTimeout(syncNow,4000);if(SYNC.state!=="run")refreshNet()}}}
// ---- fusion de deux états (même règle sur l'appareil et sur le serveur)
function mergeState(a,b){a=a||{};b=b||{};const o={};
 o.prog=Object.assign({},a.prog);for(const k in(b.prog||{})){const x=o.prog[k],y=b.prog[k];if(k.startsWith("exam_")){o.prog[k]=!x?y:!y?x:(y.pass&&!x.pass)||(y.pass===x.pass&&y.score>x.score)?y:x}else{const m=Object.assign({},x);for(const s in y)m[s]=m[s]||y[s];o.prog[k]=m}}
 const sa=a.stats||{},sb=b.stats||{};const dev={};for(const src of[sa.dev||{},sb.dev||{}])for(const d in src){dev[d]=dev[d]||{};for(const day in src[d])dev[d][day]=Math.max(dev[d][day]||0,src[d][day])}
 const days={};let xp=0;for(const d in dev)for(const day in dev[d]){days[day]=(days[day]||0)+dev[d][day];xp+=dev[d][day]}o.stats={xp,days,dev};
 o.deckdel=Object.assign({},a.deckdel);for(const w in(b.deckdel||{}))o.deckdel[w]=Math.max(o.deckdel[w]||0,b.deckdel[w]);
 o.deck={};for(const src of[a.deck||{},b.deck||{}])for(const w in src){const c=o.deck[w];if(!c||(src[w].upd||0)>(c.upd||0))o.deck[w]=src[w]}
 for(const w in o.deck)if(o.deckdel[w]&&o.deckdel[w]>=(o.deck[w].upd||0))delete o.deck[w];
 o.stories=Object.assign({},a.stories,b.stories);o.fav=Object.assign({},a.fav,b.fav);
 o.profile=((b.profile||{}).upd||0)>((a.profile||{}).upd||0)?b.profile:a.profile;return o}
T$.merge=mergeState;
function localState(){const st=stats();if(!st.dev){st.dev={[devId()]:Object.assign({},st.days)}}return{prog:prog(),stats:st,deck:deck(),deckdel:T$.store.get("deckdel",{}),stories:T$.store.get("stories",{}),fav:T$.store.get("fav",{}),profile:Object.assign({},P,{dev:undefined})}}
function applyState(m){const _set=x=>x;const raw=(k,v)=>{try{localStorage.setItem("talaqqi_"+k,JSON.stringify(v))}catch(e){}};
 raw("prog",m.prog||{});raw("stats",m.stats||{xp:0,days:{}});raw("deck",m.deck||{});raw("deckdel",m.deckdel||{});raw("stories",m.stories||{});raw("fav",m.fav||{});
 if(m.profile&&(m.profile.upd||0)>(P.upd||0)){const keep={lang:P.lang};P=Object.assign({},m.profile,keep);raw("profile",P);applySettings()}}
async function syncNow(){if(!syncReady()||!navigator.onLine||SYNC.state==="run")return;SYNC.state="run";refreshNet();const t0=Date.now();
 try{const code=T$.store.get("synccode","");const [id,key]=code.split("-");const r=await fetch(window.TALAQQI_PROXY.replace(/\/$/,"")+"/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,key,state:localState()})});
  if(r.ok){const m=await r.json();applyState(mergeState(localState(),m.state));SYNC.last=t0;try{localStorage.setItem("talaqqi_synced",JSON.stringify(t0))}catch(e){}}}catch(e){}
 SYNC.state="idle";refreshNet()}
T$.syncNow=syncNow;
// ---- téléchargements
const DL="talaqqi-dl";
async function packFiles(kind,id){const L=[];const X=window.TALAQQI_EXTRAS;
 if(kind==="level"){const l=LV.find(x=>x.id===id);for(const u of l.units){u.film.forEach(f=>L.push([f.ar,f.w]));u.items.forEach(x=>{L.push([x.spoken||x.ar,"t"],[x.ar,"t"],[x.fr,"f"],[x.en,"e"])})}if(id==="0")T.letters.forEach(c=>L.push([c.spoken,"t"],[c.ar,"t"]))}
 if(kind==="stories")X.stories.forEach(s2=>{s2.lines.forEach(l=>{L.push([l.ar,"t"],[l.fr,"f"],[l.en,"e"]);l.ar.replace(/[.،,!؟?:«»]/g," ").split(/\s+/).filter(Boolean).forEach(w=>L.push([w,"t"]))});(s2.words||[]).forEach(w=>L.push([w.ar,"t"]))});
 if(kind==="roots")X.roots.forEach(r=>r.w.forEach(w=>{L.push([w[0],"t"]);if(w[6])L.push([w[6],"t"])}));
 if(kind==="talk")for(const k in X.openers){const o=X.openers[k];L.push([o.ar,"a"]);o.ideas.forEach(i=>L.push([i,"t"]))}
 const out=new Set();for(const [tx2,who] of L){if(!tx2)continue;const f=await T$.fileFor(tx2,who);if(f)out.add(f)}return[...out]}
let SIZES=null;async function sizes(){if(SIZES)return SIZES;try{SIZES=await(await fetch("audio/sizes.json")).json()}catch(e){SIZES={}}return SIZES}
async function packStatus(files){let have=0;try{const c=await caches.open(DL);const keys=new Set((await c.keys()).map(r=>new URL(r.url).pathname.split("/").pop()));files.forEach(f=>{if(keys.has(f))have++})}catch(e){}const sz=await sizes();const bytes=files.reduce((a,f)=>a+(sz[f]||14000),0);return{have,total:files.length,bytes}}
const mb=b=>(b/1048576).toFixed(b<10485760?1:0).replace(".",EN()?".":",")+" Mo".replace("Mo",EN()?"MB":"Mo");
async function downloadPack(files,onp,signal){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}const c=await caches.open(DL);let n=0,fail=0;
 for(const f of files){if(signal&&signal.aborted)break;const url="audio/"+f;if(!(await c.match(url))){try{const r=await fetch(url,{cache:"no-cache"});if(r.ok)await c.put(url,r);else fail++}catch(e){fail++}}n++;onp&&onp(n,files.length)}return{fail}}
async function deletePack(files){const c=await caches.open(DL);for(const f of files)await c.delete("audio/"+f)}
async function downloads(){reset();const packs=[...LV.map(l=>["level",l.id,lvN(l)]),["stories","",t("tool_story")],["roots","",t("tool_root")],["talk","",t("dl_talk")]];
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">${esc(t("dl_t"))}</h1></div></header>${netChip()}
 <p class="muted">${esc(t("dl_p"))}</p><div class="card" id="stor"><b>${esc(t("dl_space"))}</b><span class="muted" id="storT">…</span></div>
 <div class="lvl" id="packs">${packs.map((p2,i)=>`<div class="unit pack" id="pk${i}"><span class="num">⬇</span><span><b>${esc(p2[2])}</b><span id="ps${i}">…</span></span><span class="pkb"><button class="btn" id="pb${i}" style="min-height:40px">…</button></span></div>`).join("")}</div>
 <label class="card autodl"><input type="checkbox" id="autoDl" ${P.autoDl===false?"":"checked"}><span><b>${esc(t("dl_auto"))}</b><span class="muted">${esc(t("dl_auto_p"))}</span></span></label><button class="btn" id="dlAll">${esc(t("dl_all"))}</button><div class="card"><b>${esc(t("dl_offline_t"))}</b>${t("off_ok").map(x=>`<span>✓ ${esc(x)}</span>`).join("")}${t("off_no").map(x=>`<span>✗ ${esc(x)}</span>`).join("")}</div>`,null);
 $("back").onclick=profile;refreshNet();$("autoDl").onchange=e=>{P.autoDl=e.target.checked;saveP()};
 const upStor=async()=>{try{const e=await navigator.storage.estimate();$("storT").textContent=t("dl_used",{u:mb(e.usage||0),q:mb(e.quota||0)})}catch(e){$("storT").textContent="—"}};upStor();
 const lists=[];let busy=null;
 const paint=async i=>{const st=await packStatus(lists[i]);const done=st.have>=st.total&&st.total>0;$("ps"+i).textContent=st.total?t("dl_info",{h:st.have,n:st.total,s:mb(st.bytes)}):t("dl_none");const b=$("pb"+i);b.textContent=done?t("del"):t("dl_go");b.dataset.done=done?1:"";b.dataset.bytes=st.bytes;$("pk"+i).classList.toggle("done",done)};
 for(let i=0;i<packs.length;i++){lists[i]=await packFiles(packs[i][0],packs[i][1]);if(!$("pb"+i))return;await paint(i);
  $("pb"+i).onclick=async()=>{const b=$("pb"+i);if(busy){busy.abort();return}if(b.dataset.done){if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent=t("dl_del_c");return}await deletePack(lists[i]);await paint(i);upStor();return}
   if(!navigator.onLine){toast("📴 "+t("off_short"));return}if(+b.dataset.bytes>15*1048576&&b.dataset.c!=="1"){b.dataset.c="1";b.textContent=t("dl_big_c",{s:mb(+b.dataset.bytes)});return}
   busy=new AbortController();b.textContent=t("dl_stop");const r=await downloadPack(lists[i],(n,tot)=>{$("ps"+i).textContent=t("dl_prog",{n,t:tot})},busy.signal);busy=null;b.dataset.c="";await paint(i);upStor();if(r.fail)toast(t("dl_fail",{n:r.fail}))}}
 $("dlAll").onclick=async()=>{if(!navigator.onLine){toast("📴 "+t("off_short"));return}const all=[...new Set(lists.flat())];const st=await packStatus(all);if($("dlAll").dataset.c!=="1"){$("dlAll").dataset.c="1";$("dlAll").textContent=t("dl_big_c",{s:mb(st.bytes)});return}
  $("dlAll").disabled=true;await downloadPack(all,(n,tot)=>{$("dlAll").textContent=t("dl_prog",{n,t:tot})});$("dlAll").disabled=false;$("dlAll").textContent=t("dl_all");for(let i=0;i<packs.length;i++)await paint(i);upStor()}}
// ---- sauvegarde : export / import / code de synchronisation
function exportData(){const data={app:"talaqqi",v:7,at:new Date().toISOString(),state:localState(),hist:T$.store.get("hist",[])};const b=new Blob([JSON.stringify(data,null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="talaqqi-progression-"+today()+".json";document.body.append(a);a.click();a.remove()}
function importData(file){const fr=new FileReader();fr.onload=()=>{try{const d=JSON.parse(fr.result);if(d.app!=="talaqqi"||!d.state)throw 0;applyState(mergeState(localState(),d.state));toast("✓ "+t("imp_ok"));profile()}catch(e){toast(t("imp_ko"))}};fr.readAsText(file)}
function icsReminder(){const tm=(P.remind||"19:00").split(":");const d=new Date();d.setHours(+tm[0],+tm[1],0,0);if(d<new Date())d.setDate(d.getDate()+1);const pad=n=>String(n).padStart(2,"0");const f=x=>x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+"T"+pad(x.getHours())+pad(x.getMinutes())+"00";const e=new Date(d.getTime()+((P.minutes||10)*60000));
 const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Talaqqi//FR","BEGIN:VEVENT","UID:talaqqi-"+Date.now()+"@talaqqi","DTSTAMP:"+f(new Date()),"DTSTART:"+f(d),"DTEND:"+f(e),"RRULE:FREQ=DAILY","SUMMARY:Talaqqi · "+(EN()?"Arabic practice":"Pratique de l'arabe"),"DESCRIPTION:https://cherifx570.github.io/talaqqi/app/","BEGIN:VALARM","TRIGGER:-PT0M","ACTION:DISPLAY","DESCRIPTION:Talaqqi","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="talaqqi-rappel.ics";document.body.append(a);a.click();a.remove()}

/* ===================== RAPPELS PAR NOTIFICATION ===================== */
const PX=()=>(window.TALAQQI_PROXY||"").replace(/\/$/,"");
const pushOK=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window&&!!PX();
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const lastDay=()=>{const d=Object.keys(stats().days||{}).filter(k=>stats().days[k]>0).sort();return d[d.length-1]||""};
const ub64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),c=>c.charCodeAt(0));
async function pushSub(create){const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();if(!s&&create){const k=(await(await fetch(PX()+"/push/key")).json()).key;s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ub64(k)})}return s}
async function pushSave(path,create){const s=await pushSub(create);if(!s)return false;const r=await fetch(PX()+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sub:s.toJSON(),lang:P.lang||"fr",hour:+String(P.remind||"19:00").split(":")[0],tz:-new Date().getTimezoneOffset(),name:P.name||"",last:lastDay(),streak:streak()})});return r.ok}
async function enablePush(){if(!navigator.onLine){toast("📴 "+t("off_short"));return false}
 if(!pushOK()){toast(isIOS()&&!standalone()?t("push_ios"):t("push_unsup"));return false}
 let perm=Notification.permission;if(perm!=="granted")perm=await Notification.requestPermission();if(perm!=="granted"){toast(t("push_denied"));return false}
 try{const ok=await pushSave("/push/test",true);if(!ok)throw 0;P.push=true;P.pushAsked=1;saveP();T$.store.set("pingDay",today());toast("🔔 "+t("push_on"));return true}catch(e){toast(t("push_err"));return false}}
async function disablePush(){try{const s=await pushSub(false);if(s){await fetch(PX()+"/push/unsub",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sub:s.toJSON()})}).catch(()=>{});await s.unsubscribe()}}catch(e){}P.push=false;saveP()}
// signale au serveur (une fois par jour) que l'apprenant a pratiqué : pas de rappel inutile ce jour-là
function pushPing(){if(!P.push||!pushOK()||!navigator.onLine||T$.store.get("pingDay","")===today())return;T$.store.set("pingDay",today());pushSave("/push/sub",false).catch(()=>{})}
function pushCard(){if(P.push||P.pushAsked||!pushOK()&&!isIOS()||units.filter(u=>starCount(u.id)>0).length<1)return"";return`<div class="card pushc"><b>🔔 ${esc(t("push_t"))}</b><span class="muted">${esc(t("push_p"))}</span><div class="row"><button class="btn ghost" id="pushNo">${esc(t("push_later"))}</button><button class="btn main" id="pushYes">${esc(t("push_yes"))}</button></div></div>`}

/* ===================== STATISTIQUES, HISTORIQUE, CODE DE SYNCHRO ===================== */
function statsBlock(){const st=stats();const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");days.push([d,st.days[k]||0])}
 const mx=Math.max(goalXP(),...days.map(x=>x[1]));const lab=d=>d.toLocaleDateString(EN()?"en":"fr",{weekday:"short"}).slice(0,3);
 const sk={};LV.forEach(l=>{const m=skillMap(l);if(m)for(const k in m)sk[k]=m[k]});const ud=units.filter(unitDone).length;
 return`<b>${esc(t("st_week"))}</b><div class="chart" role="img" aria-label="${esc(t("st_week"))}">${days.map(([d,v])=>`<div class="cb"><span class="cv">${v||""}</span><i style="height:${Math.round(v/mx*100)}%"></i><span class="cl">${esc(lab(d))}</span></div>`).join("")}</div>
 <div class="stats"><div class="stat"><b>${ud} / ${units.length}</b><span>${esc(t("stats_units"))}</span></div><div class="stat"><b>${LV.filter(levelPassed).length} / ${LV.length}</b><span>${esc(t("st_levels"))}</span></div></div>
 ${Object.keys(sk).length?`<b>${esc(t("skills_t"))}</b>${Object.entries(sk).map(([k,v])=>`<div class="skrow"><span>${esc(t("sk_"+k))}</span><div class="bar grow"><i style="width:${v}%"></i></div><b>${v} %</b></div>`).join("")}`:`<span class="muted">${esc(t("st_noskill"))}</span>`}`}
function historyScreen(){reset();const h=T$.store.get("hist",[]).slice().reverse().slice(0,120);const name=id=>{const u=units.find(x=>x.id===id);if(u)return uT(u);const l=LV.find(x=>x.id===id);return l?lvN(l):id};
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("hist_t"))}</h1></header>
 ${h.length?`<div class="wlist">${h.map(e=>`<div class="wrow" style="grid-template-columns:1fr auto"><span><b>${esc(t("hk_"+e.k))}</b><small>${esc(name(e.a))}${e.b!=null&&e.k==="exam"?" · "+e.b+" %":""}</small></span><small>${esc(new Date(e.at).toLocaleString(EN()?"en":"fr",{dateStyle:"short",timeStyle:"short"}))}</small></div>`).join("")}</div>`:`<p class="muted">${esc(t("hist_none"))}</p>`}`,null);$("back").onclick=profile}
function syncScreen(){reset();let code=T$.store.get("synccode","");
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("sync_t"))}</h1></header>${netChip()}
 <div class="card"><span class="muted">${esc(t("sync_p"))}</span>${code?`<b>${esc(t("sync_code"))}</b><code class="code">${esc(code)}</code>`:`<button class="btn main" id="mk">${esc(t("sync_make"))}</button>`}</div>
 <form class="card" id="lk"><b>${esc(t("sync_link"))}</b><input id="lkI" class="txt" autocomplete="off" placeholder="xxxxxxxx-xxxxxxxx…"><button class="btn">${esc(t("sync_link_b"))}</button></form>`,null);
 $("back").onclick=profile;refreshNet();
 if($("mk"))$("mk").onclick=()=>{const r=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,"0")).join("");T$.store.set("synccode",r(8)+"-"+r(16));syncNow();syncScreen()};
 $("lk").onsubmit=e=>{e.preventDefault();const v=$("lkI").value.trim();if(/^[0-9a-f]{16}-[0-9a-f]{32}$/.test(v)){T$.store.set("synccode",v);syncNow();syncScreen()}else toast(t("sync_bad"))}}

/* ===================== PARCOURS VERROUILLÉ ET ÉVALUATIONS ===================== */
const LV=T.levels;
// progression existante conservée : les unités déjà commencées avant cette version restent ouvertes
if(!P.migr7){P.legacyUnits=units.filter(u=>starCount(u.id)>0).map(u=>u.id);P.migr7=1;P.start="0-1";saveP()}
const unitDone=u=>{const s=prog()[u.id]||{};return!!(s.learn&&s.quiz)};
const examSig=(id,e)=>T$.hash("tq7|"+id+"|"+e.score+"|"+e.at+"|"+(e.pass?1:0));
const examRes=l=>{const e=prog()["exam_"+l.id];return e&&e.sig===examSig(l.id,e)?e:null};
const levelPassed=l=>{const e=examRes(l);return!!(e&&e.pass)};
const levelOpen=l=>{if(isAdmin())return true;const i=LV.indexOf(l);return i===0||levelPassed(LV[i-1])};
const unitOpen=u=>{if(isAdmin())return true;if((P.legacyUnits||[]).includes(u.id))return true;const l=u.level;if(!levelOpen(l))return false;const k=l.units.indexOf(u);return k===0||unitDone(l.units[k-1])};
const examOpen=l=>levelOpen(l)&&(isAdmin()||l.units.every(unitDone));
const curLevel=()=>LV.find(l=>!levelPassed(l))||LV[LV.length-1];
function nextStep(){const l=curLevel();const u=l.units.find(x=>unitOpen(x)&&!unitDone(x));if(u)return{kind:"unit",u,l};if(examOpen(l)&&!levelPassed(l))return{kind:"exam",l};return{kind:"unit",u:l.units.find(unitOpen)||units[0],l}}
function levelPct(l){const d=l.units.filter(unitDone).length;return Math.round((d+(levelPassed(l)?1:0))/(l.units.length+1)*100)}
const SK=["listen","read","vocab","build","gram","speak"];
function skillMap(l){const e=examRes(l);return e&&e.skills||null}

function exam(l){if(!examOpen(l)){toast(t("ex_locked"));return path()}if(uLocked(l.units[0]))return paywallScreen();reset();
 const shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);
 const pool=l.units.flatMap(u=>u.items).filter(x=>x.ar&&x.ar.length<=40);const multi=pool.filter(x=>T$.norm(x.ar).split(" ").length>=3&&!x.free);
 const pick=(arr,n)=>shuffle(arr).slice(0,n);const opts=(x,f)=>shuffle([x,...shuffle(pool.filter(y=>f(y)!==f(x))).filter((y,i,a)=>a.findIndex(z=>f(z)===f(y))===i).slice(0,3)]);
 let qs=[];pick(pool,4).forEach(x=>qs.push({sk:"listen",x,o:opts(x,y=>y.ar)}));pick(pool,4).forEach(x=>qs.push({sk:"read",x,o:opts(x,y=>tx(y))}));pick(pool,4).forEach(x=>qs.push({sk:"vocab",x,o:opts(x,y=>y.ar)}));
 const m=pick(multi,8);m.slice(0,4).forEach(x=>qs.push({sk:"build",x}));m.slice(4,8).forEach(x=>{const ws=x.ar.split(" ");const k=Math.floor(Math.random()*ws.length);const others=shuffle(pool.flatMap(y=>y.ar.split(" ")).filter(w=>T$.norm(w)!==T$.norm(ws[k])&&w.length>1)).filter((w,i,a)=>a.indexOf(w)===i).slice(0,3);qs.push({sk:"gram",x,k,o:shuffle([ws[k],...others])})});
 if(m.length<8)pick(pool,8-m.length).forEach(x=>qs.push({sk:"vocab",x,o:opts(x,y=>y.ar)}));
 const canSpeak=!!T$.mic&&navigator.onLine;if(canSpeak)pick(pool.filter(x=>x.ar.split(" ").length<=4),2).forEach(x=>qs.push({sk:"speak",x}));
 qs=shuffle(qs);const res={};SK.forEach(k=>res[k]={ok:0,n:0});const wrong=[];let n=0;
 const TST=location.hostname==="localhost";const head=()=>`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">🎓 ${esc(t("ex_t"))} · ${esc(lvS(l))}</h1><div class="prog"><div class="bar"><i style="width:${n/qs.length*100}%"></i></div><span>${n+1} / ${qs.length}</span></div></div></header>`;
 const next=(ok,counted=true)=>{const q=qs[n];if(counted){res[q.sk].n++;if(ok)res[q.sk].ok++;else wrong.push(q.x)}setTimeout(()=>{n++;n<qs.length?show():end()},ok?700:1500)};
 function show(){const q=qs[n];let body="";
  if(q.sk==="listen")body=`<div class="card" style="text-align:center"><b class="q">${esc(t("q_listen"))}</b><button class="btn main" id="pl">${esc(t("listen"))}</button></div><div class="opts">${q.o.map((o,k)=>`<button class="opt ar" data-k="${k}">${esc(o.ar)}</button>`).join("")}</div>`;
  if(q.sk==="read")body=`<div class="card" style="text-align:center"><b class="q">${esc(t("ex_read"))}</b><div class="ar" style="font-size:30px">${esc(arT(q.x.ar))}</div></div><div class="opts">${q.o.map((o,k)=>`<button class="opt" style="font-size:17px" data-k="${k}">${esc(tx(o))}</button>`).join("")}</div>`;
  if(q.sk==="vocab")body=`<div class="card" style="text-align:center"><b class="q">${esc(t("q_meaning",{t:tx(q.x)}))}</b></div><div class="opts">${q.o.map((o,k)=>`<button class="opt ar" data-k="${k}">${esc(o.ar)}</button>`).join("")}</div>`;
  if(q.sk==="gram"){const ws=q.x.ar.split(" ");body=`<div class="card" style="text-align:center"><b class="q">${esc(t("ex_gram"))}</b><div class="ar" style="font-size:26px">${ws.map((w,k)=>k===q.k?`<span class="blank">…</span>`:esc(w)).join(" ")}</div><span class="muted">${esc(tx(q.x))}</span></div><div class="opts">${q.o.map((o,k)=>`<button class="opt ar" data-k="${k}">${esc(o)}</button>`).join("")}</div>`}
  if(q.sk==="build"){body=`<div class="card" style="text-align:center"><b class="q">${esc(t("ex_build"))}</b><span class="muted">${esc(tx(q.x))}</span><div class="built ar" id="built"></div></div><div class="chips ar" id="chips">${shuffle(q.x.ar.split(" ").map((w,i)=>[w,i])).map(([w,i])=>`<button class="chipw" data-i="${i}">${esc(w)}</button>`).join("")}</div><div class="row"><button class="btn" id="undo">${esc(t("clear"))}</button><button class="btn main" id="okB">${esc(t("check"))}</button></div>`}
  if(q.sk==="speak")body=`<div class="card" style="text-align:center"><b class="q">${esc(t("ex_speak"))}</b><div class="ar" style="font-size:30px">${esc(q.x.ar)}</div><span class="muted">${esc(tx(q.x))}</span></div><button class="btn main" id="sp">${esc(t("say"))}</button><button class="btn ghost" id="skip">${esc(t("ex_skip"))}</button>`;
  screen(head()+body+`<p class="heard" id="eh"></p>`,null);$("back").onclick=path;
  if(TST)app.querySelectorAll(".opt").forEach(b=>{const k=+b.dataset.k;if(q.sk==="gram"?q.o[k]===q.x.ar.split(" ")[q.k]:q.o[k]===q.x)b.dataset.c=1});
  if(q.sk==="listen"){const pl=()=>T$.say(q.x.ar).catch(()=>{});$("pl").onclick=pl;pl()}
  app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;const right=q.sk==="gram"?q.o[k]===q.x.ar.split(" ")[q.k]:q.o[k]===q.x;app.querySelectorAll(".opt").forEach(z=>{z.disabled=true;const zk=+z.dataset.k;if(q.sk==="gram"?q.o[zk]===q.x.ar.split(" ")[q.k]:q.o[zk]===q.x)z.classList.add("ok")});if(!right)b.classList.add("ko");sfx(right?"ok":"ko");buzz(right?12:[30,40,30]);$("eh").textContent=(right?"✓ ":"✗ ")+q.x.ar+" = "+tx(q.x);next(right)});
  if(q.sk==="build"){const sel=[];const upd=()=>{$("built").textContent=sel.map(i=>q.x.ar.split(" ")[i]).join(" ")};app.querySelectorAll(".chipw").forEach(b=>b.onclick=()=>{sel.push(+b.dataset.i);b.disabled=true;upd()});$("undo").onclick=()=>{sel.length=0;app.querySelectorAll(".chipw").forEach(b=>b.disabled=false);upd()};
   $("okB").onclick=()=>{const ws=q.x.ar.split(" ");const right=T$.norm(sel.map(i=>ws[i]).join(" "))===T$.norm(q.x.ar);$("okB").disabled=true;$("eh").textContent=(right?"✓ ":"✗ ")+q.x.ar;next(right)}}
  if(q.sk==="speak"){$("skip").onclick=()=>next(false,false);$("sp").onclick=async()=>{if(!T$.mic)return next(false,false);$("sp").classList.add("live");$("sp").textContent=t("saying");
   T$.mic.on(x=>{$("eh").textContent="… "+x},(text,alts,conf)=>{$("sp").classList.remove("live");let best=null;for(const c of[text,...(alts||[])].filter(Boolean)){const sc=T$.score(q.x.ar,c);if(!best||sc.n>best.n)best=sc}
     // reconnaissance peu fiable : la question n'est pas comptée
     if(!best||best.heardWords===0||(conf>0&&conf<0.35&&!best.ok)){$("eh").textContent=t("ex_notcount");return next(false,false)}$("eh").textContent=(best.ok?"✓ ":"✗ ")+text;next(best.ok)},()=>{},e=>{if(e==="network"){$("eh").textContent=t("sr_offline")}});
   try{await T$.mic.start({after:650,inter:1300,wait:5000,early:(x2,al)=>[x2,...(al||[])].some(c=>T$.score(q.x.ar,c).ok)})}catch(e){next(false,false)}}}}
 function end(){let ok=0,nn=0;const skills={};SK.forEach(k=>{if(res[k].n){skills[k]=Math.round(res[k].ok/res[k].n*100);ok+=res[k].ok;nn+=res[k].n}});const score=nn?Math.round(ok/nn*100):0;
  const pass=score>=80&&Object.values(skills).every(v=>v>=60);const pr=prog();const prev=examRes(l);const at=Date.now();
  if(!prev||!prev.pass||score>prev.score){const e={score,pass:pass||!!(prev&&prev.pass),at,skills,tries:((prev&&prev.tries)||0)+1};e.sig=examSig(l.id,e);pr["exam_"+l.id]=e;T$.store.set("prog",pr)}
  wrong.forEach(x=>markErr(x));logH("exam",l.id,score);if(pass){addXP(50);toast("🎓 "+t("ex_pass_t"));sfx("win");confetti()}
  const nl=LV[LV.indexOf(l)+1];
  screen(`<div class="hero">${geo}<span class="kicker">🎓 ${esc(t("ex_t").toUpperCase())} · ${esc(lvS(l))}</span><h1 class="h1">${score} %</h1><p style="margin:0;color:#E6EEFF">${esc(pass?t("ex_pass",{n:nl?lvS(nl):""}):t("ex_fail"))}</p></div>
  <div class="card"><b>${esc(t("skills_t"))}</b>${Object.entries(skills).map(([k,v])=>`<div class="skrow"><span>${esc(t("sk_"+k))}</span><div class="bar grow"><i style="width:${v}%;background:${v>=80?"var(--green)":v>=60?"var(--gold)":"var(--coral)"}"></i></div><b>${v} %</b></div>`).join("")}<span class="muted">${esc(t("ex_rule"))}</span></div>
  ${wrong.length?`<button class="btn" id="rv">${esc(t("ex_review",{n:wrong.length}))}</button>`:""}${pass?`<button class="btn main" id="cert">📜 ${esc(t("cert_btn"))}</button>`:""}<div class="row"><button class="btn" id="again">${esc(t("ex_again"))}</button><button class="btn main" id="goP">${esc(t("ex_path"))}</button></div>`,null);if($("cert"))$("cert").onclick=()=>certificate(l);
  if($("rv"))$("rv").onclick=()=>session(wrong.map(x=>deck()[x.ar]).filter(Boolean));$("again").onclick=()=>exam(l);$("goP").onclick=path}
 show()}

/* ===================== PARCOURS ===================== */
function path(){reset();const ns=nextStep(),cl=curLevel();
 let h=`<h1 class="h1">${esc(t("path_t"))}</h1><div class="card nextc"><span class="kick">${esc(t("p_now"))}</span><b class="h2">${esc(lvN(cl))} · ${levelPct(cl)} %</b><span class="muted">${esc(t("p_next"))} : ${esc(ns.kind==="exam"?"🎓 "+t("ex_t"):uT(ns.u))}</span><button class="btn main" id="goNext">▶ ${esc(t("continue"))}</button></div>${!LV.slice(1).some(levelPassed)&&!P.placed?`<button class="card bigtalk" id="plc"><b class="h2">🧭 ${esc(t("pl_t"))}</b><span class="muted">${esc(t("pl_p"))}</span></button>`:""}<button class="card bigtalk lgrow" id="lgOpen"><b>🏆 ${esc(t("lg_t"))}</b><span class="muted" id="lgLine">${esc(t("lg_p"))}</span></button>`;
 for(const l of LV){const open=levelOpen(l),passed=levelPassed(l),d=l.units.filter(unitDone).length,e=examRes(l),sk=skillMap(l);
  h+=`<section class="lvl lvcard${open?"":" lk"}"><div class="lvhead"><span class="lvst">${passed?"✓":open?"▶":"🔒"}</span><div class="grow"><h2 class="h2">${esc(lvN(l))}</h2><span class="muted">${esc(passed?t("p_done"):open?t("p_units",{d,n:l.units.length}):t("p_locked"))}</span></div><b>${levelPct(l)} %</b></div>${open?`<button class="dlchip" data-dl="${l.id}">⬇ ${esc(t("dl_lv"))}</button>`:""}<div class="bar"><i style="width:${levelPct(l)}%"></i></div>`;
  if(open){const OFF=[0,46,70,46,0,-46,-70,-46];h+=`<div class="trail">`;l.units.forEach((u,k)=>{const n=starCount(u.id),uo=unitOpen(u),ud=unitDone(u),cur=ns.u===u&&ns.kind==="unit",lk=!uo||uLocked(u);
   h+=`<div class="tnode" style="--x:${OFF[k%8]}px">${cur?`<span class="tstart">${esc(t("start_b"))}</span>`:""}<button class="tbtn${ud?" done":""}${cur?" cur":""}${lk?" locked":""}" data-u="${u.id}" aria-label="${esc(uT(u))}"><span class="tstar"></span><span class="tlab">${ud?"✓":lk?"🔒":cur?"▶":k+1}</span></button><b>${esc(uT(u))}</b><span class="stars" aria-label="${n}/3">${"★".repeat(n)}${"☆".repeat(3-n)}</span>${k===2||k===6?`<div class="tmasc" style="--mx:${OFF[k%8]>0?-150:110}px">${mascot(k===2?"happy":"wave",60)}</div>`:""}</div>`});h+=`</div>`;
   const eo=examOpen(l);h+=`<button class="unit exam${passed?" done":""}${eo&&!passed?" next":""}${eo?"":" locked"}" data-ex="${l.id}"><span class="num">🏆</span><span><b>${esc(t("ex_t"))}</b><span>${esc(e?t("ex_last",{s:e.score}):eo?t("ex_ready"):t("ex_need"))}</span></span><span class="lv">${passed?"✓":eo?"80 %":"🔒"}</span></button>`;
   if(passed&&e&&!e.placed)h+=`<button class="btn ghost" data-cert="${l.id}">📜 ${esc(t("cert_btn"))}</button>`;
   if(sk){const good=Object.entries(sk).filter(([k,v])=>v>=80).map(([k])=>t("sk_"+k)),imp=Object.entries(sk).filter(([k,v])=>v<80).map(([k])=>t("sk_"+k));h+=`<div class="skills">${good.length?`<span>✓ ${esc(t("sk_good"))} : ${esc(good.join(", "))}</span>`:""}${imp.length?`<span>↗ ${esc(t("sk_imp"))} : ${esc(imp.join(", "))}</span>`:""}</div>`}}
  h+=`</section>`}
 screen(h,"path");$("goNext").onclick=()=>ns.kind==="exam"?exam(ns.l):lesson(ns.u);
 app.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>lesson(units.find(u=>u.id===b.dataset.u)));
 app.querySelectorAll("[data-ex]").forEach(b=>b.onclick=()=>exam(LV.find(l=>l.id===b.dataset.ex)));
 if($("plc"))$("plc").onclick=placement;$("lgOpen").onclick=leagueScreen;app.querySelectorAll("[data-cert]").forEach(b=>b.onclick=()=>certificate(LV.find(l=>l.id===b.dataset.cert)));
 app.querySelectorAll("[data-dl]").forEach(async b=>{const files=await packFiles("level",b.dataset.dl);const mark=async()=>{const st=await packStatus(files);const ok=st.total&&st.have>=st.total;b.classList.toggle("ok",!!ok);b.textContent=ok?"✓ "+t("dl_lv_ok"):"⬇ "+t("dl_lv")+" · "+mb(st.bytes);return st};await mark();
  b.onclick=async()=>{if(b.classList.contains("ok")||b.dataset.busy)return;if(!navigator.onLine){toast("📴 "+t("off_short"));return}b.dataset.busy=1;const r=await downloadPack(files,(n,tot)=>{b.textContent="⬇ "+Math.round(n/tot*100)+" %"});delete b.dataset.busy;await mark();if(r&&r.fail)toast(t("dl_fail",{n:r.fail}));else toast("✓ "+t("dl_lv_ok"))}});
 leagueFetch().then(r=>{if(r&&$("lgLine"))$("lgLine").textContent=t("lg_rank",{r:r.rank,n:r.total,x:r.me})}).catch(()=>{})}

/* ===================== LEÇON : 4 ÉTAPES ===================== */
function lesson(u){if(!u||!unitOpen(u)){toast(t("u_locked"));return path()}if(uLocked(u))return paywallScreen();reset();logH("open",u.id);const st=t("steps");
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">${esc(uT(u))}</h1><p class="muted">${esc(lvS(u.level))} · ${esc(uG(u))}</p></div></header>
 <div class="unav">${unitBefore(u)?`<button class="lk" id="uPrev">‹ ${esc(t("prev_u"))}</button>`:"<span></span>"}${unitAfter(u)?`<button class="lk" id="uNext">${esc(t("next_u"))} ›</button>`:""}</div><div class="tabs" role="tablist">${["v","l","q","p"].map((k,i)=>`<button role="tab" data-t="${k}">${i+1}. ${esc(st[i])}</button>`).join("")}</div><div id="pane" class="panel"></div>`,null);
 $("back").onclick=home;const tabs=[...app.querySelectorAll(".tabs button")];
 if($("uPrev"))$("uPrev").onclick=()=>{cleanup();T$.stop();lesson(unitBefore(u))};if($("uNext"))$("uNext").onclick=()=>{cleanup();T$.stop();lesson(unitAfter(u))};
 const go=k=>{cleanup();cleanup=()=>{};T$.stop();tabs.forEach(b=>b.setAttribute("aria-selected",b.dataset.t===k));({v:film,l:learn,q:quiz,p:talkLesson})[k](u,go);window.scrollTo(0,0)};
 tabs.forEach(b=>b.onclick=()=>go(b.dataset.t));go("v")}
function film(u,go){
 const K=window.FILMKIT,pane=$("pane");const left=u.scene==="classe"?"t":"a",right=u.scene==="classe"?"s":"b";u.film.slice(0,3).forEach(l=>T$.voice(l.ar,K.P[l.w].voice).catch(()=>{}));
 pane.innerHTML=`<div class="film${u.scene==="classe"?" ill":""}" role="img" aria-label="${esc(uT(u))}"><svg class="bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${K.S[u.scene]||K.S.mosquee}</svg>
 ${u.scene==="classe"?'<div class="board ar" id="board"></div>':""}${u.scene==="classe"?`<div class="person L pimg" id="pL"><img class="i0" src="img/c/t-idle.webp" alt=""><img class="i1" src="img/c/t-talk.webp" alt=""><img class="i2" src="img/c/t-clap.webp" alt=""></div><div class="person R pimg" id="pR"><img class="i0" src="img/c/s-idle.webp" alt=""><img class="i1" src="img/c/s-talk.webp" alt=""><img class="i2" src="img/c/s-cheer.webp" alt=""></div>`:`<div class="person L" id="pL">${K.person(left,false)}</div><div class="person R" id="pR">${K.person(right,true)}</div>`}
 <div class="bub L ar" id="bL"></div><div class="bub R ar" id="bR"></div></div>
 <div class="sub" aria-live="polite"><span class="t" id="subT">${esc(who(left))} · ${esc(who(right))}</span><span class="f" id="subF"></span></div>
 <div class="row"><button class="btn main" id="play">${esc(t("play"))}</button><button class="btn" id="slow">${esc(t("normal"))}</button></div>
 <div class="lines" id="lines"></div><button class="btn" id="toNext">${esc(t("next_step"))} : ${esc(t("steps")[1])}</button>`;
 const side=w=>(w===left?"L":"R");
 u.film.forEach((l,k)=>{const b=document.createElement("button");b.type="button";b.className="line";b.innerHTML=`<span class="n">${esc(who(l.w))}</span><span><span class="x ar">${esc(arT(l.ar))}</span><span class="y">${esc(tx(l))}</span></span>`;b.onclick=()=>{stop();pane.querySelectorAll(".autonx").forEach(b=>b.remove());show(k);T$.say(l.ar,slow,K.P[l.w].voice).catch(()=>{})};$("lines").append(b)});
 let on=false,slow=false,run=0;
 function show(k){const l=u.film[k];const s=side(l.w);const happy=/★/.test(l.board||"")||/^(أَحْسَنْتَ|مُمْتَازٌ)/.test(l.ar);["L","R"].forEach(x=>{$("b"+x).classList.toggle("on",x===s);$("p"+x).classList.toggle("talk",x===s);$("p"+x).classList.toggle("happy",happy)});$("b"+s).textContent=arT(l.ar);
  if($("board")&&l.board)$("board").textContent=l.board;$("subT").textContent=who(l.w)+" · "+l.tr;$("subF").textContent=tx(l);app.querySelectorAll(".line").forEach((e,j)=>e.classList.toggle("now",j===k))}
 function stop(){on=false;run++;T$.stop();["L","R"].forEach(x=>$("p"+x)&&$("p"+x).classList.remove("talk"));if($("play"))$("play").textContent=t("play")}
 cleanup=stop;
 async function play(){const r=++run;on=true;pane.querySelectorAll(".autonx").forEach(b=>b.remove());$("play").textContent=t("pause");
  for(let k=0;k<u.film.length;k++){if(r!==run)return;show(k);const nx=u.film[k+1];if(nx)T$.voice(nx.ar,K.P[nx.w].voice).catch(()=>{});
   try{await T$.say(u.film[k].ar,slow,K.P[u.film[k].w].voice)}catch(e){await new Promise(z=>setTimeout(z,2600))}
   if(r!==run)return;await new Promise(z=>setTimeout(z,slow?900:450))}
  if(r===run){on=false;["L","R"].forEach(x=>$("p"+x).classList.remove("talk"));$("play").textContent=t("replay");$("subT").textContent=tn("film_end_t");sayName();$("subF").textContent=t("film_end");setStar(u.id,"film");cleanup=(k=>()=>{stop();k()})(autoNext($("pane"),t("steps")[1],()=>go("l")))}}
 $("play").onclick=()=>{T$.unlock();on?stop():play()};$("slow").onclick=()=>{slow=!slow;$("slow").textContent=slow?t("slow"):t("normal")};$("toNext").onclick=()=>go("l")}
function learn(u,go){
 const pane=$("pane");let i=0,slow=false;const okSet=new Set();
 pane.innerHTML=`<div class="prog"><span id="pTxt"></span><div class="bar"><i id="pBar"></i></div><span id="pOk"></span></div>
 <article class="card item" id="card"></article><button class="star" id="keep"></button><span class="verdict" id="verdict" role="status"></span>
 <div class="row"><button class="btn" id="listen">${esc(t("listen"))}</button><button class="btn main" id="sayBtn">${esc(t("say"))}</button></div>
 <p class="heard" id="heard" aria-live="polite">${esc(t("heard_start"))}</p><div id="traceBox"></div>
 <div class="row"><button class="btn" id="prev">${esc(t("prev"))}</button><button class="btn" id="next">${esc(t("next"))}</button></div>`;
 const it=()=>u.items[i];const spoken=x=>x.spoken||x.ar;
 function render(marks){const x=it();let h="";
  if(x.type==="letter")h+=`<div class="letter ar">${esc(x.letter)}</div><div class="muted">${esc(t("letter"))} <b>${esc(x.name)}</b></div><div class="forms ar">${t("forms").map((n,k)=>`<div><b>${esc(x.forms[k]||"—")}</b><span>${esc(n)}</span></div>`).join("")}</div>`;
  const cl=m=>m===true||m==="ok"?"ok":m==="miss"?"miss":m?"bad":"bad";h+=`<div class="big ar">${arT(x.ar).split(" ").map((w,k)=>`<span class="${marks?cl(marks[k]):""}">${esc(w)}</span>`).join(" ")}</div><div class="tr">${esc(x.tr)}</div><div class="fr">${esc(tx(x))}</div>`;
  const s=x.type==="letter"?(EN()?x.soundEn:x.sound):tip(x);if(s)h+=`<div class="tip">${x.type==="letter"?esc(t("sound"))+" : ":""}${esc(s)}</div>`;
  $("card").innerHTML=h;$("pTxt").textContent=(i+1)+" / "+u.items.length;$("pBar").style.width=((i+1)/u.items.length*100)+"%";$("pOk").textContent=okSet.size+" ✓";
  const kept=!!(deck()[x.ar]||{}).saved;$("keep").className="star"+(kept?" on":"");$("keep").textContent=(kept?"★ ":"☆ ")+(kept?t("saved"):t("save_word"));
  $("prev").disabled=i===0;$("next").textContent=i===u.items.length-1?t("next_step")+" : "+t("steps")[2]:t("next");
  if(!marks){$("verdict").className="verdict";slow=false;$("listen").textContent=t("listen");if(P.autoplay!==false&&render.ready)T$.say(spoken(x)).catch(()=>{})}render.ready=true;
  const nx=u.items[i+1];if(nx)T$.voice(spoken(nx)).catch(()=>{});traceUI(x)}
 $("keep").onclick=()=>{addWord(it(),true);render()};
 $("listen").onclick=async()=>{const s=slow;slow=!slow;$("listen").textContent=slow?t("listenSlow"):t("listen");try{await T$.say(spoken(it()),s);$("heard").textContent=t("heard_go")}catch(e){$("heard").textContent=t("voice_off")}};
 let listening=false;
 $("sayBtn").onclick=async()=>{if(!T$.mic){$("heard").textContent=t("no_sr");return}if(listening){T$.mic.stop();return}
  listening=true;$("sayBtn").classList.add("live");$("sayBtn").textContent=t("saying");
  const tgt=it();T$.mic.on(x=>{$("heard").textContent="… "+x},(text,alts,conf)=>{if(text)check(text,alts,conf);else if(!$("heard").dataset.err)$("heard").textContent=t("nothing");delete $("heard").dataset.err},s=>{if(s==="idle"){listening=false;$("sayBtn").classList.remove("live");$("sayBtn").textContent=t("say")}},e=>{if(e==="network"){$("heard").dataset.err=1;$("heard").textContent=t("sr_offline")}});
  try{await T$.mic.start({after:650,inter:1300,wait:5500,early:(txt,alts)=>[txt,...(alts||[])].some(c=>T$.score(tgt.say||tgt.ar,c,tgt.free).ok)})}catch(e){listening=false;$("sayBtn").classList.remove("live");$("sayBtn").textContent=t("say");$("heard").textContent=e==="not_granted"?t("mic_denied"):t("nothing")}};
 function check(text,alts,conf){const x=it();let best=null,bt=text;for(const c of[text,...(alts||[])]){const sc=T$.score(x.say||x.ar,c,x.free);if(!best||sc.n>best.n||(sc.ok&&!best.ok)){best=sc;bt=c}}
  const nT=best.marks.length;
  // pas assez sûr de ce qui a été entendu : on ne pénalise pas
  if(!best.ok&&(best.heardWords===0||(best.n===0&&best.heardWords<Math.ceil(nT/2))||(conf>0&&conf<0.35))){$("verdict").className="verdict unsure";$("verdict").textContent=t("unsure");$("heard").textContent=t("unsure_p",{t:bt});return}
  render(best.ok?best.marks:best.status);$("verdict").className="verdict "+(best.ok?"ok":"ko");$("verdict").textContent=best.ok?tn("right"):t("wrong");
  if(best.ok){if(!okSet.has(i))addXP(5);okSet.add(i);addWord(x);$("pOk").textContent=okSet.size+" ✓";$("heard").textContent=t("bravo_heard",{t:bt});if(okSet.size>=Math.ceil(u.items.length/2))setStar(u.id,"learn")}
  else{markErr(x);const ws=arT(x.ar).split(" ");const miss=ws.filter((w,k)=>best.status[k]==="miss"),bad=ws.filter((w,k)=>best.status[k]==="bad");$("heard").innerHTML=esc(t("wrong_heard",{t:bt}))+(miss.length?`<br><b>${esc(t("w_miss"))}</b> <span class="ar">${esc(miss.join(" · "))}</span>`:"")+(bad.length?`<br><b>${esc(t("w_bad"))}</b> <span class="ar">${esc(bad.join(" · "))}</span>`:"")+` <button class="star" id="acc" style="margin-top:6px">${esc(t("accept"))}</button>`;$("acc").onclick=()=>{render(x.ar.split(" ").map(()=>true));$("verdict").className="verdict ok";$("verdict").textContent=tn("right");if(!okSet.has(i))addXP(5);okSet.add(i);addWord(x);$("pOk").textContent=okSet.size+" ✓";$("heard").textContent="";if(okSet.size>=Math.ceil(u.items.length/2))setStar(u.id,"learn")}}}
 $("prev").onclick=()=>{if(i>0){i--;render();$("heard").textContent=t("heard_start")}};
 $("next").onclick=()=>{if(i<u.items.length-1){i++;render();$("heard").textContent=t("heard_start")}else{if(okSet.size>=Math.ceil(u.items.length/2)||!T$.mic||!navigator.onLine)setStar(u.id,"learn");go("q")}};
 cleanup=()=>{if(listening)T$.mic.stop()};render();T$.voice(spoken(it())).catch(()=>{})}
function traceUI(x){const box=$("traceBox");if(x.type!=="letter"){box.innerHTML="";return}
 box.innerHTML=`<div class="card" style="gap:8px"><b style="text-align:center">${esc(t("trace_t"))}</b><div class="trace"><canvas id="tg"></canvas><canvas id="td"></canvas></div><span class="verdict" id="tv"></span></div>`;
 const g=$("tg"),d=$("td"),Z=300;[g,d].forEach(c=>{c.width=Z;c.height=Z});const gx=g.getContext("2d"),dx=d.getContext("2d");
 gx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--sky").trim()+"38";gx.font="200px "+getComputedStyle(document.documentElement).getPropertyValue("--arf");gx.textAlign="center";gx.textBaseline="middle";gx.direction="rtl";gx.fillText(x.letter,Z/2,Z/2+10);
 dx.lineCap="round";dx.lineJoin="round";dx.lineWidth=20;dx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue("--sky").trim()||"#7CC7FF";
 let drawing=false,last=null;const pt=e=>{const r=d.getBoundingClientRect();return[(e.clientX-r.left)*Z/r.width,(e.clientY-r.top)*Z/r.height]};
 /* Vérification automatique : après chaque trait, une courte pause, puis le tracé est jugé tout seul.
    Réussi → « Bien tracé », puis carte suivante. Sorti du modèle → « Tu t'es trompé », on efface et on recommence.
    Incomplet → on attend la suite (lettres à plusieurs traits ou points), puis on juge. */
 let tm=null,done=false;const tv=$("tv");
 const fail=()=>{tv.className="verdict ko";tv.textContent=t("trace_ko");sfx("ko");buzz([30,40,30]);d.classList.add("shake");setTimeout(()=>{d.classList.remove("shake");dx.clearRect(0,0,Z,Z);if(tv.classList.contains("ko")){tv.className="verdict";tv.textContent=""}},1000)};
 const judge=final=>{if(done)return;const r=score();if(!r.dr)return;
  if(r.ok){done=true;tv.className="verdict ok";tv.textContent=t("trace_ok");sfx("ok");buzz(15);addXP(3);setTimeout(()=>{const n=$("next");if(n&&$("traceBox")===box&&box.isConnected)n.click()},1100);return}
  if(r.p<0.6||final)return fail();tm=setTimeout(()=>judge(true),2200)};
 d.onpointerdown=e=>{if(done)return;clearTimeout(tm);drawing=true;last=pt(e);d.setPointerCapture(e.pointerId);if(tv.classList.contains("ko")){tv.className="verdict";tv.textContent=""}};d.onpointermove=e=>{if(!drawing)return;const p=pt(e);dx.beginPath();dx.moveTo(...last);dx.lineTo(...p);dx.stroke();last=p};d.onpointerup=()=>{if(!drawing)return;drawing=false;clearTimeout(tm);tm=setTimeout(()=>judge(false),700)};
 function score(){const G=gx.getImageData(0,0,Z,Z).data,D=dx.getImageData(0,0,Z,Z).data;let tg=0,cov=0,dr=0,inside=0;
  const near=(px,py)=>{for(let oy=-12;oy<=12;oy+=6)for(let ox=-12;ox<=12;ox+=6){const qx=px+ox,qy=py+oy;if(qx<0||qy<0||qx>=Z||qy>=Z)continue;if(G[(qy*Z+qx)*4+3]>20)return true}return false};
  for(let y=0;y<Z;y+=3)for(let x2=0;x2<Z;x2+=3){const k=(y*Z+x2)*4;const isT=G[k+3]>20,isD=D[k+3]>20;if(isT){tg++;if(isD)cov++}if(isD){dr++;if(near(x2,y))inside++}}
  const c=tg?cov/tg:0,p=dr?inside/dr:0;return{ok:c>0.45&&p>0.7,c,p,dr}}}
function markErr(x){const d=deck();if(!d[x.ar])addWord(x);const dd=deck();dd[x.ar].err=(dd[x.ar].err||0)+1;dd[x.ar].due=Math.min(dd[x.ar].due,Date.now());T$.store.set("deck",dd)}
/* ===================== AMBIANCE LUDIQUE : sons, vibrations, combo, bandeau de réponse, confettis =====================
   Les sons sont fabriqués par le téléphone (aucun fichier à télécharger) ; coupables dans Profil > Sons. */
let AC=null;
function sfx(kind){if(P.sfx===false)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
 const now=AC.currentTime;const note=(f,t0,d,type="sine",vol=.18)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,now+t0);g.gain.setValueAtTime(0,now+t0);g.gain.linearRampToValueAtTime(vol,now+t0+.015);g.gain.exponentialRampToValueAtTime(.0008,now+t0+d);o.connect(g).connect(AC.destination);o.start(now+t0);o.stop(now+t0+d+.05)};
 if(kind==="ok"){note(784,0,.16,"triangle",.2);note(1175,.09,.28,"triangle",.2)}
 else if(kind==="ko"){note(196,0,.22,"square",.07);note(147,.13,.32,"square",.07)}
 else if(kind==="combo"){[784,988,1175,1568].forEach((f,i)=>note(f,i*.06,.18,"triangle",.16))}
 else if(kind==="tap"){note(660,0,.05,"sine",.07)}
 else if(kind==="pair"){note(988,0,.12,"triangle",.15)}
 else if(kind==="win"){[523,659,784,1047].forEach((f,i)=>note(f,i*.12,.3,"triangle",.2));note(1319,.5,.6,"triangle",.18);note(1047,.5,.6,"sine",.1)}}catch(e){}}
const buzz=ms=>{if(P.sfx===false)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const PRAISE=()=>t("praise");
function praise(){const L=PRAISE();let p=L[Math.floor(Math.random()*L.length)];if(NM()&&Math.random()<.35)p=p.replace(/\s*!$/,(EN()?", ":", ")+NM()+(EN()?"!":" !"));return p}
function fbBar(ok,html,actions){const old=document.getElementById("fbBar");if(old)old.remove();const d=document.createElement("div");d.id="fbBar";d.className="fbBar "+(ok?"good":"bad");
 d.innerHTML=`<div class="fbIn"><div class="fbRow">${mascot(ok?(Math.random()<.5?"cheer":"happy"):"sad",58)}<div class="fbT">${html}</div></div>${actions||""}</div>`;document.body.append(d);requestAnimationFrame(()=>d.classList.add("on"));return d}
function fbClose(){const d=document.getElementById("fbBar");if(d)d.remove()}
function confetti(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const c=document.createElement("canvas");c.className="confetti";c.width=innerWidth;c.height=innerHeight;document.body.append(c);const g=c.getContext("2d");
 const cols=["#2F6BFF","#7CC7FF","#E8C26A","#34D399","#FF7A6B","#A06CF0"];const ps=Array.from({length:120},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.4,vx:(Math.random()-.5)*3,vy:2+Math.random()*3.5,r:4+Math.random()*5,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[Math.floor(Math.random()*cols.length)]}));
 let f=0;const step=()=>{g.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.04;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r,-p.r/2,p.r*2,p.r);g.restore()});if(++f<170)requestAnimationFrame(step);else c.remove()};step()}
/* Images (émojis) pour les mots concrets : exercice « Choisis la bonne image » */
const EMO={"cœur":"❤️","mère":"👩","ma mère":"👩","mon père":"👨","mon frère":"👦","ma sœur":"👧","mon fils":"👦","ma fille":"👧","un livre":"📖","le livre":"📖","livre":"📖","une maison (complément)":"🏠","maison":"🏠","la maison":"🏠","école":"🏫","de l'eau":"💧","eau":"💧","la lune":"🌙","le soleil":"☀️","soleil":"☀️","la lumière":"💡","lumière":"💡","l'homme":"🧔","homme":"🧔","chambre":"🛏️","cuisine":"🍳","fenêtre":"🪟","chaise":"🪑","pain":"🍞","lait":"🥛","thé":"🍵","café":"☕","riz":"🍚","viande":"🍖","mosquée":"🕌","prière":"🤲","exemplaire du Coran":"📗","blanc":"⚪","noir":"⚫","rouge":"🔴","bleu":"🔵","vert":"🟢","jaune":"🟡","chemise":"👕","chaussures":"👟","médecin":"🧑‍⚕️","ingénieur":"👷","enseignant":"🧑‍🏫","étudiant":"🧑‍🎓","commerçant":"🧑‍💼","je dors":"😴","je mange":"🍽️","je bois":"🥤","je travaille":"💼","je prie":"🤲","le bus":"🚌","le médicament":"💊","le journal":"📰","l'université":"🎓","un (1)":"1️⃣","deux (2)":"2️⃣","trois (3)":"3️⃣","quatre (4)":"4️⃣","cinq (5)":"5️⃣","six (6)":"6️⃣","sept (7)":"7️⃣","huit (8)":"8️⃣","neuf (9)":"9️⃣","dix (10)":"🔟","lion":"🦁","porte":"🚪","dattes":"🌴","vêtement":"👘","chameau":"🐫","poisson":"🐟","nourriture":"🍲","œil":"👁️","éléphant":"🐘","stylo":"🖊️","nuit":"🌃","croissant de lune":"🌙","rose (la fleur)":"🌹","huile":"🫒","or":"🥇","main":"✋","ombre":"🌳","chat":"🐱","chien":"🐶","fleur":"🌸","maman":"👩","papa":"👨","lune":"🌙","table":"🍽️","clé":"🔑","oiseau":"🐦","arbre":"🌳","voiture":"🚗","téléphone":"📱","pomme":"🍎","œuf":"🥚","mer":"🌊","montagne":"⛰️","étoile":"⭐","pluie":"🌧️","feu":"🔥"};
/* Illustrations dessinées (Gemini) : prioritaires sur les émojis */
const IMGW={"chaussures":"shoes","médicament":"medicine","menu":"menu","diplôme":"diploma","encombré":"traffic","embouteillage":"traffic","pollution":"pollution","environnement":"environment","cœur":"heart","je bois":"drink","boire":"drink","je dors":"sleep","dormir":"sleep","je vais":"walk","marcher":"walk","il pleut":"rain","pluie":"rain","jeûne":"iftar","je jeûne":"iftar","ramadan béni":"iftar","iftar":"iftar","université":"university","salaire":"salary","argent":"salary","journal":"newspaper","chambre":"room","mosquée":"mosque","tapis de prière":"prayer-rug","exemplaire du coran":"quran","prière":"dua","je prie":"dua","ablutions":"wudu","aiguière":"ablution-jug","livre":"book","un livre":"book","le livre":"book","je lis":"reader","enseignant":"teacher","professeur":"teacher","médecin":"doctor-m","infirmier":"nurse","hôpital":"hospital","ambulance":"ambulance","fièvre":"fever","toux":"cough","mal de tête":"headache","j'ai mal à la tête":"headache","mal au ventre":"stomach","malade":"fever","imam":"imam","commerçant":"shopkeeper","vendeur":"shopkeeper","je travaille":"worker","ingénieur":"worker","je mange":"family-meal","famille":"family-meal","le repas avant l'aube":"family-meal","amis":"friends","stylo":"pen","école":"school","l'école":"school","cartable":"school-bag","sac":"school-bag",
 "mon père":"father","père":"father","ma mère":"mother","mère":"mother","maman":"mother","papa":"father","mon fils":"boy","mon frère":"boy","garçon":"boy","enfant":"boy","ma fille":"girl","ma sœur":"girl","fille":"girl","bébé":"baby","grand-père":"grandfather","étudiant":"student",
 "maison":"house","la maison":"house","une maison (complément)":"house","porte":"door","fenêtre":"window","chaise":"chair","table":"table","lit":"bed","cuisine":"stove","clé":"key","lampe":"lamp","lumière":"lamp","la lumière":"lamp",
 "lion":"lion","chameau":"camel","éléphant":"elephant","poisson":"fish","chat":"cat","oiseau":"bird","cheval":"horse","mouton":"sheep","chien":"dog",
 "pain":"bread","lait":"milk","eau":"water","de l'eau":"water","thé":"tea","café":"coffee","riz":"rice","viande":"meat","dattes":"dates","pomme":"apple",
 "le soleil":"sun","soleil":"sun","la lune":"moon","lune":"moon","croissant de lune":"moon","nuit":"moon","mer":"sea","la mer":"sea","arbre":"tree","rose (la fleur)":"rose","rose":"rose","fleur":"rose","montagne":"mountain","pluie":"rain","palmier":"palm","étoile":"star",
 "voiture":"car","passeport":"passport","taxi":"taxi","pharmacien":"pharmacist","serveur":"waiter","aéroport":"airport","téléphone":"phoneman","le bus":"bus","bus":"bus","chemise":"shirt","thobe, vêtement":"thobe","vêtement":"thobe","or":"medal","médaille":"medal"};
const imgw=x=>{const k=String(x.fr||"").trim().toLowerCase().replace(/^« |»$/g,"");const f=IMGW[k]||IMGW[k.replace(/^(le |la |les |l'|un |une |des )/,"")];return f?"img/w/"+f+".webp":""};
const pic=x=>{const f=imgw(x);return f?`<img class="wimg" src="${f}" alt="" loading="lazy">`:emo(x)};
const emo=x=>{const k=String(x.fr||"").trim().toLowerCase().replace(/^« |»$/g,"");return EMO[k]||EMO[k.replace(/^(le |la |les |l'|un |une |des )/,"")]||""};

/* ===================== MASCOTTE « Nūn » (goutte d'encre, en référence à « Nūn. Par la plume… ») =====================
   Humeurs : happy (content), cheer (bras levés), sad (encourage), think (réfléchit), wave (salue). Dessin original en SVG. */
function mascot(mood="happy",size=72){const id="m"+Math.random().toString(36).slice(2,7);
 const eyes=mood==="sleep"?`<path d="M37 52q6 5 12 0M61 52q6 5 12 0" stroke="#0A1830" stroke-width="3.2" fill="none" stroke-linecap="round"/>`:mood==="sad"?`<path d="M38 50q5-4 10 0M62 50q5-4 10 0" stroke="#0A1830" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
  :mood==="cheer"?`<path d="M37 50q6-7 12 0M61 50q6-7 12 0" stroke="#0A1830" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
  :`<ellipse cx="43" cy="50" rx="6" ry="7.5" fill="#0A1830"/><ellipse cx="67" cy="50" rx="6" ry="7.5" fill="#0A1830"/><circle cx="45" cy="47" r="2.2" fill="#fff"/><circle cx="69" cy="47" r="2.2" fill="#fff"/>`;
 const mouth=mood==="sleep"?`<path d="M50 68q5 3 10 0" stroke="#0A1830" stroke-width="3" fill="none" stroke-linecap="round"/>`:mood==="sad"?`<path d="M47 70q8-5 16 0" stroke="#0A1830" stroke-width="3" fill="none" stroke-linecap="round"/>`
  :mood==="think"?`<path d="M48 69h13" stroke="#0A1830" stroke-width="3" stroke-linecap="round"/>`
  :`<path d="M44 64q11 12 22 0z" fill="#0A1830"/><path d="M49 70q6 4 12 0" fill="#FF7A6B"/>`;
 const arms=mood==="cheer"||mood==="medal"?`<path d="M22 66q-10-10-8-24M88 66q10-10 8-24" stroke="url(#${id})" stroke-width="7" stroke-linecap="round" fill="none"/>`
  :mood==="wave"?`<path d="M22 72q-9 4-12 12M88 66q12-6 12-22" stroke="url(#${id})" stroke-width="7" stroke-linecap="round" fill="none"/>`
  :`<path d="M22 74q-8 6-9 14M88 74q8 6 9 14" stroke="url(#${id})" stroke-width="7" stroke-linecap="round" fill="none"/>`;
 return `<svg class="masc m-${mood}" width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B9BFF"/><stop offset="1" stop-color="#2F6BFF"/></linearGradient></defs>
 <ellipse cx="55" cy="103" rx="26" ry="4" fill="rgba(0,0,0,.18)"/>${arms}<path d="M55 6C46 24 22 44 22 66a33 33 0 0 0 66 0C88 44 64 24 55 6z" fill="url(#${id})"/>
 <path d="M40 30q-8 12-10 24" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round" fill="none"/>
 <ellipse cx="34" cy="62" rx="6" ry="3.5" fill="#FF9AA8" opacity=".55"/><ellipse cx="76" cy="62" rx="6" ry="3.5" fill="#FF9AA8" opacity=".55"/>${eyes}${mouth}
 ${mood==="think"?`<circle cx="92" cy="22" r="4" fill="#E8C26A"/><circle cx="100" cy="12" r="6" fill="#E8C26A"/>`:""}${mood==="sleep"?`<text x="80" y="24" font-size="16" font-weight="800" fill="#5B7BB5">z</text><text x="92" y="12" font-size="12" font-weight="800" fill="#5B7BB5">z</text>`:""}${mood==="medal"?`<circle cx="55" cy="92" r="9" fill="#F5B301" stroke="#C98A00" stroke-width="2"/><path d="M50 80l5 8 5-8" stroke="#E5484D" stroke-width="3" fill="none"/><path d="M8 20l4 4M14 10l2 6M96 14l-3 5M104 24l-5 2" stroke="#E8C26A" stroke-width="3" stroke-linecap="round"/>`:""}${mood==="cheer"?`<path d="M8 20l4 4M14 10l2 6M96 14l-3 5M104 24l-5 2" stroke="#E8C26A" stroke-width="3" stroke-linecap="round"/>`:""}</svg>`}

/* ===================== COFFRE DE RÉCOMPENSE ===================== */
function chestSVG(open){return `<svg class="chest${open?" open":""}" width="120" height="110" viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="60" cy="102" rx="44" ry="6" fill="rgba(0,0,0,.2)"/>
 <rect x="16" y="48" width="88" height="50" rx="8" fill="#C77A2E"/><rect x="16" y="48" width="88" height="50" rx="8" fill="none" stroke="#7A4413" stroke-width="4"/><rect x="54" y="48" width="12" height="50" fill="#E8C26A"/>
 <g class="lid"><path d="M16 50V36a20 20 0 0 1 20-20h48a20 20 0 0 1 20 20v14z" fill="#DE8F3A" stroke="#7A4413" stroke-width="4"/><rect x="54" y="16" width="12" height="34" fill="#E8C26A"/></g>
 <rect x="51" y="52" width="18" height="16" rx="4" fill="#FFD66B" stroke="#7A4413" stroke-width="3"/>${open?`<g class="shine"><path d="M60 40l-4-22M60 40l14-16M60 40l-18-12M60 40l22-6" stroke="#FFE7A0" stroke-width="4" stroke-linecap="round"/></g>`:""}</svg>`}
function chest(onDone){const bonus=[5,10,10,15,20][Math.floor(Math.random()*5)];const d=document.createElement("div");d.className="modal";
 d.innerHTML=`<div class="card modalc" style="text-align:center"><b class="h2">${esc(t("chest_t"))}</b><button class="chestBtn" id="chB" aria-label="${esc(t("chest_open"))}">${chestSVG(false)}</button><span class="muted" id="chT">${esc(t("chest_tap"))}</span><button class="btn main" id="chOk" hidden>${esc(t("continue_b"))}</button></div>`;
 document.body.append(d);sfx("tap");
 d.querySelector("#chB").onclick=()=>{const b=d.querySelector("#chB");if(b.dataset.o)return;b.dataset.o=1;b.classList.add("shake");sfx("combo");buzz([20,30,20]);
  setTimeout(()=>{b.classList.remove("shake");b.innerHTML=`<img src="img/w/chest.webp" alt="" class="treasure" width="160">`;addXP(bonus);sfx("win");confetti();d.querySelector("#chT").innerHTML=`<b class="bonus">+${bonus} XP</b>`;d.querySelector("#chOk").hidden=false},700)};
 d.querySelector("#chOk").onclick=()=>{d.remove();checkBadges();onDone&&onDone()}}

/* ===================== BADGES ANIMÉS ===================== */
const BADGE_EMO={first:"🌱",streak3:"🔥",streak7:"⚡",xp100:"⭐",xp500:"🌟",words20:"📚",words100:"🏛️",level0:"🎓",talk1:"💬",story1:"📖"};
function checkBadges(){try{const seen=P.badgesSeen||null;const now=badges().filter(b=>b[1]).map(b=>b[0]);if(!seen){P.badgesSeen=now;saveP();return}
 const fresh=now.filter(k=>!seen.includes(k));if(!fresh.length)return;P.badgesSeen=now;saveP();
 const k=fresh[0];const d=document.createElement("div");d.className="modal";
 d.innerHTML=`<div class="card modalc" style="text-align:center"><span class="kick">${esc(t("badge_new"))}</span><div class="badgeBig">${BADGE_EMO[k]||"🏅"}</div><b class="h2">${esc(t("bd")[k]||"")}</b>${mascot("cheer",64)}<button class="btn main" id="bdOk">${esc(t("continue_b"))}</button></div>`;
 document.body.append(d);sfx("win");confetti();buzz([20,40,20]);d.querySelector("#bdOk").onclick=()=>d.remove()}catch(e){}}

/* Enchaînement automatique : une barre de 2,6 s, puis l'étape ou la leçon suivante, sans demander. */
function autoNext(host,label,fn){if(!host)return()=>{};const box=document.createElement("div");box.className="card autonx";
 box.innerHTML=`<div class="anrow"><span>${esc(t("auto_next"))}</span><b>${esc(label)}</b></div><div class="anbar"><i></i></div><button class="btn main" data-a="go" style="width:100%">${esc(t("auto_go"))} ▶</button>`;
 host.append(box);let dead=false,tm=null;const kill=()=>{dead=true;clearTimeout(tm)};const fire=()=>{if(dead||!box.isConnected)return;kill();fn()};
 box.querySelector('[data-a=go]').onclick=fire;
 const start=()=>{if(dead||!box.isConnected)return;if(document.querySelector(".modal"))return void(tm=setTimeout(start,300));box.classList.add("run");box.scrollIntoView({behavior:"smooth",block:"nearest"});tm=setTimeout(fire,2600)};
 tm=setTimeout(start,500);return kill}
const unitAfter=u=>{const i=units.indexOf(u);const n=units[i+1];return n&&unitOpen(n)&&!uLocked(n)?n:null};
const unitBefore=u=>units[units.indexOf(u)-1]||null;
function goNextUnit(u){const n=unitAfter(u);n?lesson(n):home()}

function quiz(u,go){
 const pane=$("pane");const pool=u.items.filter(x=>x.ar.length<=26);
 const shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);
 const vis=x=>imgw(x)||emo(x);const withImg=pool.filter(x=>vis(x));const uniqBy=(arr,f)=>arr.filter((y,i,a)=>a.findIndex(z=>f(z)===f(y))===i);
 const base=shuffle(pool).slice(0,Math.min(6,pool.length));
 let qs=base.map((x,k)=>({x,kind:k%2?"fr":"audio",opts:shuffle([x,...shuffle(uniqBy(pool.filter(y=>y!==x&&y.ar!==x.ar),y=>y.ar)).slice(0,2)])}));
 // « Choisis la bonne image » : remplace 2 questions quand la leçon a des mots illustrables
 const imgPool=uniqBy(withImg,vis);if(u.express&&imgPool.length>=4){
  /* Exercice express : 10 jeux d'images variés — voir et choisir, écouter seulement, image → mot arabe, vrai ou faux */
  const KINDS=["img","rev","imgL","tf","img","rev","tf","imgL","rev","img"];
  qs=shuffle(imgPool).slice(0,10).map((x,i)=>{const kind=KINDS[i];
   if(kind==="rev")return{x,kind,opts:shuffle([x,...shuffle(uniqBy(imgPool.filter(y=>y.ar!==x.ar&&vis(y)!==vis(x)),y=>y.ar)).slice(0,3)])};
   if(kind==="tf"){const y=Math.random()<.5?x:shuffle(imgPool.filter(z=>vis(z)!==vis(x)))[0];return{x,kind,y}}
   return{x,kind,opts:shuffle([x,...shuffle(imgPool.filter(y=>y!==x&&vis(y)!==vis(x))).slice(0,3)])}})}else if(imgPool.length>=4){
  /* Leçon : jeux d'images variés au milieu des questions classiques */
  const SLOT={1:"img",2:"rev",4:"tf",5:"imgL"};shuffle(imgPool).slice(0,4).forEach((x,i)=>{const k=+Object.keys(SLOT)[i],kind=SLOT[k];if(!qs[k])return;
   if(kind==="rev")qs[k]={x,kind,opts:shuffle([x,...shuffle(uniqBy(imgPool.filter(y=>y.ar!==x.ar&&vis(y)!==vis(x)),y=>y.ar)).slice(0,3)])};
   else if(kind==="tf"){const y=Math.random()<.5?x:shuffle(imgPool.filter(z=>vis(z)!==vis(x)))[0];qs[k]={x,kind,y}}
   else qs[k]={x,kind,opts:shuffle([x,...shuffle(imgPool.filter(y=>y!==x&&vis(y)!==vis(x))).slice(0,3)])}})}
 // « Appuie sur les paires » : une manche de paires arabe ↔ sens
 const pairPool=uniqBy(uniqBy(pool,y=>y.ar),y=>tx(y));if(pairPool.length>=4)qs.splice(Math.min(3,qs.length),0,{kind:"pairs",set:shuffle(pairPool).slice(0,Math.min(5,pairPool.length))});
 const N=qs.length;let n=0,good=0,combo=0,best=0;
 const next=()=>{fbClose();n++;n<N?show():end()};
 const head=()=>`<div class="prog"><span>${n+1} / ${N}</span><div class="bar${combo>=3?" hot":""}"><i style="width:${(n/N)*100}%"></i></div><span>${combo>=3?`<b class="combo">🔥 ×${combo}</b>`:good+" ✓"}</span></div>`;
 function answered(ok,q,extra){
  if(ok){good++;combo++;best=Math.max(best,combo);addXP(3);if(combo>=3&&combo%2===1){sfx("combo");buzz([10,40,10])}else{sfx("ok");buzz(12)}
   const bar=fbBar(true,`<b>✅ ${esc(praise())}</b>${q&&q.x?`<span class="ar">${esc(q.x.ar)}</span> <span>${esc(q.x.tr)} = ${esc(tx(q.x))}</span>`:""}`,`<button class="btn go" id="fbGo">${esc(t("continue_b"))}</button>`);
   const tm=setTimeout(next,1500);bar.querySelector("#fbGo").onclick=()=>{clearTimeout(tm);next()};return}
  combo=0;sfx("ko");buzz([30,40,30]);if(q&&q.x)markErr(q.x);
  const bar=fbBar(false,`<b>😅 ${esc(t("not_quite"))}</b>${q&&q.x?`<span>${esc(t("right_ans"))} : <span class="ar">${esc(q.x.ar)}</span> · ${esc(q.x.tr)} = ${esc(tx(q.x))}</span>`:""}<div id="whyT" class="tip" hidden></div>`,`<div class="row">${extra?`<button class="btn" id="why">${esc(t("why"))}</button>`:""}<button class="btn go" id="fbGo">${esc(t("continue_b"))}</button></div>`);
  bar.querySelector("#fbGo").onclick=next;if(extra)bar.querySelector("#why").onclick=extra}
 function show(){const q=qs[n];
  if(q.kind==="pairs")return pairs(q);
  let body="";
  if(q.kind==="rev")body=`<div class="card" style="text-align:center"><div class="q">${esc(t("q_rev"))}</div><div class="revpic">${pic(q.x)}</div></div><div class="opts">${q.opts.map((o,k)=>`<button class="opt ar" data-k="${k}">${esc(o.ar)}</button>`).join("")}</div>`;
  else if(q.kind==="tf")body=`<div class="card" style="text-align:center"><div class="q">${esc(t("q_tf"))}</div><div class="revpic">${pic(q.x)}</div><button class="btn sm" id="qPlay2">🔊 <span class="ar" style="font-size:26px">${esc(q.y.ar)}</span></button></div><div class="tfrow"><button class="btn tfb" data-tf="0">✗ ${esc(t("tf_no"))}</button><button class="btn tfb" data-tf="1">✓ ${esc(t("tf_yes"))}</button></div>`;
  else if(q.kind==="imgL")body=`<div class="card" style="text-align:center"><div class="q">${esc(t("q_imgL"))}</div><button class="btn main" id="qPlay">🔊 ${esc(t("listen"))}</button></div><div class="imgs">${q.opts.map((o,k)=>`<button class="imgc" data-k="${k}"><span class="em">${pic(o)}</span><span class="imgl">${esc(tx(o))}</span></button>`).join("")}</div>`;
  else if(q.kind==="img")body=`<div class="card" style="text-align:center"><div class="q">${esc(t("q_img"))}</div><button class="btn sm" id="qPlay">🔊 <span class="ar" style="font-size:22px">${esc(q.x.ar)}</span></button></div><div class="imgs">${q.opts.map((o,k)=>`<button class="imgc" data-k="${k}"><span class="em">${pic(o)}</span><span class="imgl">${esc(tx(o))}</span></button>`).join("")}</div>`;
  else body=`<div class="card" style="text-align:center"><div class="q">${q.kind==="audio"?esc(t("q_listen")):esc(t("q_meaning",{t:tx(q.x)}))}</div>${q.kind==="audio"?`<button class="btn main" id="qPlay">🔊 ${esc(t("listen"))}</button>`:""}</div><div class="opts">${q.opts.map((o,k)=>`<button class="opt ar" data-k="${k}">${esc(o.ar)}</button>`).join("")}</div>`;
  pane.innerHTML=head()+body;
  if($("qPlay")){const pl=()=>T$.say(q.x.ar).catch(()=>{});$("qPlay").onclick=pl;pl()}
  if($("qPlay2")){const pl=()=>T$.say(q.y.ar).catch(()=>{});$("qPlay2").onclick=pl;pl()}
  pane.querySelectorAll("[data-tf]").forEach(b=>b.onclick=()=>{const ok=(b.dataset.tf==="1")===(q.y===q.x);pane.querySelectorAll("[data-tf]").forEach(z=>z.disabled=true);b.classList.add(ok?"ok":"ko");if(!ok)pane.querySelector(`[data-tf="${q.y===q.x?1:0}"]`).classList.add("ok");answered(ok,q)});
  if(q.kind==="rev")pane.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>T$.say(q.x.ar).catch(()=>{})));
  pane.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const ok=q.opts[+b.dataset.k]===q.x;const ig=pane.querySelector(".imgs");if(ig)ig.classList.add("done");pane.querySelectorAll("[data-k]").forEach(z=>{z.disabled=true;if(q.opts[+z.dataset.k]===q.x)z.classList.add("ok")});if(!ok)b.classList.add("ko");else b.classList.add("pop");
   const chosen=q.opts[+b.dataset.k];
   answered(ok,q,async()=>{const wb=$("why");if(wb)wb.disabled=true;const wt=$("whyT");wt.hidden=false;wt.textContent=t("why_wait");
    try{const lang=EN()?"English":"French";const r=await T$.ai([{role:"user",parts:[{text:`A learner of Modern Standard Arabic (explain in ${lang}, 2 short sentences, simple words) confused « ${chosen.ar} » (${chosen.tr}, ${chosen.fr}) with the right answer « ${q.x.ar} » (${q.x.tr}, ${q.x.fr}). Explain the difference and give one memory tip. Plain text, no markdown.`}]}],false);wt.textContent=r.trim()}
    catch(e){wt.textContent="« "+chosen.ar+" » = "+tx(chosen)+" · « "+q.x.ar+" » = "+tx(q.x)}})})}
 function pairs(q){const L=shuffle(q.set.map((x,i)=>({i,s:x.ar,ar:1}))),Rr=shuffle(q.set.map((x,i)=>({i,s:tx(x)})));let sel=null,done=0,miss=0;
  pane.innerHTML=head()+`<div class="card" style="text-align:center"><div class="q">${esc(t("q_pairs"))}</div></div><div class="pairs"><div>${L.map((c,k)=>`<button class="pc ar" data-side="l" data-i="${c.i}">${esc(c.s)}</button>`).join("")}</div><div>${Rr.map(c=>`<button class="pc" data-side="r" data-i="${c.i}">${esc(c.s)}</button>`).join("")}</div></div>`;
  pane.querySelectorAll(".pc").forEach(b=>b.onclick=()=>{if(b.disabled)return;
   if(b.dataset.side==="l")T$.say(q.set[+b.dataset.i].ar).catch(()=>{});
   if(!sel||sel.dataset.side===b.dataset.side){if(sel)sel.classList.remove("sel");sel=b;b.classList.add("sel");sfx("tap");return}
   const ok=sel.dataset.i===b.dataset.i;const a=sel;sel=null;a.classList.remove("sel");
   if(ok){[a,b].forEach(z=>{z.classList.add("ok");z.disabled=true});sfx("pair");buzz(10);done++;if(done===q.set.length){q.x=null;if(!miss)answered(true,null);else{combo=0;good++;fbBar(true,`<b>✅ ${esc(praise())}</b>`,`<button class="btn go" id="fbGo">${esc(t("continue_b"))}</button>`).querySelector("#fbGo").onclick=next;sfx("ok")}}}
   else{miss++;[a,b].forEach(z=>{z.classList.add("ko");setTimeout(()=>z.classList.remove("ko"),500)});sfx("ko");buzz(30);combo=0;markErr(q.set[+a.dataset.i])}})}
 function end(){fbClose();const ok=good>=Math.ceil(N*0.8);const first=ok&&!u.express&&!u.free&&!(prog()[u.id]||{}).quiz;if(ok){if(u.onOk)u.onOk();if(!u.express&&!u.free)setStar(u.id,"quiz");sfx("win");confetti()}else sfx("ko");if(ok&&(first||good===N))setTimeout(()=>chest(()=>checkStreak()),1300);else setTimeout(()=>{if(!checkStreak())checkBadges()},900);
  const pct=Math.round(good/N*100);
  pane.innerHTML=`<div class="card endc" style="text-align:center"><div class="bigemo">${mascot(ok?"cheer":"sad",96)}</div><b class="h2">${esc(ok?(pct===100?t("q_perfect"):t("q_score_ok")):t("q_score_ko"))}</b><div class="stats3"><div><b>${good}/${N}</b><span>${esc(t("q_right"))}</span></div><div><b>${pct} %</b><span>${esc(t("q_prec"))}</span></div><div><b>🔥 ${best}</b><span>${esc(t("q_combo"))}</span></div></div></div><div class="row"><button class="btn" id="again">${esc(t("again"))}</button><button class="btn main" id="toTalk">${esc(t("next_step"))} : ${esc(t("steps")[3])}</button></div>`;
  $("again").onclick=()=>quiz(u,go);$("toTalk").onclick=()=>go("p");
  if(u.express){T$.store.set("qxDay",today());P.bestX=Math.max(P.bestX||0,good);P.bestN=N;
   if(P.defi){const d=P.defi,won=good>d.s;P.defi=null;setTimeout(()=>{won&&confetti();toast(won?t("df_won",{n:d.n}):good===d.s?t("df_tie",{n:d.n}):t("df_lost",{n:d.n}))},600)}
   saveP();const sh=document.createElement("button");sh.className="btn";sh.textContent="⚔️ "+t("df_send",{s:good,n:N});sh.onclick=()=>sendDefi(good,N);pane.querySelector("#again").parentNode.append(sh)}
  if(u.express||u.free){$("toTalk").textContent="✓ "+t("nav")[0];$("toTalk").onclick=()=>go("h");$("again").onclick=u.again||express;if(ok)cleanup=autoNext(pane,t("nav")[0],()=>go("h"))}
  else{/* Apprentissage adaptatif : l'appli s'ajuste toute seule au niveau de chacun */
   P.perfRun=pct===100?(P.perfRun||0)+1:0;saveP();
   if(!ok)cleanup=autoNext(pane,"🔁 "+t("ad_retry"),()=>quiz(u,go));                                     // trop d'erreurs : on revoit tout de suite
   else if(P.perfRun>=2&&!P.placed&&!LV.slice(1).some(levelPassed)){P.perfRun=0;saveP();cleanup=autoNext(pane,"🧭 "+t("ad_jump"),placement)}   // trop facile : test pour sauter au bon niveau
   else{lessonDone();const n=unitAfter(u),reached=(stats().days[today()]||0)>=goalXP()&&P.goalDay!==today();if(reached){P.goalDay=today();saveP()}
    const pro=()=>{cleanup=reached?autoNext(pane,"🎯 "+t("goal_done"),()=>{home();setTimeout(()=>toast("🎯 "+t("goal_done")),400)}):autoNext(pane,isPrem()?t("steps")[3]:(n?uT(n):t("nav")[0]),()=>isPrem()?go("p"):goNextUnit(u))};if(Math.random()<.35)luckyChest(pro);else pro()}}}
 show()}

/* ===================== PARLER : TUTEUR ET SCÈNES ===================== */
const SCENES=[
 ["resto","A1","maison","At a restaurant: you are the waiter, the learner orders food and drinks and asks for the bill."],
 ["taxi","A1","marche","In a taxi: you are the driver, the learner gives an address and discusses the fare."],
 ["market","A1","marche","At the market: you are a seller, the learner asks prices and haggles."],
 ["mosque","A1","mosquee","At the mosque after prayer: you are a friendly worshipper meeting the learner for the first time."],
 ["doctor","A2","maison","At the doctor's: you are the doctor, the learner explains where it hurts and since when."],
 ["airport","A2","marche","At the airport: you are the check-in agent; passport, luggage, flight and seat."],
 ["hotel","A2","maison","At a hotel reception: the learner books a room, asks the price and the breakfast time."],
 ["family","A2","maison","Visiting a family: you are the host welcoming the learner, offering tea and asking about their family."],
 ["phone","A2","maison","On the phone: the learner calls to make an appointment."],
 ["way","A1","marche","Asking the way in town: you are a passer-by, the learner looks for the mosque, the bank or the station."],
 ["job","B1","maison","Job interview: you are the recruiter, the learner presents themselves, their studies and experience."],
 ["pharmacy","A2","marche","At the pharmacy: you are the pharmacist, the learner explains a small health problem (headache, cough) and asks how to take the medicine."],
 ["school","A2","maison","At school or university: you are a classmate, the learner talks about their studies, favourite subject, timetable and homework."],
 ["debate","B1","maison","Short friendly debate: propose a simple topic (city or countryside life, reading or films) and ask the learner to give and defend an opinion."]
];
const SCENE_EMO={resto:"🍽️",taxi:"🚕",market:"🛒",mosque:"🕌",doctor:"🩺",airport:"✈️",hotel:"🏨",family:"🏡",phone:"📞",way:"🗺️",job:"💼",debate:"💬",pharmacy:"💊",school:"🏫"};
const SCENE_IMG={mosque:"mosque",market:"shopkeeper",school:"school",doctor:"checkup",family:"family-meal",job:"worker",taxi:"taxi",resto:"waiter",pharmacy:"pharmacist",hotel:"receptionist",airport:"airport",phone:"phoneman",way:"mapman",debate:"debate"};
const sceneIc=k=>SCENE_IMG[k]?`<img src="img/w/${SCENE_IMG[k]}.webp" alt="" loading="lazy">`:`<span class="scemo">${SCENE_EMO[k]||"💬"}</span>`;
function talkHome(){reset();const sc=t("sc");
 screen(`<h1 class="h1">${esc(t("talk_t"))}</h1><p class="muted">${esc(t("talk_p"))}</p>
 <button class="card callcard" id="tCallT"><span class="callic">📞</span><span class="grow"><b>${esc(t("call_t"))}</b><span class="muted">${esc(t("call_tool"))}</span></span><span class="qxgo">▶</span></button>
 <h2 class="h2">${esc(t("sc_t"))}</h2>
 <div class="scenes">${SCENES.map(s=>`<button class="scene" data-s="${s[0]}"><span class="scic">${sceneIc(s[0])}</span><b>${esc(sc[s[0]][0])}</b><span>${esc(sc[s[0]][1])}</span></button>`).join("")}</div>`,"talk");
 try{const O=window.TALAQQI_EXTRAS.openers;for(const k in O)T$.voice(O[k].ar,k==="free"?"t":"a").catch(()=>{})}catch(e){}
 $("tCallT").onclick=()=>{if(!isPrem())return paywallScreen();callUstadh()};if($("tFree"))$("tFree").onclick=()=>{if(!isPrem())return paywallScreen();const o=window.TALAQQI_EXTRAS.openers.free;convo({title:t("ft_t"),ctx:"Free conversation: the learner can talk about absolutely anything (daily life, work, family, hobbies, news, faith, dreams). Follow their topic, ask natural follow-up questions, like a friendly teacher chatting with his student.",level:curLevel().id,scene:"maison",back:talkHome,items:[],opener:o&&{ar:o.ar,tr:o.tr,tl:EN()?o.en:o.fr,voice:"t",ideas:o.ideas}})};
 if($("tQA"))$("tQA").onclick=()=>{if(!isPrem())return paywallScreen();convo({title:t("qa_t"),mode:"qa",ctx:"",level:curLevel().id,back:talkHome,items:[],opener:{ar:"سَلْنِي مَا شِئْتَ!",tr:"salnī mā shiʾta!",tl:t("qa_open"),voice:"t",ideas:t("qa_ideas")}})};
 app.querySelectorAll(".scene").forEach(b=>b.onclick=()=>{if(!isPrem())return paywallScreen();const s=SCENES.find(x=>x[0]===b.dataset.s);const o=window.TALAQQI_EXTRAS.openers[s[0]];convo({title:t("sc")[s[0]][0],ctx:s[3],level:s[1],scene:s[2],back:talkHome,items:[],opener:o&&{ar:o.ar,tr:o.tr,tl:EN()?o.en:o.fr,voice:"a",ideas:o.ideas}})})}
function talkLesson(u){const f0=u.film[0],f1=u.film[1];if(!isPrem()){$("pane").innerHTML=`<div class="card"><b class="h2">🔒 ${esc(t("locked"))}</b><span class="muted">${esc(t("locked_p"))}</span><button class="btn main" id="pw">${esc(t("sub_see"))}</button></div>`;$("pw").onclick=paywallScreen;return}const host=$("pane");chatUI(host,{onReport:()=>{const n=unitAfter(u);autoNext($("report"),n?uT(n):t("nav")[0],()=>goNextUnit(u))},title:uT(u),ctx:"Lesson context (follow it): "+u.tutor+"\nLesson vocabulary: "+u.items.map(x=>x.ar+" ("+x.fr+")").join(" ; "),level:u.level.id,items:u.items,opener:{ar:f0.ar,tr:f0.tr,tl:tx(f0),voice:f0.w,ideas:[f1?f1.ar:"",u.items[0].ar].filter(Boolean)}})}
function convo(sc){reset();screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">${esc(sc.title)}</h1><p class="muted">${esc(sc.level)}</p></div></header><div id="pane" class="panel"></div>`,null);$("back").onclick=sc.back;chatUI($("pane"),sc)}
function chatUI(host,sc){
 if(!T$.aiReady()){host.innerHTML=`<div class="card"><b class="h2">${esc(t("ai_soon_t"))}</b><span class="muted">${esc(t("ai_soon_p"))}</span></div>`;return}
 if(!navigator.onLine){host.innerHTML=offlineCard();const back=()=>{window.removeEventListener("online",back);if(host.isConnected)chatUI(host,sc)};window.addEventListener("online",back);return}
 const lang=EN()?"English":"French";
 host.innerHTML=`<div class="chat" id="chat" aria-live="polite"></div><div class="ideas" id="ideas"></div>
 <form class="inbar" id="form"><label for="msg" class="sr">Message</label><input id="msg" autocomplete="off" placeholder="${esc(t("chat_ph"))}">${T$.mic?`<button type="button" class="sq ml" id="micL" aria-label="${esc(t("mic_lang"))}" title="${esc(t("mic_lang"))}">${P.micLang==="l"?(EN()?"EN":"FR"):"ع"}</button><button type="button" class="sq mic" id="mic" aria-label="Micro">${I.mic}</button>`:""}<button type="submit" class="sq" aria-label="OK">${I.send}</button></form>
 <p class="muted" id="state" style="text-align:center">${esc(t("chat_ai"))}</p><div class="row"><button class="btn" id="callB">📞 ${esc(t("call"))}</button><button class="btn" id="endC">${esc(t("chat_end"))}</button></div><div id="report"></div>`;
 const RULES=`You are "Ustādh", a patient, warm teacher of Modern Standard Arabic (fuṣḥā) for a learner whose language is ${lang}. Learner level: ${sc.level}. Learner first name: ${NM()}${P.nameAr?" (in Arabic: "+P.nameAr+", "+(P.nameG==="f"?"female":"male")+")":""}. Call the learner by this first name, written in Arabic letters inside "ar" (يَا + name), in your first reply and then naturally every 2 or 3 replies, especially when you congratulate; use the right gender for verbs and adjectives.
Situation: ${sc.ctx}
Always answer with ONE JSON object with keys:
"ar": your line in Modern Standard Arabic, 1 or 2 very short sentences (under 12 words), with full vowel marks (harakat) on every letter;
"tr": simple Latin transliteration;
"tl": translation in ${lang};
"fix": if the learner's last message has a mistake, ONE gentle correction written in ${lang} including the correct form in vowelled Arabic; otherwise "";
"ideas": 2 short replies the learner could say now, in vowelled Arabic.
The learner may write in Arabic, transliteration, ${lang} or speak (speech-to-text may contain small errors: be tolerant). Keep the level appropriate. One question at a time. Never give religious rulings or fatwas: kindly suggest asking an imam. Be encouraging.`;
 const QA=sc.mode==="qa";const RULES2=QA?`You are "Ustādh", a patient, expert teacher of Modern Standard Arabic answering the questions of a learner whose language is ${lang} (level ${sc.level}, first name ${NM()}${P.nameAr?" = "+P.nameAr:""}; call the learner by this first name from time to time, warmly). The learner can ask about grammar, vocabulary, pronunciation, culture, how to say something, or anything else, and can write in ${lang} or Arabic.
Always answer with ONE JSON object with keys:
"tl": your clear answer in ${lang} (2 to 6 short sentences, like a good teacher, with a tip to remember);
"ar": one short fully vowelled Arabic example illustrating the answer (or "" if not relevant);
"tr": transliteration of "ar";
"fix": if the learner wrote Arabic with a mistake, ONE gentle correction in ${lang}; otherwise "";
"ideas": 2 short follow-up questions the learner could ask next, written in ${lang}.
Never give religious rulings or fatwas: kindly suggest asking an imam. Be warm and encouraging.`:null;
 const hist=[],learnerLines=[];let listening=false,muted=false,call=false,busy=false;
 const listen=()=>{if(!T$.mic||listening)return;$("mic")&&$("mic").click()};
 function bubble(who,o){const m=document.createElement("div");m.className="msg "+who;const a=document.createElement("div");a.className="a ar";a.textContent=arT(o.ar||"");m.append(a);
  if(o.tr){const l=document.createElement("div");l.className="l";l.textContent=o.tr;m.append(l)}if(o.tl){const f=document.createElement("div");f.className="f";f.textContent=o.tl;m.append(f)}
  if(who==="t"&&o.ar){const b=document.createElement("button");b.type="button";b.className="say";b.textContent=t("listen");b.onclick=()=>T$.say(o.ar,false,"t").catch(()=>{});m.append(b)}
  $("chat").append(m);if(o.fix){const f=document.createElement("div");f.className="fix";const b=document.createElement("b");b.textContent=t("tip");f.append(b,document.createTextNode(o.fix));const arPart=(o.fix.match(/[\u0600-\u06FF][\u0600-\u06FF\s]*/g)||[]).map(z=>z.trim()).filter(z=>z.length>1).join("، ");if(arPart){const lb=document.createElement("button");lb.type="button";lb.className="say";lb.textContent="🔊 "+t("listen");lb.onclick=()=>T$.say(arPart,true,"t").catch(()=>{});f.append(document.createElement("br"),lb)}$("chat").append(f)}m.scrollIntoView({block:"nearest",behavior:"smooth"})}
 function ideas(list){$("ideas").innerHTML="";(list||[]).slice(0,3).forEach(x=>{const b=document.createElement("button");b.type="button";b.className=QA?"":"ar";b.textContent=x;b.onclick=()=>send(x);$("ideas").append(b)})}
 function typing(on){const e=$("typ");if(e)e.remove();if(on){const d=document.createElement("div");d.className="typing";d.id="typ";d.setAttribute("aria-label",t("typing"));d.innerHTML="<i></i><i></i><i></i>";$("chat").append(d);d.scrollIntoView({block:"nearest",behavior:"smooth"})}}
 async function ask(){$("state").textContent=t("chat_think");typing(true);
  try{let msgs=hist.filter(m=>m.content!=="{}").slice(-12);if(!msgs.length||msgs[0].role!=="user")msgs=[{role:"user",content:"(Start the conversation: greet the learner and ask your first question.)"},...msgs];const j=await T$.chat(msgs,RULES2||RULES);typing(false);hist.push({role:"assistant",content:JSON.stringify(j)});$("state").textContent=T$.mic?t("chat_turn"):t("chat_turn_text");return j}
  catch(e){typing(false);$("state").textContent=e&&e.code==="offline"?t("off_short"):e&&e.code==="bad_key"?t("chat_badkey"):e&&e.code==="rate_limited"?t("chat_busy"):t("chat_err");if(e&&e.code==="bad_key")T$.key.clear();return null}}
 async function send(x){x=(x||"").trim();if(!x||busy)return;busy=true;$("form").classList.add("busy");if(listening){muted=true;T$.mic.stop()}$("msg").value="";bubble("u",{ar:x});ideas([]);learnerLines.push(x);addXP(2);quest("talk");if(!P.talked){P.talked=true;saveP()}
  if(!hist.length)hist.push({role:"assistant",content:"{}"});hist.push({role:"user",content:"Learner: "+x});const j=await ask();busy=false;$("form").classList.remove("busy");if(j){bubble("t",j);ideas(j.ideas);$("msg").value="";if(call){try{if(j.ar)await T$.say(j.ar,false,"t")}catch(e){}if(call)listen()}else if(P.autoplay!==false&&j.ar)T$.say(j.ar,false,"t").catch(()=>{})}}
 $("form").onsubmit=e=>{e.preventDefault();send($("msg").value)};
 if($("micL"))$("micL").onclick=()=>{P.micLang=P.micLang==="l"?"a":"l";saveP();$("micL").textContent=P.micLang==="l"?(EN()?"EN":"FR"):"ع";toast(t(P.micLang==="l"?"mic_l_on":"mic_a_on"))};
 if($("mic"))$("mic").onclick=async()=>{if(listening){T$.mic.stop();return}listening=true;muted=false;$("mic").classList.add("live");$("state").textContent=t("chat_listen");
  T$.mic.on(x=>{if(!muted)$("msg").value=x},x=>{if(muted){muted=false;return}if(x){if(call||P.autoSend!==false){send(x);return}$("msg").value=x;$("state").textContent=t("chat_check")}else if(call)setTimeout(listen,300)},s=>{if(s==="idle"){listening=false;$("mic").classList.remove("live")}},e=>{if(e==="network")$("state").textContent=t("sr_offline")});
  try{await T$.mic.start({after:1300,inter:2300,wait:9000,lang:P.micLang==="l"?(EN()?"en-US":"fr-FR"):"ar-SA"})}catch(e){listening=false;$("mic").classList.remove("live");$("state").textContent=e==="not_granted"?t("mic_denied"):t("nothing")}};
 $("endC").onclick=async()=>{if(!learnerLines.length)return;$("endC").disabled=true;$("state").textContent=t("chat_think");
  try{const r=await T$.ai([{role:"user",parts:[{text:`You are an Arabic teacher. The learner (level ${sc.level}, writes in ${lang}) said these lines in a conversation about: ${sc.ctx}\n${learnerLines.map((x,i)=>(i+1)+". "+x).join("\n")}\nReturn ONE JSON object: "score" (0-100, kind but honest), "good" (2-3 short strengths in ${lang}), "fix" (2-3 short corrections in ${lang}, each with the correct vowelled Arabic), "words" (up to 5 useful words from this conversation: objects with "ar" vowelled, "tr", "fr" (French meaning), "en" (English meaning)).`}]}]);
   (r.words||[]).forEach(w=>addWord(w,true));addXP(10);
   $("report").innerHTML=`<div class="card"><b class="h2">${esc(t("report_t"))}</b><div class="score">${esc(r.score)} / 100</div><b>${esc(t("report_good"))}</b>${(r.good||[]).map(x=>`<span>✓ ${esc(x)}</span>`).join("")}<b>${esc(t("report_fix"))}</b>${(r.fix||[]).map(x=>`<span>→ ${esc(x)}</span>`).join("")}${(r.words||[]).length?`<b>${esc(t("report_words"))}</b><span class="ar" style="font-size:20px">${(r.words||[]).map(w=>esc(w.ar)).join(" · ")}</span>`:""}</div>`;
   $("report").scrollIntoView({behavior:"smooth"});$("state").textContent="";sc.onReport&&sc.onReport()}catch(e){$("state").textContent=t("chat_err")}$("endC").disabled=false};
 $("callB").onclick=async()=>{call=!call;$("callB").textContent=call?"⏹ "+t("call_off"):"📞 "+t("call");$("callB").classList.toggle("live",call);
  if(call){$("state").textContent=t("call_on");const last=[...$("chat").querySelectorAll(".msg.t .a")].pop();if(last){try{await T$.say(hist.length?JSON.parse(hist[hist.length-1].content).ar||last.textContent:last.textContent)}catch(e){}}listen()}else if(listening){muted=true;T$.mic.stop()}};
 cleanup=()=>{call=false;if(listening){muted=true;T$.mic.stop()}};
 if(sc.opener){const o=sc.opener;hist.push({role:"assistant",content:JSON.stringify({ar:o.ar,tr:o.tr,tl:o.tl,fix:"",ideas:o.ideas})});bubble("t",o);ideas(o.ideas);$("state").textContent=T$.mic?t("chat_turn"):t("chat_turn_text");if(P.autoplay!==false)T$.say(o.ar,false,o.voice||"t").catch(()=>{});return}
 (async()=>{const j=await ask();if(j){bubble("t",j);ideas(j.ideas)}})()}

/* ===================== RÉVISER (répétition espacée) ===================== */
function review(){reset();const d=deck(),due=dueWords(),all=Object.values(d).sort((a,b)=>b.added-a.added),errs=all.filter(w=>w.err>0);
 screen(`<h1 class="h1">${esc(t("rev_t"))}</h1><p class="muted">${esc(t("rev_p"))}</p>
 <div class="hero">${geo}<span class="kicker">${esc(t("rev_t").toUpperCase())}</span><h2 class="h1">${esc(due.length?t("rev_due",{n:due.length}):t("rev_t"))}</h2>${due.length?`<button class="btn" id="go" style="background:#fff;color:#0A1830;border:0">${esc(t("rev_start"))}</button>`:`<p style="margin:0;color:#E6EEFF">${esc(t("rev_none"))}</p>`}</div>
 ${errs.length?`<button class="btn" id="errGo" style="border-color:var(--coral)">${esc(t("err_go",{n:errs.length}))}</button>`:""}
 ${all.length?`<h2 class="h2">${esc(t("my_words"))} · ${all.length}</h2><div class="wlist">${all.map(w=>`<div class="wrow"><span><span class="a ar">${esc(w.ar)}</span><small>${esc(w.tr)} · ${esc(EN()?w.en:w.fr)}</small></span><button data-say="${esc(w.ar)}">${esc(t("listen"))}</button><button data-del="${esc(w.ar)}">${esc(t("del"))}</button></div>`).join("")}</div>`:""}`,"review");
 if($("go"))$("go").onclick=()=>session(due.slice(0,20));if($("errGo"))$("errGo").onclick=()=>session(errs.slice(0,15));
 app.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>T$.say(b.dataset.say).catch(()=>{}));
 app.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const dd=deck();delete dd[b.dataset.del];T$.store.set("deck",dd);review()})}
function session(list){reset();let n=0;
 const show=()=>{if(n>=list.length){screen(`<div class="grow"></div><div class="hero">${geo}<h2 class="h1">${esc(t("rev_done"))}</h2></div><button class="btn main" id="ok">${esc(t("next"))}</button><div class="grow"></div>`,null);$("ok").onclick=review;return}
  const w=list[n];screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="prog grow"><div class="bar"><i style="width:${n/list.length*100}%"></i></div><span>${n+1} / ${list.length}</span></div></header>
  <div class="card flash"><div class="big ar">${esc(arT(w.ar))}</div><div id="ans" hidden><div class="muted">${esc(w.tr)}</div><b style="font-size:20px">${esc(EN()?w.en:w.fr)}</b></div></div>
  <button class="btn" id="lis">${esc(t("listen"))}</button><button class="btn main" id="show">${esc(t("rev_show"))}</button>
  <div class="row" id="rate" hidden style="grid-template-columns:repeat(3,minmax(0,1fr))"><button class="btn" data-r="0" style="color:var(--coral)">${esc(t("rev_again"))}</button><button class="btn" data-r="1">${esc(t("rev_hard"))}</button><button class="btn" data-r="2" style="color:var(--green)">${esc(t("rev_good"))}</button></div>`,null);
  $("back").onclick=review;$("lis").onclick=()=>T$.say(w.ar).catch(()=>{});T$.say(w.ar).catch(()=>{});
  $("show").onclick=()=>{$("ans").hidden=false;$("show").hidden=true;$("rate").hidden=false};
  app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{const r=+b.dataset.r,d=deck(),x=d[w.ar];if(x){quest("rev");if(r===2&&x.err)x.err=Math.max(0,x.err-1);x.box=r===0?1:r===1?Math.max(1,x.box):Math.min(6,x.box+1);x.due=Date.now()+(r===0?60000:IV[x.box]*86400000);T$.store.set("deck",d)}addXP(1);n++;show()})};
 show()}

/* ===================== SCANNER ET TRADUCTEUR ===================== */
function scan(){if(!navigator.onLine)return offlineScreen(t("tool_scan"));reset();const lang=EN()?"English":"French";
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("mots_t"))}</h1></header>${motsBar("p")}<p class="muted">${esc(t("scan_p"))}</p>
 <label class="btn main" for="ph">${esc(t("scan_btn"))}</label><input type="file" id="ph" accept="image/*" capture="environment" class="sr"><div id="img"></div><p class="heard" id="st"></p><div class="wlist" id="out"></div>`,null);
 $("back").onclick=home;
 $("ph").onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(!T$.aiReady()){$("out").innerHTML=`<div class="card"><b class="h2">${esc(t("ai_soon_t"))}</b><span class="muted">${esc(t("ai_soon_p"))}</span></div>`;return}
  $("st").textContent=t("scan_wait");$("out").innerHTML="";
  try{const b64=await shrink(f);$("img").innerHTML=`<img src="data:image/jpeg;base64,${b64}" alt="" style="width:100%;border-radius:18px;border:1px solid var(--line)">`;
   const r=await T$.ai([{role:"user",parts:[{inline_data:{mime_type:"image/jpeg",data:b64}},{text:`You help a learner of Modern Standard Arabic. Look at this photo. If it contains Arabic text, list its words; otherwise name the main objects you see in Arabic. Return ONE JSON object: "items": up to 8 objects with "ar" (vowelled Arabic), "tr" (Latin transliteration), "fr" (French meaning), "en" (English meaning), "note" (one short tip in ${lang}, or "").`}]}]);
   $("st").textContent="";(r.items||[]).forEach(w=>{const row=document.createElement("div");row.className="wrow";row.innerHTML=`<span><span class="a ar">${esc(w.ar)}</span><small>${esc(w.tr)} · ${esc(EN()?w.en:w.fr)}${w.note?" — "+esc(w.note):""}</small></span><button>${esc(t("listen"))}</button><button>${esc(t("save_word"))}</button>`;
    const [a,b]=row.querySelectorAll("button");a.onclick=()=>T$.say(w.ar).catch(()=>{});b.onclick=()=>{addWord(w,true);b.textContent="★"};$("out").append(row)})}
  catch(err){$("st").textContent=t("scan_err")}}}
function shrink(file){return new Promise((ok,ko)=>{const img=new Image();img.onload=()=>{const m=1024,s=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext("2d").drawImage(img,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",0.82).split(",")[1])};img.onerror=ko;img.src=URL.createObjectURL(file)})}
function translator(){if(!navigator.onLine)return offlineScreen(t("tool_tr"));reset();const lang=EN()?"English":"French";
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("mots_t"))}</h1></header>${motsBar("s")}<p class="muted">${esc(t("tr_p"))}</p>
 <label for="src" class="sr">${esc(t("tr_t"))}</label><textarea id="src" class="txt" placeholder="${esc(t("tr_ph"))}"></textarea><button class="btn main" id="go">${esc(t("tr_btn"))}</button><p class="heard" id="st"></p><div id="out" class="panel"></div>`,null);
 $("back").onclick=home;
 $("go").onclick=async()=>{const s=$("src").value.trim();if(!s)return;if(!T$.aiReady()){$("out").innerHTML=`<div class="card"><b class="h2">${esc(t("ai_soon_t"))}</b><span class="muted">${esc(t("ai_soon_p"))}</span></div>`;return}$("st").textContent=t("tr_wait");$("out").innerHTML="";
  try{const r=await T$.ai([{role:"user",parts:[{text:`Translate for a learner of Modern Standard Arabic whose language is ${lang}. Input: """${s}""". If the input is Arabic, translate it into ${lang}; otherwise translate it into Modern Standard Arabic. Return ONE JSON object: "ar" (the Arabic sentence, fully vowelled), "tr" (transliteration), "tl" (the ${lang} sentence), "words": up to 8 objects for the main Arabic words with "ar" (vowelled), "tr", "fr" (French meaning), "en" (English meaning).`}]}]);
   $("st").textContent="";$("out").innerHTML=`<div class="card" style="text-align:center"><div class="ar" style="font-size:28px;line-height:1.7">${esc(r.ar)}</div><div class="muted">${esc(r.tr)}</div><b>${esc(r.tl)}</b><button class="btn" id="lis">${esc(t("listen"))}</button></div><div class="wlist" id="ws"></div>`;
   $("lis").onclick=()=>T$.say(r.ar).catch(()=>{});(r.words||[]).forEach(w=>{const row=document.createElement("div");row.className="wrow";row.innerHTML=`<span><span class="a ar">${esc(w.ar)}</span><small>${esc(w.tr)} · ${esc(EN()?w.en:w.fr)}</small></span><button>${esc(t("listen"))}</button><button>${esc(t("save_word"))}</button>`;const [a,b]=row.querySelectorAll("button");a.onclick=()=>T$.say(w.ar).catch(()=>{});b.onclick=()=>{addWord(w,true);b.textContent="★"};$("ws").append(row)})}
  catch(e){$("st").textContent=e&&e.code==="rate_limited"?t("chat_busy"):t("chat_err")}}}

/* ===================== DICTIONNAIRE (arabe ↔ français / anglais) =====================
   1) recherche instantanée, hors ligne, dans tout le vocabulaire de l'app (leçons, racines, histoires) ;
   2) si le mot n'y est pas : le professeur IA donne la définition complète (sens, racine, pluriel, exemple). */
const AR_NORM=x=>String(x||"").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي").trim();
const LA_NORM=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[ʿʾ'’]/g,"").toLowerCase().trim();
let DICT=null;
function dictIndex(){if(DICT)return DICT;const m=new Map();const add=(ar,tr,fr,en,root,src,ex)=>{if(!ar||/\s.*\s.*\s/.test(ar))return;const k=AR_NORM(ar);const o=m.get(k)||{ar,tr:tr||"",fr:fr||"",en:en||fr||"",root:root||"",src:new Set(),ex:null};if(!o.fr&&fr)o.fr=fr;if(!o.root&&root)o.root=root;if(!o.ex&&ex)o.ex=ex;o.src.add(src);m.set(k,o)};
 units.forEach(u=>u.items.forEach(x=>{if(x.type!=="letter")add(x.ar,x.tr,x.fr,x.en,"","lesson")}));
 const X=window.TALAQQI_EXTRAS||{};(X.roots||[]).forEach(r=>r.w.forEach(w=>add(w[0],w[1],w[2],w[3],r.r,"root",w[6]?{ar:w[6],fr:w[7],en:w[8]}:null)));
 (X.stories||[]).forEach(st=>(st.words||[]).forEach(w=>add(w.ar,w.tr,w.fr,w.en,w.root,"story")));
 DICT=[...m.values()].map(o=>Object.assign(o,{kA:AR_NORM(o.ar),kL:LA_NORM(o.fr+" | "+o.en+" | "+o.tr)}));return DICT}
/* Grand dictionnaire (Wiktionnaire, licence libre CC BY-SA) : chargé seulement à l'ouverture du dictionnaire */
let BIGP=null;function loadBig(){return BIGP||(BIGP=fetch("dict-big.json").then(r=>r.ok?r.json():[]).then(a=>{const D=dictIndex(),have=new Set(D.map(o=>o.ar.trim()));
 for(const [ar,tr,fr] of a){const kA=AR_NORM(ar),k=ar.trim();if(!kA||have.has(k))continue;have.add(k);D.push({ar,tr:tr||"",fr,en:fr,root:"",src:new Set(["wiki"]),ex:null,kA,kL:LA_NORM(fr+" | "+(tr||""))})}return D.length}).catch(()=>{BIGP=null;return dictIndex().length}))}
function dictSearch(q){const D=dictIndex();const isAr=/[\u0600-\u06FF]/.test(q);const k=isAr?AR_NORM(q):LA_NORM(q);if(!k)return[];
 const sc=o=>{if(isAr){if(o.kA===k)return 0;if(o.kA.startsWith(k))return 1;if(o.kA.includes(k))return 2;if(o.root&&AR_NORM(o.root).replace(/\s/g,"")===k.replace(/\s/g,""))return 1.5;return 9}
  const parts=o.kL.split(/[|,;()]/).map(x=>x.trim());if(parts.some(p=>p===k||p==="le "+k||p==="la "+k||p==="l "+k||p==="the "+k||p==="to "+k))return 0;if(parts.some(p=>p.startsWith(k)))return 1;if(o.kL.includes(k))return 2;return 9};
 return D.map(o=>[sc(o),o]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[1].ar.length-b[1].ar.length).slice(0,30).map(x=>x[1])}
function dictionary(){reset();const lang=EN()?"English":"French";
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("mots_t"))}</h1></header>${motsBar("w")}<p class="muted" id="dictN">${esc(t("dict_p",{n:dictIndex().length}))}</p>
 <label for="dq" class="sr">${esc(t("dict_t"))}</label><input id="dq" class="txt" type="search" autocomplete="off" placeholder="${esc(t("dict_ph"))}" style="min-height:52px;font-size:17px">
 <div id="dres" class="wlist"></div><div id="dai"></div>`,null);
 $("back").onclick=home;loadBig().then(n=>{if($("dictN"))$("dictN").textContent=t("dict_p",{n:n.toLocaleString("fr-FR")});const q=$("dq");if(q&&q.value)q.dispatchEvent(new Event("input"))});
 const row=(w,ai)=>{const el=document.createElement("div");el.className="card dcard";el.innerHTML=`<div style="display:flex;align-items:center;gap:12px"><div class="grow"><div class="ar" style="font-size:30px;line-height:1.6">${esc(w.ar)}</div><span class="muted">${esc(w.tr||"")}</span>${w.root?` <span class="lv">${esc(t("dict_root"))} <bdi dir="rtl" class="ar">${esc(w.root)}</bdi></span>`:""}</div><button class="playbtn" aria-label="${esc(t("listen"))}">${I.play}</button></div>
  <b style="font-size:17px">${esc(EN()?(w.en||w.fr):w.fr)}</b>${w.extra?`<span class="muted">${esc(w.extra)}</span>`:""}${w.ex?`<div class="dex"><div class="ar" style="font-size:20px">${esc(w.ex.ar)}</div><span class="muted">${esc(EN()?w.ex.en:w.ex.fr)}</span></div>`:""}
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-k>☆ ${esc(t("save_word"))}</button>${w.ex?`<button class="btn ghost sm" data-x>${esc(t("dict_hear_ex"))}</button>`:""}</div>`;
  el.querySelector(".playbtn").onclick=()=>T$.say(w.ar).catch(()=>{});el.querySelector("[data-k]").onclick=e=>{addWord({ar:w.ar,tr:w.tr,fr:w.fr,en:w.en||w.fr},true);e.target.textContent="★ "+t("saved")};
  if(w.ex)el.querySelector("[data-x]").onclick=()=>T$.say(w.ex.ar).catch(()=>{});return el};
 let tm=null;
 const run=()=>{const q=$("dq").value.trim();const out=$("dres");out.innerHTML="";$("dai").innerHTML="";if(!q){out.innerHTML=`<p class="muted" style="text-align:center">${esc(t("dict_hint"))}</p>`;return}
  const r=dictSearch(q);r.forEach(w=>out.append(row(w)));
  const b=document.createElement("button");b.className="btn "+(r.length?"ghost":"main");b.textContent=t(r.length?"dict_more":"dict_ask",{q});b.onclick=async()=>{
   if(!navigator.onLine){$("dai").innerHTML=`<p class="muted">${esc(t("dict_offline"))}</p>`;return}if(!T$.aiReady()){$("dai").innerHTML=`<p class="muted">${esc(t("ai_soon_p"))}</p>`;return}
   b.disabled=true;b.textContent=t("dict_wait");
   try{const j=await T$.ai([{role:"user",parts:[{text:`You are a precise Arabic–${lang} dictionary for learners of Modern Standard Arabic. Query: """${q}""". If the query is Arabic, define it; otherwise give the Modern Standard Arabic word(s) for it. Return ONE JSON object {"results":[up to 3 objects]} where each object has: "ar" (the word, fully vowelled), "tr" (simple transliteration), "fr" (meaning in French), "en" (meaning in English), "root" (the 3 root letters separated by spaces, or ""), "extra" (in ${lang}, very short: part of speech, plural or present tense if useful), "ex" (object with "ar": a short simple example sentence fully vowelled, "fr": its French translation, "en": its English translation). Only Modern Standard Arabic, no dialect, no invented words.`}]}],true,null,700);
    $("dai").innerHTML=`<p class="kick" style="margin:8px 0">${esc(t("dict_ai"))}</p>`;(j.results||[]).slice(0,3).forEach(w=>$("dai").append(row(w,true)));b.remove()}
   catch(e){b.disabled=false;b.textContent=t("dict_ask",{q});$("dai").innerHTML=`<p class="muted">${esc(e&&e.code==="rate_limited"?t("chat_busy"):t("chat_err"))}</p>`}};
  out.append(b)};
 $("dq").oninput=()=>{clearTimeout(tm);tm=setTimeout(run,140)};$("dq").onkeydown=e=>{if(e.key==="Enter"){const b=$("dres").querySelector(".btn.main");if(b)b.click()}};run();$("dq").focus()}


/* ===================== TEST DE NIVEAU (placement) =====================
   3 questions par niveau, du plus facile au plus difficile. 2 bonnes réponses sur 3 = niveau validé, et on passe au suivant. */
function placement(){reset();const shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);
 const lv=LV.filter(l=>l.units.some(u=>u.items.length));let li=0,qi=0,ok=0,qs=[],done=0;const passed=[];
 const make=l=>{const pool=l.units.flatMap(u=>u.items).filter(x=>x.ar&&x.type!=="letter"&&tx(x)&&x.ar.length<=40);if(pool.length<4)return[];
  return shuffle(pool).slice(0,3).map((x,k)=>{const f=k===1?(y=>tx(y)):(y=>y.ar);const o=shuffle([x,...shuffle(pool.filter(y=>f(y)!==f(x))).filter((y,i,a)=>a.findIndex(z=>f(z)===f(y))===i).slice(0,3)]);return{x,o,kind:k===1?"read":"vocab"}})};
 const total=lv.length*3;
 function show(){if(li>=lv.length)return end();if(qi===0){qs=make(lv[li]);ok=0;if(!qs.length){passed.push(lv[li]);li++;return show()}}
  const q=qs[qi];const body=q.kind==="read"?`<div class="card" style="text-align:center"><b class="q">${esc(t("ex_read"))}</b><div class="ar" style="font-size:30px">${esc(arT(q.x.ar))}</div></div><div class="opts">${q.o.map((o,k)=>`<button class="opt" style="font-size:17px" data-k="${k}">${esc(tx(o))}</button>`).join("")}</div>`
   :`<div class="card" style="text-align:center"><b class="q">${esc(t("q_meaning",{t:tx(q.x)}))}</b></div><div class="opts">${q.o.map((o,k)=>`<button class="opt ar" data-k="${k}">${esc(o.ar)}</button>`).join("")}</div>`;
  screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">🧭 ${esc(t("pl_t"))} · ${esc(lvS(lv[li]))}</h1><div class="prog"><div class="bar"><i style="width:${done/total*100}%"></i></div><span>${esc(t("pl_q",{n:done+1}))}</span></div></div></header>${body}<button class="btn ghost" id="idk">${esc(t("pl_idk"))}</button><p class="heard" id="eh"></p>`,null);
  $("back").onclick=path;const ans=right=>{done++;if(right)ok++;app.querySelectorAll(".opt,#idk").forEach(z=>z.disabled=true);setTimeout(()=>{qi++;if(qi>=3||(qi-ok)>=2){const pass=ok>=2;qi=0;if(pass){passed.push(lv[li]);li++;show()}else end()}else show()},right?500:1100)};
  app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const right=q.o[+b.dataset.k]===q.x;app.querySelectorAll(".opt").forEach(z=>{if(q.o[+z.dataset.k]===q.x)z.classList.add("ok")});if(!right)b.classList.add("ko");sfx(right?"ok":"ko");ans(right)});
  $("idk").onclick=()=>{app.querySelectorAll(".opt").forEach(z=>{if(q.o[+z.dataset.k]===q.x)z.classList.add("ok")});ans(false)}}
 function end(){const pr=prog();const at=Date.now();
  passed.forEach(l=>{if(!levelPassed(l)){const e={score:100,pass:true,at,skills:{},tries:0,placed:true};e.sig=examSig(l.id,e);pr["exam_"+l.id]=e}});T$.store.set("prog",pr);P.placed=true;saveP();
  const nl=LV.find(l=>!levelPassed(l))||LV[LV.length-1];logH("placement",nl.id,passed.length);
  screen(`<div class="hero">${geo}<span class="kicker">🧭 ${esc(t("pl_t").toUpperCase())}</span><h1 class="h1">${esc(lvN(nl))}</h1><p style="margin:0;color:#E6EEFF">${esc(passed.length?t("pl_res",{n:lvN(nl)}):t("pl_res0"))}</p></div><button class="btn main" id="goP">▶ ${esc(t("continue"))}</button>`,null);const gl=()=>{clearTimeout(tg);lesson(nextStep().u)};const tg=setTimeout(gl,3500);$("goP").onclick=gl}
 show()}

/* ===================== CERTIFICAT DE NIVEAU ===================== */
function certificate(l){const e=examRes(l);if(!e||!e.pass){toast(t("ex_locked"));return}
 const W=1600,H=1130,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
 g.fillStyle="#0A1830";g.fillRect(0,0,W,H);g.strokeStyle="#E8C26A";g.lineWidth=6;g.strokeRect(40,40,W-80,H-80);g.lineWidth=2;g.strokeRect(62,62,W-124,H-124);
 const grd=g.createRadialGradient(W*.85,0,10,W*.85,0,700);grd.addColorStop(0,"rgba(47,107,255,.45)");grd.addColorStop(1,"rgba(47,107,255,0)");g.fillStyle=grd;g.fillRect(0,0,W,H);
 g.textAlign="center";g.fillStyle="#E8C26A";g.font="700 34px system-ui,sans-serif";g.fillText("TALAQQI",W/2,170);
 g.fillStyle="#F4F7FC";g.font="800 74px system-ui,sans-serif";g.fillText(t("cert_t"),W/2,280);
 g.fillStyle="#A9BBD6";g.font="400 34px system-ui,sans-serif";g.fillText(t("cert_to"),W/2,380);
 g.fillStyle="#FFFFFF";g.font="800 86px system-ui,sans-serif";g.fillText(String(P.name||"").slice(0,30),W/2,490);
 g.fillStyle="#A9BBD6";g.font="400 34px system-ui,sans-serif";g.fillText(t("cert_for"),W/2,580);
 g.fillStyle="#7CC7FF";g.font="800 64px system-ui,sans-serif";g.fillText(lvN(l),W/2,670);
 g.fillStyle="#F4F7FC";g.font="600 36px system-ui,sans-serif";g.fillText(t("cert_score",{s:e.score}),W/2,750);
 const d=new Date(e.at);const ds=d.toLocaleDateString(EN()?"en-GB":"fr-FR",{day:"numeric",month:"long",year:"numeric"});
 const code=T$.hash("cert|"+(P.name||"")+"|"+l.id+"|"+e.at).toUpperCase();
 g.fillStyle="#A9BBD6";g.font="400 30px system-ui,sans-serif";g.fillText(ds+"  ·  "+t("cert_code")+" "+code,W/2,900);
 g.font="400 44px serif";g.fillStyle="#E8C26A";g.fillText("بَارَكَ اللّٰهُ فِيكَ",W/2,990);
 const url=c.toDataURL("image/png");reset();
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">📜 ${esc(t("cert_btn"))}</h1></header><img src="${url}" alt="${esc(t("cert_t"))}" style="width:100%;border-radius:16px"><a class="btn main" id="dl" download="Certificat-Talaqqi-${esc(l.id)}.png" href="${url}">${esc(t("cert_dl"))}</a>${navigator.share?`<button class="btn" id="sh">${esc(t("cert_share"))}</button>`:""}`,null);
 $("back").onclick=path;if($("sh"))$("sh").onclick=async()=>{try{const b=await (await fetch(url)).blob();const f=new File([b],"Certificat-Talaqqi.png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:t("cert_t")});else await navigator.share({title:t("cert_t"),text:t("cert_share_txt",{n:lvN(l)})})}catch(x){}}}

/* ===================== CLASSEMENT DE LA SEMAINE ET DÉFIS ENTRE AMIS ===================== */
const lgMe=()=>{let m=T$.store.get("league",null);if(!m){const r=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,"0")).join("");m={id:r(8),key:r(16)};T$.store.set("league",m)}return m};
const weekStart=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d};
function weekXP(){const st=stats(),s0=weekStart();let x=0;for(const k in st.days||{}){const [y,m,dd]=k.split("-").map(Number);if(new Date(y,m-1,dd)>=s0)x+=st.days[k]}return x}
let lgCache=null;
async function leagueFetch(force){if(!window.TALAQQI_PROXY||!navigator.onLine)return lgCache;if(!force&&lgCache&&Date.now()-lgCache.t<60000)return lgCache;const m=lgMe();
 const r=await fetch(window.TALAQQI_PROXY.replace(/\/$/,"")+"/league",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:m.id,key:m.key,name:NM()||"?",xp:weekXP(),public:P.lgPublic!==false,friends:P.friends||[]})});
 if(!r.ok)throw r.status;const j=await r.json();j.me=weekXP();j.t=Date.now();lgCache=j;return j}
function leagueScreen(){reset();let tab="all";const m=lgMe();
 const draw=r=>{const rows=(tab==="all"?r.top:r.friends)||[];
  screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">🏆 ${esc(t("lg_t"))}</h1></header>
  ${rows.length?`<div class="podium">${[1,0,2].map(i=>rows[i]?`<div class="pod p${i+1}${rows[i].me?" me":""}"><span class="pav">${esc((rows[i].n||"?").trim().charAt(0).toUpperCase())}</span><b>${esc(rows[i].n)}</b><small>${rows[i].xp} XP</small><div class="pcol">${["🥇","🥈","🥉"][i]}</div></div>`:`<div class="pod"></div>`).join("")}</div>`:`<img src="img/w/friends.webp" alt="" style="width:180px;align-self:center;margin:-4px 0 -6px">`}
  <button class="btn main" id="dfL">⚔️ ${esc(t("df_btn"))}</button><div class="card"><b class="h2">${esc(t("lg_you",{r:r.rank||"–",n:r.total||1}))}</b><span class="muted">${esc(t("lg_xp",{x:weekXP()}))} · ${esc(t("lg_reset"))}</span></div>
  <div class="seg"><button id="tA" aria-pressed="${tab==="all"}">${esc(t("lg_all"))}</button><button id="tF" aria-pressed="${tab==="fr"}">${esc(t("lg_friends"))}</button></div>
  <div class="lgl">${rows.length?rows.map((x,i)=>`<div class="lgr${x.me?" me":""}" style="animation-delay:${i*60}ms"><b>${i<3?["🥇","🥈","🥉"][i]:i+1}</b><span class="grow">${esc(x.n)}${x.me?` (${esc(t("lg_me"))})`:""}</span><b>${x.xp} XP</b></div>`).join(""):`<p class="muted" style="text-align:center">${esc(tab==="fr"?t("lg_nofr"):t("lg_empty"))}</p>`}</div>
  ${tab==="fr"?`<div class="card"><b>${esc(t("lg_inv_t"))}</b><span class="muted">${esc(t("lg_inv_p",{c:m.id.slice(0,8)}))}</span><button class="btn main" id="inv">${esc(t("lg_inv"))}</button><form id="addF" class="row"><input id="fc" class="txt" placeholder="${esc(t("lg_code_ph"))}" maxlength="8" style="min-height:48px"><button class="btn">${esc(t("lg_add"))}</button></form></div>`:""}
  <label class="row" style="justify-content:space-between;align-items:center"><span class="muted">${esc(t("lg_public"))}</span><input type="checkbox" id="pub" ${P.lgPublic!==false?"checked":""}></label>`,null);
  $("back").onclick=path;$("dfL").onclick=()=>P.bestX!=null?sendDefi(P.bestX,P.bestN||11):(toast(t("df_first")),express());$("tA").onclick=()=>{tab="all";draw(r)};$("tF").onclick=()=>{tab="fr";draw(r)};
  $("pub").onchange=async e=>{P.lgPublic=e.target.checked;saveP();try{draw(await leagueFetch(true))}catch(x){}};
  if($("inv"))$("inv").onclick=async()=>{const link=location.origin+location.pathname+"?ami="+m.id.slice(0,8);const txt=t("lg_inv_txt",{n:NM()||""});try{if(navigator.share)await navigator.share({title:"Talaqqi",text:txt,url:link});else{await navigator.clipboard.writeText(txt+" "+link);toast(t("lg_copied"))}}catch(x){}};
  if($("addF"))$("addF").onsubmit=async e=>{e.preventDefault();const c=$("fc").value.trim().toLowerCase();if(!/^[0-9a-f]{8}$/.test(c)||c===m.id.slice(0,8)){toast(t("lg_badcode"));return}P.friends=[...new Set([...(P.friends||[]),c])];saveP();toast(t("lg_added"));try{draw(await leagueFetch(true))}catch(x){}}};
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">🏆 ${esc(t("lg_t"))}</h1></header><p class="muted">${esc(navigator.onLine?t("lg_load"):t("lg_off"))}</p>`,null);$("back").onclick=path;
 leagueFetch(true).then(r=>r?draw(r):0).catch(()=>{const p=app.querySelector("main p");if(p)p.textContent=t("lg_err")})}
/* Paiement Chariow en 6 temps : offre → numéro → page de paiement → code Mobile Money → retour → « Bienvenue en Premium » */
const PAYCC=[["TG","228"],["BJ","229"],["CI","225"],["SN","221"],["BF","226"],["ML","223"],["NE","227"],["GN","224"],["CM","237"],["GA","241"],["CG","242"],["CD","243"],["FR","33"],["BE","32"]];
function payCC(){const tz=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){return""}})();const m={Lome:"TG","Porto-Novo":"BJ",Abidjan:"CI",Dakar:"SN",Ouagadougou:"BF",Bamako:"ML",Niamey:"NE",Conakry:"GN",Douala:"CM",Libreville:"GA",Brazzaville:"CG",Kinshasa:"CD",Paris:"FR",Brussels:"BE"};return P.payCC||m[tz.split("/")[1]]||"TG"}
function paySheet(plan,url){const nm=(PLANS().find(p=>p[0]===plan)||[])[1]||"";const d=document.createElement("div");d.className="modal";d.id="paySh";
 d.innerHTML=`<div class="card" style="width:min(420px,100%);gap:10px;display:grid"><b style="font-size:19px">${esc(t("py_t"))}</b>
 <div class="card" style="border:2px solid var(--sky)"><b>✓ ${esc(nm)}</b></div>
 <label class="muted">${esc(t("py_num"))}</label><div style="display:flex;gap:8px"><select id="pyCC" class="txt" style="width:110px">${PAYCC.map(c=>`<option value="${c[0]}" ${c[0]===payCC()?"selected":""}>${c[0]} +${c[1]}</option>`).join("")}</select><input id="pyNum" class="txt" type="tel" inputmode="numeric" placeholder="90 00 00 00" value="${esc(P.payNum||"")}" style="flex:1"></div>
 <button class="btn main" id="pyGo">🔒 ${esc(t("py_go"))}</button><span class="muted" style="text-align:center;font-size:12px">${esc(t("py_safe"))}</span><button class="btn ghost" id="pyX">${esc(t("back"))}</button></div>`;
 document.body.appendChild(d);d.onclick=e=>{if(e.target===d)d.remove()};$("pyX").onclick=()=>d.remove();
 $("pyGo").onclick=()=>{const num=$("pyNum").value.replace(/\D/g,""),cc=$("pyCC").value;if(num.length<8)return toast(t("py_bad"));
  P.payNum=num;P.payCC=cc;P.payPend={plan,at:Date.now(),k:num.slice(-8)};saveP();
  location.href=url+"/checkout?country="+cc+"&phone="+num+(P.payMail?"&email="+encodeURIComponent(P.payMail):"")}}
async function payWait(){const pd=P.payPend;if(!pd||$("payWt"))return;const d=document.createElement("div");d.className="modal";d.id="payWt";
 d.innerHTML=`<div class="card" style="width:min(420px,100%);text-align:center;display:grid;gap:12px;place-items:center"><div style="width:46px;height:46px;border:5px solid #dbe7ff;border-top-color:var(--sky);border-radius:50%;animation:spin 1s linear infinite"></div><b>${esc(t("py_wait"))}</b><span class="muted">${esc(t("py_wait_p"))}</span></div>`;document.body.appendChild(d);
 const U=window.TALAQQI_PROXY.replace(/\/$/,"")+"/premium?p="+pd.k+"&d="+devId();
 for(let i=0;i<40;i++){try{const r=await(await fetch(U)).json();if(r.limit){d.remove();P.payPend=null;saveP();return toast(t("py_lim",{n:r.max}))}if(r.until&&r.until>Date.now()){P.premUntil=r.until;P.plan=r.plan||pd.plan;P.payPend=null;saveP();applySettings();
   d.innerHTML=`<div class="card" style="width:min(420px,100%);text-align:center;display:grid;gap:12px;place-items:center;background:linear-gradient(160deg,#0B6B4A,#063D2B)!important;color:#fff!important"><span style="font-size:72px">👑</span><b style="font-size:24px">${esc(t("py_ok"))}</b><span>${esc(t("py_ok_p",{d:new Date(r.until).toLocaleDateString(EN()?"en-GB":"fr-FR")}))}</span><button class="btn main" id="pyC">${esc(t("py_cont"))}</button></div>`;
   confetti();$("pyC").onclick=()=>{d.remove();home()};return}}catch(e){}await new Promise(r=>setTimeout(r,3000))}
 d.innerHTML=`<div class="card" style="width:min(420px,100%);text-align:center;display:grid;gap:10px"><b>${esc(t("py_none"))}</b><span class="muted">${esc(t("py_none_p"))}</span><button class="btn main" id="pyR">${esc(t("py_retry"))}</button><button class="btn ghost" id="pyQ">${esc(t("back"))}</button></div>`;
 $("pyR").onclick=()=>{d.remove();payWait()};$("pyQ").onclick=()=>{d.remove();if(Date.now()-pd.at>36e5){P.payPend=null;saveP()}}}
(()=>{const go=()=>{if(P.payPend&&Date.now()-P.payPend.at<6*36e5)payWait()};setTimeout(go,800);document.addEventListener("visibilitychange",()=>{if(!document.hidden)go()})})();
/* Défi 1 contre 1 : lien ?defi=score&de=prénom envoyé par WhatsApp ; l'ami doit faire mieux à l'exercice express */
async function sendDefi(s,n){const link=location.origin+location.pathname+"?defi="+s+"-"+n+"&de="+encodeURIComponent(NM()||"Un ami");const txt=t("df_txt",{n:NM()||"",s,t:n});
 try{if(navigator.share)await navigator.share({title:"Talaqqi",text:txt,url:link});else{await navigator.clipboard.writeText(txt+" "+link);toast(t("lg_copied"))}}catch(x){}}
(()=>{try{const q=new URLSearchParams(location.search),d=q.get("defi");if(!d)return;const [a,b]=d.split("-").map(Number);if(a>=0&&b>0){P.defi={s:a,t:b,n:(q.get("de")||"").slice(0,24)};T$.store.set("profile",P)}q.delete("defi");q.delete("de");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:""))}catch(e){}})();
// lien d'invitation : ?ami=code
try{const a=new URLSearchParams(location.search).get("ami");if(a&&/^[0-9a-f]{8}$/.test(a)){const m=lgMe();if(a!==m.id.slice(0,8)){P.friends=[...new Set([...(P.friends||[]),a])];saveP();setTimeout(()=>toast(t("lg_added")),1500)}history.replaceState(null,"",location.pathname)}}catch(e){}

/* ===================== CORRIGER MON ÉCRITURE ===================== */
function writing(){if(!navigator.onLine)return offlineScreen(t("tool_wr"));reset();const lang=EN()?"English":"French";
 const topics=t("wr_topics");const tp=topics[Math.floor(Math.random()*topics.length)];
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("wr_t"))}</h1></header><p class="muted">${esc(t("wr_p"))}</p>
 <div class="card"><span class="kick">${esc(t("wr_idea"))}</span><b>${esc(tp)}</b></div>
 <label for="wsrc" class="sr">${esc(t("wr_t"))}</label><textarea id="wsrc" class="txt ar" dir="rtl" lang="ar" placeholder="اُكْتُبْ هُنَا…" style="min-height:130px;font-size:22px"></textarea><button class="btn main" id="go">${esc(t("wr_btn"))}</button><p class="heard" id="st"></p><div id="out" class="panel"></div>`,null);
 $("back").onclick=home;
 $("go").onclick=async()=>{const s=$("wsrc").value.trim();if(!s)return;if(!T$.aiReady()){$("out").innerHTML=`<div class="card"><span class="muted">${esc(t("ai_soon_p"))}</span></div>`;return}$("st").textContent=t("wr_wait");$("out").innerHTML="";$("go").disabled=true;
  try{const r=await T$.ai([{role:"user",parts:[{text:`You are a kind, precise teacher of Modern Standard Arabic. The learner (first name ${NM()||"?"}, explanations in ${lang}) wrote this text in Arabic (it may contain spelling, grammar or vocabulary mistakes, missing vowels or even some transliteration): """${s}""". Return ONE JSON object: "score" (0 to 10), "corrected" (the corrected text in Modern Standard Arabic, fully vowelled), "tr" (transliteration of the corrected text), "tl" (its translation in ${lang}), "errors" (array, at most 6, each {"wrong": the learner's word or words, "right": the correct form vowelled, "why": a very short simple explanation in ${lang}}), "praise" (one encouraging sentence in ${lang}, using the first name), "tip" (one short tip in ${lang} to progress).`}]}],true,null,900);
   $("st").textContent="";$("go").disabled=false;
   $("out").innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><b class="h2">${esc(t("wr_score",{s:r.score??"–"}))}</b><button class="playbtn" id="lis" aria-label="${esc(t("listen"))}">${I.play}</button></div><div class="ar" style="font-size:24px;line-height:1.9">${esc(r.corrected||"")}</div><span class="muted">${esc(r.tr||"")}</span><b>${esc(r.tl||"")}</b></div>
   ${(r.errors||[]).length?`<div class="card"><b>${esc(t("wr_err"))}</b>${r.errors.map(x=>`<div class="wrrow"><span class="ar ko">${esc(x.wrong)}</span> → <span class="ar okc">${esc(x.right)}</span><small>${esc(x.why)}</small></div>`).join("")}</div>`:`<div class="card"><b>✓ ${esc(t("wr_none"))}</b></div>`}
   <div class="card"><span>${esc(r.praise||"")}</span><span class="muted">💡 ${esc(r.tip||"")}</span></div>`;
   $("lis").onclick=()=>T$.say(r.corrected).catch(()=>{});addXP(5)}
  catch(e){$("go").disabled=false;$("st").textContent=e&&e.code==="rate_limited"?t("chat_busy"):t("chat_err")}}}

/* ===================== MOT DU JOUR ===================== */
function wordOfDay(){const all=units.flatMap(u=>u.items.filter(x=>x.type!=="letter"&&x.ar.split(" ").length<=3));if(!all.length)return;const d=new Date();const x=all[(d.getFullYear()*372+d.getMonth()*31+d.getDate())%all.length];
 $("wod").innerHTML=`<div style="display:flex;align-items:center;gap:12px">${imgw(x)?`<img src="${imgw(x)}" alt="" width="64" height="64" style="object-fit:contain;flex:none">`:""}<div class="grow"><span class="kick">${esc(t("wod").toUpperCase())}</span><div class="ar" style="font-size:30px;line-height:1.6">${esc(x.ar)}</div><span class="muted">${esc(x.tr)} · <b style="color:var(--ink)">${esc(tx(x))}</b></span></div><button class="playbtn" id="wodP" aria-label="${esc(t("listen"))}">${I.play}</button></div><button class="star" id="wodK">☆ ${esc(t("save_word"))}</button>`;
 $("wodP").onclick=()=>T$.say(x.ar).catch(()=>{});$("wodK").onclick=()=>{addWord(x,true);$("wodK").textContent="★ "+t("saved");$("wodK").classList.add("on")}}

/* ===================== ALPHABET ===================== */
function alphabet(){reset();const Ls=T.letters;
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("abc_t"))}</h1></header><p class="muted">${esc(t("abc_p"))}</p>
 <div class="card item" id="abcCard"></div><div class="abc ar">${Ls.map((x,i)=>`<button data-i="${i}">${esc(x.letter)}</button>`).join("")}</div>`,null);
 $("back").onclick=home;
 const show=i=>{const x=Ls[i];app.querySelectorAll(".abc button").forEach((b,k)=>b.classList.toggle("on",k===i));
  $("abcCard").innerHTML=`<div class="letter ar">${esc(x.letter)}</div><div class="muted">${esc(t("letter"))} <b>${esc(x.name)}</b> · <span class="ar">${esc(x.nameAr)}</span></div><div class="forms ar">${t("forms").map((n,k)=>`<div><b>${esc(x.forms[k]||"—")}</b><span>${esc(n)}</span></div>`).join("")}</div><div class="tip">${esc(t("sound"))} : ${esc(EN()?x.soundEn:x.sound)}</div><div class="big ar">${esc(x.ar)}</div><div class="tr">${esc(x.tr)} · ${esc(EN()?x.en:x.fr)}</div><div class="row"><button class="btn main" id="aP">${esc(t("listen"))}</button><button class="btn" id="aS">${esc(t("listenSlow"))}</button></div>`;
  $("aP").onclick=()=>T$.say(x.spoken).catch(()=>{});$("aS").onclick=()=>T$.say(x.spoken,true).catch(()=>{});T$.say(x.spoken).catch(()=>{})};
 app.querySelectorAll(".abc button").forEach(b=>b.onclick=()=>show(+b.dataset.i));
 const x=Ls[0];$("abcCard").innerHTML=`<div class="letter ar">${esc(x.letter)}</div><div class="muted">${esc(t("abc_p"))}</div>`;$("abcCard").onclick=()=>show(0)}

/* ===================== HISTOIRES ===================== */
const LVL_ORDER=["0","A1","A2","B1","B2","C1"];
const storyOpen=st=>levelOpen(LV[LVL_ORDER.indexOf(st.level)]||LV[0]);
const storyFree=(st,X)=>X.stories.filter(x=>x.level===st.level)[0]===st;
/* Couverture illustrée de chaque histoire (images de app/img/w) */
const STORY_IMG={z1:"cat",z2:"friends",z3:"milk",z4:"book",s1:"mosque",s2:"shopkeeper",s3:"friday",a4:"family-meal",a5:"school",a6:"tea",b1:"travel",b2:"phoneman",b3:"football",b4:"fever",c1:"worker",c2:"reader",c3:"car",c4:"grandfather",d1:"ecommerce",d2:"mountain",d3:"lamp",e1:"pen",e2:"well",e3:"tree"};
const storyImg=st=>STORY_IMG[st.id]?"img/w/"+STORY_IMG[st.id]+".webp":"";
/* Exercice express : 6 questions « Choisis la bonne image », lancées en un geste depuis l'accueil (et juste après l'inscription). */
function express(){reset();const seen=units.filter(x=>unitOpen(x)&&!uLocked(x)).flatMap(x=>x.items);let pool=seen.filter(x=>imgw(x));
 if(pool.length<8)pool=pool.concat(units.filter(x=>x.level===LV[0]||x.level===LV[1]).flatMap(x=>x.items).filter(x=>imgw(x)));
 const uniq=pool.filter((y,i,a)=>a.findIndex(z=>imgw(z)===imgw(y))===i);if(uniq.length<4)return home();
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">⚡ ${esc(t("qx_t"))}</h1><p class="muted">${esc(t("qx_p"))}</p></div></header><div id="pane" class="panel"></div>`,null);
 $("back").onclick=home;quiz({id:"express",express:true,items:uniq},()=>home())}
/* « Mon arabe du quotidien » : la personne importe une discussion WhatsApp exportée (ou colle ses messages).
   On ne garde que SES messages, sur le téléphone ; seul un extrait est envoyé à l'IA, rien n'est stocké en ligne.
   L'IA en tire ses phrases les plus fréquentes, traduites en arabe standard → écoute, jeux, révisions, PDF. */
async function readChat(f){const b=new Uint8Array(await f.arrayBuffer());
 if(b[0]===0x50&&b[1]===0x4b){const dv=new DataView(b.buffer);let p=0;
  while(p<b.length-30&&dv.getUint32(p,true)===0x04034b50){const m=dv.getUint16(p+8,true),cs=dv.getUint32(p+18,true),nl=dv.getUint16(p+26,true),el=dv.getUint16(p+28,true),name=new TextDecoder().decode(b.subarray(p+30,p+30+nl)),st=p+30+nl+el,data=b.subarray(st,st+cs);
   if(/\.txt$/i.test(name)&&cs){if(m===0)return new TextDecoder().decode(data);return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()}p=st+cs}
  throw new Error("zip")}
 return new TextDecoder().decode(b)}
function parseChat(txt){const re=/^\[?\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4},?\s+\d{1,2}[:h]\d{2}(?::\d{2})?(?:\s?[AaPp]\.?\s?[Mm]\.?)?\]?\s?(?:[-–]\s)?([^:]{1,40}?):\s(.+)$/;const out=[];
 for(let line of txt.split(/\r?\n/)){line=line.replace(/^[‎‏﻿]+/,"");const m=line.match(re);if(m)out.push({who:m[1].trim(),t:m[2]});else if(out.length&&line.trim())out[out.length-1].t+=" "+line.trim()}
 return out.filter(x=>x.t.length>2&&!/omis|omitted|<m[ée]dia|supprim|deleted|https?:\/\/|\.(jpg|opus|pdf|vcf)\b/i.test(x.t))}
function daily(){reset();const saved=T$.store.get("daily",null);
 const top=`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">💬 ${esc(t("tool_daily"))}</h1><p class="muted">${esc(t("tool_daily_p"))}</p></div></header>`;
 if(saved&&saved.items&&saved.items.length)return dailyShow(saved,top);
 screen(`${top}<div class="card"><b>${esc(t("dy_how"))}</b><ol class="dyol"><li>${esc(t("dy_s1"))}</li><li>${esc(t("dy_s2"))}</li><li>${esc(t("dy_s3"))}</li></ol>
 <label class="btn main" style="text-align:center;cursor:pointer">📂 ${esc(t("dy_pick"))}<input type="file" id="dyF" accept=".txt,.zip,text/plain,application/zip" hidden></label></div>
 <div class="card"><b>${esc(t("dy_or"))}</b><button class="btn" id="dyMic">🎙️ ${esc(t("dy_mic"))}</button><textarea id="dyT" rows="5" placeholder="${esc(t("dy_ph"))}" style="width:100%;border-radius:14px;border:1px solid var(--line);padding:10px;font:inherit;background:var(--card);color:var(--ink)"></textarea><button class="btn" id="dyGo">${esc(t("dy_go"))}</button></div>
 <p class="muted" style="font-size:13px">🔒 ${esc(t("dy_priv"))}</p><div id="dyS"></div>`,null);
 $("back").onclick=home;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
 if(!SR)$("dyMic").hidden=true;else $("dyMic").onclick=()=>{if(rec){rec.stop();return}rec=new SR();rec.lang=EN()?"en-US":"fr-FR";rec.continuous=true;rec.interimResults=false;
  rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)$("dyT").value+=(($("dyT").value?"\n":"")+e.results[i][0].transcript.trim())};
  rec.onend=()=>{rec=null;$("dyMic").textContent="🎙️ "+t("dy_mic")};rec.onerror=()=>{};rec.start();$("dyMic").textContent="⏹ "+t("dy_stop")};
 caches.open("talaqqi-share").then(c=>c.match("shared").then(async r=>{if(!r)return;await c.delete("shared");const f=new File([await r.blob()],decodeURIComponent(r.headers.get("x-name")||"chat.txt"));let txt;try{txt=await readChat(f)}catch(er){return toast(t("dy_bad"))}const p=parseChat(txt);p.length?chooseMe(p):analyse(txt.split(/\n+/))})).catch(()=>{});
 $("dyF").onchange=async e=>{const f=e.target.files[0];if(!f)return;let txt;try{txt=await readChat(f)}catch(er){toast(t("dy_bad"));return}chooseMe(parseChat(txt))};
 $("dyGo").onclick=()=>{const v=$("dyT").value.trim();if(v.length<20)return toast(t("dy_short"));const p=parseChat(v);p.length>3?chooseMe(p):analyse(v.split(/\n+/))};
 function chooseMe(msgs){if(!msgs.length)return toast(t("dy_bad"));const c={};msgs.forEach(m=>c[m.who]=(c[m.who]||0)+1);const ws=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,8);
  if(ws.length===1)return analyse(msgs.map(m=>m.t));
  $("dyS").innerHTML=`<div class="card"><b>${esc(t("dy_who"))}</b><div class="dywho">${ws.map(w=>`<button class="btn" data-w="${esc(w)}">${esc(w)} <small class="muted">· ${c[w]}</small></button>`).join("")}</div></div>`;$("dyS").scrollIntoView({behavior:"smooth"});
  $("dyS").querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>analyse(msgs.filter(m=>m.who===b.dataset.w).map(m=>m.t)))}
 async function analyse(lines){if(!navigator.onLine)return toast("📴 "+t("off_short"));lines=lines.slice(-300);let txt=lines.join("\n");if(txt.length>9000)txt=txt.slice(-9000);
  $("dyS").innerHTML=`<div class="card" style="text-align:center"><div class="spin"></div><b>${esc(t("dy_wait"))}</b></div>`;$("dyS").scrollIntoView({behavior:"smooth"});
  const lang=EN()?"English":"French";
  try{const r=await T$.ai([{role:"user",parts:[{text:`These are chat messages written by ONE person in their daily life (any language, informal, typos). Find the 40 most useful everyday expressions THIS person really uses (greetings, questions, feelings, plans, work, family, food, time...). Rewrite each as a short clean sentence in ${lang}, then translate it into Modern Standard Arabic with FULL harakat, plus a simple Latin transliteration. Never include names, phone numbers, addresses or private details: replace them with neutral words. Group with a short category in ${lang}. Return JSON {"items":[{"fr":"","ar":"","tr":"","cat":""}]}, most frequent first.\n\nMESSAGES:\n${txt}`}]}],true,null,4000);
   const items=(r.items||[]).filter(x=>x&&x.ar&&x.fr).slice(0,40).map(x=>({ar:x.ar,tr:x.tr||"",fr:x.fr,en:x.fr,cat:x.cat||""}));if(!items.length)throw 0;
   const d={items,date:Date.now(),n:lines.length};T$.store.set("daily",d);addXP(10);dailyShow(d,top)}
  catch(e){$("dyS").innerHTML=`<div class="card"><b>😕 ${esc(t("dy_fail"))}</b></div>`}}}
function dailyShow(d,top){reset();const cats=[...new Set(d.items.map(x=>x.cat))];
 screen(`${top}<div class="card"><b>✨ ${esc(t("dy_res",{n:d.items.length}))}</b><div class="dybtn"><button class="btn main" id="dyPlay">▶ ${esc(t("dy_play"))}</button><button class="btn" id="dyAll">★ ${esc(t("dy_save"))}</button><button class="btn" id="dyPdf">📄 ${esc(t("dy_pdf"))}</button></div></div>
 ${cats.map(c=>`<div class="card"><b>${esc(c)}</b>${d.items.filter(x=>x.cat===c).map(x=>`<button class="dyrow" data-a="${esc(x.ar)}"><span class="ar">${esc(x.ar)}</span><small>${esc(x.tr)}</small><span>${esc(x.fr)}</span></button>`).join("")}</div>`).join("")}
 <button class="lk" id="dyNew" style="background:none;border:0;color:var(--blue);font:inherit;font-weight:700;padding:10px">↻ ${esc(t("dy_new"))}</button>`,null);
 $("back").onclick=home;app.querySelectorAll(".dyrow").forEach(b=>b.onclick=()=>T$.say(b.dataset.a).catch(()=>{}));
 $("dyAll").onclick=()=>{d.items.forEach(x=>addWord(x,true));toast("★ "+t("dy_saved",{n:d.items.length}))};
 $("dyNew").onclick=()=>{T$.store.set("daily",null);daily()};
 const play=()=>{reset();screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">💬 ${esc(t("tool_daily"))}</h1></div></header><div id="pane" class="panel"></div>`,null);$("back").onclick=daily;
  quiz({id:"daily",free:true,again:play,items:[...d.items].sort(()=>Math.random()-.5).slice(0,12)},()=>daily())};$("dyPlay").onclick=play;
 $("dyPdf").onclick=()=>{const w=window.open("","_blank");if(!w)return toast(t("dy_pop"));
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(t("tool_daily"))} — Talaqqi</title><style>body{font-family:system-ui,sans-serif;margin:28px;color:#13213b}h1{color:#1F4FA8;margin:0}h2{color:#1F4FA8;border-bottom:2px solid #F4C55A;padding-bottom:4px;margin-top:22px}table{width:100%;border-collapse:collapse}td{padding:8px 6px;border-bottom:1px solid #e3e8f0;vertical-align:top}.ar{font-size:22px;text-align:right;direction:rtl;width:40%}.tr{color:#5a6b85;font-style:italic}p{color:#5a6b85}</style></head><body><h1>Talaqqi · ${esc(t("tool_daily"))}</h1><p>${esc(t("dy_pdfp"))}</p>${cats.map(c=>`<h2>${esc(c)}</h2><table>${d.items.filter(x=>x.cat===c).map(x=>`<tr><td>${esc(x.fr)}</td><td class="tr">${esc(x.tr)}</td><td class="ar">${esc(x.ar)}</td></tr>`).join("")}</table>`).join("")}</body></html>`);w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},400)}}

/* ===== Les 300 mots du Coran : 300 formes qui font 52 % du texte coranique ===== */
let QW=null;const qwLoad=()=>QW?Promise.resolve(QW):fetch("quran-words.json").then(r=>r.json()).then(a=>(QW=a.map(([ar,fr,n],i)=>({i,ar:ar.replace(/[ۖ-ۭ]/g,""),fr,en:fr,tr:"",n}))));
const qwKnown=()=>T$.store.get("qwk",{});const QW_TOTAL=77433;
function motsBar(k){return`<div class="seg" style="margin-bottom:6px;display:grid;grid-template-columns:repeat(3,1fr)">${[["w","mots_w"],["s","mots_s"],["p","mots_p"]].map(x=>`<button data-mots="${x[0]}" aria-pressed="${x[0]===k}">${esc(t(x[1]))}${x[0]!=="w"&&!isPrem()?" 🔒":""}</button>`).join("")}</div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mots]");if(!b||b.getAttribute("aria-pressed")==="true")return;const k=b.dataset.mots;k==="w"?dictionary():gate(isPrem,k==="s"?translator:scan)()});
function feedbackScreen(){reset();let kind="sug",rate=0;const K=["sug","bug","love"];
 screen(`<header class="top"><button class="lchip" id="fbB" aria-label="${esc(t("back"))}" style="font-size:24px;min-width:48px;justify-content:center">‹</button><h1 class="h2 grow">${esc(t("fb_t"))}</h1></header>
 <p class="muted">${esc(t("fb_p"))}</p><div class="seg" style="display:grid;grid-template-columns:repeat(3,1fr)">${t("fb_k").map((x,i)=>`<button data-fk="${K[i]}" aria-pressed="${i===0}">${esc(x)}</button>`).join("")}</div>
 <div id="fbR" style="display:flex;gap:6px;justify-content:center;font-size:34px">${[1,2,3,4,5].map(n=>`<button data-fr="${n}" style="background:none;border:0;cursor:pointer;color:var(--dim);font-size:34px" aria-label="${n}">★</button>`).join("")}</div>
 <textarea id="fbT" class="txt" rows="6" maxlength="1500" placeholder="${esc(t("fb_ph"))}" style="min-height:150px"></textarea><button class="btn main" id="fbS">${esc(t("fb_send"))}</button>`,"user");
 $("fbB").onclick=()=>{PFV=0;profile()};
 app.querySelectorAll("[data-fk]").forEach(b=>b.onclick=()=>{kind=b.dataset.fk;app.querySelectorAll("[data-fk]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
 app.querySelectorAll("[data-fr]").forEach(b=>b.onclick=()=>{rate=+b.dataset.fr;app.querySelectorAll("[data-fr]").forEach(x=>x.style.color=+x.dataset.fr<=rate?"#F5B301":"var(--dim)")});
 $("fbS").onclick=async()=>{const text=$("fbT").value.trim();if(text.length<3)return toast(t("fb_short"));$("fbS").disabled=true;
  try{const r=await fetch(window.TALAQQI_PROXY.replace(/\/$/,"")+"/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,rating:rate,text,name:P.name||"",lang:P.lang||"fr",lvl:(curLevel()||{}).id||"",prem:isPrem(),ver:"v"+(navigator.serviceWorker&&navigator.serviceWorker.controller?"sw":"web")})});if(!r.ok)throw 0;toast(t("fb_ok"));confetti();PFV=0;profile()}
  catch(e){$("fbS").disabled=false;toast(t("ch_err"))}}}
function coran(){reset();screen(`<header class="top"><button class="lchip" id="corB" aria-label="${esc(t("back"))}" style="font-size:24px;min-width:48px;justify-content:center">‹</button><div class="grow"><h1 class="h2">${esc(t("cor_t"))}</h1><p class="muted">${esc(t("cor_p"))}</p></div></header>
 <a class="card qxcard" href="../priere/" style="text-decoration:none;color:inherit"><img src="img/w/quran.webp" alt="" width="64" height="64"><span class="grow"><b>${esc(t("cor_rec"))}</b><span class="muted">${esc(t("cor_rec_p"))}</span></span><span class="qxgo">▶</span></a>
 <button class="card qxcard" id="corQw"><img src="img/w/qw300.webp" alt="" width="64" height="64"><span class="grow"><b>${esc(t("qw_t"))}</b><span class="muted">${esc(t("qw_tool"))}</span></span><span class="qxgo">▶</span></button>`,"home");
 $("corB").onclick=home;$("corQw").onclick=qwords;
 // vitesse : on prépare en arrière-plan le texte du Coran et les 300 mots, pour que tout s'ouvre instantanément
 setTimeout(async()=>{try{qwLoad()}catch(e){}try{const url=new URL("../priere/quran.json",location.href).href,c=await caches.open("talaqqi-quran");if(!(await c.match(url))){const r=await fetch(url);if(r.ok)await c.put(url,r)}}catch(e){}},400)}
async function qwords(){reset();let W;try{W=await qwLoad()}catch(e){return toast("📴 "+t("off_short"))}
 const k=qwKnown(),kn=W.filter(w=>k[w.i]),pct=Math.round(kn.reduce((s,w)=>s+w.n,0)/QW_TOTAL*1000)/10;const packs=Math.ceil(W.length/20);
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">📖 ${esc(t("qw_t"))}</h1><p class="muted">${esc(t("qw_p"))}</p></div></header>
 <div class="card qwhero"><div class="qwbig">${pct} %</div><b>${esc(t("qw_now",{n:kn.length}))}</b><div class="bar"><i style="width:${Math.min(100,pct/51.9*100)}%"></i></div><span class="muted">${esc(t("qw_goal"))}</span></div>
 <div class="qwgrid">${Array.from({length:packs},(_,p)=>{const ws=W.slice(p*20,p*20+20),d=ws.filter(w=>k[w.i]).length;return`<button class="card qwp${d===ws.length?" ok":""}" data-p="${p}"><b>${p+1}</b><span class="ar">${esc(ws.slice(0,3).map(w=>w.ar).join(" · "))}</span><small>${d===ws.length?"✓ ":""}${d}/${ws.length}</small></button>`}).join("")}</div>`,null);
 $("back").onclick=home;app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>qwPack(+b.dataset.p))}
function qwPack(p){reset();const ws=QW.slice(p*20,p*20+20);
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">📖 ${esc(t("qw_pack",{n:p+1}))}</h1><p class="muted">${esc(t("qw_tap"))}</p></div></header>
 <button class="btn main" id="qwPlay">▶ ${esc(t("qw_play"))}</button>
 <div class="card">${ws.map(w=>`<button class="dyrow" data-a="${esc(w.ar)}"><span class="ar" style="font-size:26px">${esc(w.ar)}</span><span><b>${esc(w.fr)}</b> <small class="muted">· ${esc(t("qw_times",{n:w.n}))}</small></span></button>`).join("")}</div>`,null);
 $("back").onclick=qwords;app.querySelectorAll(".dyrow").forEach(b=>b.onclick=()=>T$.say(b.dataset.a).catch(()=>{}));
 const play=()=>{reset();screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">📖 ${esc(t("qw_pack",{n:p+1}))}</h1></div></header><div id="pane" class="panel"></div>`,null);$("back").onclick=()=>qwPack(p);
  quiz({id:"qw",free:true,again:play,items:ws,onOk:()=>{const k=qwKnown();ws.forEach(w=>k[w.i]=1);T$.store.set("qwk",k)}},()=>qwords())};$("qwPlay").onclick=play}

/* ===== Appel vocal avec Ustādh : on parle, il répond à voix haute ===== */
function callUstadh(){if(!navigator.onLine)return offlineScreen(t("call_t"));if(!T$.mic)return toast(t("call_nomic"));reset();
 let on=false,hist=[],lang="ar-SA",turns=0;
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">📞 ${esc(t("call_t"))}</h1><p class="muted">${esc(t("call_p"))}</p></div></header>
 <div class="callbox"><div class="callav"><img id="cImg" src="img/c/t-idle.webp" alt=""></div><b id="cSt" class="callst">${esc(t("call_ready"))}</b>
 <div id="cAr" class="ar callar"></div><div id="cFr" class="muted callfr"></div><div id="cFix" class="tip" hidden></div><div id="cMe" class="callme"></div>
 <div class="cseg" style="margin:6px 0"><button class="${lang==="ar-SA"?"on":""}" data-l="ar-SA">${esc(t("call_ar"))}</button><button data-l="fr-FR">${esc(t("call_fr"))}</button></div>
 <button class="callbtn" id="cGo">📞</button></div>`,null);
 const st=x=>$("cSt")&&($("cSt").textContent=x),img=f=>$("cImg")&&($("cImg").src="img/c/"+f+".webp");
 app.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{lang=b.dataset.l;app.querySelectorAll("[data-l]").forEach(z=>z.classList.toggle("on",z===b))});
 const stop=()=>{on=false;try{T$.mic.stop&&T$.mic.stop()}catch(e){}T$.stop&&T$.stop();if($("cGo")){$("cGo").textContent="📞";$("cGo").classList.remove("hang")}st(t("call_end"));img("t-idle")};
 $("back").onclick=()=>{stop();talkHome()};
 const sys=`You are Ustādh, a warm, patient teacher of Modern Standard Arabic, on a PHONE CALL with your student ${NM()||"the student"} (level ${P.level||"A1"}). Speak ONLY simple Modern Standard Arabic with FULL harakat, 1 or 2 very short sentences, then ask one simple question to keep the conversation going. Adapt to the level. If the student made a mistake, first repeat the correct sentence naturally. If the student speaks French, answer in easy Arabic and encourage them to try in Arabic. Never discuss anything un-Islamic. Return JSON {"ar":"your Arabic reply","fr":"its French translation","fix":"one short French correction of the student's last sentence, or empty"}.`;
 async function say(r){if(!on)return;img("t-talk");st(t("call_talk"));$("cAr").textContent=r.ar;$("cFr").textContent=r.fr||"";const fx=$("cFix");if(r.fix){fx.hidden=false;fx.textContent="💡 "+r.fix}else fx.hidden=true;
  try{await T$.say(r.ar)}catch(e){}img("t-idle")}
 function listen(){if(!on)return Promise.resolve(null);st(t("call_listen"));
  return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;res((v||"").trim())};
   T$.mic.on(p=>{if($("cMe"))$("cMe").textContent="🎙️ "+p},f=>fin(f),()=>{},er=>{if(er==="network")st(t("call_err"))});
   T$.mic.start({lang,wait:10000,after:1400}).catch(er=>{toast(er==="not_granted"?t("call_perm"):t("call_nomic"));fin("");stop()})})}
 async function loop(){let silent=0;
  while(on){const me=await listen();if(!on)break;if(!me){if(++silent>=2){st(t("call_silent"));stop();break}continue}silent=0;$("cMe").textContent="🗣️ "+me;
   hist.push({role:"user",parts:[{text:me}]});st(t("call_think"));
   try{let h=hist.slice(-12);while(h.length&&h[0].role!=="user")h=h.slice(1);const r=await T$.ai(h,true,sys,350);if(!r||!r.ar)throw 0;hist.push({role:"model",parts:[{text:r.ar}]});turns++;if(turns%3===0)addXP(5);await say(r)}
   catch(e){st(t("call_err"));await new Promise(r=>setTimeout(r,1200))}}}
 $("cGo").onclick=async()=>{if(on)return stop();on=true;T$.unlock&&T$.unlock();$("cGo").textContent="🔴";$("cGo").classList.add("hang");
  const nm=await nameAr().catch(()=>"");const g={ar:`أَهْلًا وَسَهْلًا${nm?" يَا "+nm:""}! كَيْفَ حَالُكَ الْيَوْمَ؟`,fr:t("call_hello")};hist=[{role:"user",parts:[{text:"(appel : l'élève décroche)"}]},{role:"model",parts:[{text:g.ar}]}];await say(g);loop()}}

/* ===== Mode Ramadan ===== */
const RAMADAN=[["2027-02-08","2027-03-09"],["2028-01-28","2028-02-26"],["2029-01-16","2029-02-14"]]; // dates estimées (selon l'observation du croissant)
const ramNow=()=>{const n=Date.now();for(const [a,b] of RAMADAN){const s=new Date(a+"T00:00:00"),e=new Date(b+"T23:59:59");if(n<=e)return{s,e,in:n>=s,day:Math.floor((n-s)/864e5)+1,left:Math.ceil((s-n)/864e5)}}return null};
const RAM_W=[["رَمَضَانُ","Ramadan"],["صَوْمٌ","le jeûne"],["صَائِمٌ","celui qui jeûne"],["سُحُورٌ","le repas avant l'aube"],["إِفْطَارٌ","la rupture du jeûne"],["تَمْرٌ","des dattes"],["مَاءٌ","de l'eau"],["هِلَالٌ","le croissant de lune"],["تَرَاوِيحُ","les prières de Tarawih"],["لَيْلَةُ الْقَدْرِ","la Nuit du Destin"],["اِعْتِكَافٌ","la retraite à la mosquée"],["زَكَاةُ الْفِطْرِ","l'aumône de fin du jeûne"],["صَدَقَةٌ","l'aumône"],["عِيدُ الْفِطْرِ","la fête de fin du Ramadan"],["دُعَاءٌ","l'invocation"],["الْمَغْرِبُ","le coucher du soleil"],["الْفَجْرُ","l'aube"],["أَذَانٌ","l'appel à la prière"],["مَغْفِرَةٌ","le pardon"],["صَبْرٌ","la patience"],["جُوعٌ","la faim"],["عَطَشٌ","la soif"],["رَمَضَانُ مُبَارَكٌ","Ramadan béni"],["أَنَا صَائِمٌ","Je jeûne"],["تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ","Qu'Allah l'accepte de nous et de vous"],["عِيدٌ مُبَارَكٌ","Bonne fête (Aïd béni)"]];
const RAM_D=[["ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ","La soif est partie, les veines sont humectées et la récompense est assurée, si Allah le veut.","Au moment de rompre le jeûne · Abū Dāwūd"],["اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي","Ô Allah, Tu es Celui qui pardonne, Tu aimes le pardon, alors pardonne-moi.","Pendant la Nuit du Destin · at-Tirmidhī"],["اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ","Ô Allah, fais-le apparaître sur nous avec bonheur et foi, paix et islam. Mon Seigneur et ton Seigneur est Allah.","En voyant le croissant · at-Tirmidhī"]];
function sunsetAt(lat,lon,date){const r=Math.PI/180,jd=date/864e5+2440587.5,n=Math.round(jd-2451545-0.0008-lon/360),Js=n-lon/360,M=(357.5291+0.98560028*Js)%360,C=1.9148*Math.sin(M*r)+0.02*Math.sin(2*M*r)+0.0003*Math.sin(3*M*r),L=(M+C+282.9372)%360,Jt=2451545+Js+0.0053*Math.sin(M*r)-0.0069*Math.sin(2*L*r),dec=Math.asin(Math.sin(L*r)*Math.sin(23.44*r)),w=Math.acos((Math.sin(-0.833*r)-Math.sin(lat*r)*Math.sin(dec))/(Math.cos(lat*r)*Math.cos(dec)));return new Date((Jt+w/(2*Math.PI)-2440587.5)*864e5)}
function nextIftar(){if(P.lat==null)return null;let s=sunsetAt(P.lat,P.lon,Date.now());if(s<Date.now())s=sunsetAt(P.lat,P.lon,Date.now()+864e5);return s}
function ramadan(){reset();const R=ramNow(),di=R&&R.in?(R.day-1):Math.floor(Date.now()/864e5),wd=RAM_W[di%RAM_W.length],du=RAM_D[di%RAM_D.length];
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">🌙 ${esc(t("ram_t"))}</h1><p class="muted">${esc(t("ram_p"))}</p></div></header>
 <div class="card ramhero"><div class="ramk">${R?(R.in?esc(t("ram_day",{n:R.day})):esc(t("ram_in",{n:R.left}))):"🌙"}</div><span>${R?esc(t("ram_dates",{a:R.s.toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})})):""}</span>
 <div id="ramIf"></div></div>
 <div class="card"><b>⭐ ${esc(t("ram_today"))}</b><button class="dyrow" data-a="${esc(wd[0])}"><span class="ar" style="font-size:28px">${esc(wd[0])}</span><span>${esc(wd[1])}</span></button><button class="dyrow" data-a="${esc(du[0])}"><span class="ar" style="font-size:22px">${esc(du[0])}</span><span>${esc(du[1])}</span><small class="muted">${esc(du[2])}</small></button></div>
 <button class="btn main" id="ramPlay">▶ ${esc(t("ram_play"))}</button>
 <div class="card"><b>🤲 ${esc(t("ram_duas"))}</b>${RAM_D.map(d=>`<button class="dyrow" data-a="${esc(d[0])}"><span class="ar" style="font-size:22px">${esc(d[0])}</span><span>${esc(d[1])}</span><small class="muted">${esc(d[2])}</small></button>`).join("")}</div>
 <div class="card"><b>📚 ${esc(t("ram_words"))}</b>${RAM_W.map(w=>`<button class="dyrow" data-a="${esc(w[0])}"><span class="ar" style="font-size:24px">${esc(w[0])}</span><span>${esc(w[1])}</span></button>`).join("")}</div>`,null);
 $("back").onclick=home;app.querySelectorAll(".dyrow").forEach(b=>b.onclick=()=>T$.say(b.dataset.a).catch(()=>{}));
 const iftar=()=>{const el=$("ramIf");if(!el)return;const s=nextIftar();
  if(!s){el.innerHTML=`<button class="btn" id="ramLoc">📍 ${esc(t("ram_loc"))}</button>`;$("ramLoc").onclick=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{P.lat=Math.round(p.coords.latitude*100)/100;P.lon=Math.round(p.coords.longitude*100)/100;saveP();iftar()},()=>toast(t("ram_noloc")),{timeout:10000}):toast(t("ram_noloc"));return}
  if(!(R&&R.in)){el.innerHTML=`<div class="ramif"><span>${esc(t("ram_sun",{h:s.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}))}</span><small class="muted">${esc(t("ram_later"))}</small></div>`;return}
  const tick=()=>{if(!$("ramIf"))return clearInterval(iv);const ms=s-Date.now();if(ms<=0){clearInterval(iv);return iftar()}const h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4),sec=Math.floor(ms%6e4/1e3);
   el.innerHTML=`<div class="ramif"><span>${esc(t("ram_iftar",{h:s.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}))}</span><b>${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}</b><small class="muted">${esc(t("ram_approx"))}</small></div>`};const iv=setInterval(tick,1000);tick()};iftar();
 const play=()=>{reset();screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">🌙 ${esc(t("ram_t"))}</h1></div></header><div id="pane" class="panel"></div>`,null);$("back").onclick=ramadan;
  quiz({id:"ram",free:true,again:play,items:[...RAM_W].sort(()=>Math.random()-.5).slice(0,12).map(w=>({ar:w[0],fr:w[1],en:w[1],tr:""}))},()=>ramadan())};$("ramPlay").onclick=play}

/* ===== Rappel du soir : 3 mots à revoir, gardés pour la notification ===== */
function saveRem(){try{const d=Object.values(deck());let w=d.filter(x=>x.due<=Date.now()+18*36e5).sort((a,b)=>a.due-b.due);if(w.length<3)w=w.concat(d.sort((a,b)=>(b.added||0)-(a.added||0)).filter(x=>!w.includes(x)));
 const words=w.slice(0,3).map(x=>x.ar+" ("+(EN()?x.en||x.fr:x.fr)+")");caches.open("talaqqi-rem").then(c=>c.put("w",new Response(JSON.stringify({words,lang:EN()?"en":"fr"})))).catch(()=>{})}catch(e){}}

/* ===== Leçon du jour : 5 minutes prêtes chaque jour (révisions + 1 mot du Coran + mots de la leçon en cours) ===== */
const mixDone=()=>T$.store.get("mixDay","")===today();
async function dailyMix(){const due=Object.values(deck()).filter(x=>x.due<=Date.now()).sort((a,b)=>a.due-b.due).slice(0,4);
 let qw=[];try{const W=await qwLoad(),k=qwKnown();qw=W.filter(w=>!k[w.i]).slice(0,2)}catch(e){}
 const n=nextStep(),cu=n.u||units[0];const pool=[...cu.items.filter(x=>x.ar&&tx(x))].sort((a,b)=>(imgw(b)?1:0)-(imgw(a)?1:0));
 const items=[...due,...qw,...pool].filter((x,i,a)=>x&&x.ar&&a.findIndex(y=>y.ar===x.ar)===i).slice(0,10);
 if(items.length<4)return express();
 reset();screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">☀️ ${esc(t("mix_t"))}</h1><p class="muted">${esc(t("mix_p",{n:items.length}))}</p></div></header><div id="pane" class="panel"></div>`,null);
 $("back").onclick=home;quiz({id:"mix",free:true,again:dailyMix,items,onOk:()=>{T$.store.set("mixDay",today());addXP(10)}},()=>home())}

/* ===== Parrainage : invite tes amis, gagne des jours Premium ===== */
const refCode=()=>lgMe().id.slice(0,8);
(()=>{try{const q=new URLSearchParams(location.search),r=(q.get("ref")||q.get("ami")||"").toLowerCase();if(/^[0-9a-f]{8}$/.test(r)&&!P.refBy&&r!==refCode()){P.refBy=r;T$.store.set("profile",P)}}catch(e){}})();
function refPing(ev){try{if(!P.refBy||!window.TALAQQI_PROXY||(ev==="active"&&P.refAct)||(ev==="join"&&P.refJoin))return;
 fetch(window.TALAQQI_PROXY.replace(/\/$/,"")+"/ref",{method:"POST",body:JSON.stringify({by:P.refBy,me:lgMe().id,ev})}).then(r=>{if(r.ok){if(ev==="active")P.refAct=1;else P.refJoin=1;saveP()}}).catch(()=>{})}catch(e){}}
const REF_DAYS=n=>n*7+(n>=3?30:0); // 7 jours par ami actif, +1 mois au 3e ami
async function invite(){reset();const link=location.origin+location.pathname+"?ref="+refCode();
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">🎁 ${esc(t("rf_t"))}</h1><p class="muted">${esc(t("rf_p"))}</p></div></header>
 <div class="card rfhero"><div style="font-size:46px">🎁</div><b class="h2">${esc(t("rf_rule"))}</b><span>${esc(t("rf_bonus"))}</span></div>
 <div class="rfstats"><div class="card"><b id="rfJ">–</b><span class="muted">${esc(t("rf_joined"))}</span></div><div class="card"><b id="rfA">–</b><span class="muted">${esc(t("rf_active"))}</span></div><div class="card"><b id="rfD">${P.refDays||0}</b><span class="muted">${esc(t("rf_days"))}</span></div></div>
 <button class="btn main" id="rfShare">📲 ${esc(t("rf_share"))}</button><div class="card"><span class="muted">${esc(t("rf_code"))}</span><b style="font-size:22px;letter-spacing:2px">${refCode()}</b></div>
 <div class="card"><b>${esc(t("rf_how"))}</b><ol class="dyol"><li>${esc(t("rf_s1"))}</li><li>${esc(t("rf_s2"))}</li><li>${esc(t("rf_s3"))}</li></ol></div>
 <div class="card"><b>💰 ${esc(t("rf_cash_t"))}</b><span class="muted">${esc(t("rf_cash"))}</span></div>`,null);
 $("back").onclick=home;$("rfShare").onclick=async()=>{const txt=t("rf_txt",{n:NM()||""});try{if(navigator.share)await navigator.share({title:"Talaqqi",text:txt,url:link});else{await navigator.clipboard.writeText(txt+" "+link);toast(t("lg_copied"))}}catch(x){}};
 if(!window.TALAQQI_PROXY||!navigator.onLine)return;
 try{const r=await(await fetch(window.TALAQQI_PROXY.replace(/\/$/,"")+"/ref?c="+refCode())).json();if(!$("rfJ"))return;$("rfJ").textContent=r.joined||0;$("rfA").textContent=r.active||0;
  const want=REF_DAYS(r.active||0),got=P.refDays||0;if(want>got){P.premUntil=Math.max(Date.now(),P.premUntil||0)+(want-got)*864e5;P.refDays=want;saveP();$("rfD").textContent=want;confetti();toast(t("rf_won",{d:want-got}))}}catch(e){}}

/* ===== Plan du jour : 3 étapes dans l'ordre, l'étape à faire maintenant est mise en avant ===== */
function planCard(){const n=nextStep(),steps=[
  ["mixGo","☀️",t("mix_t"),t("pl_mix"),mixDone()],
  ["planL","📘",n.kind==="exam"?t("pl_exam"):t("pl_lesson",{u:n.u?uT(n.u):""}),t("pl_lesson_p"),T$.store.get("lessonDay","")===today()],
  ["qxGo","⚡",t("qx_t"),t("pl_qx"),T$.store.get("qxDay","")===today()]];
 const cur=steps.findIndex(x=>!x[4]),all=cur<0;
 return`<div class="card plan"><div class="planh"><b>${esc(all?t("pl_done"):t("pl_t"))}</b><span class="muted">${steps.filter(x=>x[4]).length}/3</span></div>
 ${steps.map((x,i)=>`<button class="plrow${x[4]?" ok":""}${i===cur?" now":""}" id="${x[0]}"><span class="pln">${x[4]?"✓":i+1}</span><span class="grow"><b>${x[1]} ${esc(x[2])}</b><span class="muted">${esc(i===cur?"👉 "+t("pl_now"):x[3])}</span></span>${i===cur?`<span class="qxgo">▶</span>`:""}</button>`).join("")}</div>`}

function stories(){reset();const X=window.TALAQQI_EXTRAS,done=T$.store.get("stories",{});
 let h=`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("story_t"))}</h1></header><p class="muted">${esc(t("story_p"))}</p><p class="muted"><b>${Object.keys(done).length} / ${X.stories.length}</b> ${esc(t("story_done_n"))}</p>`;
 LVL_ORDER.forEach((lv,li)=>{const list=X.stories.filter(x=>x.level===lv);if(!list.length)return;const l=LV[li];const open=levelOpen(l);
  h+=`<h2 class="h2">${esc(lvN(l))}${open?"":" · 🔒"}</h2><div class="lvl">${list.map(st=>{const lock=!open?"🔒":(!isPrem()&&!storyFree(st,X))?"🔒 Premium":"";return`<button class="unit${done[st.id]?" done":""}${lock?" locked":""}" data-s="${st.id}">${storyImg(st)?`<span class="scov"><img src="${storyImg(st)}" alt="" loading="lazy">${done[st.id]?"<i>✓</i>":""}</span>`:`<span class="num">${done[st.id]?"✓":I.story}</span>`}<span><b>${esc(EN()?st.titleEn:st.title)}</b><span class="ar">${esc(st.lines[0].ar)}</span></span><span class="lv">${lock||st.level}</span></button>`}).join("")}</div>`});
 screen(h,null);$("back").onclick=home;
 app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{const st=X.stories.find(x=>x.id===b.dataset.s);if(!storyOpen(st)){toast(t("story_lock"));return}if(!isPrem()&&!storyFree(st,X))return paywallScreen();story(st)})}
function story(st){reset();const K=window.FILMKIT,X=window.TALAQQI_EXTRAS;let run=0,showT=false;const gl=w=>{const n=T$.norm(w);return st.words.find(x=>T$.norm(x.ar)===n||T$.norm(x.ar).replace(/^ال/,"")===n.replace(/^ال/,""))};
 const shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"><h1 class="h2">${esc(EN()?st.titleEn:st.title)}</h1><p class="muted">${esc(lvN(LV[LVL_ORDER.indexOf(st.level)]||LV[0]))}</p></div></header>
 ${storyImg(st)?`<div class="shero"><img src="${storyImg(st)}" alt=""></div>`:`<div class="film" style="aspect-ratio:16/6"><svg class="bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${K.S[st.scene]||K.S.mosquee}</svg></div>`}
 <div class="row"><button class="btn main" id="all">${esc(t("story_all"))}</button><button class="btn" id="tgl">${esc(t("story_tr"))}</button></div><p class="muted" style="font-size:13px">${esc(t("story_tap"))}</p>
 <div class="lines">${st.lines.map((l,k)=>`<div class="line sline" data-k="${k}"><button class="n sp" data-k="${k}" aria-label="${esc(t("listen"))}">▶ ${k+1}</button><span><span class="x ar">${arT(l.ar).split(" ").map((w,j)=>`<span class="w" data-w="${esc(l.ar.split(" ")[j]||w)}">${esc(w)}</span>`).join(" ")}</span><span class="y" hidden>${esc(l.tr)}<br><b style="color:var(--ink);font-size:14px">${esc(EN()?l.en:l.fr)}</b></span></span></div>`).join("")}</div>
 <div class="card" id="gloss" hidden></div>
 <h2 class="h2">${esc(t("story_words"))}</h2><div class="wlist">${st.words.map((w,k)=>{const rr=w.root&&X.roots.find(r=>r.r===w.root);return`<div class="wrow"><span><span class="a ar">${esc(w.ar)}</span><small>${esc(w.tr)} · ${esc(EN()?w.en:w.fr)}</small>${rr?`<button class="rootlink" data-r="${esc(w.root)}">${esc(t("root_of"))} <span class="ar">${esc(w.root)}</span></button>`:""}</span><button data-p="${k}">${esc(t("listen"))}</button><button data-sw="${k}">${esc(t("save_word"))}</button></div>`}).join("")}</div>
 <h2 class="h2">${esc(t("story_q"))}</h2><div id="qz"></div><p class="heard" id="sd"></p>`,null);
 $("back").onclick=stories;const lines=[...app.querySelectorAll(".sline")];
 const mark=k=>lines.forEach((e,j)=>{e.classList.toggle("now",j===k);if(j===k)e.querySelector(".y").hidden=false});
 app.querySelectorAll(".sp").forEach(b=>b.onclick=()=>{run++;const k=+b.dataset.k;mark(k);T$.say(st.lines[k].ar).catch(()=>{})});
 app.querySelectorAll(".w").forEach(sp=>sp.onclick=e=>{e.stopPropagation();const w=sp.dataset.w.replace(/[.،,!؟?:«»]/g,"");T$.say(w,true).catch(()=>{});const g=gl(w);const box=$("gloss");box.hidden=false;box.innerHTML=`<span class="ar" style="font-size:26px">${esc(w)}</span>${g?`<span>${esc(g.tr)} · <b>${esc(EN()?g.en:g.fr)}</b></span>`:`<span class="muted">${esc(t("story_noglo"))}</span>`}`;app.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on"));sp.classList.add("on")});
 $("tgl").onclick=()=>{showT=!showT;lines.forEach(e=>e.querySelector(".y").hidden=!showT)};
 app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>T$.say(st.words[+b.dataset.p].ar).catch(()=>{}));
 app.querySelectorAll("[data-sw]").forEach(b=>b.onclick=()=>{addWord(st.words[+b.dataset.sw],true);b.textContent="★"});
 app.querySelectorAll(".rootlink").forEach(b=>b.onclick=()=>root(X.roots.find(r=>r.r===b.dataset.r),()=>story(st)));
 const finish=()=>{const d=T$.store.get("stories",{});if(!d[st.id]){d[st.id]=Date.now();T$.store.set("stories",d);addXP(10);st.words.forEach(w=>addWord(w));logH("story",st.id);$("sd").textContent=t("story_done")}};
 // questions de compréhension, puis exercice de mémorisation (remettre une phrase dans l'ordre)
 const qs=(st.q||[]).map(q=>({q:q[0],o:shuffle(q[1].map((o,i)=>({o,ok:i===0})))}));let qi=0,good=0;
 const memo=st.lines.filter(l=>l.ar.split(" ").length>=3&&l.ar.split(" ").length<=8);const ml=memo.length?memo[Math.floor(Math.random()*memo.length)]:null;
 function showQ(){const box=$("qz");if(!box)return;if(qi<qs.length){const q=qs[qi];box.innerHTML=`<div class="card"><b>${qi+1}. ${esc(EN()?q.q[1]:q.q[0])}</b><div class="opts">${q.o.map((o,k)=>`<button class="opt" style="font-size:16px" data-k="${k}">${esc(EN()?o.o[1]:o.o[0])}</button>`).join("")}</div></div>`;
   box.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const o=q.o[+b.dataset.k];box.querySelectorAll(".opt").forEach(z=>{z.disabled=true;if(q.o[+z.dataset.k].ok)z.classList.add("ok")});if(!o.ok)b.classList.add("ko");else good++;setTimeout(()=>{qi++;showQ()},o.ok?700:1400)});return}
  if(ml&&qi===qs.length){const ws=ml.ar.split(" ");box.innerHTML=`<div class="card"><b>${esc(t("story_memo"))}</b><span class="muted">${esc(EN()?ml.en:ml.fr)}</span><div class="built ar" id="built"></div><div class="chips ar">${shuffle(ws.map((w,i)=>[w,i])).map(([w,i])=>`<button class="chipw" data-i="${i}">${esc(w)}</button>`).join("")}</div><div class="row"><button class="btn" id="undo">${esc(t("clear"))}</button><button class="btn main" id="okB">${esc(t("check"))}</button></div><p class="heard" id="mh"></p></div>`;
   const sel=[];const up=()=>{$("built").textContent=sel.map(i=>ws[i]).join(" ")};box.querySelectorAll(".chipw").forEach(b=>b.onclick=()=>{sel.push(+b.dataset.i);b.disabled=true;up()});$("undo").onclick=()=>{sel.length=0;box.querySelectorAll(".chipw").forEach(b=>b.disabled=false);up()};
   $("okB").onclick=()=>{const ok=T$.norm(sel.map(i=>ws[i]).join(" "))===T$.norm(ml.ar);$("mh").textContent=(ok?"✓ ":"✗ ")+ml.ar;if(ok)good++;T$.say(ml.ar).catch(()=>{});qi++;setTimeout(showQ,1600)};return}
  box.innerHTML=`<div class="card" style="text-align:center"><div class="score">${good} / ${qs.length+(ml?1:0)}</div><b>${esc(t("story_end"))}</b></div>`;finish()}
 showQ();
 $("all").onclick=async()=>{const r=++run;for(let k=0;k<st.lines.length;k++){if(r!==run)return;mark(k);try{await T$.say(st.lines[k].ar)}catch(e){await new Promise(z=>setTimeout(z,2000))}await new Promise(z=>setTimeout(z,600))}};
 cleanup=()=>{run++}}

/* ===================== RACINES ===================== */
function roots(){reset();const X=window.TALAQQI_EXTRAS;let q="",th="",favOnly=false;const fav=()=>T$.store.get("fav",{});
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("root_t"))}</h1></header><p class="muted">${esc(t("root_p"))}</p>
 <label for="rq" class="sr">${esc(t("root_search"))}</label><input id="rq" class="txt" placeholder="${esc(t("root_search"))}" autocomplete="off">
 <div class="themes"><button class="chipf" data-th="" aria-pressed="true">${esc(t("root_all"))}</button><button class="chipf" data-fav="1" aria-pressed="false">★ ${esc(t("root_fav"))}</button>${Object.entries(X.themes).map(([k,v])=>`<button class="chipf" data-th="${k}" aria-pressed="false">${esc(EN()?v[1]:v[0])}</button>`).join("")}</div>
 <div class="rootgrid" id="rg"></div><p class="muted" id="rn"></p>`,null);
 $("back").onclick=home;
 const paint=()=>{const f=fav();const n=T$.norm(q).replace(/\s/g,"");const list=X.roots.map((r,i)=>[r,i]).filter(([r])=>(!th||r.th===th)&&(!favOnly||f[r.r])&&(!n||T$.norm(r.r).replace(/\s/g,"").includes(n)||r.fr.toLowerCase().includes(q.toLowerCase())||r.en.toLowerCase().includes(q.toLowerCase())||r.w.some(w=>T$.norm(w[0]).includes(n)||w[2].toLowerCase().includes(q.toLowerCase())||w[3].toLowerCase().includes(q.toLowerCase()))));
  $("rg").innerHTML=list.map(([r,i])=>`<button class="rootc" data-i="${i}"><span class="ar">${esc(r.r)}</span><b>${esc(EN()?r.en:r.fr)}</b><small>${(i>=3&&!isPrem())?"🔒 Premium":r.w.length+" "+(EN()?"words":"mots")}${f[r.r]?" · ★":""}</small></button>`).join("");$("rn").textContent=list.length?"":t("root_none");
  app.querySelectorAll(".rootc").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;(i>=3&&!isPrem())?paywallScreen():root(X.roots[i])})};
 $("rq").oninput=()=>{q=$("rq").value.trim();paint()};
 app.querySelectorAll(".chipf").forEach(b=>b.onclick=()=>{if(b.dataset.fav){favOnly=!favOnly;b.setAttribute("aria-pressed",favOnly)}else{th=b.dataset.th;app.querySelectorAll(".chipf[data-th]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.th===th))}paint()});paint()}
function root(r,back){reset();const X=window.TALAQQI_EXTRAS;const f=T$.store.get("fav",{});const P2=w=>X.pos[w[5]]||["",""];
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2 grow">${esc(t("root_t"))}</h1><button class="star${f[r.r]?" on":""}" id="fav">${f[r.r]?"★":"☆"} ${esc(t("root_fav1"))}</button></header>
 <div class="hero">${geo}<span class="kicker">${esc(t("root_mean").toUpperCase())} · ${esc(EN()?r.en:r.fr)}</span><div class="ar" style="font-size:56px;line-height:1.3;text-align:center;letter-spacing:12px">${esc(r.r)}</div></div>
 <div class="row"><button class="btn main" id="ex">${esc(t("root_ex"))}</button><button class="btn" id="addAll">${esc(t("root_addall"))}</button></div>
 <div class="wlist">${r.w.map((w,k)=>{const pt=X.patterns[w[4]];return`<div class="wcard"><div class="wtop"><span class="a ar">${esc(w[0])}</span><span class="grow"><b>${esc(EN()?w[3]:w[2])}</b><small>${esc(w[1])} · ${esc(EN()?P2(w)[1]:P2(w)[0])}</small></span><button class="say" data-p="${k}" aria-label="${esc(t("listen"))}">▶</button></div>${pt?`<small class="pt">${esc(t("pattern"))} <span class="ar">${esc(w[4])}</span> : ${esc(EN()?pt[1]:pt[0])}</small>`:""}${w[6]?`<div class="ex"><button class="say" data-e="${k}" aria-label="${esc(t("listen"))}">▶</button><span><span class="ar">${esc(arT(w[6]))}</span><small>${esc(EN()?w[8]:w[7])}</small></span></div>`:""}</div>`}).join("")}</div><div id="rx"></div>`,null);
 $("back").onclick=back||roots;
 $("fav").onclick=()=>{const ff=T$.store.get("fav",{});if(ff[r.r])delete ff[r.r];else ff[r.r]=Date.now();T$.store.set("fav",ff);root(r,back)};
 app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>T$.say(r.w[+b.dataset.p][0]).catch(()=>{}));
 app.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>T$.say(r.w[+b.dataset.e][6]).catch(()=>{}));
 $("addAll").onclick=()=>{r.w.forEach(w=>addWord({ar:w[0],tr:w[1],fr:w[2],en:w[3]},true));$("addAll").textContent="✓ "+t("root_added")};
 $("ex").onclick=()=>{const shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);const others=X.roots.filter(x=>x!==r).flatMap(x=>x.w);const qs=shuffle(r.w).slice(0,5);let n=0,g=0;
  const sh=()=>{if(n>=qs.length){$("rx").innerHTML=`<div class="card" style="text-align:center"><div class="score">${g} / ${qs.length}</div><b>${esc(g===qs.length?t("q_score_ok"):t("root_retry"))}</b></div>`;addXP(g);$("rx").scrollIntoView({behavior:"smooth"});return}
   const w=qs[n];const kind=n%2;const opts=shuffle([w,...shuffle([...r.w.filter(x=>x!==w),...others]).slice(0,3)]);
   $("rx").innerHTML=`<div class="card"><b>${n+1}/${qs.length} · ${esc(kind?t("q_meaning",{t:EN()?w[3]:w[2]}):t("ex_read"))}</b>${kind?"":`<div class="ar" style="font-size:30px;text-align:center">${esc(w[0])}</div>`}<div class="opts">${opts.map((o,k)=>`<button class="opt${kind?" ar":""}" style="${kind?"":"font-size:16px"}" data-k="${k}">${esc(kind?o[0]:(EN()?o[3]:o[2]))}</button>`).join("")}</div></div>`;$("rx").scrollIntoView({behavior:"smooth",block:"center"});
   $("rx").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const ok=opts[+b.dataset.k]===w;$("rx").querySelectorAll(".opt").forEach(z=>{z.disabled=true;if(opts[+z.dataset.k]===w)z.classList.add("ok")});if(!ok){b.classList.add("ko");markErr({ar:w[0],tr:w[1],fr:w[2],en:w[3]})}else g++;setTimeout(()=>{n++;sh()},ok?600:1300)})};sh()}}

/* ===================== MAINS LIBRES ===================== */
function handsfree(u0){reset();let u=u0,run=0,on=false;
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><h1 class="h2">${esc(t("hf_t"))}</h1></header><p class="muted">${esc(t("hf_p"))}</p>
 <label class="muted" for="hfU">${esc(t("hf_unit"))}</label><select id="hfU" class="txt">${units.map(x=>`<option value="${x.id}" ${x===u?"selected":""}>${esc(lvS(x.level))} · ${esc(uT(x))}</option>`).join("")}</select>
 <div class="card flash" id="hfC"><div class="big ar" id="hfA">—</div><div class="muted" id="hfT"></div><b id="hfF" style="font-size:18px"></b></div>
 <div class="prog"><div class="bar"><i id="hfB" style="width:0%"></i></div></div>
 <label class="card autodl"><input type="checkbox" id="hfNext" checked><span><b>${esc(t("hf_next"))}</b><span class="muted">${esc(t("hf_next_p"))}</span></span></label>
 <button class="btn main hfbig" id="hfP">▶ ${esc(t("hf_play"))}</button>`,null);
 let wl=null;const stop=()=>{run++;on=false;T$.stop();try{wl&&wl.release()}catch(e){}wl=null;$("hfP")&&($("hfP").textContent="▶ "+t("hf_play"))};cleanup=stop;
 $("back").onclick=home;$("hfU").onchange=()=>{stop();u=units.find(x=>x.id===$("hfU").value)};
 const wait=ms=>new Promise(z=>setTimeout(z,ms));
 $("hfP").onclick=async()=>{if(on){stop();return}T$.unlock();const r=++run;on=true;$("hfP").textContent="⏸ "+t("hf_stop");
  try{wl=await navigator.wakeLock.request("screen")}catch(e){} /* l'écran reste allumé : sinon le téléphone coupe la voix */
  try{navigator.mediaSession.metadata=new MediaMetadata({title:uT(u),artist:"Talaqqi · Ustādh",artwork:[{src:"icon-512.png",sizes:"512x512",type:"image/png"}]});navigator.mediaSession.setActionHandler("pause",stop)}catch(e){}
  while(r===run){const L=u.items;
  for(let k=0;k<L.length;k++){const x=L[k];if(r!==run)return;$("hfA").textContent=x.ar;$("hfT").textContent=x.tr;$("hfF").textContent="";$("hfB").style.width=(k/L.length*100)+"%";
   try{await T$.say(x.ar)}catch(e){await wait(1500)}if(r!==run)return;await wait(900);$("hfF").textContent=tx(x);
   try{await T$.say(EN()?x.en:x.fr,false,EN()?"e":"f")}catch(e){await wait(1500)}if(r!==run)return;await wait(700);
   try{await T$.say(x.ar,true)}catch(e){}if(r!==run)return;await wait(2200)}
  if(r!==run)return;$("hfB").style.width="100%";addXP(5);
  const nu=units[units.indexOf(u)+1];if(!$("hfNext")||!$("hfNext").checked||!nu){stop();return}
  u=nu;$("hfU").value=u.id;toast("▶ "+uT(u));await wait(1200)}}}

/* ===================== RÉCOMPENSES ===================== */
function badges(){const st=stats(),w=Object.keys(deck()).length,s=streak(),done=id=>starCount(id)===3;
 return[["first",units.some(u=>starCount(u.id)>0)],["streak3",s>=3],["streak7",s>=7],["xp100",st.xp>=100],["xp500",st.xp>=500],["words20",w>=20],["words100",w>=100],["level0",T.levels[0].units.every(u=>done(u.id))],["talk1",!!P.talked],["story1",Object.keys(T$.store.get("stories",{})).length>0]]}

/* ===================== OFFRES PREMIUM ===================== */
/* Devise automatique selon l'endroit où se trouve la personne (fuseau horaire du téléphone, puis région de la langue du téléphone).
   Europe → euros (Royaume-Uni → livres), ailleurs → dollars. Le paiement réel (App Store, Google Play, Stripe) facture toujours dans la devise locale. */
const PRICE={USD:{y:29.99,q:11.99,m:5.99,f:44.99},EUR:{y:29.99,q:11.99,m:5.99,f:44.99},GBP:{y:26.99,q:10.99,m:5.49,f:39.99},XOF:{y:19900,q:6500,m:2900,f:29900},XAF:{y:19900,q:6500,m:2900,f:29900}};
const EU_CC="AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO IS LI CH AD MC SM VA ME XK AL BA MK RS MD UA BY GI".split(" ");
function currency(){try{if(P.cur&&PRICE[P.cur])return P.cur}catch(e){}
 let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
 if(/^Africa\/(Lome|Abidjan|Dakar|Bamako|Ouagadougou|Niamey|Porto-Novo|Bissau)$/.test(tz))return "XOF";
 if(/^Africa\/(Douala|Libreville|Brazzaville|Bangui|Ndjamena|Malabo)$/.test(tz))return "XAF";
 if(/^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)$/.test(tz))return "GBP";
 if(/^(Europe\/|Atlantic\/(Canary|Madeira|Azores|Faroe|Reykjavik))/.test(tz)&&!/^Europe\/(Moscow|Kirov|Volgograd|Samara|Ulyanovsk|Saratov|Astrakhan|Kaliningrad|Istanbul|Minsk)$/.test(tz))return "EUR";
 if(tz)return "USD";
 const rg=((navigator.languages&&navigator.languages[0])||navigator.language||"").split("-")[1]||"";
 return rg==="GB"?"GBP":EU_CC.includes(rg.toUpperCase())?"EUR":"USD"}
const money=v=>{const c=currency();try{return new Intl.NumberFormat(EN()?"en-US":"fr-FR",{style:"currency",currency:c}).format(v)}catch(e){return v+" "+c}};
const PV=()=>{const p=PRICE[currency()];return{y:money(p.y),ym:money(Math.round(p.y/12*100)/100),q:money(p.q),qm:money(Math.round(p.q/3*100)/100),m:money(p.m),f:money(p.f)}};
/* Thèmes complets : chaque thème change le fond ET la couleur principale (le logo Talaqqi reste toujours bleu). [id, mode, fond, couleur, aperçu fond, aperçu couleur] */
const PRESETS=[["light","light","","blue","#F3F6FB","#3B7BF6"],["night","dark","","blue","#0A1830","#2F6BFF"],["amethyst","dark","amethyst","lavender","#170F2C","#A06CF0"],["ocean","dark","ocean","sky","#071E28","#0EA5E9"],["forest","dark","forest","emerald","#0A1C17","#10B981"],["garnet","dark","wine","rose","#220C16","#E8458B"],["indigo","dark","","indigo","#0A1830","#5B5BF0"],["blackgold","dark","black","gold","#000000","#C9A227"],["sunset","dark","wine","coral","#220C16","#F2674E"],["sky","light","sky","sky","#EEF6FF","#0EA5E9"],["sand","light","sand","amber","#FBF6EC","#E8A317"],["auto","auto","","blue","#0A1830","#F3F6FB"]];
const curPreset=()=>P.preset||(PRESETS.find(x=>x[1]===(P.theme||"light")&&x[2]===(P.skin||"")&&x[3]===(P.accent||"blue"))||[""])[0];
/* ordre voulu : 3 mois (mis en avant), mensuel, famille, annuel en dernier */
const PLANS=()=>{const v=PV();return[["quarter",t("pw_q"),t("pw_q_p",v)],["month",t("pw_month"),t("pw_month_p",v)],["family",t("pw_family"),t("pw_family_p",v)],["year",t("pw_year"),t("pw_year_p",v)]]};
const trialLeft=()=>P.trialStart&&P.plan!=="life"?Math.max(0,7-Math.floor((Date.now()-P.trialStart)/86400000)):0;
function cmpTable(){return`<div class="cmp"><span class="h">${esc(t("cmp_t"))}</span><span class="h c">${esc(t("cmp_free"))}</span><span class="h c p">${esc(t("cmp_prem"))}</span>${t("cmp").map(r=>`<span>${esc(r[0])}</span><span class="c">${r[1]?'<b class="yes">✓</b>':'<span class="no">—</span>'}</span><span class="c p"><b class="yes">✓</b></span>`).join("")}</div>`}
function paywallScreen(){const from=app.innerHTML;reset();let sel=P.plan&&P.plan!=="life"?P.plan:"quarter";
 screen(`<header class="top"><button class="iconbtn" id="back" aria-label="${esc(t("back"))}">${I.back}</button><div class="grow"></div></header>
 <div class="hero">${geo}<span class="kicker">TALAQQI PREMIUM</span><h1 class="h1">${esc(t("pw_t"))}</h1><p style="margin:0;color:#E6EEFF">${esc(t("locked_p"))}</p></div>
 ${cmpTable()}
 <div class="timeline" ${Object.keys(window.TALAQQI_CHARIOW||{}).length?'style="display:none"':""}><div><b>${esc(t("pw_today"))}</b><span>${esc(t("pw_today_p"))}</span></div><div><b>${esc(t("pw_d5"))}</b><span>${esc(t("pw_d5_p"))}</span></div><div><b>${esc(t("pw_d7"))}</b><span>${esc(t("pw_d7_p"))}</span></div></div>
 <div class="plans">${PLANS().map(p=>`<button class="plan" data-p="${p[0]}" aria-pressed="${sel===p[0]}">${p[0]==="quarter"?`<span class="badge">${esc(t("pw_best"))}</span>`:""}<span class="box" style="width:22px;height:22px;border-radius:50%;border:2px solid var(--sky);flex:none"></span><span style="flex:1"><b style="display:block">${esc(p[1])}</b><span class="muted">${esc(p[2])}</span></span></button>`).join("")}</div>
 <button class="btn main" id="trial">${esc(Object.keys(window.TALAQQI_CHARIOW||{}).length?t("ch_pay"):t("pw_cta"))}</button>
 <details class="card" id="chAct" ${Object.keys(window.TALAQQI_CHARIOW||{}).length?"":"hidden"}><summary class="muted" style="cursor:pointer">${esc(t("ch_t"))}</summary><span class="muted">${esc(t("ch_p"))}</span><input id="chMail" class="txt" type="email" placeholder="${esc(t("ch_ph"))}" value="${esc(P.payMail||"")}"><button class="btn" id="chGo">${esc(t("ch_go"))}</button></details><p class="muted" style="text-align:center;font-size:12px">${esc(t("sub_guarantee"))}<br>${esc(t("pw_proto"))}</p><button class="btn ghost" id="rest">${esc(t("sub_restore"))}</button>`,null);
 app.querySelectorAll(".plan").forEach(b=>b.onclick=()=>{sel=b.dataset.p;app.querySelectorAll(".plan").forEach(x=>x.setAttribute("aria-pressed",x.dataset.p===sel))});
 $("back").onclick=()=>history.length&&from?home():home();
 $("trial").onclick=()=>{const CH=window.TALAQQI_CHARIOW||{};if(CH[sel]){P.plan=sel;saveP();paySheet(sel,CH[sel]);return}
  P.plan=sel;P.premium=true;P.trialStart=P.trialStart||Date.now();saveP();applySettings();home()};
 if($("chGo"))$("chGo").onclick=async()=>{const e=$("chMail").value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return toast(t("ch_bad"));$("chGo").textContent="…";
  try{const r=await(await fetch(window.TALAQQI_PROXY.replace(/\/$/,"")+"/premium?e="+encodeURIComponent(e)+"&d="+devId())).json();
   if(r.limit)return toast(t("py_lim",{n:r.max}));if(r.until&&r.until>Date.now()){P.premUntil=r.until;P.plan=r.plan||P.plan;P.payMail=e;saveP();applySettings();confetti();toast(t("ch_ok",{d:new Date(r.until).toLocaleDateString("fr-FR")}));setTimeout(home,1200)}else toast(t("ch_none"))}catch(x){toast(t("ch_err"))}$("chGo").textContent=t("ch_go")};
 $("rest").onclick=()=>{$("rest").textContent="…";setTimeout(()=>{$("rest").textContent=t("sub_restore")},900)}}

/* ===================== PROFIL ===================== */
let PFV=0;
function profile(){reset();["sch","amiri","kufi"].forEach(f=>{if(!document.getElementById("font-"+f)){const l=document.createElement("link");l.id="font-"+f;l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family="+FONTS[f][1]+"&display=swap";document.head.append(l)}});const st=stats(),done=units.filter(u=>starCount(u.id)===3).length,words=Object.keys(deck()).length;let confirmReset=false;
 const sw=(id,on,dis)=>`<button class="sw" id="${id}" role="switch" aria-checked="${!!on}" ${dis?"disabled":""}></button>`;
 const lock=isPrem()?"":` <span class="lock">🔒 ${esc(t("locked"))}</span>`;
 const plan=PLANS().find(p=>p[0]===P.plan);const tl=trialLeft();
 const fonts=[["naskh","Noto Naskh"],["sch","Scheherazade"],["amiri","Amiri"],["kufi","Noto Kufi"]];
 screen(`<div id="pfM"${PFV?" hidden":""}><header class="top"><div class="avatar">${esc((P.name||"T")[0].toUpperCase())}</div><div class="grow"><h1 class="h2">${esc(P.name||"")}</h1><p class="muted">${esc((t("goals")[P.goal]||""))}</p></div><span class="chip">${I.flame}${esc(t("streak",{d:streak()}))}</span><button class="lchip" id="pfGear" aria-label="${esc(t("settings_t"))}" style="font-size:22px;min-width:48px;justify-content:center">⚙️</button></header>
 <div class="card subcard"><span class="kicker" style="font-size:12px;font-weight:800;letter-spacing:.5px">${esc(t("sub_t").toUpperCase())}</span><b class="h2">${esc(isPrem()?(tl?t("sub_trial",{d:tl}):t("sub_prem")):t("sub_free"))}</b>${isPrem()&&plan?`<span class="muted">${esc(t("sub_plan"))} : ${esc(plan[1])} · ${esc(plan[2])}</span>`:`<span class="muted">${esc(t("locked_p"))}</span>`}
  <button class="btn" id="subGo" style="background:#fff;color:#0A1830;border:0">${esc(isPrem()?t("sub_manage"):t("sub_see"))}</button></div>
 <div class="stats"><div class="stat"><b>${st.xp}</b><span>${esc(t("stats_xp"))}</span></div><div class="stat"><b>${streak()}</b><span>${esc(t("stats_streak"))}</span></div><div class="stat"><b>${words}</b><span>${esc(t("stats_words"))}</span></div><div class="stat"><b>${badges().filter(b=>b[1]).length}</b><span>${esc(t("badges"))}</span></div></div>
 <button class="btn main" id="gift" style="width:100%;margin-top:10px">🎁 ${esc(t("rf_t"))}</button><button class="btn" id="fbGo" style="width:100%;margin-top:8px">💬 ${esc(t("fb_t"))}</button>
 <h2 class="h2">${esc(t("st_t"))}</h2>
 <div class="card">${statsBlock()}<button class="btn" id="hist">${esc(t("hist_t"))}</button></div>
 <h2 class="h2">${esc(t("badges"))}</h2><div class="badges">${badges().map(b=>`<div class="badge${b[1]?" on":""}"><span>${b[1]?"★":"☆"}</span>${esc(t("bd")[b[0]])}</div>`).join("")}</div>
 <h2 class="h2">${esc(t("ms_med"))}</h2><div class="badges">${MS.map(x=>`<div class="badge${(P.ms||[]).includes(x)?" on":""}"><span>🔥</span>${x} ${EN()?"d":"j"}</div>`).join("")}</div></div>
 <div id="pfS"${PFV?"":" hidden"}><header class="top"><button class="lchip" id="pfBack" aria-label="${esc(t("back"))}" style="font-size:24px;min-width:48px;justify-content:center">‹</button><h1 class="h2 grow">${esc(t("settings_t"))}</h1></header>
 <h2 class="h2">${esc(t("set_look"))}</h2>
 <div class="card"><b>${esc(t("set_theme"))}</b><div class="skins${PRESETS.findIndex(x=>x[0]===curPreset())>2?" all":""}" id="skins">${PRESETS.map((x,i)=>`<button class="skin${i>2?" xtra":""}" data-pre="${x[0]}" aria-pressed="${curPreset()===x[0]}" style="--a:${x[4]};--b:${x[5]}"><i></i><span>${esc(t("pre")[x[0]])}</span></button>`).join("")}</div>${PRESETS.length>3?`<button class="lk" id="skMore">${esc(t("see_more"))} (${PRESETS.length-3}) ▾</button>`:""}
  <b>${esc(t("set_lang"))}</b><div class="seg"><button id="lf" aria-pressed="${!EN()}">Français</button><button id="le" aria-pressed="${EN()}">English</button></div>
  <b>${esc(t("set_size"))}</b><div class="seg seg4">${[[0.9,"A−"],[1,"A"],[1.15,"A+"],[1.3,"A++"]].map(x=>`<button data-ars="${x[0]}" aria-pressed="${(P.ars||1)===x[0]}">${x[1]}</button>`).join("")}</div>
  <div class="card" style="padding:10px;text-align:center"><div class="ar" style="font-size:26px;zoom:var(--ars)">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ</div></div></div>
 <h2 class="h2">${esc(t("set_learn"))}</h2>
 <div class="card">
  <div class="setrow"><span class="lbl">${esc(t("set_minutes"))}</span></div><div class="seg seg4">${[5,10,15,20].map(m=>`<button data-m="${m}" aria-pressed="${(P.minutes||10)===m}">${m} min</button>`).join("")}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_rate"))}</span></div><div class="seg seg4">${[[0.6,t("sp1")],[0.8,t("sp2")],[1,t("sp3")],[1.2,t("sp4")]].map(x=>`<button data-rate="${x[0]}" aria-pressed="${(P.rate||1)===x[0]}">${x[1]}</button>`).join("")}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_tr"))}</span>${sw("sTr",P.showTr!==false)}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_trans"))}</span>${sw("sFr",P.showFr!==false)}</div>
  <div class="setrow"><span class="lbl">🔊 ${esc(t("sfx_t"))}</span>${sw("sSfx",P.sfx!==false)}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_auto"))}</span>${sw("sAuto",P.autoplay!==false)}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_autosend"))}<small>${esc(t("set_autosend_p"))}</small></span>${sw("sSend",P.autoSend!==false)}</div></div>
 <h2 class="h2">${esc(t("off_sec"))}</h2>
 <div class="card">${netChip()}<button class="btn main" id="dlB">⬇ ${esc(t("dl_t"))}</button>
  <div class="setrow"><span class="lbl">🔔 ${esc(t("push_set"))}<small>${esc(pushOK()?t("push_set_p"):isIOS()&&!standalone()?t("push_ios"):t("push_unsup"))}</small></span>${sw("sPush",P.push,!pushOK())}</div>
  <div class="setrow"><span class="lbl">${esc(t("rem_t"))}<small>${esc(t("rem_p"))}</small></span><input type="time" id="remT" class="txt" style="width:120px;min-height:44px" value="${esc(P.remind||"19:00")}"></div>${pushOK()?"":`<button class="btn" id="ics">📅 ${esc(t("rem_add"))}</button>`}
  <div class="row"><button class="btn" id="exp">${esc(t("exp_t"))}</button><label class="btn" for="impF">${esc(t("imp_t"))}</label></div><input type="file" id="impF" accept="application/json,.json" class="sr">
  ${window.TALAQQI_SYNC?`<button class="btn" id="syncB">🔄 ${esc(t("sync_t"))}</button>`:`<span class="muted" style="font-size:12px">${esc(t("sync_soon"))}</span>`}</div>
 <h2 class="h2">${esc(t("set_adv"))}${lock}</h2>
 <div class="card">
  <b>${esc(t("set_font"))}</b><div class="fontpick">${fonts.map(f=>`<button data-font="${f[0]}" aria-pressed="${(isPrem()?P.font||"naskh":"naskh")===f[0]}" style="font-family:'${FONTS[f[0]][0]}','Noto Naskh Arabic',serif"><span class="ar">اَلْعَرَبِيَّةُ</span><small>${f[1]}</small></button>`).join("")}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_nohar"))}<small>${esc(t("set_nohar_p"))}</small></span>${sw("sNoh",isPrem()&&P.nohar,!isPrem())}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_freeze"))}<small>${esc(t("set_freeze_p"))}</small></span>${sw("sFz",isPrem()&&P.freeze!==false,!isPrem())}</div>
  <div class="setrow"><span class="lbl">${esc(t("set_offline"))}<small id="offS"></small></span><button class="btn" id="off" style="min-height:40px">${esc(t("set_offline_go"))}</button></div></div>
 <h2 class="h2">${esc(t("set_account"))}</h2>
 <div class="card"><button class="btn" id="code">${esc(t("sub_code"))}</button><div id="codeBox"></div>
  ${isPrem()?`<button class="btn ghost" id="cancel">${esc(t("sub_cancel"))}</button>`:""}<button class="btn ghost" id="rs" style="color:var(--coral)">${esc(t("set_reset"))}</button></div>
 ${window.talaqqiCanInstall&&window.talaqqiCanInstall()?`<button class="btn main" id="instP">📲 ${esc(t("inst_menu"))}</button>`:""}<h2 class="h2">${esc(t("about"))}</h2><p class="muted" style="font-size:13px">${esc(t("privacy"))}</p><a class="muted" style="font-size:13px;color:var(--sky)" href="../confidentialite.html${EN()?"#en":""}" target="_blank" rel="noopener">${esc(t("privacy_link"))}</a>
 <p class="muted" id="ver" style="text-align:center;font-size:12px">Talaqqi</p><div id="kf"></div></div>`,"user");
 $("pfGear").onclick=()=>{PFV=1;profile();scrollTo(0,0)};$("pfBack").onclick=()=>{PFV=0;profile();scrollTo(0,0)};$("gift").onclick=invite;$("fbGo").onclick=feedbackScreen;
 const re=()=>{saveP();applySettings();const y=scrollY;profile();scrollTo(0,y)};
 $("subGo").onclick=paywallScreen;
 if($("skMore")){const sk=$("skins"),upd=()=>{$("skMore").style.display=sk.classList.contains("all")?"none":""};upd();$("skMore").onclick=()=>{sk.classList.add("all");upd()}}
 if($("instP"))$("instP").onclick=()=>window.talaqqiInstall();
 app.querySelectorAll("[data-pre]").forEach(b=>b.onclick=()=>{const x=PRESETS.find(y=>y[0]===b.dataset.pre);P.preset=x[0];P.theme=x[1];P.skin=x[2];P.accent=x[3];re()});
 $("lf").onclick=()=>{P.lang="fr";re()};$("le").onclick=()=>{P.lang="en";re()};
 app.querySelectorAll("[data-ars]").forEach(b=>b.onclick=()=>{P.ars=+b.dataset.ars;re()});
 app.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{P.minutes=+b.dataset.m;re()});
 app.querySelectorAll("[data-rate]").forEach(b=>b.onclick=()=>{P.rate=+b.dataset.rate;re()});
 $("sTr").onclick=()=>{P.showTr=P.showTr===false;re()};$("sFr").onclick=()=>{P.showFr=P.showFr===false;re()};$("sAuto").onclick=()=>{P.autoplay=P.autoplay===false;re()};$("sSfx").onclick=()=>{P.sfx=P.sfx===false;re();if(P.sfx!==false)sfx("ok")};$("sSend").onclick=()=>{P.autoSend=P.autoSend===false;re()};
 $("dlB").onclick=downloads;$("netChip").onclick=downloads;$("hist").onclick=historyScreen;$("remT").onchange=()=>{P.remind=$("remT").value;saveP();if(P.push)pushSave("/push/sub",false).catch(()=>{})};$("sPush").onclick=async()=>{if(P.push){await disablePush()}else{await enablePush()}re()};if($("ics"))$("ics").onclick=icsReminder;$("exp").onclick=exportData;$("impF").onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)importData(f)};
 if($("syncB"))$("syncB").onclick=syncScreen;
 app.querySelectorAll("[data-font]").forEach(b=>b.onclick=()=>{if(!isPrem())return paywallScreen();P.font=b.dataset.font;re()});
 $("sNoh").onclick=()=>{P.nohar=!P.nohar;re()};$("sFz").onclick=()=>{P.freeze=P.freeze===false;re()};
 $("off").onclick=async()=>{if(!isPrem())return paywallScreen();$("off").disabled=true;let list=[];try{list=await (await fetch("audio/index.json")).json()}catch(e){}let n=0;
  for(const f of list){try{await fetch("audio/"+f)}catch(e){}n++;if(n%10===0&&$("offS"))$("offS").textContent=n+" / "+list.length}
  if($("offS"))$("offS").textContent=t("set_offline_done")};
 $("code").onclick=()=>{$("codeBox").innerHTML=`<form id="cf" class="row"><label for="ci" class="sr">code</label><input id="ci" class="txt" placeholder="${esc(t("sub_code_ph"))}"><button class="btn main">OK</button></form>`;$("cf").onsubmit=e=>{e.preventDefault();if($("ci").value.trim()){P.code=$("ci").value.trim().slice(0,40);saveP();$("codeBox").innerHTML=`<p class="muted">${esc(t("sub_code_ok"))}</p>`}}};
 
 if($("cancel"))$("cancel").onclick=()=>{P.premium=false;P.plan=null;P.trialStart=null;re()};
 let taps=0;$("ver").onclick=()=>{if(++taps===5){$("kf").innerHTML=`<b>${esc(t("dev"))}</b>`+keyForm();bindKey(profile)}};
 $("rs").onclick=()=>{if(!confirmReset){confirmReset=true;$("rs").textContent=t("reset_confirm");return}["profile","prog","stats","deck","stories"].forEach(k=>T$.store.del(k));P={};applySettings();onboarding(0)}}

applySettings();
personalizeFilms();P.done?boot():onboarding(0);setTimeout(()=>{if(P.done&&navigator.onLine)nameAr().then(personalizeFilms)},2500);
setTimeout(syncNow,1500);
["gesturestart","gesturechange"].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));document.addEventListener("touchmove",e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});{let lt=0;document.addEventListener("touchend",e=>{const n=Date.now();if(n-lt<300&&!e.target.closest("input,textarea,select"))e.preventDefault();lt=n},{passive:false})}
/* Mises à jour : quand une nouvelle version du site est publiée, on propose tout de suite « Mettre à jour » (sans rien réinstaller). */
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){const had=!!navigator.serviceWorker.controller;
 /* Mise à jour 100 % automatique, sans rien demander : tout de suite si l'utilisateur est sur l'accueil ou vient d'ouvrir l'appli,
    sinon dès qu'il revient à l'accueil ou quitte l'appli un instant (jamais au milieu d'une leçon). */
 const apply=()=>{try{sessionStorage.setItem("talaqqi_upd","1")}catch(e){}location.reload()};
 T$.updApply=apply;
 try{if(sessionStorage.getItem("talaqqi_upd")){sessionStorage.removeItem("talaqqi_upd");setTimeout(()=>toast("✨ "+t("upd_done")),1500)}}catch(e){}
 navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(reg=>{const chk=()=>reg.update().catch(()=>{});setInterval(chk,10*60e3);document.addEventListener("visibilitychange",()=>{if(!document.hidden)chk();else if(T$.updPending)apply()});
  reg.addEventListener("updatefound",()=>{const w=reg.installing;if(w)w.addEventListener("statechange",()=>{if(w.state==="activated"&&had){if(performance.now()<20000||document.querySelector("#app .band"))apply();else T$.updPending=1}})})}).catch(()=>{})}
/* ===================== INSTALLER L'APPLICATION =====================
   Quand quelqu'un ouvre le lien : on propose d'installer Talaqqi sur son téléphone (icône sur l'écran d'accueil, plein écran, hors ligne). */
(()=>{const ua=navigator.userAgent||"";
 const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
 const inApp=/FBAN|FBAV|FB_IAB|Instagram|Line\/|; wv\)|WhatsApp|Snapchat|TikTok|musical_ly/i.test(ua);
 let deferred=null;
 addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;show()});
 addEventListener("appinstalled",()=>{hide();try{toast(t("inst_done"))}catch(x){}});
 const snoozed=()=>{try{return Date.now()<(+localStorage.getItem("talaqqi_inst_snooze")||0)}catch(e){return false}};
 function hide(){const b=document.getElementById("instBar");if(b)b.remove()}
 function sheet(html){const d=document.createElement("div");d.className="instSheet";d.innerHTML=`<div class="card">${html}<button class="btn main" id="instOk">${esc(t("inst_ok"))}</button></div>`;document.body.append(d);d.onclick=e=>{if(e.target===d||e.target.id==="instOk")d.remove()}}
 async function act(){
  /* l'invitation d'installation du navigateur peut arriver quelques secondes après l'ouverture : on l'attend (jusqu'à 3 s, le clic reste valable) */
  if(!deferred&&android&&!inApp)for(let i=0;i<20&&!deferred;i++)await new Promise(r=>setTimeout(r,150));
  if(deferred){deferred.prompt();deferred.userChoice.then(c=>{deferred=null;if(c.outcome==="accepted")hide()}).catch(()=>{});return}
  if(inApp&&android){location.href="intent://"+location.host+location.pathname+"#Intent;scheme=https;package=com.android.chrome;end";return}
  if(inApp)return sheet(`<b class="h2">${esc(t("inst_t"))}</b><p class="muted">${esc(t("inst_inapp"))}</p>`);
  if(ios)return sheet(`<b class="h2">${esc(t("inst_t"))}</b><ol class="instSteps"><li>${esc(t("inst_ios1"))} <span class="shareI">⬆︎</span></li><li>${esc(t("inst_ios2"))}</li><li>${esc(t("inst_ios3"))}</li></ol>`);
  if(desktop)return sheet(`<b class="h2">${esc(t("inst_t"))}</b><p class="muted">${esc(t("inst_pc"))}</p>`);
  sheet(`<b class="h2">${esc(t("inst_t"))}</b><ol class="instSteps"><li>${esc(t("inst_and1"))}</li><li>${esc(t("inst_and2"))}</li></ol>`)}
 const desktop=!android&&!ios;
 function welcome(){if(standalone()||document.querySelector(".instWel"))return;try{localStorage.setItem("talaqqi_inst_seen","1")}catch(e){}hide();
  const d=document.createElement("div");d.className="instSheet instWel";
  d.innerHTML=`<div class="card" style="text-align:center"><img src="icon-192.png" alt="" width="84" height="84" style="border-radius:22px;margin:0 auto;box-shadow:0 8px 20px rgba(40,80,160,.3)"><b class="h2">${esc(t("inst_w_t"))}</b><ul class="instBen"><li>📲 ${esc(t("inst_w1"))}</li><li>📶 ${esc(t("inst_w2"))}</li><li>⚡ ${esc(t("inst_w3"))}</li></ul><button class="btn main" id="iwGo">${esc(t("inst_menu"))}</button><button class="btn ghost" id="iwLater">${esc(t("inst_later"))}</button></div>`;
  document.body.append(d);d.querySelector("#iwGo").onclick=()=>{d.remove();act()};
  d.querySelector("#iwLater").onclick=()=>{d.remove();try{localStorage.setItem("talaqqi_inst_snooze",Date.now()+864e5)}catch(e){}}}
 const seen=()=>{try{return!!localStorage.getItem("talaqqi_inst_seen")}catch(e){return true}};
 function show(){if(standalone()||snoozed()||document.getElementById("instBar")||document.querySelector(".instWel"))return;if(!seen())return welcome();
  const b=document.createElement("div");b.id="instBar";b.className="instBar";b.innerHTML=`<img src="icon-192.png" alt="" width="44" height="44"><div class="grow"><b>${esc(t("inst_bar"))}</b><span>${esc(t("inst_bar_p"))}</span></div><button class="btn main" id="instGo">${esc(t("inst_btn"))}</button><button class="instX" id="instX" aria-label="${esc(t("close"))}">✕</button>`;
  document.body.append(b);document.getElementById("instGo").onclick=act;document.getElementById("instX").onclick=()=>{try{localStorage.setItem("talaqqi_inst_snooze",Date.now()+864e5)}catch(e){}hide()}}
 setTimeout(show,1200);window.talaqqiInstall=act;window.talaqqiCanInstall=()=>!standalone()})();
}

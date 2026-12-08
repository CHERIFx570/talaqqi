
/* ===== Services : stockage, micro, voix (file d'attente), IA Gemini, comparaison ===== */
{
const KEY="talaqqi_gemini_key";
const store={get:(k,d)=>{try{const v=localStorage.getItem("talaqqi_"+k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem("talaqqi_"+k,JSON.stringify(v))}catch(e){}},del:k=>{try{localStorage.removeItem("talaqqi_"+k)}catch(e){}}};
window.T$={store,key:{get:()=>{try{return localStorage.getItem(KEY)||""}catch(e){return ""}},set:v=>{try{localStorage.setItem(KEY,v.trim())}catch(e){}},clear:()=>{try{localStorage.removeItem(KEY)}catch(e){}}}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
T$.mic=SR?(()=>{let rec=null,cb={p:()=>{},f:()=>{},s:()=>{},e:()=>{}};return{
 on(p,f,s,e){cb={p,f,s,e:e||(()=>{})}},
 // opts : {after: ms de silence après un résultat final, wait: ms max sans résultat, early: fonction(texte) -> vrai pour s'arrêter tout de suite}
 start:(o)=>new Promise((ok,ko)=>{try{o=typeof o==="number"?{wait:o}:(o||{});const k=Math.min(1.6,Math.max(0.85,1/(T$.rate()||1)));
  const AFTER=(o.after||800)*k,INTER=(o.inter||1500)*k,WAIT=(o.wait||6000);let full="",alts=[],conf=0,timer=null,started=false,heard=false,t0=performance.now(),done=false;
  const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>{try{rec.stop()}catch(e){}},ms)};
  rec=new SR();rec.lang=o.lang||"ar-SA";rec.interimResults=true;rec.continuous=true;rec.maxAlternatives=5;
  rec.onstart=()=>{started=true;cb.s("listening");arm(WAIT);ok()};
  rec.onresult=e=>{const parts=[];let prev="",fin=true;for(let k2=0;k2<e.results.length;k2++){const t=e.results[k2][0].transcript.trim();if(t&&t!==prev)parts.push(t);prev=t;if(!e.results[k2].isFinal)fin=false}
   full=parts.join(" ");const last=e.results[e.results.length-1];conf=last[0].confidence||conf;alts=[];for(let k2=1;k2<last.length;k2++)alts.push((parts.slice(0,-1).join(" ")+" "+last[k2].transcript).trim());
   if(!heard){heard=true;T$.perf.push({k:"stt_first",ms:Math.round(performance.now()-t0)})}cb.p(full);
   if(o.early&&!done&&o.early(full,alts)){done=true;clearTimeout(timer);try{rec.stop()}catch(x){}return}
   arm(fin?AFTER:INTER)};
  rec.onerror=e=>{if((e.error==="not-allowed"||e.error==="service-not-allowed")&&!started){ko("not_granted");return}if(e.error==="network")cb.e("network");else if(e.error==="no-speech")cb.e("no-speech")};
  rec.onend=()=>{clearTimeout(timer);T$.perf.push({k:"stt_total",ms:Math.round(performance.now()-t0)});cb.f(full,alts,conf);cb.s("idle")};
  rec.start()}catch(e){ko(e)}}),
 stop(){try{rec&&rec.stop()}catch(e){}}}})():null;
T$.perf=[];
// voix : une requête à la fois, pause automatique si le quota est atteint, mémoire des phrases déjà entendues
const player=new Audio();let unlocked=false;
T$.unlock=()=>{if(unlocked)return;unlocked=true;try{player.src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";player.play().catch(()=>{})}catch(e){}};
function pcmToWav(b64,rate){const bin=atob(b64);const n=bin.length;const buf=new ArrayBuffer(44+n);const v=new DataView(buf);const w=(o,t)=>{for(let k=0;k<t.length;k++)v.setUint8(o+k,t.charCodeAt(k))};
 w(0,"RIFF");v.setUint32(4,36+n,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n,true);
 const u=new Uint8Array(buf,44);for(let k=0;k<n;k++)u[k]=bin.charCodeAt(k);return new Blob([buf],{type:"audio/wav"})}
const b64ToBlob=(b64,mt)=>{const bin=atob(b64);const u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);return new Blob([u],{type:mt})};
// IA : par le serveur relais (aucune clé pour l'utilisateur) ou, en mode développeur, par une clé locale
const PROXY=(window.TALAQQI_PROXY||"").replace(/\/$/,"");
T$.aiReady=()=>!!(PROXY||T$.key.get());
T$.gfetch=(model,body,signal)=>{const k=T$.key.get();const base=PROXY&&!k?PROXY:"https://generativelanguage.googleapis.com";const h={"Content-Type":"application/json"};if(!(PROXY&&!k))h["x-goog-api-key"]=k;return fetch(base+"/v1beta/models/"+model+":generateContent",{method:"POST",headers:h,body:JSON.stringify(body),signal})};
// voix : 1) enregistrement naturel déjà prêt (instantané)  2) voix IA si disponible  3) voix du téléphone
const H=s=>{let x=0x811c9dc5;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,0x01000193)>>>0}return x.toString(16).padStart(8,"0")};
let AIDX=new Set();const aidx=fetch("audio/index.json").then(r=>r.ok?r.json():[]).then(a=>{AIDX=new Set(a)}).catch(()=>{});
const GV={t:"Charon",s:"Puck",a:"Charon",b:"Puck"};
const vc=new Map();let queue=Promise.resolve(),coolUntil=0;
const TTS=["gemini-3.8-flash-lite-tts","gemini-3.8-flash-tts","gemini-2.5-flash-preview-tts"];
async function genVoice(text,who,id){
 if(!T$.aiReady()||Date.now()<coolUntil||!GV[who]||!navigator.onLine)return null;if((vfail.get(id)||0)>Date.now())return null;
 let cache=null;try{cache=await caches.open("talaqqi-voix")}catch(e){}const ck="https://voix.talaqqi/"+encodeURIComponent(id);
 if(cache){try{const hit=await cache.match(ck);if(hit){const u=URL.createObjectURL(await hit.blob());vc.set(id,u);return u}}catch(e){}}
 let limited=0;
 for(const model of TTS){try{const ctl=new AbortController();const tm=setTimeout(()=>ctl.abort(),12000);const r=await T$.gfetch(model,{contents:[{parts:[{text}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:GV[who]}}}}},ctl.signal);clearTimeout(tm);
   if(r.status===429){limited++;continue}if(!r.ok)continue;const j=await r.json();const d=j.candidates&&j.candidates[0]&&j.candidates[0].content.parts.find(p=>p.inlineData);if(!d)continue;
   const mt=d.inlineData.mimeType||"";const m=/rate=(\d+)/.exec(mt);const blob=/wav|mpeg|mp3|ogg/.test(mt)?b64ToBlob(d.inlineData.data,mt):pcmToWav(d.inlineData.data,m?+m[1]:24000);
   if(cache){try{await cache.put(ck,new Response(blob))}catch(e){}}const url=URL.createObjectURL(blob);vc.set(id,url);return url}catch(e){}}
 if(limited)coolUntil=Date.now()+30000;vfail.set(id,Date.now()+120000);return null}
const VSALT={s:"v7|",b:"v4|",a:"v2|",t:"v2|"};
T$.hash=H;
T$.fileFor=async(text,who)=>{who=who||"t";await aidx;for(const f of[(VSALT[who]?who+H(SALTF(who,text)+text)+".mp3":""),(who==="s"?"s"+H("v6|"+(text.includes("ٱ")?"w|":"")+text)+".mp3":""),(who==="s"?"s"+H("v5|"+(text.includes("ٱ")?"w|":"")+text)+".mp3":""),who+H("v2|"+text)+".mp3",who+H(text)+".mp3","t"+H(VSALT.t+text)+".mp3","t"+H(text)+".mp3"])if(f&&AIDX.has(f))return f;return null};
T$.audioIndex=async()=>{await aidx;return AIDX};
const MINRE=/(^|[\s.،,!؟?:«»"(]|وَ|فَ)مِنْ?(?=$|[\s.،,!؟?:«»")])/g;const SALTF=(who,text)=>VSALT[who]?VSALT[who]+(text.includes("ٱ")?"w|":"")+(new RegExp(MINRE.source).test(text)?"m|":""):"";
T$.voice=async(text,who)=>{who=who||"t";await aidx;for(const f of[(VSALT[who]?who+H(SALTF(who,text)+text)+".mp3":""),(who==="s"?"s"+H("v6|"+(text.includes("ٱ")?"w|":"")+text)+".mp3":""),(who==="s"?"s"+H("v5|"+(text.includes("ٱ")?"w|":"")+text)+".mp3":""),who+H("v2|"+text)+".mp3",who+H(text)+".mp3","t"+H(VSALT.t+text)+".mp3","t"+H(text)+".mp3"]){if(f&&AIDX.has(f)){const u="audio/"+f;if(!vc.has(u)){vc.set(u,1);fetch(u).catch(()=>{})}return u}}
 const id="v4|"+who+"|"+text;if(vc.has(id))return vc.get(id);const p=queue.then(()=>vc.has(id)?vc.get(id):genVoice(text,who,id));queue=p.catch(()=>{});return p};
let arVoice=null,arVoice2=null,frVoice=null,enVoice=null;function pick(){try{const all=speechSynthesis.getVoices();const v=all.filter(v=>/^ar/i.test(v.lang));arVoice=v.find(x=>/ar-SA/i.test(x.lang))||v[0]||null;arVoice2=v.find(x=>x!==arVoice&&!/ar-SA/i.test(x.lang))||v.find(x=>x!==arVoice)||null;frVoice=all.find(v=>/^fr/i.test(v.lang))||null;enVoice=all.find(v=>/^en/i.test(v.lang))||null}catch(e){}}
try{pick();speechSynthesis.onvoiceschanged=pick}catch(e){}
let speakRun=0;
T$.stop=()=>{speakRun++;try{player.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}};
T$.rate=()=>(T$.store.get("profile",{}).rate||1);
const vfail=new Map();
T$.say=async(text,slow,who)=>{T$.unlock();who=who||"t";const run=++speakRun;const sv0=who==="f"?frVoice:who==="e"?enVoice:arVoice;
 const vp=T$.voice(text,who);const url=sv0?await Promise.race([vp,new Promise(z=>setTimeout(()=>z(null),9000))]):await vp;   // on attend la voix naturelle (IA) plutôt que la voix robotique du téléphoneif(run!==speakRun)return;
 if(url){player.src=url;try{player.preservesPitch=true;player.webkitPreservesPitch=true}catch(e){}player.playbackRate=(slow?0.72:1)*T$.rate();
  try{await player.play()}catch(e){if(run!==speakRun)return;throw e}await new Promise(ok=>{player.onended=ok;player.onerror=ok;player.onpause=ok});return}
 const sv=who==="f"?frVoice:who==="e"?enVoice:arVoice;
 if(sv){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(MINRE,"$1مِينْ"));const young=who==="s"||who==="b";u.voice=(young&&arVoice2)||sv;u.lang=u.voice.lang;u.pitch=young?1.35:0.8;u.rate=(slow?0.6:0.85)*T$.rate();await new Promise(ok=>{u.onend=ok;u.onerror=ok;speechSynthesis.speak(u)});return}
 throw new Error("novoice")};
// IA (texte et image)
T$.ai=async(contents,json=true,sys,maxTok)=>{
 if(!T$.aiReady())throw{code:"no_ai"};if(!navigator.onLine)throw{code:"offline"};let last=null;const t0=performance.now();
 const ALL=["gemini-3.5-flash-lite","gemini-3.5-flash","gemini-flash-lite-latest","gemini-flash-latest"];const good=T$.store.get("model","");
 const order=good&&ALL.includes(good)?[good,...ALL.filter(m=>m!==good)]:ALL;const noThink=T$.store.get("nothink",{});
 for(const model of order){for(let attempt=0;attempt<2;attempt++){
  const gc=json?{responseMimeType:"application/json",temperature:0.6,maxOutputTokens:maxTok||600}:{temperature:0.6,maxOutputTokens:maxTok||800};
  if(/^gemini-3/.test(model)&&!noThink[model])gc.thinkingConfig={thinkingLevel:"minimal"};
  const body={contents,generationConfig:gc};if(sys)body.systemInstruction={parts:[{text:sys}]};
  const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),20000);let r;
  try{r=await T$.gfetch(model,body,ctl.signal)}catch(e){clearTimeout(to);last=String(e);break}
  clearTimeout(to);
  if(r.status===400&&gc.thinkingConfig){noThink[model]=1;T$.store.set("nothink",noThink);attempt--;continue}
  if(r.status===400||r.status===401||r.status===403){const t=await r.text();if(/API key|PERMISSION|API_KEY/i.test(t)&&T$.key.get())throw{code:"bad_key"};last=t;break}
  if(r.status===503&&attempt===0){await new Promise(z=>setTimeout(z,350));continue}
  if(!r.ok){last=r.status===429?"429":String(r.status);break}
  const j=await r.json();const txt=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[]).map(p=>p.text||"").join("");
  let out;if(!json)out=txt;else{try{out=JSON.parse(txt.slice(txt.indexOf("{"),txt.lastIndexOf("}")+1))}catch(e){last="json";break}}
  if(good!==model)T$.store.set("model",model);T$.perf.push({k:"ai",model,ms:Math.round(performance.now()-t0)});return out}}
 throw{code:last==="429"?"rate_limited":"error"}};
T$.chat=(msgs,sys)=>{let m=msgs.length>14?msgs.slice(-12):msgs;if(m!==msgs)while(m.length&&m[0].role==="assistant")m=m.slice(1);return T$.ai(m.map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]})),true,sys,340)};
// comparaison de l'arabe
T$.norm=s=>(s||"").replace(/[ً-ٰٟـۥۦ]/g,"").replace(/[ٱأإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/[؟?!.,،…]/g,"").replace(/\s+/g," ").trim();
T$.lev=(a,b)=>{const m=a.length,n=b.length;const d=Array.from({length:m+1},(_,x)=>[x]);for(let y=1;y<=n;y++)d[0][y]=y;for(let x=1;x<=m;x++)for(let y=1;y<=n;y++)d[x][y]=Math.min(d[x-1][y]+1,d[x][y-1]+1,d[x-1][y-1]+(a[x-1]===b[y-1]?0:1));return d[m][n]};
T$.score=(targetAr,text,free)=>{const target=T$.norm(targetAr).split(" ");const got=T$.norm(text).split(" ").filter(Boolean);
 const tol=w=>w.length>=7?2:w.length>=5?1:0;const strip=w=>w.replace(/^و(?=ال|ا)/,"");
 const eq=(g,w)=>T$.lev(g,w)<=tol(w)||(g[0]===w[0]&&T$.lev(strip(g),strip(w))<=tol(w));
 let pos=0;const at=[];const marks=target.map((w,k)=>{if(free&&free.includes(k)){if(pos<got.length){at[k]=pos;pos++;return true}return false}for(let j=pos;j<got.length;j++){if(eq(got[j],w)){at[k]=j;pos=j+1;return true}}return false});
 // un mot non reconnu est « mal prononcé » si un autre mot a été entendu à sa place, sinon « oublié »
 const status=marks.map((m,k)=>{if(m)return"ok";let lo=-1,hi=got.length;for(let q=k-1;q>=0;q--)if(at[q]!=null){lo=at[q];break}for(let q=k+1;q<target.length;q++)if(at[q]!=null){hi=at[q];break}return hi-lo>1?"bad":"miss"});
 return{marks,status,n:marks.filter(Boolean).length,ok:marks.every(Boolean)&&got.length<=target.length+1,heardWords:got.length}};
}

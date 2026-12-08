
/* ===== Personnages (sobres, sans visage) et décors ===== */
{
const P={
 t:{robe:"#F4F7FC",shade:"#C9D6EA",cap:"#F4F7FC",capB:"#C9D6EA",skin:"#C58C5C",beard:"#9AA6B8",name:"Ustādh",voice:"t",shawl:"#2F6BFF"},
 s:{robe:"#7CC7FF",shade:"#4F9FD8",cap:"#F4F7FC",capB:"#DCE7F5",skin:"#A86E43",beard:null,name:"Bilal",voice:"s"},
 a:{robe:"#F4F7FC",shade:"#C9D6EA",cap:"#E8C26A",capB:"#C9A14A",skin:"#B97A4B",beard:"#3B2A1E",name:"Youssef",voice:"a"},
 b:{robe:"#2F6BFF",shade:"#2155CC",cap:"#F4F7FC",capB:"#DCE7F5",skin:"#8A5530",beard:"#1F1611",name:"Ahmad",voice:"b"}
};
function person(k,flip){const c=P[k];const sx=flip?' transform="translate(120 0) scale(-1 1)"':'';return`<div class="waves" aria-hidden="true"><i></i><i></i><i></i></div><svg viewBox="0 0 120 210" aria-hidden="true"><g${sx}>
<ellipse cx="60" cy="204" rx="40" ry="6" fill="rgba(0,0,0,.3)"/>
<path d="M33 92 Q60 80 87 92 L97 200 Q60 207 23 200 Z" fill="${c.robe}"/>
<path d="M60 86 Q80 84 87 92 L97 200 Q80 204 64 205 Z" fill="${c.shade}" opacity=".55"/>
${c.shawl?`<path d="M40 90 Q46 140 42 196 L52 197 Q54 140 52 96Z" fill="${c.shawl}" opacity=".85"/><path d="M80 90 Q74 140 78 196 L68 197 Q66 140 68 96Z" fill="${c.shawl}" opacity=".85"/>`:""}
<path d="M52 88 L60 103 L68 88" fill="none" stroke="${c.shade}" stroke-width="3" stroke-linejoin="round"/>
<path d="M60 103 V150" stroke="${c.shade}" stroke-width="2"/>
<path d="M36 96 Q30 124 46 140" fill="none" stroke="${c.robe}" stroke-width="14" stroke-linecap="round"/>
<path d="M84 96 Q90 124 74 140" fill="none" stroke="${c.shade}" stroke-width="14" stroke-linecap="round"/>
<ellipse cx="60" cy="142" rx="13" ry="7" fill="${c.skin}"/>
<rect x="52" y="70" width="16" height="16" rx="6" fill="${c.skin}"/>
<ellipse cx="60" cy="54" rx="20" ry="23" fill="${c.skin}"/>
<ellipse cx="67" cy="58" rx="12" ry="15" fill="#000" opacity=".08"/>
${c.beard?`<path d="M41 58 Q42 86 60 88 Q78 86 79 58 Q72 72 60 72 Q48 72 41 58Z" fill="${c.beard}"/>`:""}
<path d="M39 46 Q40 26 60 25 Q80 26 81 46 Z" fill="${c.cap}"/>
<path d="M39 46 Q60 41 81 46 L81 49 Q60 44 39 49 Z" fill="${c.capB}"/>
</g></svg>`}
const sky=`<rect width="400" height="300" fill="#0E2244"/><circle cx="345" cy="45" r="15" fill="#E8C26A"/><circle cx="352" cy="40" r="14" fill="#0E2244"/><g fill="#7CC7FF" opacity=".7"><circle cx="60" cy="40" r="1.4"/><circle cx="120" cy="24" r="1"/><circle cx="250" cy="22" r="1.2"/><circle cx="300" cy="70" r="1"/></g>`;
const S={
 classe:`<defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF4E6"/><stop offset="1" stop-color="#F3E6CF"/></linearGradient><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9B98C"/><stop offset="1" stop-color="#C9A574"/></linearGradient><pattern id="gz" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M14 2l3.5 8.5L26 14l-8.5 3.5L14 26l-3.5-8.5L2 14l8.5-3.5z" fill="none" stroke="#E7D3AE" stroke-width="1.2"/></pattern></defs>
<rect width="400" height="300" fill="url(#gw)"/><rect width="400" height="70" fill="url(#gz)" opacity=".9"/><rect y="68" width="400" height="5" fill="#E2C995"/>
<path d="M22 150V96a28 28 0 0 1 56 0v54z" fill="#CFE6F7" stroke="#B88A4A" stroke-width="4"/><path d="M50 68v82M22 116h56" stroke="#B88A4A" stroke-width="3"/><circle cx="62" cy="92" r="7" fill="#F5D37A"/>
<rect x="104" y="80" width="192" height="98" rx="8" fill="#8A5A2B"/><rect x="111" y="87" width="178" height="84" rx="4" fill="#2F6B55"/><rect x="150" y="178" width="100" height="5" rx="2" fill="#8A5A2B"/><rect x="236" y="172" width="16" height="5" rx="2" fill="#F4F1E8"/>
<path d="M322 150V96a28 28 0 0 1 56 0v54z" fill="#CFE6F7" stroke="#B88A4A" stroke-width="4"/><path d="M350 68v82M322 116h56" stroke="#B88A4A" stroke-width="3"/>
<path d="M330 40h40l-4 16h-32z" fill="#4C7AD0" opacity=".0"/>
<rect y="232" width="400" height="68" fill="url(#gf)"/><rect y="232" width="400" height="4" fill="#B88A4A"/><path d="M0 266h400" stroke="#BE9663" stroke-width="2" opacity=".6"/>`,
 mosquee:sky+`<path d="M140 236V118a60 60 0 0 1 120 0v118z" fill="#13294B" stroke="#2F6BFF" stroke-width="3"/><path d="M162 236V128a38 38 0 0 1 76 0v108z" fill="#0A1830"/>
<path d="M170 78a30 30 0 0 1 60 0z" fill="#2F6BFF"/><path d="M200 40v10" stroke="#E8C26A" stroke-width="3"/>
<rect x="60" y="86" width="20" height="150" fill="#13294B" stroke="#2F6BFF" stroke-width="2"/><path d="M56 86h28l-14-26z" fill="#2F6BFF"/>
<rect x="320" y="86" width="20" height="150" fill="#13294B" stroke="#2F6BFF" stroke-width="2"/><path d="M316 86h28l-14-26z" fill="#2F6BFF"/>
<g fill="#E8C26A"><path d="M118 120h10l-2 16h-6z"/><path d="M272 120h10l-2 16h-6z"/></g><g stroke="#E8C26A"><path d="M123 100v20M277 100v20"/></g>
<rect y="236" width="400" height="64" fill="#13294B"/><rect y="236" width="400" height="3" fill="#2F6BFF"/>`,
 maison:`<rect width="400" height="300" fill="#1A2F55"/><rect x="150" y="34" width="100" height="120" rx="50" fill="#0E2244" stroke="#E8C26A" stroke-width="4"/><circle cx="214" cy="70" r="10" fill="#E8C26A"/><circle cx="219" cy="66" r="9" fill="#0E2244"/>
<rect x="30" y="60" width="70" height="56" rx="4" fill="#0A1830" style="stroke:currentColor" stroke="currentColor" stroke-width="3"/><rect x="300" y="60" width="70" height="56" rx="4" fill="#0A1830" style="stroke:currentColor" stroke="currentColor" stroke-width="3"/>
<path d="M40 104l14-16 10 10 12-14 14 20z" fill="#2F6BFF"/><circle cx="335" cy="88" r="14" fill="#2F6BFF"/>
<rect y="236" width="400" height="64" fill="#5B3A2A"/><rect x="60" y="244" width="280" height="40" rx="8" fill="#2F6BFF" opacity=".55"/><path d="M80 264h240" stroke="#E8C26A" stroke-width="3" stroke-dasharray="10 8"/>`,
 marche:sky+`<rect x="20" y="110" width="160" height="126" fill="#13294B"/><path d="M14 110h172l-14-34H28z" fill="#F4F7FC"/><g fill="#2F6BFF"><path d="M28 76h24l-6 34H14z"/><path d="M76 76h24l2 34H70z"/><path d="M124 76h24l10 34h-30z"/></g>
<rect x="220" y="110" width="160" height="126" fill="#13294B"/><path d="M214 110h172l-14-34H228z" fill="#7CC7FF"/><g fill="#2F6BFF"><path d="M228 76h24l-6 34h-32z"/><path d="M276 76h24l2 34h-32z"/><path d="M324 76h24l10 34h-30z"/></g>
<g fill="#E8C26A"><circle cx="50" cy="150" r="9"/><circle cx="70" cy="150" r="9"/><circle cx="60" cy="138" r="9"/></g><g fill="#FF7A6B"><circle cx="260" cy="150" r="9"/><circle cx="280" cy="150" r="9"/><circle cx="270" cy="138" r="9"/></g>
<rect y="236" width="400" height="64" fill="#3A2C22"/><rect y="236" width="400" height="3" fill="#E8C26A"/>`
};
window.FILMKIT={P,person,S};
}

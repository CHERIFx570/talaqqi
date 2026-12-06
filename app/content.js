/* Talaqqi — contenu des leçons (niveau 0 et A1). À faire relire par un enseignant avant publication. */
(function(){
const EN=window.TALAQQI_EN||{letters:{},units:{}};
const NAME_AR={"ا":"أَلِف","ب":"بَاء","ت":"تَاء","ث":"ثَاء","ن":"نُون","ي":"يَاء","ج":"جِيم","ح":"حَاء","خ":"خَاء","د":"دَال","ذ":"ذَال","ر":"رَاء","ز":"زَاي","س":"سِين","ش":"شِين","ص":"صَاد","ض":"ضَاد","ط":"طَاء","ظ":"ظَاء","ع":"عَيْن","غ":"غَيْن","ف":"فَاء","ق":"قَاف","ك":"كَاف","ل":"لَام","م":"مِيم","ه":"هَاء","و":"وَاو"};
// Lettres : [lettre, nom, son (fr), mot, phonétique, sens, se lie à gauche ?]
const L={
 "ا":["alif","support du « a » long ; porte la hamza (أ)","أَسَد","asad","lion",false],
 "ب":["bāʾ","b, comme dans « bébé »","بَاب","bāb","porte",true],
 "ت":["tāʾ","t, comme dans « tasse »","تَمْر","tamr","dattes",true],
 "ث":["thāʾ","th de l'anglais « think » : la langue entre les dents","ثَوْب","thawb","vêtement",true],
 "ن":["nūn","n, comme dans « nez »","نُور","nūr","lumière",true],
 "ي":["yāʾ","y de « yaourt » ; ou « î » long","يَد","yad","main",true],
 "ج":["jīm","dj, comme dans « djellaba »","جَمَل","jamal","chameau",true],
 "ح":["ḥāʾ","h soufflé du milieu de la gorge, comme pour embuer une vitre","حَلِيب","ḥalīb","lait",true],
 "خ":["khāʾ","r raclé, comme la « jota » espagnole","خُبْز","khubz","pain",true],
 "د":["dāl","d, comme dans « date »","دَار","dār","maison",false],
 "ذ":["dhāl","th de l'anglais « this » : la langue entre les dents, en vibrant","ذَهَب","dhahab","or",false],
 "ر":["rāʾ","r roulé, comme en espagnol","رَجُل","rajul","homme",false],
 "ز":["zāy","z, comme dans « zèbre »","زَيْت","zayt","huile",false],
 "س":["sīn","s, comme dans « sel »","سَمَك","samak","poisson",true],
 "ش":["shīn","ch, comme dans « chat »","شَمْس","shams","soleil",true],
 "ص":["ṣād","s « lourd » : la langue s'appuie en bas, la bouche s'arrondit","صَبْر","ṣabr","patience",true],
 "ض":["ḍād","d « lourd » : la lettre qui fait la fierté de l'arabe","ضَوْء","ḍawʾ","lumière, clarté",true],
 "ط":["ṭāʾ","t « lourd », dit avec force","طَعَام","ṭaʿām","nourriture",true],
 "ظ":["ẓāʾ","dh « lourd » : th de « this », dit avec force","ظِلّ","ẓill","ombre",true],
 "ع":["ʿayn","son serré au fond de la gorge, propre à l'arabe","عَيْن","ʿayn","œil",true],
 "غ":["ghayn","r grasseyé, comme le « r » parisien","غُرْفَة","ghurfa","chambre",true],
 "ف":["fāʾ","f, comme dans « fleur »","فِيل","fīl","éléphant",true],
 "ق":["qāf","k très profond, au fond de la gorge","قَلَم","qalam","stylo",true],
 "ك":["kāf","k, comme dans « kilo »","كِتَاب","kitāb","livre",true],
 "ل":["lām","l, comme dans « lune »","لَيْل","layl","nuit",true],
 "م":["mīm","m, comme dans « maman »","مَاء","māʾ","eau",true],
 "ه":["hāʾ","h léger, un simple souffle","هِلَال","hilāl","croissant de lune",true],
 "و":["wāw","w de « oui » ; ou « oû » long","وَرْدَة","warda","rose (la fleur)",false]
};
const SYL=c=>(c==="ا"?"أَ":c+"َا");
const SUN="تثدذرزسشصضطظلن";
const DEF=c=>{const n=NAME_AR[c];return(SUN.includes(c)?"ال"+n[0]+"ّ"+n.slice(1):"الْ"+n)+"ِ"};
const SPOKEN=c=>"حَرْفُ "+DEF(c)+". "+NAME_AR[c]+"، "+L[c][2]+"."; // « alif, asad », « bā', bāb » : le nom de la lettre puis le mot (demande de Cherif)
function forms(c){const j=L[c][5];return j?[c,c+"ـ","ـ"+c+"ـ","ـ"+c]:[c,"","","ـ"+c]}
function letterUnit(id,title,goal,letters,harakaTip){
 const items=letters.map(c=>{const d=L[c],e=EN.letters[c]||[d[1],d[4]];return{type:"letter",letter:c,forms:forms(c),name:d[0],nameAr:NAME_AR[c],ar:d[2],tr:d[3],fr:d[4],en:e[1],sound:d[1],soundEn:e[0],say:d[2],spoken:SPOKEN(c)}});
 const film=[{w:"t",ar:"ٱلسَّلَامُ عَلَيْكُمْ يَا بِلَال. هٰذِهِ حُرُوفٌ جَدِيدَةٌ.",tr:"as-salāmu ʿalaykum yā Bilāl. hādhihi ḥurūfun jadīda.",fr:"Bonjour Bilal. Voici de nouvelles lettres.",en:"Hello Bilal. Here are some new letters.",board:letters.join(" ")}];
 for(const it of items){film.push({w:"t",ar:it.spoken,tr:it.name+", "+it.tr,fr:"La lettre "+it.name+" ("+it.letter+") : "+it.tr+", « "+it.fr+" ».",en:"The letter "+it.name+" ("+it.letter+"): "+it.tr+", « "+it.en+" ».",board:it.letter});const rep=(it.spoken.split(". ").slice(1).join(". ").replace(/\.$/,"").trim())||it.ar,repTr=it.tr;film.push({w:"s",ar:rep,tr:repTr,fr:"Bilal répète : "+repTr+".",en:"Bilal repeats: "+repTr+".",board:it.letter})}
 film.push({w:"t",ar:"أَحْسَنْتَ!",tr:"aḥsanta !",fr:"Bravo !",en:"Well done!",board:"★"});
 const U=EN.units[id]||{};return{id,title,titleEn:U.title||title,goal:"Lire "+items.map(x=>x.name).join(", "),goalEn:"Read "+items.map(x=>x.name).join(", "),scene:"classe",film,items,harakaTip,tutor:"Unité de lecture de l'alphabet. Lettres étudiées : "+letters.join(" ")+". Fais lire à l'élève des syllabes et des mots très simples écrits avec ces lettres et les voyelles courtes (a, i, u), un à la fois. Demande-lui de te dire comment il les prononce. Corrige doucement."};
}
function wordUnit(id,title,goal,items,tutor,boardFn){
 const U=EN.units[id]||{};items.forEach((x,k)=>{const e=(U.items||[])[k]||[];x.en=e[0]||x.fr;x.tipEn=e[1]||x.tip||""});
 const film=[{w:"t",ar:"هَيَّا نَقْرَأُ مَعًا.",tr:"hayyā naqraʾu maʿan.",fr:"Allez, lisons ensemble.",en:"Come on, let's read together.",board:"اِقْرَأْ"}];
 for(const it of items){film.push({w:"t",ar:it.ar,tr:it.tr,fr:it.fr+(it.tip?" — "+it.tip:""),en:it.en+(it.tipEn?" — "+it.tipEn:""),board:it.ar});film.push({w:"s",ar:it.ar,tr:it.tr,fr:"Bilal répète : "+it.tr+".",en:"Bilal repeats: "+it.tr+".",board:it.ar})}
 film.push({w:"t",ar:"مُمْتَازٌ!",tr:"mumtāz !",fr:"Excellent !",en:"Excellent!",board:"★"});
 return{id,title,titleEn:U.title||title,goal,goalEn:U.goal||goal,scene:"classe",film,items:items.map(x=>({type:"word",...x})),tutor};
}
const LEVEL0={id:"0",name:"Niveau 0 · Les bases",short:"Les bases",units:[
 letterUnit("0-1","Les lettres faciles","Lire ا ب ت ث ن ي avec la voyelle « a »",["ا","ب","ت","ث","ن","ي"]),
 letterUnit("0-2","Sept nouvelles lettres","Lire ج ح خ د ذ ر ز",["ج","ح","خ","د","ذ","ر","ز"]),
 letterUnit("0-3","Les sons lourds","Lire س ش ص ض ط ظ",["س","ش","ص","ض","ط","ظ"]),
 letterUnit("0-4","Les sons de la gorge","Lire ع غ ف ق ك ل م ه و",["ع","غ","ف","ق","ك","ل","م","ه","و"]),
 wordUnit("0-5","Voyelles longues, soukoun, chadda","Allonger, arrêter, doubler un son",[
  {ar:"بَا",tr:"bā",fr:"« a » long",tip:"le alif après la fatḥa allonge le « a »"},
  {ar:"بِي",tr:"bī",fr:"« î » long",tip:"le yāʾ après la kasra allonge le « i »"},
  {ar:"بُو",tr:"bū",fr:"« oû » long",tip:"le wāw après la ḍamma allonge le « ou »"},
  {ar:"قَلْب",tr:"qalb",fr:"cœur",tip:"le petit rond (soukoun) : pas de voyelle sur le lām"},
  {ar:"أُمّ",tr:"umm",fr:"mère",tip:"la chadda double la lettre : « um-m »"},
  {ar:"مُحَمَّد",tr:"Muḥammad",fr:"Mouhammad",tip:"chadda sur le mīm : « Muḥam-mad »"}],
  "Unité sur les voyelles longues (ā, ī, ū), le soukoun et la chadda. Fais lire à l'élève des mots courts qui contiennent ces signes, un à la fois, et explique en une phrase chaque signe s'il se trompe."),
 wordUnit("0-6","Tanwīn, tāʾ marbūṭa, hamza","Les petites marques de fin de mot",[
  {ar:"كِتَابٌ",tr:"kitābun",fr:"un livre",tip:"deux ḍamma = « -un » (tanwīn)"},
  {ar:"بَيْتًا",tr:"baytan",fr:"une maison (complément)",tip:"deux fatḥa = « -an »"},
  {ar:"مَدْرَسَة",tr:"madrasa",fr:"école",tip:"ة (tāʾ marbūṭa) : « a » à la pause"},
  {ar:"عَلَى",tr:"ʿalā",fr:"sur",tip:"ى (alif maqṣūra) se lit « ā »"},
  {ar:"سَأَلَ",tr:"saʾala",fr:"il a demandé",tip:"ء (hamza) : un petit arrêt de la voix"},
  {ar:"مَاءٌ",tr:"māʾun",fr:"de l'eau",tip:"hamza en fin de mot"}],
  "Unité sur le tanwīn (-un, -an, -in), la tāʾ marbūṭa, l'alif maqṣūra et la hamza. Fais lire des mots courts qui les contiennent, un à la fois."),
 wordUnit("0-7","L'article « al- »","Lettres solaires et lunaires",[
  {ar:"ٱلْقَمَر",tr:"al-qamar",fr:"la lune",tip:"lettre lunaire : on prononce le « l »"},
  {ar:"ٱلشَّمْس",tr:"ash-shams",fr:"le soleil",tip:"lettre solaire : le « l » disparaît, la lettre est doublée"},
  {ar:"ٱلْكِتَاب",tr:"al-kitāb",fr:"le livre",tip:"lunaire"},
  {ar:"ٱلنُّور",tr:"an-nūr",fr:"la lumière",tip:"solaire"},
  {ar:"ٱلْبَيْت",tr:"al-bayt",fr:"la maison",tip:"lunaire"},
  {ar:"ٱلرَّجُل",tr:"ar-rajul",fr:"l'homme",tip:"solaire"}],
  "Unité sur l'article al- et les lettres solaires et lunaires. Donne à lire des mots avec al-, un à la fois, et demande si la lettre est solaire ou lunaire."),
 wordUnit("0-8","Mes premières phrases","Lire des mots et des phrases entières",[
  {ar:"هٰذَا بَيْتٌ",tr:"hādhā baytun",fr:"C'est une maison."},
  {ar:"هٰذَا كِتَابٌ",tr:"hādhā kitābun",fr:"C'est un livre."},
  {ar:"بِسْمِ ٱللّٰهِ",tr:"bismi llāh",fr:"Au nom d'Allah."},
  {ar:"ٱلْحَمْدُ لِلّٰهِ",tr:"al-ḥamdu lillāh",fr:"Louange à Allah."},
  {ar:"شُكْرًا",tr:"shukran",fr:"Merci."},
  {ar:"عَفْوًا",tr:"ʿafwan",fr:"De rien."}],
  "Unité de lecture des premières phrases simples (hādhā + nom, formules courantes). Fais lire de petites phrases très simples, une à la fois, et félicite chaque réussite.")
]};

const A1={id:"A1",name:"Niveau A1 · Premiers pas",short:"Premiers pas",units:[
 {id:"A1-1",title:"Se présenter",goal:"Saluer, dire son prénom et son pays",scene:"mosquee",
  film:[
   {w:"a",ar:"ٱلسَّلَامُ عَلَيْكُمْ",tr:"as-salāmu ʿalaykum",fr:"Que la paix soit sur vous."},
   {w:"b",ar:"وَعَلَيْكُمُ ٱلسَّلَامُ",tr:"wa ʿalaykumu s-salām",fr:"Et sur vous la paix."},
   {w:"a",ar:"مَا ٱسْمُكَ؟",tr:"mā smuka ?",fr:"Comment t'appelles-tu ?"},
   {w:"b",ar:"ٱسْمِي أَحْمَد. وَمَا ٱسْمُكَ أَنْتَ؟",tr:"ismī Aḥmad. wa mā smuka anta ?",fr:"Je m'appelle Ahmad. Et toi ?"},
   {w:"a",ar:"ٱسْمِي يُوسُف. مِنْ أَيْنَ أَنْتَ؟",tr:"ismī Yūsuf. min ayna anta ?",fr:"Je m'appelle Youssef. D'où viens-tu ?"},
   {w:"b",ar:"أَنَا مِنَ ٱلسِّنِغَال. وَأَنْتَ؟",tr:"anā mina s-Sinighāl. wa anta ?",fr:"Je viens du Sénégal. Et toi ?"},
   {w:"a",ar:"أَنَا مِنْ فَرَنْسَا. تَشَرَّفْنَا!",tr:"anā min Faransā. tasharrafnā !",fr:"Je viens de France. Enchanté !"},
   {w:"b",ar:"تَشَرَّفْنَا. مَعَ ٱلسَّلَامَةِ!",tr:"tasharrafnā. maʿa s-salāma !",fr:"Enchanté. Au revoir !"},
   {w:"a",ar:"مَعَ ٱلسَّلَامَةِ!",tr:"maʿa s-salāma !",fr:"Au revoir !"}],
  items:[
   {ar:"ٱلسَّلَامُ عَلَيْكُمْ",tr:"as-salāmu ʿalaykum",fr:"Que la paix soit sur vous (bonjour)",tip:"La salutation de tous les jours."},
   {ar:"وَعَلَيْكُمُ ٱلسَّلَامُ",tr:"wa ʿalaykumu s-salām",fr:"Et sur vous la paix (réponse)",tip:"« wa » veut dire « et »."},
   {ar:"مَا ٱسْمُكَ؟",tr:"mā smuka ?",fr:"Comment t'appelles-tu ? (à un homme)",tip:"À une femme : mā smuki ?"},
   {ar:"ٱسْمِي أَحْمَد",tr:"ismī Aḥmad",fr:"Je m'appelle Ahmad",tip:"Remplace Ahmad par ton prénom.",free:[1]},
   {ar:"مِنْ أَيْنَ أَنْتَ؟",tr:"min ayna anta ?",fr:"D'où viens-tu ?",tip:"« ayna » = où."},
   {ar:"أَنَا مِنْ فَرَنْسَا",tr:"anā min Faransā",fr:"Je viens de France",tip:"Change le pays : min as-Sinighāl, min al-Maghrib…",free:[2]},
   {ar:"تَشَرَّفْنَا",tr:"tasharrafnā",fr:"Enchanté(e)",tip:"Mot à mot : « nous sommes honorés »."},
   {ar:"مَعَ ٱلسَّلَامَةِ",tr:"maʿa s-salāma",fr:"Au revoir",tip:"Mot à mot : « avec la paix »."}],
  tutor:"Scène : l'élève rencontre quelqu'un à la mosquée après la prière. Thème : se présenter (salutations, prénom, pays, enchanté, au revoir)."},
 {id:"A1-2",title:"Pays et nationalités",goal:"Dire sa nationalité, au masculin et au féminin",scene:"mosquee",
  film:[
   {w:"a",ar:"هَلْ أَنْتَ مَغْرِبِيٌّ؟",tr:"hal anta maghribiyyun ?",fr:"Es-tu marocain ?"},
   {w:"b",ar:"لَا، أَنَا سِنِغَالِيٌّ.",tr:"lā, anā sinighāliyyun.",fr:"Non, je suis sénégalais."},
   {w:"b",ar:"وَأَنْتَ؟ هَلْ أَنْتَ فَرَنْسِيٌّ؟",tr:"wa anta ? hal anta faransiyyun ?",fr:"Et toi ? Es-tu français ?"},
   {w:"a",ar:"نَعَمْ، أَنَا فَرَنْسِيٌّ.",tr:"naʿam, anā faransiyyun.",fr:"Oui, je suis français."},
   {w:"a",ar:"وَزَوْجَتِي جَزَائِرِيَّةٌ.",tr:"wa zawjatī jazāʾiriyya.",fr:"Et ma femme est algérienne."},
   {w:"b",ar:"مَا شَاءَ ٱللّٰهُ!",tr:"mā shāʾa llāh !",fr:"Mā shā' Allāh !"}],
  items:[
   {ar:"هَلْ أَنْتَ…؟",tr:"hal anta… ?",fr:"Est-ce que tu es… ? (à un homme)",tip:"« hal » transforme une phrase en question oui / non."},
   {ar:"نَعَمْ",tr:"naʿam",fr:"Oui",tip:""},
   {ar:"لَا",tr:"lā",fr:"Non",tip:""},
   {ar:"أَنَا فَرَنْسِيٌّ",tr:"anā faransiyyun",fr:"Je suis français",tip:"-iyy = « -ais / -ien ». Pas de verbe « être » en arabe au présent."},
   {ar:"أَنَا فَرَنْسِيَّةٌ",tr:"anā faransiyya",fr:"Je suis française",tip:"Au féminin on ajoute -a (ة)."},
   {ar:"أَنَا سِنِغَالِيٌّ",tr:"anā sinighāliyyun",fr:"Je suis sénégalais",tip:""},
   {ar:"أَنَا مَغْرِبِيٌّ",tr:"anā maghribiyyun",fr:"Je suis marocain",tip:""},
   {ar:"أَنَا جَزَائِرِيٌّ",tr:"anā jazāʾiriyyun",fr:"Je suis algérien",tip:""}],
  tutor:"Scène : à la mosquée, l'élève parle d'où il vient. Thème : nationalités au masculin et au féminin (-iyy / -iyya), questions avec hal, réponses naʿam / lā."},
 {id:"A1-3",title:"La famille",goal:"Présenter les membres de sa famille",scene:"maison",
  film:[
   {w:"a",ar:"مَنْ هٰذَا؟",tr:"man hādhā ?",fr:"Qui est-ce ?"},
   {w:"b",ar:"هٰذَا أَبِي، وَهٰذِهِ أُمِّي.",tr:"hādhā abī, wa hādhihi ummī.",fr:"C'est mon père, et c'est ma mère."},
   {w:"a",ar:"وَمَنْ هٰذَا؟",tr:"wa man hādhā ?",fr:"Et qui est-ce ?"},
   {w:"b",ar:"هٰذَا أَخِي ٱلصَّغِيرُ.",tr:"hādhā akhī ṣ-ṣaghīr.",fr:"C'est mon petit frère."},
   {w:"a",ar:"عِنْدِي أُخْتٌ وَاحِدَةٌ.",tr:"ʿindī ukhtun wāḥida.",fr:"J'ai une sœur."},
   {w:"b",ar:"بَارَكَ ٱللّٰهُ فِي عَائِلَتِكَ!",tr:"bāraka llāhu fī ʿāʾilatik !",fr:"Qu'Allah bénisse ta famille !"}],
  items:[
   {ar:"أَبِي",tr:"abī",fr:"mon père",tip:"-ī = « mon / ma »."},
   {ar:"أُمِّي",tr:"ummī",fr:"ma mère",tip:""},
   {ar:"أَخِي",tr:"akhī",fr:"mon frère",tip:""},
   {ar:"أُخْتِي",tr:"ukhtī",fr:"ma sœur",tip:""},
   {ar:"اِبْنِي",tr:"ibnī",fr:"mon fils",tip:""},
   {ar:"بِنْتِي",tr:"bintī",fr:"ma fille",tip:""},
   {ar:"هٰذَا أَبِي",tr:"hādhā abī",fr:"C'est mon père",tip:"hādhā pour un homme, hādhihi pour une femme."},
   {ar:"عِنْدِي أَخٌ",tr:"ʿindī akhun",fr:"J'ai un frère",tip:"« ʿindī » = j'ai (mot à mot : chez moi)."}],
  tutor:"Scène : l'élève montre des photos de famille. Thème : membres de la famille avec le possessif -ī, hādhā / hādhihi, ʿindī (j'ai)."},
 {id:"A1-4",title:"Les nombres de 1 à 10",goal:"Compter et dire son âge",scene:"marche",
  film:[
   {w:"a",ar:"كَمْ عُمْرُكَ؟",tr:"kam ʿumruka ?",fr:"Quel âge as-tu ?"},
   {w:"b",ar:"عُمْرِي عَشْرُ سَنَوَاتٍ.",tr:"ʿumrī ʿashru sanawāt.",fr:"J'ai dix ans."},
   {w:"a",ar:"كَمْ أَخًا عِنْدَكَ؟",tr:"kam akhan ʿindaka ?",fr:"Combien de frères as-tu ?"},
   {w:"b",ar:"عِنْدِي ثَلَاثَةُ إِخْوَةٍ.",tr:"ʿindī thalāthatu ikhwa.",fr:"J'ai trois frères."}],
  items:[
   {ar:"وَاحِد",tr:"wāḥid",fr:"un (1)",tip:"١"},{ar:"اِثْنَان",tr:"ithnān",fr:"deux (2)",tip:"٢"},
   {ar:"ثَلَاثَة",tr:"thalātha",fr:"trois (3)",tip:"٣"},{ar:"أَرْبَعَة",tr:"arbaʿa",fr:"quatre (4)",tip:"٤"},
   {ar:"خَمْسَة",tr:"khamsa",fr:"cinq (5)",tip:"٥"},{ar:"سِتَّة",tr:"sitta",fr:"six (6)",tip:"٦"},
   {ar:"سَبْعَة",tr:"sabʿa",fr:"sept (7)",tip:"٧"},{ar:"ثَمَانِيَة",tr:"thamāniya",fr:"huit (8)",tip:"٨"},
   {ar:"تِسْعَة",tr:"tisʿa",fr:"neuf (9)",tip:"٩"},{ar:"عَشَرَة",tr:"ʿashara",fr:"dix (10)",tip:"١٠"},
   {ar:"كَمْ عُمْرُكَ؟",tr:"kam ʿumruka ?",fr:"Quel âge as-tu ?",tip:"« kam » = combien."}],
  tutor:"Scène : au marché, on compte. Thème : nombres de 1 à 10, kam (combien), demander et dire son âge."},
 {id:"A1-5",title:"Ma maison",goal:"Dire où se trouvent les choses",scene:"maison",
  film:[{w:"a",ar:"أَيْنَ ٱلْكِتَابُ؟",tr:"ayna l-kitāb ?",fr:"Où est le livre ?"},{w:"b",ar:"ٱلْكِتَابُ عَلَى ٱلطَّاوِلَةِ.",tr:"al-kitābu ʿalā ṭ-ṭāwila.",fr:"Le livre est sur la table."},{w:"a",ar:"وَأَيْنَ ٱلْقَلَمُ؟",tr:"wa ayna l-qalam ?",fr:"Et où est le stylo ?"},{w:"b",ar:"ٱلْقَلَمُ تَحْتَ ٱلْكُرْسِيِّ.",tr:"al-qalamu taḥta l-kursiyy.",fr:"Le stylo est sous la chaise."},{w:"a",ar:"هٰذِهِ غُرْفَتِي.",tr:"hādhihi ghurfatī.",fr:"Voici ma chambre."},{w:"b",ar:"غُرْفَتُكَ جَمِيلَةٌ!",tr:"ghurfatuka jamīla !",fr:"Ta chambre est belle !"}],
  items:[{ar:"بَيْت",tr:"bayt",fr:"maison",tip:""},{ar:"غُرْفَة",tr:"ghurfa",fr:"chambre",tip:""},{ar:"مَطْبَخ",tr:"maṭbakh",fr:"cuisine",tip:""},{ar:"نَافِذَة",tr:"nāfidha",fr:"fenêtre",tip:""},{ar:"طَاوِلَة",tr:"ṭāwila",fr:"table",tip:""},{ar:"كُرْسِيّ",tr:"kursiyy",fr:"chaise",tip:""},{ar:"فِي",tr:"fī",fr:"dans",tip:""},{ar:"عَلَى",tr:"ʿalā",fr:"sur",tip:""},{ar:"تَحْتَ",tr:"taḥta",fr:"sous",tip:""},{ar:"أَيْنَ؟",tr:"ayna ?",fr:"où ?",tip:"Pour toutes les questions de lieu."}],
  tutor:"Scène : l'élève fait visiter sa maison. Thème : pièces et objets de la maison, prépositions fī, ʿalā, taḥta, question ayna, hādhā / hādhihi."},
 {id:"A1-6",title:"Manger et boire",goal:"Demander à manger et à boire poliment",scene:"maison",
  film:[{w:"a",ar:"مَاذَا تُرِيدُ أَنْ تَأْكُلَ؟",tr:"mādhā turīdu an taʾkul ?",fr:"Que veux-tu manger ?"},{w:"b",ar:"أُرِيدُ خُبْزًا وَتَمْرًا.",tr:"urīdu khubzan wa tamran.",fr:"Je veux du pain et des dattes."},{w:"a",ar:"وَمَاذَا تُرِيدُ أَنْ تَشْرَبَ؟",tr:"wa mādhā turīdu an tashrab ?",fr:"Et que veux-tu boire ?"},{w:"b",ar:"أُرِيدُ مَاءً، مِنْ فَضْلِكَ.",tr:"urīdu māʾan, min faḍlik.",fr:"Je veux de l'eau, s'il te plaît."},{w:"a",ar:"تَفَضَّلْ.",tr:"tafaḍḍal.",fr:"Je t'en prie, voilà."},{w:"b",ar:"شُكْرًا جَزِيلًا!",tr:"shukran jazīlan !",fr:"Merci beaucoup !"}],
  items:[{ar:"أُرِيدُ",tr:"urīdu",fr:"je veux",tip:"Le mot le plus utile pour commander."},{ar:"خُبْز",tr:"khubz",fr:"pain",tip:""},{ar:"مَاء",tr:"māʾ",fr:"eau",tip:""},{ar:"حَلِيب",tr:"ḥalīb",fr:"lait",tip:""},{ar:"شَاي",tr:"shāy",fr:"thé",tip:""},{ar:"قَهْوَة",tr:"qahwa",fr:"café",tip:""},{ar:"أَرُزّ",tr:"aruzz",fr:"riz",tip:""},{ar:"لَحْم",tr:"laḥm",fr:"viande",tip:""},{ar:"مِنْ فَضْلِكَ",tr:"min faḍlik",fr:"s'il te plaît (à un homme)",tip:"À une femme : min faḍliki."},{ar:"شُكْرًا جَزِيلًا",tr:"shukran jazīlan",fr:"merci beaucoup",tip:""}],
  tutor:"Scène : un repas chez un ami. Thème : nourriture et boissons, urīdu (je veux), min faḍlik, shukran, tafaḍḍal."},
 {id:"A1-7",title:"À la mosquée",goal:"Le vocabulaire de la mosquée et le complément du nom",scene:"mosquee",
  film:[{w:"a",ar:"أَيْنَ بَابُ ٱلْمَسْجِدِ؟",tr:"ayna bābu l-masjid ?",fr:"Où est la porte de la mosquée ?"},{w:"b",ar:"هُنَاكَ، قُرْبَ ٱلْمِيضَأَةِ.",tr:"hunāka, qurba l-mīḍaʾa.",fr:"Là-bas, près de la salle des ablutions."},{w:"a",ar:"مَتَى صَلَاةُ ٱلظُّهْرِ؟",tr:"matā ṣalātu ẓ-ẓuhr ?",fr:"Quand est la prière du dhuhr ?"},{w:"b",ar:"بَعْدَ قَلِيلٍ، إِنْ شَاءَ ٱللّٰهُ.",tr:"baʿda qalīl, in shāʾa llāh.",fr:"Dans un instant, in shā' Allāh."},{w:"a",ar:"هٰذَا مُصْحَفٌ جَمِيلٌ.",tr:"hādhā muṣḥafun jamīl.",fr:"C'est un beau mushaf."},{w:"b",ar:"نَعَمْ، هُوَ مُصْحَفُ ٱلْإِمَامِ.",tr:"naʿam, huwa muṣḥafu l-imām.",fr:"Oui, c'est le mushaf de l'imam."}],
  items:[{ar:"مَسْجِد",tr:"masjid",fr:"mosquée",tip:""},{ar:"إِمَام",tr:"imām",fr:"imam",tip:""},{ar:"صَلَاة",tr:"ṣalāt",fr:"prière",tip:""},{ar:"وُضُوء",tr:"wuḍūʾ",fr:"ablutions",tip:""},{ar:"سَجَّادَة",tr:"sajjāda",fr:"tapis de prière",tip:""},{ar:"مُصْحَف",tr:"muṣḥaf",fr:"exemplaire du Coran",tip:""},{ar:"بَابُ ٱلْمَسْجِدِ",tr:"bābu l-masjid",fr:"la porte de la mosquée",tip:"Complément du nom (iḍāfa) : « porte » + « la mosquée », sans « al- » sur le premier mot."},{ar:"بَيْتُ ٱللّٰهِ",tr:"baytu llāh",fr:"la maison d'Allah",tip:"Même construction : bayt + Allāh."}],
  tutor:"Scène : un nouveau venu découvre la mosquée. Thème : vocabulaire de la mosquée et construction iḍāfa (bābu l-masjid). Pas de question de fiqh : seulement la langue."},
 {id:"A1-8",title:"Les jours et l'heure",goal:"Dire le jour et demander l'heure",scene:"mosquee",
  film:[{w:"a",ar:"أَيُّ يَوْمٍ ٱلْيَوْمَ؟",tr:"ayyu yawmin al-yawm ?",fr:"Quel jour sommes-nous ?"},{w:"b",ar:"ٱلْيَوْمَ يَوْمُ ٱلْجُمُعَةِ.",tr:"al-yawma yawmu l-jumuʿa.",fr:"Aujourd'hui, c'est vendredi."},{w:"a",ar:"كَمِ ٱلسَّاعَةُ ٱلْآنَ؟",tr:"kami s-sāʿatu l-ān ?",fr:"Quelle heure est-il ?"},{w:"b",ar:"ٱلسَّاعَةُ ٱلْوَاحِدَةُ.",tr:"as-sāʿatu l-wāḥida.",fr:"Il est une heure."},{w:"a",ar:"صَلَاةُ ٱلْجُمُعَةِ بَعْدَ قَلِيلٍ!",tr:"ṣalātu l-jumuʿa baʿda qalīl !",fr:"La prière du vendredi est dans un instant !"},{w:"b",ar:"هَيَّا بِنَا!",tr:"hayyā binā !",fr:"Allons-y !"}],
  items:[{ar:"ٱلْيَوْم",tr:"al-yawm",fr:"aujourd'hui",tip:""},{ar:"غَدًا",tr:"ghadan",fr:"demain",tip:""},{ar:"ٱلسَّبْت",tr:"as-sabt",fr:"samedi",tip:""},{ar:"ٱلْأَحَد",tr:"al-aḥad",fr:"dimanche",tip:""},{ar:"ٱلِاثْنَيْن",tr:"al-ithnayn",fr:"lundi",tip:""},{ar:"ٱلثُّلَاثَاء",tr:"ath-thulāthāʾ",fr:"mardi",tip:""},{ar:"ٱلْأَرْبِعَاء",tr:"al-arbiʿāʾ",fr:"mercredi",tip:""},{ar:"ٱلْخَمِيس",tr:"al-khamīs",fr:"jeudi",tip:""},{ar:"ٱلْجُمُعَة",tr:"al-jumuʿa",fr:"vendredi",tip:""},{ar:"كَمِ ٱلسَّاعَةُ؟",tr:"kami s-sāʿa ?",fr:"Quelle heure est-il ?",tip:""}],
  tutor:"Scène : devant la mosquée un vendredi. Thème : jours de la semaine, al-yawm, ghadan, demander et dire l'heure (kami s-sāʿa)."},
 {id:"A1-9",title:"Couleurs et vêtements",goal:"Décrire avec des couleurs (masculin et féminin)",scene:"marche",
  film:[{w:"a",ar:"هَلْ عِنْدَكَ ثَوْبٌ أَبْيَضُ؟",tr:"hal ʿindaka thawbun abyaḍ ?",fr:"As-tu un thobe blanc ?"},{w:"b",ar:"نَعَمْ، وَعِنْدِي ثَوْبٌ أَزْرَقُ أَيْضًا.",tr:"naʿam, wa ʿindī thawbun azraqu ayḍan.",fr:"Oui, et j'ai aussi un thobe bleu."},{w:"a",ar:"أُرِيدُ ٱلثَّوْبَ ٱلْأَزْرَقَ.",tr:"urīdu th-thawba l-azraq.",fr:"Je veux le thobe bleu."},{w:"b",ar:"وَهٰذِهِ قُبَّعَةٌ بَيْضَاءُ.",tr:"wa hādhihi qubbaʿatun bayḍāʾ.",fr:"Et voici un bonnet blanc."},{w:"a",ar:"جَمِيلَةٌ جِدًّا!",tr:"jamīlatun jiddan !",fr:"Il est très beau !"}],
  items:[{ar:"أَبْيَض",tr:"abyaḍ",fr:"blanc",tip:"Au féminin : bayḍāʾ."},{ar:"أَسْوَد",tr:"aswad",fr:"noir",tip:"Au féminin : sawdāʾ."},{ar:"أَحْمَر",tr:"aḥmar",fr:"rouge",tip:"Au féminin : ḥamrāʾ."},{ar:"أَزْرَق",tr:"azraq",fr:"bleu",tip:"Au féminin : zarqāʾ."},{ar:"أَخْضَر",tr:"akhḍar",fr:"vert",tip:"Au féminin : khaḍrāʾ."},{ar:"أَصْفَر",tr:"aṣfar",fr:"jaune",tip:"Au féminin : ṣafrāʾ."},{ar:"ثَوْب",tr:"thawb",fr:"thobe, vêtement",tip:""},{ar:"قَمِيص",tr:"qamīṣ",fr:"chemise",tip:""},{ar:"حِذَاء",tr:"ḥidhāʾ",fr:"chaussures",tip:""}],
  tutor:"Scène : dans une boutique de vêtements. Thème : couleurs, accord de l'adjectif avec le nom (masculin / féminin), ʿindī, urīdu."},
 {id:"A1-10",title:"Au marché",goal:"Demander le prix et compter jusqu'à 100",scene:"marche",
  film:[{w:"a",ar:"بِكَمْ هٰذَا؟",tr:"bikam hādhā ?",fr:"Combien ça coûte ?"},{w:"b",ar:"بِعِشْرِينَ رِيَالًا.",tr:"bi-ʿishrīna riyālan.",fr:"Vingt riyals."},{w:"a",ar:"هٰذَا غَالٍ!",tr:"hādhā ghālin !",fr:"C'est cher !"},{w:"b",ar:"طَيِّبٌ، بِخَمْسَةَ عَشَرَ.",tr:"ṭayyib, bi-khamsata ʿashar.",fr:"D'accord, quinze."},{w:"a",ar:"اِتَّفَقْنَا.",tr:"ittafaqnā.",fr:"Marché conclu."},{w:"b",ar:"بَارَكَ ٱللّٰهُ فِيكَ.",tr:"bāraka llāhu fīk.",fr:"Qu'Allah te bénisse."}],
  items:[{ar:"بِكَمْ؟",tr:"bikam ?",fr:"combien (le prix) ?",tip:""},{ar:"أَحَدَ عَشَرَ",tr:"aḥada ʿashar",fr:"onze (11)",tip:""},{ar:"عِشْرُونَ",tr:"ʿishrūn",fr:"vingt (20)",tip:""},{ar:"ثَلَاثُونَ",tr:"thalāthūn",fr:"trente (30)",tip:""},{ar:"خَمْسُونَ",tr:"khamsūn",fr:"cinquante (50)",tip:""},{ar:"مِئَة",tr:"miʾa",fr:"cent (100)",tip:""},{ar:"غَالٍ",tr:"ghālin",fr:"cher",tip:""},{ar:"رَخِيص",tr:"rakhīṣ",fr:"bon marché",tip:""},{ar:"مُسْلِمُونَ",tr:"muslimūn",fr:"des musulmans",tip:"Pluriel masculin en -ūn."},{ar:"مُسْلِمَات",tr:"muslimāt",fr:"des musulmanes",tip:"Pluriel féminin en -āt."}],
  tutor:"Scène : au marché, on négocie le prix. Thème : bikam, nombres jusqu'à 100, ghālin / rakhīṣ, pluriels réguliers -ūn et -āt."},
 {id:"A1-11",title:"Métiers et études",goal:"Parler de son travail et poser des questions",scene:"maison",
  film:[{w:"a",ar:"مَاذَا تَعْمَلُ؟",tr:"mādhā taʿmal ?",fr:"Que fais-tu comme travail ?"},{w:"b",ar:"أَنَا مُعَلِّمٌ. وَأَنْتَ؟",tr:"anā muʿallim. wa anta ?",fr:"Je suis enseignant. Et toi ?"},{w:"a",ar:"أَنَا طَالِبٌ فِي ٱلْجَامِعَةِ.",tr:"anā ṭālibun fi l-jāmiʿa.",fr:"Je suis étudiant à l'université."},{w:"b",ar:"مَاذَا تَدْرُسُ؟",tr:"mādhā tadrus ?",fr:"Qu'est-ce que tu étudies ?"},{w:"a",ar:"أَدْرُسُ ٱللُّغَةَ ٱلْعَرَبِيَّةَ!",tr:"adrusu l-lughata l-ʿarabiyya !",fr:"J'étudie la langue arabe !"},{w:"b",ar:"مَا شَاءَ ٱللّٰهُ، بَارَكَ ٱللّٰهُ فِيكَ!",tr:"mā shāʾa llāh, bāraka llāhu fīk !",fr:"Mā shā' Allāh, qu'Allah te bénisse !"}],
  items:[{ar:"مُعَلِّم",tr:"muʿallim",fr:"enseignant",tip:""},{ar:"طَالِب",tr:"ṭālib",fr:"étudiant",tip:""},{ar:"طَبِيب",tr:"ṭabīb",fr:"médecin",tip:""},{ar:"مُهَنْدِس",tr:"muhandis",fr:"ingénieur",tip:""},{ar:"تَاجِر",tr:"tājir",fr:"commerçant",tip:""},{ar:"مَاذَا تَعْمَلُ؟",tr:"mādhā taʿmal ?",fr:"que fais-tu (comme travail) ?",tip:""},{ar:"أَيْنَ تَعْمَلُ؟",tr:"ayna taʿmal ?",fr:"où travailles-tu ?",tip:""},{ar:"مَتَى؟",tr:"matā ?",fr:"quand ?",tip:""},{ar:"هَلْ…؟",tr:"hal… ?",fr:"est-ce que… ?",tip:""}],
  tutor:"Scène : deux voisins font connaissance. Thème : métiers, études, questions mādhā, ayna, matā, hal."},
 {id:"A1-12",title:"Ma journée",goal:"Raconter sa journée au présent",scene:"maison",
  film:[{w:"a",ar:"مَتَى تَسْتَيْقِظُ؟",tr:"matā tastayqiẓ ?",fr:"Quand te réveilles-tu ?"},{w:"b",ar:"أَسْتَيْقِظُ قَبْلَ ٱلْفَجْرِ.",tr:"astayqiẓu qabla l-fajr.",fr:"Je me réveille avant l'aube."},{w:"b",ar:"أُصَلِّي، ثُمَّ أَقْرَأُ ٱلْقُرْآنَ.",tr:"uṣallī, thumma aqraʾu l-qurʾān.",fr:"Je prie, puis je lis le Coran."},{w:"a",ar:"وَبَعْدَ ذٰلِكَ؟",tr:"wa baʿda dhālik ?",fr:"Et ensuite ?"},{w:"b",ar:"أَشْرَبُ ٱلشَّايَ وَأَذْهَبُ إِلَى ٱلْعَمَلِ.",tr:"ashrabu sh-shāy wa adhhabu ilā l-ʿamal.",fr:"Je bois le thé et je vais au travail."},{w:"a",ar:"يَوْمٌ مُبَارَكٌ!",tr:"yawmun mubārak !",fr:"Une journée bénie !"}],
  items:[{ar:"أَسْتَيْقِظُ",tr:"astayqiẓu",fr:"je me réveille",tip:""},{ar:"أُصَلِّي",tr:"uṣallī",fr:"je prie",tip:""},{ar:"أَقْرَأُ",tr:"aqraʾu",fr:"je lis",tip:""},{ar:"أَشْرَبُ",tr:"ashrabu",fr:"je bois",tip:""},{ar:"آكُلُ",tr:"ākulu",fr:"je mange",tip:""},{ar:"أَذْهَبُ",tr:"adhhabu",fr:"je vais",tip:""},{ar:"أَعْمَلُ",tr:"aʿmalu",fr:"je travaille",tip:""},{ar:"أَنَامُ",tr:"anāmu",fr:"je dors",tip:""},{ar:"ثُمَّ",tr:"thumma",fr:"puis",tip:"Pour enchaîner les actions."}],
  tutor:"Scène : l'élève raconte sa journée. Thème : verbes au présent à la 1re personne (a-…u), ordre des actions avec thumma, qabla, baʿda."}
]};
A1.units.forEach(u=>{const U=EN.units[u.id]||{};u.titleEn=U.title||u.title;u.goalEn=U.goal||u.goal;u.film.forEach((l,k)=>{l.en=(U.film||[])[k]||l.fr});u.items.forEach((x,k)=>{x.type=x.type||"word";const e=(U.items||[])[k]||[];x.en=e[0]||x.fr;x.tipEn=e[1]||x.tip||""})});
LEVEL0.nameEn="Level 0 · The basics";LEVEL0.shortEn="The basics";A1.nameEn="Level A1 · First steps";A1.shortEn="First steps";
window.TALAQQI={levels:[LEVEL0,A1],letters:Object.keys(L).filter(c=>NAME_AR[c]).map(c=>{const d=L[c],e=EN.letters[c]||[d[1],d[4]];return{letter:c,forms:forms(c),name:d[0],nameAr:NAME_AR[c],syl:SYL(c),ar:d[2],tr:d[3],fr:d[4],en:e[1],sound:d[1],soundEn:e[0],spoken:SPOKEN(c)}})};
})();

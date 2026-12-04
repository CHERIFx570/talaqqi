/* Talaqqi — contenu des leçons (niveau 0 et A1). À faire relire par un enseignant avant publication. */
(function(){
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
function forms(c){const j=L[c][5];return j?[c,c+"ـ","ـ"+c+"ـ","ـ"+c]:[c,"","","ـ"+c]}
function letterUnit(id,title,goal,letters,harakaTip){
 const items=letters.map(c=>{const d=L[c];return{type:"letter",letter:c,forms:forms(c),name:d[0],ar:d[2],tr:d[3],fr:d[4],sound:d[1],tip:"La lettre "+d[0]+" : "+d[1]+".",say:d[2]}});
 const film=[{w:"t",ar:"ٱلسَّلَامُ عَلَيْكُمْ يَا بِلَال. هٰذِهِ حُرُوفٌ جَدِيدَةٌ.",tr:"as-salāmu ʿalaykum yā Bilāl. hādhihi ḥurūfun jadīda.",fr:"Bonjour Bilal. Voici de nouvelles lettres.",board:letters.join(" ")}];
 for(const it of items){film.push({w:"t",ar:it.ar,tr:it.tr,fr:"La lettre "+it.name+" ("+it.letter+") : "+it.tr+", « "+it.fr+" ».",board:it.letter});film.push({w:"s",ar:it.ar,tr:it.tr,fr:"Bilal répète : "+it.tr+".",board:it.letter})}
 film.push({w:"t",ar:"أَحْسَنْتَ!",tr:"aḥsanta !",fr:"Bravo !",board:"★"});
 return{id,title,goal:"Lire "+items.map(x=>x.name).join(", "),scene:"classe",film,items,harakaTip,tutor:"Unité de lecture de l'alphabet. Lettres étudiées : "+letters.join(" ")+". Fais lire à l'élève des syllabes et des mots très simples écrits avec ces lettres et les voyelles courtes (a, i, u), un à la fois. Demande-lui de te dire comment il les prononce. Corrige doucement."};
}
function wordUnit(id,title,goal,items,tutor,boardFn){
 const film=[{w:"t",ar:"هَيَّا نَقْرَأُ مَعًا.",tr:"hayyā naqraʾu maʿan.",fr:"Allez, lisons ensemble.",board:"اِقْرَأْ"}];
 for(const it of items){film.push({w:"t",ar:it.ar,tr:it.tr,fr:it.fr+(it.tip?" — "+it.tip:""),board:it.ar});film.push({w:"s",ar:it.ar,tr:it.tr,fr:"Bilal répète : "+it.tr+".",board:it.ar})}
 film.push({w:"t",ar:"مُمْتَازٌ!",tr:"mumtāz !",fr:"Excellent !",board:"★"});
 return{id,title,goal,scene:"classe",film,items:items.map(x=>({type:"word",...x})),tutor};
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
  tutor:"Scène : au marché, on compte. Thème : nombres de 1 à 10, kam (combien), demander et dire son âge."}
]};
A1.units.forEach(u=>u.items.forEach(x=>{x.type=x.type||"word"}));
window.TALAQQI={levels:[LEVEL0,A1]};
})();

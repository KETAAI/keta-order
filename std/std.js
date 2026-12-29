// Save the Date inside the order page: three films, the couple's photos (checked on their own device) and, for the dog film, their voices.
// Uses the page's own S, err, render, esc and $. Nothing leaves the device before "סיימנו, זה סופי".
const SD=(()=>{
const FILMS=[["note","הפתק שכולם רוצים","מזוודה אחת, חדר מלא אנשים שרוצים אותה, ופתק אחד קטן שרק אתם יודעים מה כתוב בו."],["dog","הכלב במשימה","יש לו תיק קטן, יש לו שליחות, ואין לו שום כוונה לאחר."],["run","בורחים להתחתן","מכונית, מסוק וכביש מעל הים. שניכם בדרך לאותו מקום."]];
const SLOTS={brideFace:["פנים מקרוב, רגועות",2,4,"אחת ישר למצלמה ואחת קצת מהצד"],brideSmile:["פנים מקרוב, בחיוך · מומלץ",0,2,"לא חובה, אבל כדאי: חיוך עם שיניים. ככה השיניים בסרטון יהיו דומות לשלכם כשמדברים ומחייכים."],brideBody:["גוף מלא",1,2],groomFace:["פנים מקרוב, רגועות",2,4,"אחת ישר למצלמה ואחת קצת מהצד"],groomSmile:["פנים מקרוב, בחיוך · מומלץ",0,2,"לא חובה, אבל כדאי: חיוך עם שיניים. ככה השיניים בסרטון יהיו דומות לשלכם כשמדברים ומחייכים."],groomBody:["גוף מלא",1,2],both:["שניכם עומדים יחד · מומלץ",0,2,"לא חובה, אבל כדאי: ככה נשמור על הפרופורציות של הגובה ביניכם."],dog:["הכלב, פנים וגוף",2,3]};
const LONG={brideFace:"פנים של הכלה",brideSmile:"חיוך של הכלה",brideBody:"גוף מלא של הכלה",groomFace:"פנים של החתן",groomSmile:"חיוך של החתן",groomBody:"גוף מלא של החתן",both:"שניכם יחד",dog:"הכלב"};
const OKT={brideFace:"פנים ברורות",groomFace:"פנים ברורות",brideSmile:"רואים חיוך",groomSmile:"רואים חיוך",brideBody:"רואים גוף",groomBody:"רואים גוף",both:"שניכם כאן",dog:"התקבלה"};
const SAY={groom:n=>`${n}, היי, זה אני. אני מרים כוסית. טוב, כוס מים, אבל עם המון כוונה. ביקשו ממני לדבר חצי דקה ברצף בלי להציץ בטלפון, וזה שיא אישי. אז ניצלתי את ההזדמנות, ורק רציתי להגיד לך שאני אוהב אותך. אני מתרגש לקראת החתונה, קצת מהריקוד הראשון, והרבה ממך. אני מבטיח להגיע בזמן, עם טבעת, ועם נעליים שלא לוחצות. לחיים, אהובה שלי! נתראה מתחת לחופה. אני זה עם החיוך המטופש.`,
 bride:n=>`${n}, היי, זאת אני. אני מרימה כוסית, ובבקשה אל תפסיק אותי באמצע, כי מקליטים. רק רציתי להגיד לך שאני אוהבת אותך. גם כשאתה אומר "אני חמש דקות ממך" ועוד לא יצאת מהבית. אני מתרגשת לקראת החתונה, ואני כבר יודעת שאני אבכה, אז תכין טישו ותגיד לי שהאיפור מושלם. תודה שבחרת בי, ותודה שאתה צוחק מהבדיחות שלי. לחיים, אהוב שלי! נתראה מתחת לחופה. אני זאת בלבן.`};
const HE=/^[א-ת][א-ת '"\-״׳]*$/,P={},A={bride:[],groom:[]}; for(const k in SLOTS)P[k]=[];
let R=null;const RE={groom:"",bride:""};   // the recording that is running now, and why the last try did not work
const D=()=>S.std, dog=()=>D().film==="dog", film=()=>FILMS.find(f=>f[0]===D().film), bad=p=>p.err||p.who||"", good=k=>P[k].filter(p=>!bad(p));
const slots=()=>Object.keys(SLOTS).filter(k=>k!=="dog"||dog());
const say=w=>(S.lang==="he"?S[w]:D()[w==="bride"?"heBride":"heGroom"]).trim();
const steps=()=>[["film","הסרטון"],["photos","התמונות שלכם"],...(dog()?[["voice","הקול שלכם"]]:[])];
const F=(id,l,ph)=>`<label class="f">${l}<input type="text" id="sd_${id}" data-sd="${id}" maxlength="40" value="${esc(D()[id])}" placeholder="${ph}" autocomplete="off"></label>`;
const slot=k=>{const [l,a,b,tip]=SLOTS[k],L=P[k];return `<div class="slot" id="slot-${k}"><h4>${l}</h4><p class="hint">${a?`${a} עד ${b} תמונות${tip?". "+tip:""}`:tip}</p><div class="ph">${L.map((p,i)=>`<div class="${bad(p)?"no":""}"><img src="${p.url}" alt="${LONG[k]} ${i+1}"><em class="${bad(p)?"bad":p.wait?"wait":""}">${bad(p)?"לא מתאימה":p.wait?"בודקים...":p.unk?"התקבלה":OKT[k]}</em><button class="x" data-sddel="${k},${i}" aria-label="הסרת תמונה ${i+1}, ${LONG[k]}"></button></div>`).join("")}${good(k).length<b?`<button class="add" id="up-${k}" data-up="${k}" aria-label="הוספת תמונה: ${LONG[k]}">+</button>`:""}</div>${L.some(bad)?`<ul class="sdwhy">${L.map((p,i)=>bad(p)?`<li>${L.length>1?`תמונה ${i+1}: `:""}${bad(p)}</li>`:"").join("")}</ul>`:""}</div>`};
const canRec=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
const MAXREC=6,okA=w=>A[w].filter(p=>!p.why);
// all of one person's recordings together: {why} when it is not enough yet
function heard(w){const L=okA(w);if(!L.length)return{why:"",msg:""};const sec=Math.round(L.reduce((n,p)=>n+p.sec,0)),talk=L.reduce((n,p)=>n+p.talk,0),many=L.length>1,why=L.reduce((n,p)=>n+p.file.size,0)>5.8e6?"ההקלטות גדולות מדי יחד. הסירו אחת.":L.some(p=>p.unk)?"":sec<18?`${many?"יחד":"רק"} ${sec} שניות, וצריך לפחות 18. ${L[0].mic&&!many?"הקריאו את כל הטקסט, או הוסיפו עוד הקלטה.":"הוסיפו עוד הקלטה."}`:talk<12?"אין כאן מספיק דיבור. הוסיפו עוד הקלטה.":"";
 return{why,msg:why||(L.some(p=>p.unk)?"התקבלה, אבל לא הצלחנו לבדוק אותה כאן":many?`התקבלו ${L.length} הקלטות, ${sec} שניות יחד`:`התקבלה, ${sec} שניות`)}}
const voice=(w,to,t)=>{const L=A[w],v=w==="groom"?"vGroom":"vBride",me=R?.w===w,on=me&&R.rec,off=R&&!me?"disabled":"",can=canRec(),h=heard(w),one=w==="groom"?"החתן":"הכלה",mine=L.some(p=>p.mic);
 return `<section class="person"><h3>${t}</h3><p class="hint">להקריא בקול טבעי, כמו הודעה קולית רגילה. מותר לצחוק באמצע.</p><p class="say">${esc(SAY[w](say(to)))}</p>
 ${me?"":L.map((p,i)=>`<div class="clip"><audio controls src="${p.url}" aria-label="הקלטה ${i+1} של ${one}"></audio><button class="x" data-audel="${w},${i}" ${off} aria-label="הסרת הקלטה ${i+1} של ${one}"></button>${p.why?`<p class="badv">${p.why}</p>`:""}</div>`).join("")+(h.msg?`<p class="${h.why?"badv":"okv"}">${h.msg}</p>`:"")}
 ${RE[w]&&!me?`<p class="badv" role="alert">${RE[w]}</p>`:""}
 <div class="acts${on?" live":""}">${can?`<button class="btn recb ${on?"stop":L.length&&!h.why?"":"main"}" id="rec-${w}" data-rec="${w}" ${off}><i></i>${on?"סיום":me?"אשרו את המיקרופון":mine?"להקליט שוב":"להקליט עכשיו"}</button>${on?`<b class="clock" id="recClock">0:00</b><span>מקליטים, הקריאו את הטקסט</span>`:""}`:""}${me||L.length>=MAXREC?"":`<button class="btn ${can?"quiet":L.length?"":"main"}" id="au-${w}" data-au="${w}" ${off}>${L.length?"הוספת הקלטות מהמכשיר":"העלאת הקלטות מהמכשיר"}</button>`}</div>
 ${me||h.msg&&!h.why?"":`<p class="hint tip">יש הודעות קוליות בוואטסאפ? שמרו אותן כקבצים והעלו כמה שרוצים, אפשר לבחור כמה יחד. לא חייבים להקריא את הטקסט, העיקר ששומעים רק את ${one}, ו-18 שניות לפחות בסך הכול.</p>`}
 <label class="confirm"><input type="checkbox" data-sdck="${v}" ${D()[v]?"checked":""}><span>${w==="groom"?"זה הקול שלי, ואני מסכים":"זה הקול שלי, ואני מסכימה"} ש-KETA תיצור ממנו קול דיגיטלי לסרטון הזה בלבד.</span></label></section>`};
// asked once, with the other names in the first step
const heNames=()=>F("heBride","שם הכלה בעברית","מעיין")+F("heGroom","שם החתן בעברית","איב"),heFull=()=>say("bride")+" ו"+say("groom"),heErr=()=>S.lang==="en"&&[D().heBride,D().heGroom].some(x=>!HE.test(x.trim()))?"כתבו את שני השמות גם בעברית.":"";
function view(k){
 if(k==="film")return `<div class="sd"><h2>איזה סרטון זה אתם?</h2><p class="lead">שלושה סרטונים קצרים שמזמינים את האורחים לשמור את התאריך, ובכולם אתם השחקנים הראשיים.</p><div class="films">${FILMS.map(f=>`<button class="film" data-sdfilm="${f[0]}" aria-pressed="${D().film===f[0]}"><img src="std/img/${f[0]}.jpg" alt=""><div><b>${f[1]}</b><span>${f[2]}</span></div></button>`).join("")}</div>
  ${dog()?`<div class="group"><h3>ועוד פרט אחד לסרטון הזה</h3><div class="grid2">${F("dogName","איך קוראים לכלב?","השם שלו")}</div></div>`:""}</div>`;
 if(k==="photos")return `<div class="sd"><h2>עכשיו התמונות שלכם</h2><p class="lead">מהן אנחנו בונים את הדמויות בסרטון. תמונה ברורה מקרוב עושה את כל ההבדל.</p><button class="sdq" data-sdhelp="1"><i>?</i><span><b>איזה תמונות צריך להעלות?</b><small>לכל אחד: 2 של פנים רגועות ואחת של הגוף. מומלץ גם אחת בחיוך, ואחת שלכם ביחד. <u>לחצו לדוגמאות</u></small></span></button>
  <section class="person"><h3>הכלה</h3><div class="slots">${slot("brideFace")}${slot("brideSmile")}${slot("brideBody")}</div></section><section class="person"><h3>החתן</h3><div class="slots">${slot("groomFace")}${slot("groomSmile")}${slot("groomBody")}</div></section><section class="person"><h3>ביחד</h3><div class="slots">${slot("both")}${dog()?slot("dog"):""}</div></section>
  <div class="group"><h3>מישהו מכם עם משקפי ראייה ביום יום?</h3><div class="chips">${["אף אחד","הכלה","החתן","שנינו"].map(x=>`<button class="chip ${D().glasses===x?"on":""}" data-sdgl="${x}" aria-pressed="${D().glasses===x}">${x}</button>`).join("")}</div></div>
  <div class="group"><label class="f">משהו שחשוב שנדע? (לא חובה)<textarea data-sd="notes" id="sd_notes" rows="3" maxlength="300" placeholder="למשל: החתן גידל זקן מאז התמונות, קעקוע שחשוב להראות">${esc(D().notes)}</textarea></label></div></div>`;
 return `<div class="sd"><h2>עכשיו הקול שלכם</h2><p class="lead">בסרטון הזה אתם מדברים, אז צריך את הקול האמיתי שלכם. ${canRec()?"לוחצים, מקריאים את הטקסט ומסיימים. אפשר לשמוע ולהקליט שוב כמה שרוצים.":"בדפדפן הזה אי אפשר להקליט ישר בדף. פתחו את הקישור בספארי או בכרום, או העלו הודעות קוליות ששמרתם מוואטסאפ."} במקום שקט, בלי מוזיקה ברקע.</p>${voice("groom","bride","החתן מרים לכלה")}${voice("bride","groom","הכלה מרימה לחתן")}</div>`}
function validate(k){
 if(k==="film"){if(!film())return "בחרו סרטון אחד.";if(dog()){if(!D().dogName.trim())return "חסר השם של הכלב.";}}
 if(k==="photos"){if(loading||slots().some(x=>P[x].some(p=>p.wait)))return "עוד רגע, אנחנו בודקים את התמונות.";const m=slots().filter(x=>good(x).length<SLOTS[x][1]);if(m.length)return "עוד חסרות תמונות טובות: "+m.map(x=>`${LONG[x]} (לפחות ${SLOTS[x][1]})`).join(", ")+".";if(!D().glasses)return "סמנו אם מישהו מכם עם משקפי ראייה."}
 if(k==="voice"&&R)return R.rec?"ההקלטה עדיין רצה. לחצו \"סיום\".":"אשרו קודם את המיקרופון.";
 if(k==="voice")for(const [w,l,v] of [["groom","החתן","vGroom"],["bride","הכלה","vBride"]]){if(hearing)return "עוד רגע, אנחנו בודקים את ההקלטות.";if(!okA(w).length)return `חסרה ההקלטה של ${l}.`;const h=heard(w);if(h.why)return `ההקלטה של ${l}: ${h.why}`;if(!D()[v])return `חסר האישור של ${l} להשתמש בקול.`}
 return ""}
const count=()=>slots().reduce((n,k)=>n+good(k).length,0);
function rows(){const R=[["הסרטון",`<span class="sdth"><img src="std/img/${film()[0]}.jpg" alt=""><b>${film()[1]}</b></span>`,"film"]];if(dog())R.push(["הכלב",esc(D().dogName),"film"]);R.push(["תמונות",count()+" תמונות","photos"],["משקפי ראייה",esc(D().glasses),"photos"]);if(D().notes.trim())R.push(["הערות",esc(D().notes),"photos"]);if(dog())R.push(["הקלטות","של החתן ושל הכלה","voice"]);return R}
/* ---------- the photo check ---------- */
let ai=null;const script=u=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(Error(u));document.head.append(s)});
const warm=()=>ai??=(async()=>{await script("std/ai/ort.wasm.min.js");await script("std/check.js");await PhotoAI.ready()})().catch(e=>{ai=null;throw e});
async function load(file){let b;try{b=await createImageBitmap(file)}catch(e){return null}
 const p={err:"",who:"",wait:true},z=Math.min(1,2600/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=Math.round(b.width*z);c.height=Math.round(b.height*z);c.getContext("2d").drawImage(b,0,0,c.width,c.height);b.close?.();
 p.cv=c;p.w=c.width;p.h=c.height;p.blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.92));if(!p.blob)return null;p.url=URL.createObjectURL(p.blob);return p}
async function inspect(p,k){
 const c=p.cv,W=k.startsWith("bride")?"הכלה":"החתן";
 if(Math.min(c.width,c.height)<600)return "התמונה קטנה מדי. העלו את הקובץ המקורי מהגלריה.";if(k==="dog")return "";
 await Promise.race([warm(),new Promise((_,no)=>setTimeout(no,90000,Error("slow")))]);
 const F=(await PhotoAI.faces(c)).slice(0,6);for(const f of F)await PhotoAI.embed(c,f);
 const real=F.filter(f=>f.turn<1.1),sure=real.filter(f=>f.v>=.8),L=sure.length?sure:real.slice(0,1),m=L[0];if(!m)return k==="both"?"לא מצאנו כאן את הפנים שלכם.":"לא מצאנו כאן פנים ברורות. אולי הן מוסתרות, מהצד או רחוקות מדי.";
 if(k==="both"){const T=L.filter(f=>f.h>.5*m.h);if(T.length<2)return "רואים כאן רק אדם אחד. צריך תמונה שלכם ביחד.";p.f=T;
  if(m.h/c.height>.2)return "זה צילום מקרוב. צריך תמונה בעמידה, שרואים את הגובה של שניכם.";
  let h=0;for(const f of T.slice(0,2))h=Math.max(h,(await PhotoAI.body(c,f)).hips);return h<.3?"לא רואים מספיק מהגוף. צריך תמונה בעמידה, לפחות עד הברכיים.":""}
 const near=/Face|Smile/.test(k);if(near&&(m.h<170||m.h/c.height<.12))return "הפנים לא קרובות מספיק. צריך צילום מקרוב של הפנים.";
 if(L.filter(f=>f.h>.45*m.h).length>1)return `יש כאן יותר מאדם אחד. צריך תמונה של ${W} לבד.`;p.f=[m];
 if(near){if(m.cut)return "הפנים נחתכות בקצה. צריך לראות את כל הפנים.";if(m.light<38)return "הפנים חשוכות מדי. נסו תמונה עם יותר אור.";if(m.sharp<60)return "הפנים מטושטשות. נסו תמונה חדה יותר.";if(m.turn>.75)return "הפנים מופנות הצידה יותר מדי.";if(m.sun&&m.calm<.6)return "השמש מכווצת את הפנים. נסו בצל או ליד חלון.";if(k.endsWith("Smile")){if(m.smile<.6)return "לא רואים כאן חיוך. צריך חיוך אמיתי, עם שיניים."}else if(m.calm<.3)return "הפנים מכווצות. צריך הבעה רגועה, בלי לכווץ את המצח או העיניים.";return ""}
 const b=await PhotoAI.body(c,m);if(b.hips<.35||b.knees<.35)return "לא רואים גוף מלא. צריך תמונה בעמידה, מהראש ולפחות עד הברכיים.";return m.h<34?"האדם בתמונה רחוק מדי.":""}
// who is who: every photo is compared with the others, across both sides
function people(){
 const all=Object.values(P).flat();all.forEach(p=>p.who="");P.dog.forEach((p,i)=>{if(P.dog.findIndex(q=>q.w===p.w&&q.h===p.h&&q.blob.size===p.blob.size)<i)p.who="התמונה הזאת כבר כאן. צריך תמונה אחרת."});if(!all.some(p=>p.f))return;
 const like=PhotoAI.like,ok=k=>P[k].filter(p=>!p.wait&&!p.err&&p.f),near=(p,q)=>like(p.f[0].e,q.f[0].e)>.34,avg=(p,L)=>{const x=L.filter(q=>q!==p);return x.length?x.reduce((t,q)=>t+like(p.f[0].e,q.f[0].e),0)/x.length:-1},main=(all,other)=>{const L0=all.filter(p=>!(avg(p,other)>.46&&avg(p,other)>avg(p,all))),L=L0.length?L0:all;let best=[];for(const p of L){const g=L.filter(q=>near(p,q));if(g.length>best.length)best=g}return best};
 const b=[...ok("brideFace"),...ok("brideSmile")],g=[...ok("groomFace"),...ok("groomSmile")],B=main(b,g),G=main(g,b),ref=L=>p=>Math.max(...L.filter(q=>q!==p).map(q=>like(p.f[0].e,q.f[0].e)),-1),NAME={bride:"הכלה",groom:"החתן"};
 if(b.length&&g.length&&b.every(p=>avg(p,g)>.46)&&g.every(p=>avg(p,b)>.46)){for(const p of [...b,...g])p.who="אותו אדם מופיע גם אצל הכלה וגם אצל החתן. הסירו אותו מהצד הלא נכון.";return}
 for(const [L,M,w,o,X] of [[b,B,"bride","groom",G],[g,G,"groom","bride",B]])for(const p of L)if(!M.includes(p))p.who=avg(p,X)>.34&&avg(p,X)>avg(p,M)?`זה נראה כמו ${NAME[o]}, לא ${NAME[w]}.`:`האדם כאן נראה שונה משאר התמונות של ${NAME[w]}.`;
 for(const [k,M,X,w,o] of [["brideBody",B,G,"bride","groom"],["groomBody",G,B,"groom","bride"]])for(const p of ok(k)){const me=M.length?ref(M)(p):null,no=X.length?ref(X)(p):null;if(no!==null&&no>.4&&no>(me??0)+.1)p.who=`זה נראה כמו ${NAME[o]}, לא ${NAME[w]}.`;else if(me!==null&&me<.25&&p.f[0].h>=70)p.who=`האדם כאן נראה שונה מהפנים של ${NAME[w]}.`}
 if(B.length&&G.length)for(const p of ok("both")){const v=(M,f)=>Math.max(...M.map(q=>like(q.f[0].e,f.e)));let t=-9;for(const x of p.f)for(const y of p.f)if(x!==y)t=Math.max(t,Math.min(v(B,x),v(G,y)));if(t<.22&&Math.min(...p.f.slice(0,2).map(f=>f.h))>=60)p.who="לא זיהינו כאן את שניכם."}
 // the same photo may serve two places (calm face and smile); only twice in one place is refused
 for(const L of Object.values(P))for(const p of L)if(!bad(p)&&p.f){const t=L.find(q=>q!==p&&q.f&&!bad(q)&&q.w===p.w&&q.h===p.h&&like(q.f[0].e,p.f[0].e)>.995);if(t&&L.indexOf(t)<L.indexOf(p))p.who="התמונה הזאת כבר כאן."}}
let line=Promise.resolve(),loading=0;
const keep=()=>{const y=scrollY,a=document.activeElement?.id;render();scrollTo(0,y);if(a&&$(a))$(a).focus({preventScroll:true})},redraw=()=>{if(S.sent||sending||steps_()!=="photos")return;if(err||$("main").querySelector(".err")){keep();return}   // only the photo squares, so nobody is interrupted while typing
 const id=document.activeElement?.id;for(const k of slots())if($("slot-"+k))$("slot-"+k).outerHTML=slot(k);if(id&&$(id)&&document.activeElement?.id!==id)$(id).focus({preventScroll:true})},steps_=()=>window.steps()[S.step]?.[0];
async function add(k,files){err="";loading++;let no=0,over=false;for(const f of files){if(good(k).length>=SLOTS[k][2]){over=true;break}const p=await load(f);if(!p){no++;continue}P[k].push(p);redraw();
  line=line.then(async()=>{try{p.err=await inspect(p,k)}catch(e){console.warn("photo check",e);p.unk=true}p.wait=false;p.cv.width=p.cv.height=0;p.cv=null;people();redraw()})}
 if(no)err="יש תמונה שלא נפתחה. שמרו אותה כ-JPG ונסו שוב.";else if(over)err="הגעתם למקסימום כאן: "+SLOTS[k][2]+" תמונות.";loading--;redraw()}
let hearing=0;
async function listen(file){const p={file,url:URL.createObjectURL(file),sec:0,talk:0,why:"",unk:false};
 if(file.size>5.8e6){p.why="הקובץ גדול מדי. בחרו הקלטה קצרה יותר.";return p}
 try{const x=new (window.AudioContext||webkitAudioContext)();let d;try{d=await x.decodeAudioData(await file.arrayBuffer())}finally{x.close()}const c=d.getChannelData(0),n=Math.floor(d.sampleRate/20),E=[];for(let i=0;i+n<c.length;i+=n){let t=0;for(let j=i;j<i+n;j++)t+=c[j]*c[j];E.push(Math.sqrt(t/n))}
  const top=[...E].sort((p,q)=>q-p)[Math.floor(E.length*.1)]||0,cl=c.reduce((t,v)=>t+(Math.abs(v)>.985),0)/c.length;p.sec=d.duration;p.talk=E.filter(e=>e>Math.max(.004,top*.12)).length/20;
  if(d.duration>300)p.why="ארוכה מדי. עד 5 דקות להקלטה.";else if(top<.008)p.why="כמעט לא שומעים כאן. דברו קרוב יותר לטלפון.";else if(cl>.01)p.why="הקול צורם כאן. התרחקו קצת מהטלפון."}
 catch(e){p.unk=true}
 return p}
// files are added to what is there; a new recording on the page replaces the earlier one made on the page
async function hear(w,list,mic){err="";RE[w]="";const same=(p,f)=>p.file.size===f.size&&p.file.name===f.name,o=w==="bride"?"groom":"bride";hearing++;
 for(const f of list){if(!mic&&A[w].some(p=>same(p,f))){RE[w]="ההקלטה הזאת כבר כאן.";continue}if(!mic&&A[w].length>=MAXREC){RE[w]=`אפשר עד ${MAXREC} הקלטות.`;break}
  const p=await listen(f);p.mic=!!mic;if(!p.why&&A[o].some(q=>same(q,f)))p.why="זאת אותה הקלטה שהעליתם אצל השני.";
  if(mic){const i=A[w].findIndex(q=>q.mic);if(i>=0)drop(w,i)}A[w].push(p)}
 hearing--;if(steps_()==="voice")keep()}
const drop=(w,i)=>{URL.revokeObjectURL(A[w][i].url);A[w].splice(i,1)};
// Several recordings travel as one plain zip, untouched, because the sheet script takes one voice file per person (std_photos.py opens it).
const crc=b=>{let c=-1;for(const v of b){c^=v;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}return~c>>>0};
async function zip(list){const out=[],dir=[];let at=0,dl=0;for(const [name,f] of list){const b=new Uint8Array(await f.arrayBuffer()),n=new TextEncoder().encode(name),h=new DataView(new ArrayBuffer(30)),d=new DataView(new ArrayBuffer(46));
  h.setUint32(0,0x04034b50,true);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);for(const [v,o] of [[h,4],[d,6]]){v.setUint16(o,20,true);v.setUint16(o+8,33,true);v.setUint32(o+10,crc(b),true);v.setUint32(o+14,b.length,true);v.setUint32(o+18,b.length,true);v.setUint16(o+22,n.length,true)}d.setUint32(42,at,true);
  out.push(h,n,b);dir.push(d,n);at+=30+n.length+b.length;dl+=46+n.length}
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,list.length,true);e.setUint16(10,list.length,true);e.setUint32(12,dl,true);e.setUint32(16,at,true);return new Blob([...out,...dir,e],{type:"application/zip"})}
const extA=f=>((/\.([a-z0-9]{2,4})$/i.exec(f.name)||[])[1]||"m4a").toLowerCase(),packs={};
async function pack(){for(const w of ["groom","bride"]){const L=okA(w).map(p=>p.file),was=packs[w];if(was&&was.L.length===L.length&&was.L.every((f,i)=>f===L[i]))continue;packs[w]={L,blob:L.length>1?await zip(L.map((f,i)=>[`${i+1}.${extA(f)}`,f])):L[0]}}}
/* ---------- recording on the page: the microphone opens on a press and closes at the end ---------- */
const WHY=e=>/NotAllowed|Security/.test(e.name)?"המיקרופון חסום. אשרו אותו בהגדרות האתר בדפדפן ונסו שוב. אם הגעתם מאינסטגרם או מטיקטוק, פתחו את הקישור בספארי או בכרום. אפשר גם להעלות קובץ.":/NotFound|Overconstrained/.test(e.name)?"לא מצאנו מיקרופון במכשיר הזה. אפשר להקליט בטלפון ולהעלות קובץ.":"המיקרופון לא נפתח. אולי אפליקציה אחרת משתמשת בו. נסו שוב, או העלו קובץ.";
function endRec(r,why){clearInterval(r.tick);r.why=why;r.lock?.release?.().catch(()=>{});if(r.rec&&r.rec.state!=="inactive")r.rec.stop();else{r.stream?.getTracks().forEach(t=>t.stop());if(R===r)R=null}}
async function record(w){if(R){if(R.w===w&&R.rec)endRec(R);return}
 const r=R={w,got:[]};err="";RE[w]="";document.querySelectorAll("audio").forEach(a=>a.pause());keep();
 try{r.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}});
  if(steps_()!=="voice"){endRec(r,"left");return}
  const m=new MediaRecorder(r.stream,{audioBitsPerSecond:128000});   // the browser's own format: m4a on iPhone, webm in Chrome
  m.ondataavailable=e=>{if(e.data.size)r.got.push(e.data)};
  m.onstop=async()=>{clearInterval(r.tick);r.stream.getTracks().forEach(t=>t.stop());const t=(m.mimeType||r.got[0]?.type||"").split(";")[0],x=/webm/.test(t)?"webm":/ogg/.test(t)?"ogg":"m4a";if(R===r)R=null;
   if(r.why==="left")return;if(r.why||!r.got.length){RE[w]=r.why||"לא נקלט כלום. נסו שוב.";if(steps_()==="voice")keep();return}
   await hear(w,[new File(r.got,`${w}.${x}`,{type:t})],true)};
  m.onerror=()=>endRec(r,"ההקלטה נעצרה באמצע. הקליטו שוב.");r.stream.getTracks()[0].onended=()=>endRec(r,"ההקלטה נעצרה באמצע. הקליטו שוב.");
  m.start();r.rec=m;r.t0=Date.now()}
 catch(e){console.warn("microphone",e);r.rec=null;endRec(r);RE[w]=WHY(e);if(steps_()==="voice")keep();return}
 navigator.wakeLock?.request("screen").then(l=>{if(R===r)r.lock=l;else l.release()}).catch(()=>{});   // nobody touches the screen while reading
 r.tick=setInterval(()=>{const s=Math.floor((Date.now()-r.t0)/1000);if(steps_()!=="voice")endRec(r,"left");else if(s>=100)endRec(r);else if($("recClock"))$("recClock").textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`},250);keep();$("rec-"+w)?.closest(".person").querySelector(".say").scrollIntoView({block:"start"})}   // the text on top, the finish button stays below it
document.addEventListener("visibilitychange",()=>{if(document.hidden&&R?.rec)endRec(R,"ההקלטה נעצרה כי יצאתם מהדף. הקליטו שוב.")});
/* ---------- sending: every file by itself, then the order ---------- */
const oid=()=>D().oid||=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,"0")).join("");
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(",")+1));r.onerror=no;r.readAsDataURL(b)});
function files(){const L=[];for(const k of slots())good(k).forEach((p,i)=>L.push({name:`${k}-${i+1}.jpg`,blob:p.blob}));if(dog())for(const w of ["groom","bride"]){const f=okA(w);L.push({name:`voice-${w}.${f.length>1?"zip":extA(f[0].file)}`,blob:packs[w]?.blob})}for(const k in marks)L.push({name:k+"-1.jpg",blob:marks[k]});return L}
// The sheet script that is live expects 9 files. For each recommended photo that was not given, a small picture that says so takes its place (std_photos.py leaves it out of the couple's folder).
let marks={};const note=k=>new Promise(r=>{const c=document.createElement("canvas");c.width=480;c.height=120;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,480,120);x.fillStyle="#000";x.font="26px Arial";x.textAlign="center";x.fillText("לא הועלתה תמונה: "+LONG[k],240,70);c.toBlob(r,"image/jpeg",.7)});
let up=new Map();   // name -> the blob that already arrived, so a second try sends only what is missing
async function upload(url,tell){const was=marks;marks={};for(const k of slots())if(!SLOTS[k][1]&&!good(k).length)marks[k]=was[k]||await note(k);if(dog())await pack();const L=files(),want=L.filter(f=>up.get(f.name)!==f.blob);let done=L.length-want.length;tell(done,L.length);
 const one=async f=>{for(let t=0;;t++){try{const r=await fetch(url,{method:"POST",body:JSON.stringify({file:{oid:oid(),name:f.name,data:await b64(f.blob)}})}),j=await r.json();if(j.ok)break;throw Error(j.error||"refused")}catch(e){if(t>=2)throw e;await new Promise(r=>setTimeout(r,1500*(t+1)))}}up.set(f.name,f.blob);tell(++done,L.length)};
 const q=want.slice();await Promise.all([0,1].map(async()=>{while(q.length)await one(q.shift())}))}
async function pretend(tell){const n=files().length;for(let i=0;i<=n;i++){tell(i,n);await new Promise(r=>setTimeout(r,250))}}
const payload=()=>({film:D().film,filmName:film()[1],oid:oid(),files:files().map(f=>f.name),glasses:D().glasses,dogName:dog()?D().dogName.trim():"",heBride:dog()?say("bride"):"",heGroom:dog()?say("groom"):"",notes:D().notes.trim(),ok18:!!D().okUse});
/* ---------- events ---------- */
// one lasting picker outside #main: a redraw while the gallery is open can no longer lose the chosen files
const pickers={};let aim="";
function pick(d){aim=d.up||d.au;pickers[d.up?"img":"snd"].click()}
function mkPick(n,accept,multiple,on){const i=document.createElement("input");i.type="file";i.id="sdPick-"+n;i.accept=accept;i.multiple=multiple;i.hidden=true;i.onchange=()=>{const f=[...i.files];i.value="";if(f.length)on(aim,f)};document.body.append(i);pickers[n]=i}
function click(d){
 if(d.rec){record(d.rec);return true}
 if(d.up||d.au){pick(d);return true}
 if(d.audel){const [w,i]=d.audel.split(",");drop(w,+i);RE[w]="";err="";keep();$("rec-"+w)?.focus({preventScroll:true});return true}
 if(d.sdhelp){$("sdHelp").showModal();return true}
 let f="";if(d.sdfilm){D().film=d.sdfilm;f=`[data-sdfilm=${d.sdfilm}]`}else if(d.sdgl){D().glasses=d.sdgl;f=`[data-sdgl="${d.sdgl}"]`}else if(d.sddel){const [k,i]=d.sddel.split(",");URL.revokeObjectURL(P[k][i].url);P[k].splice(i,1);people()}else return false;
 err="";keep();if(f)document.querySelector(f)?.focus({preventScroll:true});return true}
function wire(){const M=$("main");mkPick("img","image/*",true,add);mkPick("snd","audio/*,.opus,.ogg,.oga,.m4a,.mp3,.wav,.aac,.amr",true,(w,f)=>hear(w,f));
 M.addEventListener("input",e=>{const k=e.target.dataset.sd;if(k)D()[k]=e.target.value});
 M.addEventListener("change",e=>{const t=e.target,d=t.dataset;if(d.sdck){D()[d.sdck]=t.checked;if(d.sdck==="okUse")keep()}});
 M.addEventListener("dragover",e=>{if(e.target.closest(".sd .add"))e.preventDefault()});M.addEventListener("drop",e=>{const a=e.target.closest(".sd .add");if(a){e.preventDefault();add(a.dataset.up,[...e.dataTransfer.files])}});
 $("sdHelpX").onclick=()=>$("sdHelp").close();$("sdHelp").addEventListener("click",e=>{if(e.target===$("sdHelp"))$("sdHelp").close()})}
return {load,b64,EMPTY:{film:"",glasses:"",dogName:"",heBride:"",heGroom:"",notes:"",vBride:false,vGroom:false,okUse:false,oid:""},steps,view,heNames,heFull,heErr,validate,rows,click,wire,warm,upload,pretend,payload,count}})();

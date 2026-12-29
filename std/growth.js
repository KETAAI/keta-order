// Growth video (bar / bat mitzvah only): one photo for every age, from birth to the event. No age can be skipped.
// Every photo is checked on the visitor's own device. Uses the page's S, err, render, esc, $ and SD's photo loader.
const GROW=(()=>{
const EMPTY={on:false,birth:"",ok:false,oid:""};
const P={};                                  // age -> photo
let busy=0,aim=0,picker,line=Promise.resolve();
const D=()=>S.grow, girl=()=>S.type==="בת מצווה", offered=()=>!GIFT&&(S.type==="בר מצווה"||girl()), on=()=>offered()&&D().on;
const w=(b,g)=>girl()?g:b;
const MANY=()=>`יש כאן כמה אנשים. מומלץ להעלות תמונה ${w("שבה הוא לבד","שבה היא לבד")}. אפשר להמשיך עם התמונה הזאת, אבל קחו בחשבון שהמעבר לא תמיד יוצא מדויק.`;
const bad=p=>p.err||p.dup||"";
// always 14 photos for a bar mitzvah (birth to 13) and 13 for a bat mitzvah (birth to 12), whatever the dates are
const last=()=>girl()?12:13;
// the age on the day, only to catch a wrong birth date: a party a little before the birthday still counts as that birthday
function top(){const b=D().birth,e=S.date;if(!/^\d{4}-/.test(b)||!/^\d{4}-/.test(e))return -1;
 const n=Math.round((new Date(e+"T12:00")-new Date(b+"T12:00"))/31556952000);return Math.min(n,+e.slice(0,4)-+b.slice(0,4))}
const birthErr=()=>{const n=top();return !D().birth?`חסר תאריך הלידה ${w("שלו","שלה")}.`:n<last()-2||n>last()+3?"תאריך הלידה לא מסתדר עם תאריך האירוע. בדקו את השנה.":""};
const ages=()=>Array.from({length:last()+1},(_,i)=>i);
const year=i=>birthErr()?"":Math.min(+D().birth.slice(0,4)+i,+S.date.slice(0,4)), name=i=>i?`גיל ${i}`:"עד גיל חודש";
const done=i=>P[i]&&!P[i].wait&&!bad(P[i])&&!(P[i].many&&P[i].me==null);
const next=()=>ages().find(i=>!P[i]);
const steps=()=>on()?[["growth","תמונות הגדילה"]]:[];
// a choice on the second screen, beside the openers
const chip=()=>offered()?`<button class="chip ${D().on?"on":""}" data-gwon="1" aria-pressed="${!!D().on}">סרטון גדילה</button>`:"";
const about=()=>on()?`<p class="hint gwabout">סרטון גדילה: תמונה אחת מכל שנה, מהחודש הראשון ועד היום, שהופכות לסרטון אחד שבו ${w("הוא גדל","היא גדלה")} מול העיניים. את התמונות מעלים בהמשך.</p>`:"";
function slot(i){const p=P[i],b=p&&bad(p),need=p&&!b&&!p.wait&&p.many&&p.me==null;
 const say=!p?"":p.wait?`<p class="gwm">בודקים...</p>`:b?`<p class="gwm no" role="alert">${b}</p>`:p.warn.map(t=>`<p class="gwm wr">${t}</p>`).join("")||`<p class="gwm ok">תמונה מצוינת</p>`;
 return `<li class="gws ${b?"isbad":""} ${next()===i?"isnext":""}" id="gw-${i}"><div class="gwh"><b>${name(i)}</b><span>${year(i)}</span></div>
 ${p?`<div class="gwp"><img src="${p.url}" alt="${name(i)}, ${year(i)}"></div>`:`<button class="gwadd" id="gwup-${i}" data-gwup="${i}" aria-label="העלאת תמונה: ${name(i)}, ${year(i)}"><b>+</b><span>${next()===i?"זו הבאה בתור":"העלאת תמונה"}</span></button>`}
 ${say}${p&&!p.wait?`<div class="gwtools">${p.many&&!b?`<button class="btn ${need?"main":""}" data-gwwho="${i}">${need?w("סמנו מי הוא","סמנו מי היא"):"שינוי הסימון"}</button>`:""}<button class="btn" data-gwup="${i}">החלפה</button>
 <label class="gwmv">העברה<select data-gwmove="${i}" aria-label="העברת התמונה לגיל אחר"><option value="">לגיל אחר</option>${ages().filter(j=>j!==i).map(j=>`<option value="${j}">${name(j)} </option>`).join("")}</select></label></div>`:""}</li>`}
const bar=()=>{const n=ages().filter(done).length,a=ages().length;return `<b>${n} מתוך ${a}</b><span><i style="width:${a?n/a*100:0}%"></i></span>`};
function view(){const A=ages();return `<div class="gw"><h2>תמונה אחת מכל שנה</h2><p class="lead">${last()+1} תמונות: הראשונה עד גיל חודש, והאחרונה בגיל ${last()}. מעלים אחת אחרי השנייה. אי אפשר לדלג על שנה, כי כל תמונה הופכת לבאה אחריה.</p>
 <label class="f gwb">מתי ${w("הוא נולד","היא נולדה")}?<input type="date" id="gwBirth" value="${esc(D().birth)}" max="${dayISO(0)}"></label>
 ${D().birth&&birthErr()?`<p class="gwm no">${birthErr()}</p>`:""}
 ${A.length?`<section class="gwtips"><div><h3>ככה זה יוצא הכי טוב</h3><ul><li>${w("הוא לבד","היא לבד")} בתמונה</li><li>פנים ברורות, מול המצלמה</li><li>רואים גם את הגוף והבגדים</li><li>הקובץ המקורי מהגלריה</li></ul></div><div><h3>מה לא להעלות</h3><ul><li>בגד ים או תמונות מהים והבריכה</li><li>משקפי שמש או פנים מוסתרות</li><li>צילום מסך, קולאז' או פילטר</li><li>תמונה חשוכה או מטושטשת</li></ul></div></section>
 <div class="gwbar" id="gwBar" role="status">${bar()}</div><ol class="gwl" id="gwList">${A.map(slot).join("")}</ol>
 <label class="confirm"><input type="checkbox" id="gwOk" ${D().ok?"checked":""}><span>אני הורה או אפוטרופוס ${w("של הילד","של הילדה")}, ומסכימ/ה ש-KETA תשתמש בתמונות כדי ליצור את הסרטון הזה בבינה מלאכותית.</span></label>`:""}</div>`}
function validate(){const e=birthErr();if(e)return e;const A=ages();
 if(busy||A.some(i=>P[i]?.wait))return "עוד רגע, אנחנו בודקים את התמונות.";
 const miss=A.filter(i=>!P[i]||bad(P[i]));if(miss.length)return `חייבים תמונה אחת מכל שנה. חסר: ${miss.map(i=>name(i)).join(", ")}.`;
 const who=A.filter(i=>!done(i));if(who.length)return `סמנו ${w("מי הוא","מי היא")} בתמונות: ${who.map(name).join(", ")}.`;
 return D().ok?"":"חסר האישור של ההורה, בתחתית המסך."}
function rows(){const A=ages();return [["סרטון גדילה",`<b>${A.length} תמונות, ${year(0)} עד ${year(A.length-1)}</b><span class="gwstrip">${A.map(i=>`<span><img src="${P[i]?.url||""}" alt="${name(i)}"><em>${year(i)}</em></span>`).join("")}</span>`,"growth"]]}
/* ---------- the check ---------- */
async function inspect(p,i){const c=p.cv,small=Math.min(p.w,p.h);p.warn=[];p.many=false;p.me=null;
 if(small<300)return "התמונה קטנה מדי. העלו את הקובץ המקורי.";
 if(small<600)p.warn.push("התמונה קטנה, אז היא עלולה לצאת פחות חדה. אם יש קובץ גדול יותר, עדיף.");
 await Promise.race([SD.warm(),new Promise((_,no)=>setTimeout(no,90000,Error("slow")))]);
 const F=(await PhotoAI.faces(c)).slice(0,8);for(const f of F)await PhotoAI.embed(c,f);
 const real=F.filter(f=>f.turn<1.1),sure=real.filter(f=>f.v>=.75),L=sure.length?sure:real.slice(0,1),m=L[0];
 if(!m){if(i<2){p.warn.push("לא זיהינו פנים. בתינוקות זה קורה. ודאו שרואים את הפנים ברור.");return ""}return "לא מצאנו כאן פנים ברורות. אולי הן מוסתרות, מהצד או רחוקות מדי."}
 p.f=m;const near=L.filter(f=>f===m||f.v>=.85&&f.h>.45*m.h);   // a baby's hand can look like a face, so a second person needs a surer score
 
 if(near.length>1){p.many=true;p.box=near.map(f=>({x:f.x/p.w,y:f.y/p.h,w:f.w/p.w,h:f.h/p.h,f}));p.warn.push(MANY());return near.some(f=>!quality(f,p))?"":quality(m,p)}
 const q=quality(m,p);if(!q)soft(m,p);return q}
// what cannot be repaired is refused, what only costs quality is a warning: childhood photos are often old
const quality=(f,p)=>f.h<36?"הפנים רחוקות וקטנות מדי. צריך תמונה קרובה יותר.":f.light<32?"הפנים חשוכות מדי. נסו תמונה עם יותר אור.":f.sharp<18?"הפנים מטושטשות מדי. נסו תמונה חדה יותר.":"";
function soft(f,p){if(f.cut)p.warn.push("הפנים נחתכות בקצה. עדיף תמונה שרואים בה את כל הראש.");if(f.sharp<60)p.warn.push("התמונה קצת מטושטשת. אם יש חדה יותר, עדיף.");if(f.turn>.75)p.warn.push("הפנים מופנות הצידה. עדיף מול המצלמה.")}
function twins(){const A=ages();for(const i of A){const p=P[i];if(!p)continue;const t=A.find(j=>j<i&&P[j]&&!P[j].err&&(P[j].sum===p.sum||p.f&&P[j].f&&P[j].w===p.w&&P[j].h===p.h&&PhotoAI.like(P[j].f.e,p.f.e)>.995));p.dup=t==null?"":`זו אותה תמונה כמו במשבצת "${name(t)}". צריך תמונה אחרת.`}}
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",await b.arrayBuffer()))].join();
const here=()=>!S.sent&&!sending&&steps_()==="growth",steps_=()=>window.steps()[S.step]?.[0];
function redraw(){if(!here())return;const l=$("gwList");if(!l)return;const id=document.activeElement?.id;l.innerHTML=ages().map(slot).join("");$("gwBar").innerHTML=bar();if(id&&$(id))$(id).focus({preventScroll:true})}
const free=i=>{if(P[i]){URL.revokeObjectURL(P[i].url);delete P[i]}};
async function add(i,file){clear();busy++;let p,sum;try{sum=await hash(file);p=await SD.load(file)}finally{busy--}
 if(!p){fail("התמונה לא נפתחה. שמרו אותה כ-JPG ונסו שוב.");return}
 free(i);Object.assign(p,{sum,warn:[],many:false,me:null,dup:""});P[i]=p;redraw();
 const n=next();if(n!=null)$("gw-"+n)?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
 line=line.then(async()=>{try{p.err=await inspect(p,i)}catch(e){console.warn("photo check",e);p.warn=["התמונה התקבלה, אבל לא הצלחנו לבדוק אותה כאן. נבדוק אצלנו."]}p.wait=false;p.cv.width=p.cv.height=0;p.cv=null;twins();redraw()});return line}
const clear=()=>{err="";const e=$("main").querySelector(".err");if(e)e.textContent=""},fail=t=>{err=t;const e=$("main").querySelector(".err");if(e)e.textContent=t};
function move(a,b){const x=P[a],y=P[b];if(y)P[a]=y;else delete P[a];P[b]=x;clear();twins();redraw();$("gw-"+b)?.scrollIntoView({block:"center"})}
function who(i){const p=P[i],d=$("gwWho");d.dataset.i=i;$("gwWhoT").textContent=w("לחצו על הפנים שלו","לחצו על הפנים שלה");
 $("gwWhoP").innerHTML=`<img src="${p.url}" alt="">${p.box.map((b,j)=>`<button data-j="${j}" aria-pressed="${p.me===j}" aria-label="אדם ${j+1}" style="left:${(b.x-b.w*.65)*100}%;top:${(b.y-b.h*.65)*100}%;width:${b.w*130}%;height:${b.h*130}%"></button>`).join("")}`;d.showModal()}
function mark(j){const i=+$("gwWho").dataset.i,p=P[i],f=p.box[j].f,q=quality(f,p);$("gwWho").close();p.warn=[MANY()];p.err=q;p.me=j;p.f=f;if(!q)soft(f,p);twins();clear();redraw()}
/* ---------- sending ---------- */
const oid=()=>D().oid||=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,"0")).join("");
const file=i=>`age-${String(i).padStart(2,"0")}.jpg`,up=new Map();
async function upload(url,tell){const L=ages().map(i=>({name:file(i),blob:P[i].blob})),q=L.filter(f=>up.get(f.name)!==f.blob);let n=L.length-q.length;tell(n,L.length);
 const one=async f=>{for(let t=0;;t++){try{const r=await fetch(url,{method:"POST",body:JSON.stringify({file:{oid:oid(),name:f.name,data:await SD.b64(f.blob)}})}),j=await r.json();if(j.ok)break;throw Error(j.error||"refused")}catch(e){if(t>=2)throw e;await new Promise(r=>setTimeout(r,1500*(t+1)))}}up.set(f.name,f.blob);tell(++n,L.length)};
 await Promise.all([0,1].map(async()=>{while(q.length)await one(q.shift())}))}
async function pretend(tell){const n=ages().length;for(let i=0;i<=n;i++){tell(i,n);await new Promise(r=>setTimeout(r,120))}}
// who: where the child is in a photo with several people, in thousandths of the width and height
const payload=()=>({oid:oid(),birth:D().birth,first:year(0),files:ages().map(file),who:Object.fromEntries(ages().filter(i=>P[i].many).map(i=>{const b=P[i].box[P[i].me];return [i,[b.x,b.y,b.w,b.h].map(v=>Math.round(v*1000))]})),parent:!!D().ok});
/* ---------- events ---------- */
function click(d){if(d.gwon){D().on=!D().on;err="";const y=scrollY;render();scrollTo(0,y);document.querySelector("[data-gwon]")?.focus({preventScroll:true});return true}
 if(d.gwup!=null){aim=+d.gwup;picker.click();return true}if(d.gwwho!=null){who(+d.gwwho);return true}return false}
function wire(){picker=document.createElement("input");picker.type="file";picker.accept="image/*";picker.hidden=true;picker.id="gwPicker";picker.onchange=()=>{const f=picker.files[0];picker.value="";if(f)add(aim,f)};document.body.append(picker);
 $("main").addEventListener("change",e=>{const t=e.target;if(t.id==="gwBirth"){D().birth=t.value;err="";const y=scrollY;render();scrollTo(0,y);if(!birthErr())SD.warm().catch(()=>{})}else if(t.id==="gwOk"){D().ok=t.checked;clear()}else if(t.dataset.gwmove!=null&&t.value!=="")move(+t.dataset.gwmove,+t.value)});
 $("gwWhoP").addEventListener("click",e=>{const b=e.target.closest("button");if(b)mark(+b.dataset.j)});$("gwWhoX").onclick=()=>$("gwWho").close()}
return{EMPTY,on,steps,chip,about,offered,view,validate,rows,click,wire,upload,pretend,payload,add,count:()=>ages().length,photos:P}})();

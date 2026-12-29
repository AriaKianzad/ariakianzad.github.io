(function(){
"use strict";
var questions=[
{label:"حال‌وهوا",eyebrow:"مرحله‌ی اول · حال‌وهوا",title:"قرارمون چه حال‌وهوایی داشته باشه؟",desc:"اولین چیزی که به دلت نزدیک‌تره رو انتخاب کن.",hint:"هر وقت آماده‌ای، ادامه بده.",choices:[["☕","آروم و دنج","یه جای گرم و گفت‌وگوی طولانی"],["🧭","کمی ماجراجویی","یه تجربه‌ی تازه و متفاوت"],["🌷","رمانتیک و آروم","قدم‌زدن و تماشای غروب"],["🎈","خنده و شیطنت","سبک، راحت و بی‌تکلف"]]},
{label:"برنامه",eyebrow:"مرحله‌ی دوم · انتخاب برنامه",title:"کدوم سناریو بیشتر به دلت می‌شینه؟",desc:"هرکدوم بیشتر لبخند آورد، همونه.",hint:"سلیقه‌ی تو اولویته.",choices:[["🥐","کافه و گپ‌وگفت","قهوه، دسر و حرف‌های نگفته"],["🍝","یه شام دونفره","یه جای خوشمزه و حال خوب"],["🌆","قدم‌زدن و کشف شهر","بی‌مسیر مشخص، باهم"],["🎬","فیلم یا تجربه‌ی فرهنگی","سینما، گالری یا کتاب‌فروشی"],["🎁","یه سورپرایز کوچیک","با هماهنگی و سلیقه‌ی هردومون"],["💬","باهم تصمیم بگیریم","ایده‌ها رو دونفره پیدا کنیم"]]},
{label:"زمان",eyebrow:"مرحله‌ی سوم · زمان مناسب",title:"کی برات دل‌چسب‌تره؟",desc:"این فقط یه پیشنهاد اولیه‌ست؛ هر زمان دیگه‌ای هم می‌تونه بهتر باشه.",hint:"قرار خوب، زمان خوب هم می‌خواد.",choices:[["🌱","همین هفته","زودتر از چیزی که فکر می‌کنیم"],["🌙","آخر هفته","وقتی برنامه‌ها سبک‌ترن"],["🕊️","یه روز خلوت‌تر","وقتی با خیال راحت وقت داشته باشیم"],["⏳","فعلاً مشخص نیست","بعداً درباره‌ش حرف می‌زنیم"]]},
{label:"آمادگی",eyebrow:"مرحله‌ی چهارم · سؤال یک‌میلیون‌تومنی",title:"خب ملیکا… الان چه حسی داری؟",desc:"این‌جا جواب واقعی تو مهمه؛ حتی اگه جوابش نه باشه. قول می‌دیم درام درست نکنیم. 😌",hint:"جواب صادقانه از هر پایان‌بندی بامزه‌تره.",choices:[["💌","آره! بریم یه قرار بچینیم","چراغ سبز روشن شد؛ بریم سراغ جزئیات."],["🌸","شاید… اول بیشتر هماهنگ کنیم","تعلیق داستان حفظ می‌شه؛ کاملاً قابل قبوله."],["🍃","نه، فعلاً نه","این دکمه کمی بازیگوشه؛ انتخابت کاملاً محترمه."],["🧸","من فقط اومده بودم بازی کنم","همین هم یک انتخاب معتبره؛ ممنون که بازی کردی."]]}
];
var values=[null,null,null,null],step=0,resultText="",toastTimer,noDodgeCount=0,lastDrawnStep=-1;
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function show(id){document.querySelectorAll(".view").forEach(function(v){v.classList.toggle("active",v.id===id)});document.querySelector(".card").scrollIntoView({behavior:"smooth",block:"center"})}
function draw(){
if(step!==lastDrawnStep){noDodgeCount=0;lastDrawnStep=step}
var q=questions[step];$("stepLabel").textContent=(step+1)+" از ۴";$("stepName").textContent=q.label;$("fill").style.width=((step+1)*25)+"%";$("eyebrow").textContent=q.eyebrow;$("question").textContent=q.title;$("description").textContent=q.desc;$("hint").textContent=q.hint;$("error").textContent="";
$("next").innerHTML=step===3?'دیدن نتیجه <span class="arrow">←</span>':'مرحله‌ی بعد <span class="arrow">←</span>';
$("back").style.visibility=step===0?"hidden":"visible";
$("options").innerHTML=q.choices.map(function(c,i){return '<button class="option'+(values[step]===i?" selected":"")+'" type="button" data-choice="'+i+'" aria-pressed="'+(values[step]===i?'true':'false')+'"><span class="ico">'+c[0]+'</span><span><span class="otitle">'+esc(c[1])+'</span><span class="odesc">'+esc(c[2])+'</span></span></button>'}).join("");
var reactions=[
["شروع با قهوه؟ انتخاب امن و هوشمندانه‌ایه ☕","ماجراجویی؟ پس آدرنالین هم مهمونه قراره! 🧭","غروب و قدم‌زدن… انتخابت زیادی سینماییه 🌷","خنده و شیطنت ثبت شد؛ آریا باید آماده باشه 🎈"],
["کافه انتخاب شد؛ حالا فقط کیک نباید دیر کنه 🥐","شام دونفره؟ منوی رستوران از همین الان مضطرب شد 🍝","شهرگردی؛ گوگل‌مپ وارد بازی می‌شه 🌆","فیلم و گالری؛ سلیقه‌ات امتیاز هنری گرفت 🎬","سورپرایز کوچیک؛ اسپویل نمی‌کنیم 🎁","تصمیم دونفره؛ دیپلماسی در بالاترین سطح 💬"],
["همین هفته؟ سرعت عمل رو دوست داریم 🌱","آخر هفته؛ تقویم نفس راحتی کشید 🌙","روز خلوت‌تر؛ بدون عجله و با حوصله 🕊️","فعلاً نامشخص؛ این پرونده باز می‌مونه ⏳"],
["چراغ سبز! یه نفر پشت صحنه داره لبخند می‌زنه 💌","شاید هم جواب خوبیه؛ هیچ عجله‌ای نیست 🌸","نه، دریافت شد. انتخاب تو محترمه؛ حتی اگه دکمۀ فراریه 🍃","قبول! بازی کردی و امتیاز بازیگوشی گرفتی 🧸"]
];
$("reaction").textContent=values[step]===null?"":reactions[step][values[step]];
$("noEscape").hidden=step!==3||noDodgeCount===0||values[3]!==null;
show("game");
}
function dodgeNoButton(btn){
if(noDodgeCount>=2)return;
noDodgeCount++;
var moves=[{x:"42px",y:"12px",r:"3deg"},{x:"-34px",y:"-13px",r:"-3deg"}];
var move=moves[noDodgeCount-1];
btn.style.setProperty("--dodge-x",move.x);btn.style.setProperty("--dodge-y",move.y);btn.style.setProperty("--dodge-r",move.r);btn.classList.add("is-dodging");
$("noEscape").hidden=false;
$("noPrankStatus").textContent=noDodgeCount===1?"اوه! جاخالی داد 😈":"این دکمه فکر کرده قهرمان فیلم اکشنه! 😅";
}
$("options").addEventListener("pointerenter",function(e){var b=e.target.closest('[data-choice="2"]');if(step===3&&b&&e.pointerType==="mouse")dodgeNoButton(b);},true);
$("options").addEventListener("click",function(e){var b=e.target.closest("[data-choice]");if(!b)return;var choice=Number(b.dataset.choice);if(step===3&&choice===2&&e.detail!==0&&noDodgeCount<2){dodgeNoButton(b);return;}values[step]=choice;draw();if(step===3&&choice===2)toast("باشه، جدی گرفتم؛ همین انتخاب توئه. 🍃");});
$("honestNo").addEventListener("click",function(){values[3]=2;draw();toast("پیام روشنه؛ عجله‌ای در کار نیست. 🍃");});
$("start").addEventListener("click",function(){step=0;draw()});
$("back").addEventListener("click",function(){if(step>0){step--;draw()}else show("welcome")});
$("next").addEventListener("click",function(){if(values[step]===null){$("error").textContent="یکی از گزینه‌ها رو انتخاب کن؛ هرکدوم که به حس الانت نزدیک‌تره.";return}if(step<3){step++;draw()}else finish()});
function finish(){
var ready=values[3]===0,maybe=values[3]===1;
$("resultTitle").textContent=ready?"پس بریم یه قرار بسازیم؟":maybe?"پس هنوز داریم کشف می‌کنیم…":"ممنون که حس واقعیت رو گفتی.";
$("resultSub").textContent=ready?"این یعنی چراغ سبز برای شروع برنامه‌ریزی؛ جزئیاتش رو باهم هماهنگ می‌کنیم.":maybe?"هیچ عجله‌ای نیست. می‌تونین بیشتر حرف بزنین و هر وقت هر دو راحت بودین تصمیم بگیرین.":"قرار خوب وقتی خوبه که هر دو نفر دلشون بخواد. لازم نیست چیزی رو جلو بندازی.";
var rows=[["حال‌وهوای دلخواه",questions[0].choices[values[0]][1]],["مدل قرار",questions[1].choices[values[1]][1]],["زمان پیشنهادی",questions[2].choices[values[2]][1]],["حس الان",questions[3].choices[values[3]][1]]];
$("summary").innerHTML=rows.map(function(r){return '<div class="row"><span>'+r[0]+'</span><b>'+esc(r[1])+'</b></div>'}).join("");
var line=ready?"آریا، من برای یه قرار باهات آماده‌ام. بیا یه روز خوب براش پیدا کنیم. 💌":maybe?"آریا، شاید برای قرار آماده بشم؛ دوست دارم اول بیشتر باهم هماهنگ کنیم. 🌸":"آریا، فعلاً برای قرار آماده نیستم. ممنون که بهم فرصت دادی راحت و صادقانه انتخاب کنم. 🍃";
$("message").textContent=line;
resultText="سلام آریا! من بازی قرارِ ملیکا رو انجام دادم. 💗\n\nحال‌وهوای موردعلاقه‌م: "+rows[0][1]+"\nمدل قرار: "+rows[1][1]+"\nزمان پیشنهادی: "+rows[2][1]+"\nحس الانم: "+rows[3][1]+"\n\n"+line;
show("result");if(ready)confetti();
}
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){$("toast").classList.remove("show")},2600)}
function copyFallback(){var a=document.createElement("textarea");a.value=resultText;a.readOnly=true;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();toast(ok?"پیام کپی شد؛ حالا برای آریا بفرستش.":"کپی خودکار انجام نشد؛ متن پیام رو دستی کپی کن.")}
$("copy").addEventListener("click",async function(){if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(resultText);toast("پیام کپی شد؛ حالا برای آریا بفرستش.");return}catch(e){}}copyFallback()});
$("share").addEventListener("click",async function(){if(navigator.share){try{await navigator.share({title:"نتیجه‌ی بازی قرارِ ملیکا",text:resultText});return}catch(e){if(e&&e.name==="AbortError")return}}copyFallback()});
$("restart").addEventListener("click",function(){values=[null,null,null,null];resultText="";step=0;noDodgeCount=0;lastDrawnStep=-1;show("welcome")});
function confetti(){var root=$("confetti"),colors=["#d77b98","#efbdc9","#a94c70","#e7ae7b","#f7d9de"];root.innerHTML="";for(var i=0;i<38;i++){var el=document.createElement("i");el.style.left=Math.random()*100+"%";el.style.background=colors[i%colors.length];el.style.setProperty("--drift",(Math.random()*180-90)+"px");el.style.animationDelay=Math.random()*.65+"s";root.appendChild(el)}setTimeout(function(){root.innerHTML=""},3700)}
})();

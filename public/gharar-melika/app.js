(function(){
"use strict";
var questions=[
{label:"حال‌وهوای پنج‌شنبه",title:"برای پنج‌شنبه چه حال‌وهوایی رو بیشتر دوست داری؟",choices:[["☕","آروم و دنج باشه"],["🎈","پر از خنده و شیطنت"],["🧭","کمی ماجراجویی داشته باشه"],["🌷","از همه‌ش یه کم داشته باشه"]]},
{label:"حدس سورپرایز",title:"فکر می‌کنی من برای پنج‌شنبه چی چیدم؟",choices:[["🗺️","یه جای تازه توی برنامه‌ست؟"],["🍰","یه برنامه‌ی خوشمزه‌ست؟"],["🎡","یه تجربه‌ی متفاوت چیدم؟"],["🤫","هیچ حدسی ندارم؛ خودت رو کن!"]]},
{label:"باز کردن سورپرایز",title:"خب ملیکا… سورپرایز رو باز کنم؟",choices:[["💌","آره، دیگه کنجکاوم کردی!"],["🌸","یه راهنمایی کوچولو بده"],["🍃","نه، برای پنج‌شنبه نگهش دار"],["🧸","من فقط اومدم بازی کنم"]]}
];
var values=[null,null,null],step=0,noDodgeCount=0,lastDrawnStep=-1;var $=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function show(id){document.querySelectorAll(".view").forEach(function(v){v.classList.toggle("active",v.id===id)});document.querySelector(".card").scrollIntoView({behavior:"smooth",block:"center"})}
function draw(){
if(step!==lastDrawnStep){noDodgeCount=0;lastDrawnStep=step}
var q=questions[step];
$("stepLabel").textContent=(step+1)+" از ۳";
$("stepName").textContent=q.label;
$("fill").style.width=(((step+1)/3)*100)+"%";
$("question").textContent=q.title;
$("error").textContent="";
$("next").innerHTML=step===2?'دیدن سورپرایز <span class="arrow">←</span>':'مرحله‌ی بعد <span class="arrow">←</span>';
$("back").style.visibility=step===0?"hidden":"visible";
$("options").innerHTML=q.choices.map(function(c,i){
return '<button class="option'+(values[step]===i?" selected":"")+'" type="button" data-choice="'+i+'" aria-pressed="'+(values[step]===i?'true':'false')+'"><span class="ico">'+c[0]+'</span><span><span class="otitle">'+esc(c[1])+'</span></span></button>';
}).join("");
$("noEscape").hidden=step!==2||noDodgeCount===0||values[2]!==null;
show("game");
}
function dodgeNoButton(btn){
if(noDodgeCount>=2)return;
noDodgeCount++;
var moves=[{x:"42px",y:"12px",r:"3deg"},{x:"-34px",y:"-13px",r:"-3deg"}];
var move=moves[noDodgeCount-1];
btn.style.setProperty("--dodge-x",move.x);
btn.style.setProperty("--dodge-y",move.y);
btn.style.setProperty("--dodge-r",move.r);
btn.classList.add("is-dodging");
$("noEscape").hidden=false;
}
$("options").addEventListener("pointerenter",function(e){
var b=e.target.closest('[data-choice="2"]');
if(step===2&&b&&e.pointerType==="mouse")dodgeNoButton(b);
},true);
$("options").addEventListener("click",function(e){
var b=e.target.closest("[data-choice]");
if(!b)return;
var choice=Number(b.dataset.choice);
if(step===2&&choice===2&&e.detail!==0&&noDodgeCount<2){dodgeNoButton(b);return;}
values[step]=choice;
draw();
});
$("honestNo").addEventListener("click",function(){values[2]=2;finish();});
$("start").addEventListener("click",function(){step=0;draw()});
$("back").addEventListener("click",function(){if(step>0){step--;draw()}else show("welcome")});
$("next").addEventListener("click",function(){
if(values[step]===null){$("error").textContent="یکی از گزینه‌ها رو انتخاب کن.";return;}
if(step===2&&values[2]===2){finish();return;}
if(step<2){step++;draw()}else finish();
});
function finish(){
var reveal=values[2];
var titles=[
"پس اینم یه تیکه از سورپرایز من…",
"باشه، یه راهنمایی کوچولو می‌دم…",
"قبول؛ سورپرایز رو برای پنج‌شنبه نگه می‌دارم.",
"تو برای بازی اومدی، منم فرصت رو غنیمت شمردم!"
];
var messages=[
"من پنج‌شنبه رو از صبح تا شب برای خودمون کنار گذاشتم و برنامه‌ش رو چیدم. جزئیاتش رو نگه می‌دارم برای همون روز؛ دلم می‌خواد با هم کشفش کنیم. ❤️",
"یه راهنمایی: پنج‌شنبه از صبح تا شب کنار همیم. برنامه‌ش رو چیدم، ولی قرار نیست همین الان همه‌چیز رو لو بدم. باقی‌ش برای خود روز.",
"قبول، سورپرایز رو برای پنج‌شنبه نگه می‌دارم. فقط می‌خواستم یه کم کنجکاوت کنم؛ جزئیاتش بمونه برای وقتی که با همیم. ❤️",
"یه خبر کوچیک از طرف من: پنج‌شنبه از صبح تا شب رو برای خودمون کنار گذاشتم. برنامه‌ش با منه؛ باقی‌ش سورپرایز."
];
$("resultTitle").textContent=titles[reveal];
$("resultSub").textContent=messages[reveal];
show("result");
if(reveal===0)confetti();
}
$("restart").addEventListener("click",function(){
values=[null,null,null];step=0;noDodgeCount=0;lastDrawnStep=-1;
$("noEscape").hidden=true;
show("welcome");
});
function confetti(){
var root=$("confetti"),colors=["#d77b98","#efbdc9","#a94c70","#e7ae7b","#f7d9de"];
root.innerHTML="";
for(var i=0;i<38;i++){
var el=document.createElement("i");
el.style.left=Math.random()*100+"%";
el.style.background=colors[i%colors.length];
el.style.setProperty("--drift",(Math.random()*180-90)+"px");
el.style.animationDelay=Math.random()*.65+"s";
root.appendChild(el);
}
setTimeout(function(){root.innerHTML=""},3700);
}
})();
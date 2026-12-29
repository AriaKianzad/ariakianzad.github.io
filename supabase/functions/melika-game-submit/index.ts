const SITE_ORIGIN="https://ariakianzad.github.io";
const MAX_BODY_BYTES=8*1024;
const REPLY_TO="no-reply@ariakianzad.github.io";
const corsHeaders={
  "Access-Control-Allow-Origin":SITE_ORIGIN,
  "Access-Control-Allow-Headers":"content-type",
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Access-Control-Max-Age":"86400",
  "Vary":"Origin"
};
const choiceLabels=[
  ["آروم و دنج","خنده و شیطنت","یه‌کم ماجراجویی","ترکیبی از همه"],
  ["یه جای تازه؟","یه قرار خوشمزه؟","یه تجربه‌ی متفاوت؟","خودت رو کن!"],
  ["آره، کنجکاوم!","یه راهنمایی بده","برای پنج‌شنبه نگهش دار","من فقط اومدم بازی کنم"]
];
const questionLabels=["حال‌وهوای پنج‌شنبه","حدس سورپرایز","باز کردن سورپرایز"];
class PublicRequestError extends Error {}
class ServiceUnavailableError extends PublicRequestError {}
class PayloadTooLargeError extends PublicRequestError {}

function json(data:unknown,status=200){
  return new Response(JSON.stringify(data),{status,headers:{
    ...corsHeaders,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"
  }});
}
function readSecret(name:string):string{return (Deno.env.get(name)||"").trim();}
function serviceKey():string{
  const raw=readSecret("SUPABASE_SECRET_KEYS");
  if(raw){
    try{
      const parsed=JSON.parse(raw) as Record<string,unknown>;
      if(typeof parsed.default==="string"&&parsed.default.trim())return parsed.default.trim();
    }catch{/* use legacy server-only service key */}
  }
  return readSecret("SUPABASE_SERVICE_ROLE_KEY");
}
function clientIp(request:Request):string|null{
  const direct=request.headers.get("cf-connecting-ip")?.trim();
  if(!direct||direct.length>64||/[,;\s]/.test(direct))return null;
  return direct.toLowerCase();
}
async function readLimitedBody(request:Request):Promise<string>{
  const reader=request.body?.getReader();
  if(!reader)return "";
  const chunks:Uint8Array[]=[];
  let total=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      total+=value.byteLength;
      if(total>MAX_BODY_BYTES){
        try{await reader.cancel();}catch{/* size limit takes precedence */}
        throw new PayloadTooLargeError("حجم درخواست بیش از حد مجازه.");
      }
      chunks.push(value);
    }
  }finally{reader.releaseLock();}
  const bytes=new Uint8Array(total);
  let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return new TextDecoder().decode(bytes);
}
function escapeHtml(value:string):string{
  return value.replace(/[&<>"']/g,(character)=>{
    const map:Record<string,string>={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
    return map[character];
  });
}
async function fingerprint(ip:string,secret:string):Promise<string>{
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),
    {name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const digest=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode("melika-game:"+ip));
  return Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,"0")).join("");
}
async function consumeRateLimit(ip:string,url:string,secret:string):Promise<boolean>{
  const hash=await fingerprint(ip,secret);
  const response=await fetch(url+"/rest/v1/rpc/consume_blog_contact_rate_limit",{
    method:"POST",
    headers:{apikey:secret,"Content-Type":"application/json","Content-Profile":"public","Accept-Profile":"public"},
    body:JSON.stringify({p_fingerprint:hash}),
    signal:AbortSignal.timeout(8000)
  });
  if(!response.ok){
    console.error("melika-game-submit rate limiter failed",{status:response.status});
    throw new ServiceUnavailableError("ارسال انتخاب‌ها موقتاً در دسترس نیست.");
  }
  return await response.json().catch(()=>false)===true;
}
function handleError(error:unknown):Response{
  if(error instanceof PublicRequestError){
    return json({error:error.message},error instanceof ServiceUnavailableError?503:error instanceof PayloadTooLargeError?413:400);
  }
  const detail=error instanceof Error?error.message:"Unknown failure";
  console.error("melika-game-submit unexpected failure",{message:detail.slice(0,160)});
  return json({error:"ارسال ایمیل انجام نشد. لطفاً دوباره تلاش کنید."},502);
}
Deno.serve(async(request:Request)=>{
  const origin=request.headers.get("origin");
  if(request.method==="OPTIONS"){
    if(origin!==SITE_ORIGIN)return new Response(null,{status:403});
    return new Response(null,{status:204,headers:corsHeaders});
  }
  if(request.method!=="POST")return json({error:"Method not allowed."},405);
  if(origin!==SITE_ORIGIN)return json({error:"Origin not allowed."},403);
  if(!(request.headers.get("content-type")||"").toLowerCase().includes("application/json")){
    return json({error:"فرمت درخواست معتبر نیست."},415);
  }
  try{
    const declared=Number(request.headers.get("content-length")||0);
    if(declared>MAX_BODY_BYTES)return json({error:"حجم درخواست بیش از حد مجازه."},413);
    const parsed=JSON.parse(await readLimitedBody(request)) as unknown;
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return json({error:"محتوای درخواست معتبر نیست."},400);
    const body=parsed as Record<string,unknown>;
    if(typeof body.companyFax==="string"&&body.companyFax.trim())return json({ok:true});
    const submissionId=typeof body.submissionId==="string"?body.submissionId.trim():"";
    const answers=body.answers;
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)){
      return json({error:"شناسهٔ ارسال معتبر نیست."},400);
    }
    if(!Array.isArray(answers)||answers.length!==3||
      !answers.every((answer)=>Number.isInteger(answer)&&answer>=0&&answer<=3)){
      return json({error:"انتخاب‌ها کامل یا معتبر نیستن."},400);
    }
    const address=clientIp(request);
    if(!address)return json({error:"اتصال امن برقرار نشد؛ صفحه رو دوباره باز کن و تلاش کن."},503);
    const supabaseUrl=readSecret("SUPABASE_URL").replace(/\/+$/,"");
    const secret=serviceKey();
    const appsScriptUrl=readSecret("GOOGLE_APPS_SCRIPT_URL");
    const appsScriptToken=readSecret("GOOGLE_APPS_SCRIPT_TOKEN");
    if(!supabaseUrl||!secret||!appsScriptUrl||!appsScriptToken){
      console.error("melika-game-submit required server configuration is unavailable");
      return json({error:"سرویس ایمیل هنوز کامل پیکربندی نشده."},503);
    }
    let scriptUrl:URL;
    try{scriptUrl=new URL(appsScriptUrl);}catch{return json({error:"نشانی سرویس ایمیل معتبر نیست."},503);}
    if(scriptUrl.protocol!=="https:"||scriptUrl.hostname!=="script.google.com"||!scriptUrl.pathname.includes("/macros/s/")){
      return json({error:"نشانی سرویس ایمیل معتبر نیست."},503);
    }
    if(!await consumeRateLimit(address,supabaseUrl,secret)){
      return json({error:"تعداد تلاش‌ها بیش از حد مجازه؛ کمی بعد دوباره امتحان کن."},429);
    }
    const rows=(answers as number[]).map((answer,index)=>[questionLabels[index],choiceLabels[index][answer]]);
    const sentAt=new Date().toISOString();
    const htmlRows=rows.map(([label,value])=>
      "<tr><th style=\\"padding:12px 14px;text-align:right;background:#f5eee9;color:#61404f;white-space:nowrap\\">"+
      escapeHtml(label)+"</th><td style=\\"padding:12px 14px;border-bottom:1px solid #eee1e1;color:#2d2936\\">"+
      escapeHtml(value)+"</td></tr>").join("");
    const html="<div dir=\\"rtl\\" style=\\"font-family:Tahoma,Arial,sans-serif;max-width:620px;margin:auto;color:#29263a;line-height:2\\">"+
      "<div style=\\"padding:22px;border-radius:18px;background:#1b2038;color:#fff4ef\\">"+
      "<p style=\\"margin:0 0 4px;color:#f0c98e;font-size:12px\\">قرار پنج‌شنبه</p>"+
      "<h2 style=\\"margin:0;font-size:22px\\">انتخاب‌های ملیکا</h2></div>"+
      "<p style=\\"margin:18px 0 10px\\">ملیکا مسیر رو به پایان رسوند. این‌ها انتخاب‌هاشن:</p>"+
      "<table style=\\"width:100%;border-collapse:collapse;border:1px solid #eee1e1\\">"+htmlRows+"</table>"+
      "<p style=\\"margin:16px 0 0;color:#7e7280;font-size:12px\\">زمان ثبت: "+escapeHtml(sentAt)+"</p></div>";
    const textBody=rows.map(([label,value])=>label+": "+value).join("\\n")+"\\n\\nزمان ثبت: "+sentAt;
    const mailResponse=await fetch(scriptUrl.toString(),{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        token:appsScriptToken,submissionId,
        subject:"قرار ملیکا | انتخاب‌های ملیکا برای پنج‌شنبه",
        html,text:textBody,replyTo:REPLY_TO
      }),
      signal:AbortSignal.timeout(20000),redirect:"follow"
    });
    const scriptPayload=await mailResponse.json().catch(()=>({})) as {ok?:boolean;error?:string};
    if(!mailResponse.ok||scriptPayload.ok!==true){
      console.error("melika-game-submit Gmail relay rejected delivery",{
        status:mailResponse.status,
        reason:typeof scriptPayload.error==="string"?scriptPayload.error.slice(0,120):"unknown"
      });
      return json({error:"ارسال ایمیل انجام نشد؛ دوباره تلاش کن."},502);
    }
    console.info("melika-game-submit email accepted",{answersCount:rows.length});
    return json({ok:true});
  }catch(error){return handleError(error);}
});
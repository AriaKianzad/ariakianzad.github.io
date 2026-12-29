import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");
const [html,app,css,endpoint,configText] = await Promise.all([
  read("public/gharar-melika/index.html"),
  read("public/gharar-melika/app.js"),
  read("public/gharar-melika/style.css"),
  read("supabase/functions/melika-game-submit/index.ts"),
  read("supabase/config.toml")
]);
assert.match(html,/connect-src[^"]*bkohdqwecnvbmeaiuyyx\.supabase\.co/);
assert.match(html,/انتخاب‌هات برای آریا ایمیل می‌شن/);
assert.match(html,/id="emailStatus"/);
assert.match(html,/id="retryEmail"/);
new Function(app.replace(/^import\s+.*;\s*/m,""));
assert.match(app,/functions\/v1\/melika-game-submit/);
assert.match(app,/sb_publishable_[A-Za-z0-9_-]+/);
assert.match(app,/"apikey": SUPABASE_PUBLISHABLE_KEY/);
assert.match(app,/crypto\.randomUUID/);
assert.match(app,/const answers = state\.answers\.slice\(\)/);
assert.match(app,/state\.submissionId !== submissionId/);
assert.match(app,/state\.emailDelivery === "sent" \|\| state\.emailDelivery === "sending"/);
assert.match(app,/\$\("retryEmail"\)\.addEventListener/);
assert.match(app,/sendSelectionEmail\(\)/);
assert.doesNotMatch(app,/GOOGLE_APPS_SCRIPT_TOKEN|SUPABASE_SECRET_KEYS|SUPABASE_SERVICE_ROLE_KEY/);
assert.match(app,/createDynamicsCompressor/);
assert.match(app,/createConvolver/);
assert.match(app,/createAnalyser/);
assert.match(app,/setTargetAtTime\(0\.38/);
assert.match(app,/\}, 640\)/);
assert.match(app,/state\.musicEnergy/);
assert.match(app,/Math\.atan2\(tangent\.x, tangent\.z\)/);
assert.match(app,/data\.bouquet\.rotation\.z/);
assert.match(app,/applyHugPose/);
assert.match(css,/@media \(max-width: 700px\)/);
assert.match(css,/align-items: flex-start/);
assert.match(css,/max-height: min\(48svh,\s*440px\)/);
assert.match(css,/min-height: 52px/);
assert.match(css,/music-toggle \{ min-height: 44px/);
assert.match(css,/env\(safe-area-inset-top\)/);
assert.match(css,/@media \(hover: none\)/);
assert.match(css,/prefers-reduced-motion/);
assert.match(endpoint,/Access-Control-Allow-Origin":\s*SITE_ORIGIN/);
assert.match(endpoint,/Access-Control-Allow-Headers":"apikey, content-type"/);
assert.match(endpoint,/origin!==SITE_ORIGIN/);
assert.match(endpoint,/MAX_BODY_BYTES/);
assert.match(endpoint,/request\.body\?\.getReader\(\)/);
assert.match(endpoint,/companyFax/);
assert.match(endpoint,/cf-connecting-ip/);
assert.match(endpoint,/crypto\.subtle\.sign\("HMAC"/);
assert.match(endpoint,/consume_blog_contact_rate_limit/);
assert.match(endpoint,/SUPABASE_SECRET_KEYS/);
assert.match(endpoint,/GOOGLE_APPS_SCRIPT_URL/);
assert.match(endpoint,/GOOGLE_APPS_SCRIPT_TOKEN/);
assert.match(endpoint,/scriptUrl\.hostname!=="script\.google\.com"/);
assert.match(endpoint,/submissionId/);
assert.match(endpoint,/answers\.length!==3/);
assert.match(endpoint,/answer>=0&&answer<=3/);
assert.match(endpoint,/choiceLabels/);
assert.match(endpoint,/replyTo:REPLY_TO/);
assert.doesNotMatch(endpoint,/Access-Control-Allow-Origin": "\*"/);
assert.match(configText,/\[functions\.melika-game-submit\]\s+verify_jwt = false/);
console.log("Melika contract passed: mobile composition, reduced motion, richer animation/audio, email disclosure, idempotent email UI and server-side mail protections.");

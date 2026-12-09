import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script } from "node:vm";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");
const [
  editorCore, editorApp, editorHtml, editorCss, adminEdge, fetchBlog,
  sitemap, rss, workflow, adminPage
] = await Promise.all([
  read("public/admin/blog/editor-core.js"),
  read("public/admin/blog/app.js"),
  read("public/admin/blog/index.html"),
  read("public/admin/blog/blog.css"),
  read("supabase/functions/blog-admin/index.ts"),
  read("scripts/fetch-blog-content.mjs"),
  read("src/app/sitemap.ts"),
  read("src/app/blog/feed.xml/route.ts"),
  read(".github/workflows/deploy.yml"),
  read("public/admin/index.html"),
]);

const coreScriptIndex = editorHtml.indexOf("editor-core.js");
const appScriptIndex = editorHtml.indexOf("./app.js");
assert.ok(coreScriptIndex >= 0 && appScriptIndex > coreScriptIndex,
  "the editor engine must load before the CMS application");
assert.ok(editorHtml.includes('editor-core.js?v=20261203-1'),
  "the editor core asset must use a fresh cache key after focus behavior changes");
assert.ok(editorHtml.includes('role="toolbar"') && editorHtml.includes('aria-label="ابزارهای ویرایش متن"'),
  "the formatting controls must expose a named accessible toolbar");
assert.ok(editorHtml.includes('data-command="undo"') && editorHtml.includes('data-command="redo"'),
  "undo and redo controls must be available");
for (const command of [
  "formatBlock", "bold", "italic", "underline", "strike",
  "insertUnorderedList", "insertOrderedList", "insertCodeBlock",
  "insertTable", "insertHorizontalRule"
]) {
  assert.ok(editorHtml.includes('data-command="' + command + '"'),
    "the editor toolbar must expose " + command);
}
assert.ok(editorHtml.includes('id="editor-save-status"') && editorHtml.includes('id="editor-word-count"'),
  "the editing surface must expose autosave and word-count feedback");
assert.ok(editorHtml.includes('name="robots" content="noindex, nofollow, noarchive"'),
  "the CMS must remain noindex");

const insertLinkMouseDown = editorApp.indexOf('$("#insert-link").addEventListener("mousedown",(event)=>{');
const insertLinkClick = editorApp.indexOf('$("#insert-link").addEventListener("click",insertLink);');
const insertLinkMouseDownHandler = insertLinkMouseDown >= 0 && insertLinkClick > insertLinkMouseDown
  ? editorApp.slice(insertLinkMouseDown, insertLinkClick)
  : "";
assert.ok(insertLinkMouseDown >= 0 && insertLinkClick > insertLinkMouseDown &&
  insertLinkMouseDownHandler.includes("state.richEditor?.captureSelection();") &&
  insertLinkMouseDownHandler.includes("event.preventDefault();"),
  "the link toolbar must save the selected article range and prevent focus loss before its click handler runs");

assert.ok(editorCore.includes("class BlogRichEditor") &&
  editorCore.includes("snapshot()") &&
  editorCore.includes("nodePath(node)") &&
  editorCore.includes("undo()") &&
  editorCore.includes("redo()") &&
  editorCore.includes("maxHistory = 120"),
  "the editor must maintain bounded history snapshots and restore selections");

assert.ok(editorCore.includes("const activeElement = document.activeElement;") &&
  editorCore.includes("if (activeElement !== this.root && !this.root.contains(activeElement)) return null;") &&
  editorCore.includes("if (activeElement !== this.root && !this.root.contains(activeElement)) return;"),
  "saved editor selections must never steal the caret from inputs or textareas outside the contenteditable root");

// Exercise the actual editor core: a document-level selectionchange must not restore
// the article caret while a normal form control owns focus.
const editorNodeForFocusTest = {};
const editorSavedRangeForFocusTest = {
  startContainer: editorNodeForFocusTest,
  endContainer: editorNodeForFocusTest,
  cloneRange() { return this; },
};
const editorSelectionForFocusTest = {
  rangeCount: 0,
  range: null,
  removeCount: 0,
  addCount: 0,
  removeAllRanges() { this.removeCount += 1; this.rangeCount = 0; this.range = null; },
  addRange(range) { this.addCount += 1; this.range = range; this.rangeCount = 1; },
  getRangeAt() { return this.range; },
};
const editorDocumentForFocusTest = { activeElement: null, addEventListener() {} };
class MockEditorHTMLElement {
  constructor() { this.innerHTML = ""; }
  addEventListener() {}
  removeEventListener() {}
  contains(node) { return node === editorNodeForFocusTest; }
}
const editorRuntimeForFocusTest = {
  document: editorDocumentForFocusTest,
  window: { getSelection: () => editorSelectionForFocusTest },
  HTMLElement: MockEditorHTMLElement,
  Element: class MockEditorElement {},
  Node: { TEXT_NODE: 3, ELEMENT_NODE: 1, DOCUMENT_FRAGMENT_NODE: 11 },
};
new Script(editorCore, { filename: "public/admin/blog/editor-core.js" }).runInNewContext(editorRuntimeForFocusTest);
const editorRootForFocusTest = new MockEditorHTMLElement();
editorDocumentForFocusTest.activeElement = editorRootForFocusTest;
const editorInstanceForFocusTest = new editorRuntimeForFocusTest.window.BlogRichEditor(editorRootForFocusTest);

// A browser Range can return detached LI nodes without their original OL/UL wrapper.
// The serializer must still retain each list marker, its order, and its own line.
const makeCodeText = (value) => ({ nodeType: 3, nodeValue: value, parentElement: null });
const makeCodeElement = (tagName, children = [], attributes = {}) => {
  const element = {
    nodeType: 1,
    tagName: tagName.toUpperCase(),
    childNodes: children,
    children: children.filter((child) => child.nodeType === 1),
    parentElement: null,
    getAttribute(name) { return Object.hasOwn(attributes, name) ? attributes[name] : null; },
  };
  children.forEach((child) => { child.parentElement = element; });
  return element;
};
const makeCodeFragment = (children) => ({ nodeType: 11, childNodes: children });
const orderedCodeItems = [
  makeCodeElement("li", [makeCodeElement("p", [makeCodeText("پرسش اول")])]),
  makeCodeElement("li", [makeCodeElement("p", [makeCodeText("پرسش دوم")])]),
  makeCodeElement("li", [makeCodeElement("p", [makeCodeText("پرسش سوم")])]),
];
const detachedOrderedFragment = makeCodeFragment(orderedCodeItems);
assert.equal(editorInstanceForFocusTest.serializeCodeNode(detachedOrderedFragment, 0, {
  type: "OL", start: 1, index: 0,
}), "1. پرسش اول\n2. پرسش دوم\n3. پرسش سوم",
"detached ordered-list items must keep numbered markers and line breaks inside code blocks");
const detachedBulletFragment = makeCodeFragment([
  makeCodeElement("li", [makeCodeElement("p", [makeCodeText("خلاصه تشخیص")])]),
  makeCodeElement("li", [makeCodeElement("p", [makeCodeText("ریسک‌ها و فرضیه‌ها")])]),
]);
assert.equal(editorInstanceForFocusTest.serializeCodeNode(detachedBulletFragment, 0, {
  type: "UL", start: 1, index: 0,
}), "- خلاصه تشخیص\n- ریسک‌ها و فرضیه‌ها",
"detached unordered-list items must keep bullet markers and line breaks inside code blocks");
const orderedCodeList = makeCodeElement("ol", orderedCodeItems, { start: "4" });
assert.equal(editorInstanceForFocusTest.serializeCodeNode(orderedCodeList), "4. پرسش اول\n5. پرسش دوم\n6. پرسش سوم",
"ordered lists must preserve their configured start index when serialized");
editorInstanceForFocusTest.savedRange = editorSavedRangeForFocusTest;
const externalInputForFocusTest = {};
editorDocumentForFocusTest.activeElement = externalInputForFocusTest;
assert.equal(editorInstanceForFocusTest.restoreSelection(), null,
  "restoring an article selection must be skipped while an external input owns focus");
assert.equal(editorInstanceForFocusTest.isActive("bold"), false,
  "toolbar state checks must not pull the caret out of an external form input");
assert.equal(editorSelectionForFocusTest.removeCount, 0,
  "an external form input must retain its own insertion point without a selection reset");
assert.equal(editorSelectionForFocusTest.addCount, 0,
  "an external form input must not receive the article's stale saved range");
editorDocumentForFocusTest.activeElement = editorRootForFocusTest;
assert.equal(editorInstanceForFocusTest.restoreSelection(), editorSavedRangeForFocusTest,
  "the saved article selection must still restore when the contenteditable editor owns focus");
assert.equal(editorSelectionForFocusTest.addCount, 1,
  "restoring the article selection must continue to work for toolbar operations");
assert.ok(editorCore.includes("event.ctrlKey || event.metaKey") &&
  editorCore.includes('this.toggleMark("strong")') &&
  editorCore.includes('this.toggleMark("em")') &&
  editorCore.includes('this.toggleMark("u")'),
  "the editor must support standard keyboard formatting shortcuts");
assert.ok(editorCore.includes("moveTableCell") &&
  editorCore.includes("insertTable(rows = 3, columns = 3)") &&
  editorCore.includes("toggleCodeBlock()"),
  "table navigation, table insertion and code blocks must be handled by the editor core");
assert.ok(editorCore.includes("serializeCodeNode(node, depth = 0, listContext = null)") &&
  editorCore.includes("serializeListItem(node, depth = 0, listContext = null)") &&
  editorCore.includes("cloneCodeRemainder(block, fragment)") &&
  editorCore.includes("this.selectedTopLevelBlocks(range)") &&
  editorCore.includes("selectedRange.cloneContents()") &&
  editorCore.includes('code.setAttribute("dir", "auto")') &&
  editorCore.includes('codeText = selectedParts.join("\\n\\n")'),
  "code-block conversion must preserve selected text across multiple blocks, format list markers, keep surrounding text and detect RTL/LTR direction");
assert.ok(editorCore.includes('if (command === "insertCodeBlock") return block?.tagName === "PRE";'),
  "the code-block control must accurately reflect whether the caret is inside a code block");
assert.ok(editorHtml.includes('data-command="insertCodeBlock"') &&
  editorHtml.includes('aria-pressed="false"') &&
  editorHtml.includes("تبدیل انتخاب به بلوک کد"),
  "the code-block toolbar action must be explicit, accessible and expose its pressed state");
assert.ok(editorCss.includes(".editor-richtext pre::before") &&
  editorCss.includes(".markdown-preview article pre::before") &&
  editorCss.includes("بلوک کد · متن قابل کپی"),
  "the editor and live preview must present code blocks as a distinct, readable surface");
assert.ok(!editorApp.includes("document.execCommand") &&
  !editorApp.includes("document.queryCommandState"),
  "the CMS must not depend on deprecated browser editing commands");
assert.ok(editorApp.includes("state.richEditor=new window.BlogRichEditor") &&
  editorApp.includes("state.richEditor.setContent(editorHtml)"),
  "the editor engine must be used for both initialisation and article hydration");
assert.ok(editorApp.includes("sanitizeClipboardHtml(html)") &&
  editorApp.includes('["script","style","iframe","object","embed","svg","meta","link"]'),
  "pasted HTML must be sanitized before insertion");
assert.ok(editorApp.includes("state.richEditor.insertHTML(html)"),
  "safe HTML insertion must pass through the editor engine");
assert.ok(editorApp.includes("function scheduleAutoSave()") &&
  editorApp.includes("window.setTimeout(()=>void autoSavePost(),3200)") &&
  editorApp.includes("if(!post.title.trim()||!post.slug.trim())"),
  "autosave must be debounced and preserve incomplete drafts once title and slug exist");
assert.ok(editorApp.includes("post.robots_follow=true") &&
  editorApp.includes("post[key]=field.type===\"checkbox\"?field.checked:field.value.trim();") &&
  editorApp.includes("function isValidPostCanonical(value)"),
  "the editor must preserve the configured global robots follow policy and collect form fields");
assert.ok(editorApp.includes('language:state.settings?.default_language==="en"?"en":"fa"') &&
  editorApp.includes("robots_index:state.settings?.default_robots_index!==false") &&
  editorApp.includes("toc_enabled:state.settings?.show_toc!==false") &&
  editorApp.includes('content_width:state.settings?.content_width==="wide"?"wide":"reading"'),
  "new article drafts must inherit the configured blog defaults for language, indexability, TOC and content width");
for (const field of [
  "seo_title", "meta_description", "focus_keyword", "canonical_url",
  "hero_image_alt", "hero_image_caption", "og_title", "og_description",
  "robots_index", "featured", "toc_enabled",
  "drop_cap", "content_width", "hero_image_url", "og_image_url"
]) {
  assert.ok(editorHtml.includes('data-field="' + field + '"'),
    "the editor must expose the " + field + " field");
}
assert.ok(editorHtml.includes('id="post-slug" data-field="slug" dir="ltr" maxlength="120"') &&
  editorHtml.includes('id="post-canonical" data-field="canonical_url" type="text" inputmode="url" dir="ltr"') &&
  !editorHtml.includes('id="post-robots-follow"') &&
  editorApp.includes('addEventListener("submit",(event)=>{') &&
  editorApp.includes('$("#seo-title-count").textContent=seoTitleInput.length'),
  "metadata and slug controls must accept correctly directed text and count their own values");
assert.ok(editorApp.includes("function parseTags(value)") &&
  editorApp.includes(`post.tags=parseTags($("#post-tags").value)`) &&
  editorApp.includes("حداکثر ۲۵ برچسب") &&
  editorApp.includes("۴۰ نویسه") &&
  editorApp.includes("if(blocks.length>30)") &&
  editorApp.includes("پرسش و پاسخ رو در دو خط جدا وارد کن") &&
  editorApp.includes("۲۴۰۰ نویسه"),
  "tags and FAQ fields must reject values that the backend would otherwise truncate, drop or reject");
assert.ok(editorApp.includes('if(urlId==="post-hero-url"&&altField)altField.disabled=true;') &&
  editorApp.includes('if(urlId==="post-hero-url"&&altField)altField.value="";') &&
  editorApp.includes('if(altField)altField.disabled=false;'),
  "replacing a hero image must require a fresh alt description without clearing the social-image title");
assert.ok(editorApp.includes("savePost({silent:true,autosave:true})") &&
  editorApp.includes("state.editorChangeVersion===submittedVersion"),
  "autosave must use the existing server save endpoint and avoid clearing newer edits");
assert.ok(editorApp.includes('case "undo": editor.undo()') &&
  editorApp.includes('case "redo": editor.redo()') &&
  editorApp.includes('editor.toggleList("OL")'),
  "toolbar actions must be delegated to the editor engine");
assert.ok(editorApp.includes("function updatePreview()") &&
  editorApp.includes('editorToMarkdown($("#post-content")') &&
  editorApp.includes('$("#post-language").addEventListener("change",()=>{') &&
  editorApp.includes('const isPersian=$("#post-language").value==="fa"') &&
  editorApp.includes('wordCount.toLocaleString("en-US")+" words"') &&
  editorApp.includes('$("#post-title").addEventListener("input",()=>{\n      $("#post-seo-title").value=$("#post-title").value;\n      $("#post-og-title").value=$("#post-title").value;\n      updatePreview();'),
  "language changes must immediately update direction and localized word count, while title edits refresh the preview");
assert.ok(editorCss.includes(".editor-save-status[data-state=\"saved\"]") &&
  editorCss.includes(".editor-save-status[data-state=\"saving\"]") &&
  editorCss.includes(".editor-save-status[data-state=\"error\"]"),
  "autosave states must be visually distinguishable");
assert.ok(editorCss.includes("@media(max-width:560px)") &&
  editorCss.includes(".editor-richtext{min-height:420px"),
  "the editor must remain usable on narrow screens");
assert.ok(adminPage.includes("script-src 'self'") && !adminPage.includes("script-src 'self' 'unsafe-inline'"),
  "the admin content security policy must continue to prohibit inline script execution");

assert.ok(adminEdge.includes('await dispatchAfterWrite("publish_post")') &&
  adminEdge.includes('await dispatchAfterWrite(action)') &&
  adminEdge.includes('await dispatchAfterWrite("save_ad_banners")') &&
  adminEdge.includes('if (tokenConfigured) await dispatchAfterWrite("save_settings")'),
  "publishing, unpublishing, ad-slot updates and settings/category changes must dispatch a public rebuild");
assert.ok(adminEdge.includes('"/actions/workflows/deploy.yml/dispatches"') &&
  adminEdge.includes('body: JSON.stringify({ ref: "main" })'),
  "CMS publication must dispatch the main-branch build workflow");
assert.ok(workflow.includes("workflow_dispatch:") &&
  workflow.includes("npm run test:editor"),
  "the deployment workflow must support CMS dispatch and run editor regression tests");
assert.ok(workflow.includes("test -s out/admin/blog/editor-core.js") &&
  workflow.includes("find scripts public -type f") && workflow.includes("node --check"),
  "the deployment artifact must include a syntactically valid editor engine");
assert.ok(fetchBlog.includes("get_public_blog_payload") &&
  sitemap.includes("getBlogCategories()") &&
  sitemap.includes("getBlogPosts()") &&
  rss.includes("getBlogPosts()"),
  "the rebuilt sitemap and RSS must be generated from the latest published blog payload");

console.log("Blog editor contract tests passed.");

// Regression coverage includes selection-aware code conversion and public copy controls.

(() => {
"use strict";
const $=id=>document.getElementById(id);
const copy={
 ar:{eyebrow:"مساحة داخلية",title:"إدارة ومراجعة المحتوى",checking:"جارٍ التحقق من الصلاحيات…",loginRequired:"سجّل الدخول من الصفحة الرئيسية أولاً.",goLogin:"الانتقال إلى تسجيل الدخول",denied:"لا تملك صلاحية الإشراف على هذا المحتوى.",loadError:"تعذر تحميل قائمة المراجعة. حاول مجدداً.",queueTitle:"قائمة المراجعة",refresh:"تحديث",profiles:"ملفات مقدمي الخدمات",listings:"الخدمات",reports:"البلاغات",empty:"لا توجد عناصر بانتظار المراجعة.",publish:"نشر",remove:"إزالة",suspend:"إيقاف",note:"ملاحظة الإشراف (مطلوبة للإزالة أو الإيقاف)",review:"بدء المراجعة",actioned:"اتخاذ إجراء",dismiss:"رفض البلاغ",noteRequired:"أضف ملاحظة من خمسة أحرف على الأقل.",saved:"تم حفظ القرار.",saveError:"تعذر حفظ القرار. تحقق من صلاحياتك وحالة العنصر.",auditTitle:"سجل التدقيق (للمدير فقط)",loadAudit:"عرض السجل",auditDenied:"عرض السجل متاح للمدير فقط.",auditError:"تعذر تحميل سجل التدقيق.",logout:"تسجيل الخروج",language:"English",provider:"مقدم الخدمة",reason:"السبب",details:"التفاصيل",status:"الحالة",created:"تاريخ الإرسال",noAudit:"لا توجد سجلات."},
 en:{eyebrow:"Internal workspace",title:"Content moderation",checking:"Checking access…",loginRequired:"Sign in on the main page first.",goLogin:"Go to sign in",denied:"You do not have permission to moderate this content.",loadError:"Could not load the moderation queue. Try again.",queueTitle:"Review queue",refresh:"Refresh",profiles:"Provider profiles",listings:"Service listings",reports:"Reports",empty:"Nothing is waiting for review.",publish:"Publish",remove:"Remove",suspend:"Suspend",note:"Moderation note (required for removal or suspension)",review:"Mark in review",actioned:"Action taken",dismiss:"Dismiss report",noteRequired:"Enter a note of at least five characters.",saved:"Decision saved.",saveError:"Could not save the decision. Check your access and the item status.",auditTitle:"Audit log (admin only)",loadAudit:"Load audit log",auditDenied:"Only admins can view the audit log.",auditError:"Could not load the audit log.",logout:"Sign out",language:"العربية",provider:"Provider",reason:"Reason",details:"Details",status:"Status",created:"Submitted",noAudit:"No audit records."}
};
let lang="ar",client;
const t=k=>copy[lang][k]||k;
function text(el,value){el.textContent=value??"";}
function el(tag,cls,value){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;}
function card(title,meta,description){const c=el("article","moderation-card");c.append(el("h3","",title));if(meta)c.append(el("p","muted",meta));if(description)c.append(el("p","",description));return c;}
function noteField(){const n=el("textarea");n.maxLength=1000;n.placeholder=t("note");n.setAttribute("aria-label",t("note"));return n;}
function actionButton(label,fn,cls="secondary-button"){const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;}
function renderStatusQueue(container,items,type){
 container.replaceChildren();container.append(el("h3","",t(type==="profiles"?"profiles":"listings")));
 if(!items?.length){container.append(el("p","muted",t("empty")));return;}
 items.forEach(item=>{
  const c=card(type==="profiles"?item.display_name:item.title,(item.country_code||item.delivery_mode||"")+" · "+(item.profile_status||item.listing_status),type==="profiles"?item.summary:item.description);
  const note=noteField(),actions=el("div","moderation-actions");
  actions.append(actionButton(t("publish"),()=>moderate(type==="profiles"?"provider_profile":"service_listing",item.id,"published",null)));
  actions.append(actionButton(t("remove"),()=>{if(!note.value.trim())return alert(t("note"));moderate(type==="profiles"?"provider_profile":"service_listing",item.id,"removed",note.value.trim());}));
  c.append(note,actions);container.append(c);
 });
}
function renderReports(items){
 const root=$("report-queue");root.replaceChildren();root.append(el("h3","",t("reports")));
 if(!items?.length){root.append(el("p","muted",t("empty")));return;}
 items.forEach(item=>{
  const c=card(item.listing_title,t("reason")+": "+item.reason+" · "+item.status,item.details);
  const note=noteField(),actions=el("div","moderation-actions");
  actions.append(actionButton(t("review"),()=>resolve(item.id,"in_review",null)));
  actions.append(actionButton(t("actioned"),()=>{if(note.value.trim().length<5)return alert(t("noteRequired"));resolve(item.id,"actioned",note.value.trim());}));
  actions.append(actionButton(t("dismiss"),()=>{if(note.value.trim().length<5)return alert(t("noteRequired"));resolve(item.id,"dismissed",note.value.trim());}));
  c.append(note,actions);root.append(c);
 });
}
async function moderate(kind,id,status,note){const {error}=await client.rpc("moderate_directory_entity",{p_entity_type:kind,p_entity_id:id,p_new_status:status,p_note:note});if(error){text($("moderation-status"),t("saveError"));return;}text($("moderation-status"),t("saved"));await loadQueue();}
async function resolve(id,status,note){const {error}=await client.rpc("resolve_listing_report",{p_report_id:id,p_new_status:status,p_note:note});if(error){text($("moderation-status"),t("saveError"));return;}text($("moderation-status"),t("saved"));await loadQueue();}
async function loadQueue(){const {data,error}=await client.rpc("moderation_queue",{p_limit:50});if(error){$("moderation-content").hidden=true;text($("moderation-status"),t("denied"));return;}text($("moderation-status"),"");$("moderation-content").hidden=false;renderStatusQueue($("profile-queue"),data.profiles,"profiles");renderStatusQueue($("listing-queue"),data.listings,"listings");renderReports(data.reports);}
async function loadAudit(){const root=$("audit-output");root.replaceChildren();const {data,error}=await client.rpc("moderation_audit_queue",{p_limit:50});if(error){root.append(el("p","muted",t("auditDenied")));return;}if(!data?.length){root.append(el("p","muted",t("noAudit")));return;}data.forEach(row=>{const r=el("div","audit-row");r.append(el("strong","",row.action+" · "+row.entity_type));r.append(el("small","",row.from_status+" → "+row.to_status+" · "+row.created_at));if(row.note)r.append(el("p","",row.note));root.append(r);});}
async function init(){client=window.createZyntraBffClient();const {data,error}=await client.auth.getSession();if(error||!data.session){$("login-required").hidden=false;$("moderation-content").hidden=true;text($("moderation-status"),t("loginRequired"));return;}await loadQueue();}
function applyLanguage(){document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";$("language-toggle").textContent=t("language");$("logout-button").textContent=t("logout");document.querySelectorAll("[data-i18n]").forEach(n=>text(n,t(n.dataset.i18n)));}
$("language-toggle").addEventListener("click",()=>{lang=lang==="ar"?"en":"ar";applyLanguage();loadQueue();});
$("refresh-button").addEventListener("click",loadQueue);
$("audit-button").addEventListener("click",loadAudit);
$("logout-button").addEventListener("click",async()=>{await client.auth.signOut();location.href="/#account";});
applyLanguage();init();
})();
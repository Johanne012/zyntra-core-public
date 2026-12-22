(() => {
"use strict";

const $ = id => document.getElementById(id);

const copy = {
  ar: {
    eyebrow: "مساحة داخلية",
    title: "إدارة ومراجعة المحتوى",
    checking: "جارٍ التحقق من الصلاحيات…",
    loginRequired: "سجّل الدخول من الصفحة الرئيسية أولاً.",
    goLogin: "الانتقال إلى تسجيل الدخول",
    denied: "لا تملك صلاحية الإشراف على هذا المحتوى.",
    loadError: "تعذر تحميل قائمة المراجعة. حاول مجدداً.",
    queueTitle: "قائمة المراجعة",
    refresh: "تحديث",
    profiles: "ملفات مقدمي الخدمات",
    listings: "الخدمات",
    reports: "البلاغات",
    empty: "لا توجد عناصر بانتظار المراجعة.",
    publish: "نشر",
    remove: "إزالة",
    suspend: "إيقاف",
    note: "ملاحظة الإشراف (مطلوبة للإزالة أو الإيقاف)",
    review: "بدء المراجعة",
    actioned: "اتخاذ إجراء",
    dismiss: "رفض البلاغ",
    noteRequired: "أضف ملاحظة من خمسة أحرف على الأقل.",
    saved: "تم حفظ القرار.",
    saveError: "تعذر حفظ القرار. تحقق من صلاحياتك وحالة العنصر.",
    auditTitle: "سجل التدقيق (للمدير فقط)",
    loadAudit: "عرض السجل",
    auditDenied: "عرض السجل متاح للمدير فقط.",
    auditError: "تعذر تحميل سجل التدقيق.",
    logout: "تسجيل الخروج",
    language: "English",
    reason: "السبب",
    details: "التفاصيل",
    status: "الحالة",
    noAudit: "لا توجد سجلات.",
    country: "البلد",
    delivery: "طريقة التقديم",
    submitted: "تاريخ الإرسال",
    working: "جارٍ التنفيذ…",
    totalWaiting: "إجمالي بانتظار المراجعة"
  },
  en: {
    eyebrow: "Internal workspace",
    title: "Content moderation",
    checking: "Checking access…",
    loginRequired: "Sign in on the main page first.",
    goLogin: "Go to sign in",
    denied: "You do not have permission to moderate this content.",
    loadError: "Could not load the moderation queue. Try again.",
    queueTitle: "Review queue",
    refresh: "Refresh",
    profiles: "Provider profiles",
    listings: "Service listings",
    reports: "Reports",
    empty: "Nothing is waiting for review.",
    publish: "Publish",
    remove: "Remove",
    suspend: "Suspend",
    note: "Moderation note (required for removal or suspension)",
    review: "Mark in review",
    actioned: "Action taken",
    dismiss: "Dismiss report",
    noteRequired: "Enter a note of at least five characters.",
    saved: "Decision saved.",
    saveError: "Could not save the decision. Check your access and the item status.",
    auditTitle: "Audit log (admin only)",
    loadAudit: "Load audit log",
    auditDenied: "Only admins can view the audit log.",
    auditError: "Could not load the audit log.",
    logout: "Sign out",
    language: "العربية",
    reason: "Reason",
    details: "Details",
    status: "Status",
    noAudit: "No audit records.",
    country: "Country",
    delivery: "Delivery",
    submitted: "Submitted",
    working: "Working…",
    totalWaiting: "Total waiting for review"
  }
};

let lang = "ar";
let client;

const t = k => copy[lang][k] || k;

function text(el, value) {
  if (el) el.textContent = value ?? "";
}

function el(tag, cls, value) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (value !== undefined) n.textContent = value;
  return n;
}

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString(lang === "ar" ? "ar" : "en", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  } catch {
    return String(value);
  }
}

function noteField() {
  const n = el("textarea");
  n.maxLength = 1000;
  n.placeholder = t("note");
  n.setAttribute("aria-label", t("note"));
  return n;
}

function actionButton(label, fn, cls = "secondary-button") {
  const b = el("button", cls, label);
  b.type = "button";
  b.addEventListener("click", async () => {
    if (b.disabled) return;
    const original = b.textContent;
    b.disabled = true;
    b.textContent = t("working");
    try {
      await fn();
    } finally {
      b.disabled = false;
      b.textContent = original;
    }
  });
  return b;
}

function requireNote(noteEl, min = 1) {
  const value = (noteEl.value || "").trim();
  if (value.length < min) {
    alert(min >= 5 ? t("noteRequired") : t("note"));
    noteEl.focus();
    return null;
  }
  return value;
}

function card(title, metaLines, description) {
  const c = el("article", "moderation-card");
  c.append(el("h3", "", title));
  metaLines.filter(Boolean).forEach(line => c.append(el("p", "muted", line)));
  if (description) c.append(el("p", "", description));
  return c;
}

function updateSummary(profiles, listings, reports) {
  text($("count-profiles"), String(profiles?.length || 0));
  text($("count-listings"), String(listings?.length || 0));
  text($("count-reports"), String(reports?.length || 0));
}

function renderStatusQueue(container, items, type) {
  container.replaceChildren();
  container.append(el("h3", "", t(type === "profiles" ? "profiles" : "listings")));

  if (!items?.length) {
    container.append(el("p", "muted", t("empty")));
    return;
  }

  items.forEach(item => {
    const isProfile = type === "profiles";
    const title = isProfile ? item.display_name : item.title;
    const meta = [
      isProfile
        ? (item.country_code ? t("country") + ": " + item.country_code : "")
        : (item.delivery_mode ? t("delivery") + ": " + item.delivery_mode : ""),
      item.region || "",
      item.created_at ? t("submitted") + ": " + formatDate(item.created_at) : "",
      (item.profile_status || item.listing_status || "")
    ];
    const description = isProfile ? item.summary : item.description;
    const c = card(title, meta, description);
    const note = noteField();
    const actions = el("div", "moderation-actions");

    actions.append(
      actionButton(t("publish"), () =>
        moderate(isProfile ? "provider_profile" : "service_listing", item.id, "published", null)
      , "primary-button")
    );
    actions.append(
      actionButton(t("remove"), async () => {
        const n = requireNote(note, 1);
        if (!n) return;
        await moderate(isProfile ? "provider_profile" : "service_listing", item.id, "removed", n);
      })
    );

    c.append(note, actions);
    container.append(c);
  });
}

function renderReports(items) {
  const root = $("report-queue");
  root.replaceChildren();
  root.append(el("h3", "", t("reports")));

  if (!items?.length) {
    root.append(el("p", "muted", t("empty")));
    return;
  }

  items.forEach(item => {
    const meta = [
      t("reason") + ": " + (item.reason || "—"),
      t("status") + ": " + (item.status || "—"),
      item.created_at ? t("submitted") + ": " + formatDate(item.created_at) : ""
    ];
    const c = card(item.listing_title || item.listing_id, meta, item.details);
    const note = noteField();
    const actions = el("div", "moderation-actions");

    if (item.status === "open") {
      actions.append(
        actionButton(t("review"), () => resolve(item.id, "in_review", null))
      );
    }
    actions.append(
      actionButton(t("actioned"), async () => {
        const n = requireNote(note, 5);
        if (!n) return;
        await resolve(item.id, "actioned", n);
      })
    );
    actions.append(
      actionButton(t("dismiss"), async () => {
        const n = requireNote(note, 5);
        if (!n) return;
        await resolve(item.id, "dismissed", n);
      })
    );

    c.append(note, actions);
    root.append(c);
  });
}

async function moderate(kind, id, status, note) {
  const { error } = await client.rpc("moderate_directory_entity", {
    p_entity_type: kind,
    p_entity_id: id,
    p_new_status: status,
    p_note: note
  });
  if (error) {
    text($("moderation-status"), t("saveError"));
    return false;
  }
  text($("moderation-status"), t("saved"));
  await loadQueue();
  return true;
}

async function resolve(id, status, note) {
  const { error } = await client.rpc("resolve_listing_report", {
    p_report_id: id,
    p_new_status: status,
    p_note: note
  });
  if (error) {
    text($("moderation-status"), t("saveError"));
    return false;
  }
  text($("moderation-status"), t("saved"));
  await loadQueue();
  return true;
}

async function loadQueue() {
  const { data, error } = await client.rpc("moderation_queue", { p_limit: 50 });
  if (error) {
    $("moderation-content").hidden = true;
    text($("moderation-status"), t("denied"));
    return;
  }

  text($("moderation-status"), "");
  $("moderation-content").hidden = false;

  const profiles = data?.profiles || [];
  const listings = data?.listings || [];
  const reports = data?.reports || [];

  updateSummary(profiles, listings, reports);
  renderStatusQueue($("profile-queue"), profiles, "profiles");
  renderStatusQueue($("listing-queue"), listings, "listings");
  renderReports(reports);
}

async function loadAudit() {
  const root = $("audit-output");
  root.replaceChildren();
  text($("moderation-status"), t("working"));

  const { data, error } = await client.rpc("moderation_audit_queue", { p_limit: 50 });
  if (error) {
    root.append(el("p", "muted", t("auditDenied")));
    text($("moderation-status"), "");
    return;
  }

  text($("moderation-status"), "");
  if (!data?.length) {
    root.append(el("p", "muted", t("noAudit")));
    return;
  }

  data.forEach(row => {
    const r = el("div", "audit-row");
    r.append(el("strong", "", (row.action || "") + " · " + (row.entity_type || "")));
    r.append(
      el(
        "small",
        "",
        (row.from_status || "?") + " → " + (row.to_status || "?") +
          (row.created_at ? " · " + formatDate(row.created_at) : "")
      )
    );
    if (row.note) r.append(el("p", "", row.note));
    root.append(r);
  });
}

async function init() {
  client = window.createZyntraBffClient();
  const { data, error } = await client.auth.getSession();

  if (error || !data.session) {
    $("login-required").hidden = false;
    $("moderation-content").hidden = true;
    text($("moderation-status"), t("loginRequired"));
    return;
  }

  await loadQueue();
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("language-toggle").textContent = t("language");
  $("logout-button").textContent = t("logout");
  document.querySelectorAll("[data-i18n]").forEach(n => text(n, t(n.dataset.i18n)));
}

$("language-toggle").addEventListener("click", () => {
  lang = lang === "ar" ? "en" : "ar";
  applyLanguage();
  if (!$("moderation-content").hidden) loadQueue();
});

$("refresh-button").addEventListener("click", loadQueue);
$("audit-button").addEventListener("click", loadAudit);
$("logout-button").addEventListener("click", async () => {
  await client.auth.signOut();
  location.href = "/#account";
});

applyLanguage();
init();
})();

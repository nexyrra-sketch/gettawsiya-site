'use strict';
/* v10 report: an editorial, chaptered report. Same inputs as the v7 report; nothing here invents data.
   Styles: /assets/css/report10.css. Motion and interactions: /assets/js/report10.js (the page reads fine without it). */
const R = require('./render');
const C = require('./config');
const { esc } = require('./util');
const SC = require('./engine/scan');
const I = require('./i18n7');
const A = require('./actions10');

const X = {
  en: {
    contents: 'Contents', prepared: 'Prepared for', by: 'Prepared by Tawsiya', report_no: 'Report',
    ch: ['At a glance', 'How your score is built', 'What AI says about you', 'When customers ask', 'Who AI recommends instead', 'Your action plan', 'Your website through AI’s eyes', 'Your business, as AI understands it', 'Your ready-to-use kit', 'How sure we are'],
    verdict_k: 'The verdict', earned: 'points earned', of_w: 'of {w}', room: 'Room to grow', build_t: 'Your overall score is the weighted sum of four parts. Each bar shows the points you earned out of the points that part is worth.',
    all: 'All', f_yes: 'Named', f_no: 'Not named', asked: 'Asked to', instead: 'Named instead',
    vs: 'You and the names AI recommends', mentions: 'mentions', share: 'Your share of the names AI gave',
    phase: { quick: 'Quick wins you can do now', month: 'Bigger fixes over the next weeks', ongoing: 'Work that compounds every week' },
    items: '{n} items', score_k: 'Tawsiya Score', sample: '', scroll: 'Scroll to read', chapter: 'Chapter',
    passed: '{a} of {b} passed', close_k: 'Next step',
    proj_k: 'Where this plan takes you', now: 'Today', after_q: 'After this week', after_s: 'After every website fix', ceil: 'If AI names you every time',
    glance_proj: 'Fixing this week\'s {n} items takes your score from {a} to {b}. Every fix in this report together reaches {c}.',
    pts: '+{n} pts', pts_on: 'Grows weekly', who: { you: 'You', web: 'Your web person', team: 'Tawsiya' }, mins: '~{n} min', hrs: '~{n} h', ongoing: 'Ongoing',
    steps: 'Steps', verify: 'How to check it worked', asset_link: 'Ready-made in the kit below', done: 'Done', progress: '{a} of {b} steps done on this device',
    lose_h: 'Where {r} beats you', lose_t: 'Questions where AI named {r} and not you. Answer these first.',
    kit_t: 'Copy, fill the marked blanks with your real details, and paste. Nothing here is guessed: what we could not find is left as [fill in].', copy: 'Copy', copied: 'Copied',
    kit_n: { schema: 'Business structured data (JSON-LD)', robots: 'robots.txt rules that let AI read your site', faq: 'FAQ built from the questions in this report', gbp: 'Google Business Profile description', meta: 'Home page title and description', llms: 'llms.txt summary file' },
    kit_w: { schema: 'Paste into the <head> of your home page.', robots: 'Add to yourdomain/robots.txt.', faq: 'Publish as a FAQ section in Arabic and English.', gbp: 'Paste into business.google.com → Edit profile → Description.', meta: 'Set in your site builder\'s SEO settings.', llms: 'Upload so it opens at yourdomain/llms.txt.' },
    kit_miss: 'Send us these and we will complete every item for you:',
    sure_t: 'An honest view of how much this report can tell you, and what would make it sharper.', level: { high: 'High confidence', medium: 'Medium confidence', low: 'Early read' },
    s_ai: 'AI assistants asked', s_ans: 'Customer-question answers read', s_pages: 'Website pages read', s_google: 'Google profile and reviews', s_ok: 'Verified', s_no: 'Not verified in this check',
    gaps_h: 'What this check could not measure', g_ai: 'Not asked yet: {list}. Results from them can differ.', g_err: '{n} answers failed to load and were left out of the score.', g_err1: '1 answer failed to load and was left out of the score.', g_manual: 'Not checked automatically: {list}.', g_google: 'Your Google rating and reviews were not verified, so they are not in the score.', g_once: 'Each question was asked once. AI answers vary from day to day, so weekly re-checks give the true trend.', g_none: 'Everything in scope was measured.'
  },
  ar: {
    contents: 'المحتويات', prepared: 'أُعدّ لـ', by: 'إعداد توصية', report_no: 'تقرير',
    ch: ['نظرة سريعة', 'كيف تُبنى درجتك', 'ماذا يقول الذكاء الاصطناعي عنك', 'عندما يسأل العملاء', 'من يرشحه الذكاء الاصطناعي بدلاً منك', 'خطة العمل', 'موقعك بعيون الذكاء الاصطناعي', 'نشاطك كما يفهمه الذكاء الاصطناعي', 'العُدّة الجاهزة', 'ما مدى دقة هذا التقرير'],
    verdict_k: 'الحكم', earned: 'نقطة محققة', of_w: 'من {w}', room: 'مساحة للتحسن', build_t: 'درجتك الكلية هي مجموع موزون لأربعة محاور. يُظهر كل شريط النقاط التي حققتها من أصل النقاط المخصصة لذلك المحور.',
    all: 'الكل', f_yes: 'ذُكرت', f_no: 'لم تُذكر', asked: 'سُئل', instead: 'ذُكر بدلاً منك',
    vs: 'أنت والأسماء التي يرشحها الذكاء الاصطناعي', mentions: 'مرات ذكر', share: 'حصتك من الأسماء التي ذكرها الذكاء الاصطناعي',
    phase: { quick: 'خطوات سريعة يمكنك البدء بها الآن', month: 'إصلاحات أكبر خلال الأسابيع القادمة', ongoing: 'عمل يتراكم أثره كل أسبوع' },
    items: '{n} بنود', score_k: 'درجة توصية', sample: '', scroll: 'اسحب للقراءة', chapter: 'الفصل',
    passed: 'نجح {a} من {b}', close_k: 'الخطوة التالية',
    proj_k: 'إلى أين توصلك هذه الخطة', now: 'اليوم', after_q: 'بعد هذا الأسبوع', after_s: 'بعد كل إصلاحات الموقع', ceil: 'إذا ذكرك الذكاء الاصطناعي دائماً',
    glance_proj: 'إصلاح بنود هذا الأسبوع ({n}) يرفع درجتك من {a} إلى {b}. وكل الإصلاحات في هذا التقرير معاً تصل إلى {c}.',
    pts: '+{n} نقطة', pts_on: 'يتحسن أسبوعياً', who: { you: 'أنت', web: 'مسؤول موقعك', team: 'فريق توصية' }, mins: '~{n} دقيقة', hrs: '~{n} ساعة', ongoing: 'مستمر',
    steps: 'الخطوات', verify: 'كيف تتأكد من النجاح', asset_link: 'جاهز في العُدّة أدناه', done: 'تم', progress: 'أُنجز {a} من {b} خطوات على هذا الجهاز',
    lose_h: 'أين يتفوق عليك {r}', lose_t: 'أسئلة ذكر فيها الذكاء الاصطناعي {r} ولم يذكرك. ابدأ بها.',
    kit_t: 'انسخ، واملأ الفراغات المعلّمة بمعلوماتك الحقيقية، ثم الصق. لا شيء هنا مُخمّن: ما لم نجده بقي [املأ].', copy: 'نسخ', copied: 'تم النسخ',
    kit_n: { schema: 'البيانات المنظمة للنشاط (JSON-LD)', robots: 'قواعد robots.txt التي تسمح للذكاء الاصطناعي بقراءة موقعك', faq: 'أسئلة شائعة مبنية على أسئلة هذا التقرير', gbp: 'وصف ملفك على Google', meta: 'عنوان ووصف الصفحة الرئيسية', llms: 'ملف ملخص llms.txt' },
    kit_w: { schema: 'الصقها داخل <head> في صفحتك الرئيسية.', robots: 'أضفها إلى robots.txt على نطاقك.', faq: 'انشرها كقسم أسئلة شائعة بالعربية والإنجليزية.', gbp: 'الصقه في business.google.com ← تعديل الملف ← الوصف.', meta: 'اضبطهما في إعدادات SEO في منصة موقعك.', llms: 'ارفعه ليفتح على نطاقك/llms.txt.' },
    kit_miss: 'أرسل لنا هذه المعلومات ونكمل كل البنود عنك:',
    sure_t: 'نظرة صادقة على ما يستطيع هذا التقرير قوله، وما يجعله أدق.', level: { high: 'ثقة عالية', medium: 'ثقة متوسطة', low: 'قراءة أولية' },
    s_ai: 'مساعدات تم سؤالها', s_ans: 'إجابات قُرئت لأسئلة العملاء', s_pages: 'صفحات قُرئت من موقعك', s_google: 'ملف Google والتقييمات', s_ok: 'تم التحقق', s_no: 'لم يُتحقق منه في هذا الفحص',
    gaps_h: 'ما لم يستطع هذا الفحص قياسه', g_ai: 'لم يُسأل بعد: {list}. قد تختلف نتائجهم.', g_err: 'تعذّر تحميل {n} إجابات واستُبعدت من الدرجة.', g_err1: 'تعذّر تحميل إجابة واحدة واستُبعدت من الدرجة.', g_manual: 'لم يُفحص تلقائياً: {list}.', g_google: 'لم يُتحقق من تقييمك ومراجعاتك على Google، لذا لم تدخل في الدرجة.', g_once: 'طُرح كل سؤال مرة واحدة. إجابات الذكاء الاصطناعي تتغير يومياً، والفحص الأسبوعي يُظهر الاتجاه الحقيقي.', g_none: 'تم قياس كل ما هو ضمن النطاق.'
  }
};

const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M58 27C59 41 48 49.5 32 49.5C15 49.5 5 41 4 24C5.3 23.4 6.6 23.6 7.6 24.6C9.5 36 18 43 32 43C45 43 53 37.5 54 28C55.3 27.2 56.8 26.8 58 27Z" fill="currentColor"/><path d="M25 18.2L29.8 23L25 27.8L20.2 23Z" fill="currentColor"/><path d="M39.5 8.7L44.3 13.5L39.5 18.3L34.7 13.5Z" fill="#C8A464"/></svg>';
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const two = (n) => String(n).padStart(2, '0');
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));

function dial(n, tone) {
  const r = 88, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, n || 0));
  const ticks = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 2 * Math.PI - Math.PI / 2, r1 = 104, r2 = i % 5 ? 108 : 112;
    return `<line x1="${(120 + r1 * Math.cos(a)).toFixed(1)}" y1="${(120 + r1 * Math.sin(a)).toFixed(1)}" x2="${(120 + r2 * Math.cos(a)).toFixed(1)}" y2="${(120 + r2 * Math.sin(a)).toFixed(1)}"/>`; }).join('');
  return `<svg class="rx-dial rx-t-${tone}" viewBox="0 0 240 240" aria-hidden="true"><g class="rx-ticks">${ticks}</g><circle cx="120" cy="120" r="${r}" class="rx-track"/>
    <circle cx="120" cy="120" r="${r}" class="rx-arc" pathLength="100" stroke-dasharray="${v} 100" data-v="${v}" transform="rotate(-90 120 120)"/></svg>`;
}

function report({ run, answers, lang, name, site, token, extras, logoHtml, cover, kitItems, badge, style, waText }, H) {
  const T = I[lang], L = X[lang] || X.en, sc = run.scan, p = run.profile || {};
  const en = lang === 'en', sep = en ? ', ' : '، ';
  const { tone, pct, LABEL, quote, fText, pillarName, contactCard, okUrl, SOCIAL, pick, prefix } = H;
  const logoMark = logoHtml ? (r, n, size) => `<span class="rp-logo rp-logo-img${size ? ' rp-logo-' + size : ''}">${logoHtml}</span>` : H.logoMark;
  const disc = answers.filter((a) => a.kind !== 'brand'), brand = answers.filter((a) => a.kind === 'brand');
  const assistants = [...new Set(answers.map((a) => a.assistant))];
  const top = sc.rivals[0];
  const siteChecks = Object.entries(sc.checks).filter(([k, c]) => !['ai_named', 'brand_known'].includes(k) && c.status !== 'manual');
  const passN = siteChecks.filter(([, c]) => c.status === 'pass').length;
  const g = SC.GRADE[sc.grade];
  const url = `${R.CFG().domain}${prefix(lang)}/report/${token}/`;
  const wa = R.waHref(waText || R.fill(T.cta_msg, { site: site || name, score: sc.overall }), C.reportWhatsapp && C.reportWhatsapp());
  const book = require('./settings').get('booking_url') || '';
  const date = R.fmtDate(run.finished_at || run.started_at, lang);
  const cap = (x) => (x ? x[0].toUpperCase() + x.slice(1) : x);
  const where = [pick(lang, p.area, p.area_ar), pick(lang, p.city, p.city_ar)].filter(Boolean).join(sep);
  const loc = [cap(pick(lang, p.category, p.category_ar)), where].filter(Boolean).join(en ? ' · ' : ' · ');
  const alt = [p.name, p.name_ar].filter((x) => x && x !== name && !/^https?:|\./.test(x))[0] || '';
  const theme = /^#[0-9a-f]{6}$/i.test(p.theme || '') ? p.theme : '';
  const rid = String(token || '').slice(0, 8).toUpperCase();
  const IM = A.impact(sc);
  const KIT = A.kit(sc, p, answers, name, lang, (run.audit || {}).found);
  if (kitItems) { Object.assign(KIT.items, kitItems); Object.keys(kitItems).forEach((k) => { KIT.show[k] = true; }); }
  const CF = A.confidence(sc, answers, run, LABEL);
  const tm = (m) => (m >= 60 ? fill(L.hrs, { n: Math.round(m / 6) / 10 }) : fill(L.mins, { n: m }));

  /* chapters that have content, numbered in order */
  const chapters = [];
  const chap = (key, idx, body, cls = '') => { if (!body) return ''; const title = typeof idx === 'string' ? idx : L.ch[idx]; chapters.push([key, title]); const n = two(chapters.length);
    return `<section class="rx-ch ${cls}" id="rx-${key}" aria-labelledby="rx-${key}-h" data-ch><header class="rx-ch-h rv"><span class="rx-ch-n">${n}</span><div><p class="rx-k">${esc(L.chapter)} ${n}</p><h2 id="rx-${key}-h">${esc(title)}</h2></div></header>${body}</section>`; };
  const X2 = extras || [];
  const ex = (after) => X2.filter((e) => e.after === after).map((e) => chap(e.key, e.title, e.html, e.cls || '')).join('');

  /* 01 glance */
  const kpi = (val, of, label, t, note) => `<div class="rx-kpi rx-t-${t} rv"><p class="rx-kpi-v">${val}${of != null ? `<small>/${of}</small>` : ''}</p>${note ? `<span class="rx-kpi-note">${note}</span>` : ''}<p class="rx-kpi-l">${esc(label)}</p></div>`;
  const num = (n) => `<span data-count="${n}">${n}</span>`;
  const summary = pick(lang, run.summary_en, run.summary_ar);
  const glance = `<div class="rx-glance">
    <div class="rx-verdict rv"><p class="rx-k">${esc(L.verdict_k)}</p><p class="rx-verdict-t rx-t-${tone(sc.overall)}"><b>${esc(g[en ? 0 : 1])}.</b> ${esc(T.grade_t[sc.grade])}</p>${summary ? `<p class="rx-lead" dir="auto">${esc(summary)}</p>` : ''}${IM.quickN && IM.afterQuick > sc.overall ? `<p class="rx-proj-line"><a href="#rx-plan">${esc(fill(L.glance_proj, { n: IM.quickN, a: sc.overall, b: IM.afterQuick, c: IM.afterSite }))}</a></p>` : ''}</div>
    <div class="rx-kpis">
      ${sc.measured ? kpi(num(sc.named), sc.total, T.kpi_named, tone(pct(sc.named, sc.total) * 1.6), `${pct(sc.named, sc.total)}%`) : kpi('–', null, T.kpi_named, 'na', esc(T.not_measured))}
      ${sc.brandTotal ? kpi(num(sc.known), sc.brandTotal, T.kpi_known, tone(pct(sc.known, sc.brandTotal))) : kpi('–', null, T.kpi_known, 'na', esc(T.not_measured))}
      ${kpi(num(passN), siteChecks.length, T.kpi_checks, tone(pct(passN, siteChecks.length)))}
      <div class="rx-kpi rx-kpi-rival rv"><p class="rx-kpi-v rx-kpi-name" dir="auto">${top ? esc(top.name) : esc(T.none)}</p>${top ? `<span class="rx-kpi-note">${top.count}× </span>` : ''}<p class="rx-kpi-l">${esc(T.kpi_top)}</p></div>
    </div></div>`;

  /* 02 score build */
  const keys = Object.keys(SC.PILLARS);
  const wsum = keys.filter((k) => sc.pillars[k] != null).reduce((s, k) => s + SC.PILLARS[k].w, 0) || 1;
  let earnedAll = 0;
  const rows = keys.map((k) => { const v = sc.pillars[k], w = Math.round((SC.PILLARS[k].w / wsum) * 100);
    const e = v == null ? null : Math.round((v * SC.PILLARS[k].w) / wsum); if (e != null) earnedAll += e;
    return { k, v, w: v == null ? null : w, e }; });
  const stack = rows.filter((r) => r.e != null).map((r, i) => `<i class="rx-seg rx-seg-${i}" style="--w:${r.e}%" title="${esc(pillarName(r.k, lang))}: ${r.e}"></i>`).join('');
  const build = `<p class="rx-sub rv">${esc(L.build_t)}</p>
    <div class="rx-stack rv" role="img" aria-label="${esc(L.score_k)} ${sc.overall}/100">${stack}<i class="rx-seg rx-seg-room" style="--w:${Math.max(0, 100 - earnedAll)}%"></i></div>
    <ul class="rx-stack-key rv">${rows.filter((r) => r.e != null).map((r, i) => `<li><i class="rx-dot rx-seg-${i}"></i>${esc(pillarName(r.k, lang))}</li>`).join('')}<li><i class="rx-dot rx-seg-room"></i>${esc(L.room)}</li></ul>
    <div class="rx-pillars">${rows.map((r, i) => `<article class="rx-pillar rx-t-${tone(r.v)} rv">
      <div class="rx-pillar-top"><span class="rx-pillar-i rx-seg-${i}"></span><h3>${esc(pillarName(r.k, lang))}</h3><p class="rx-pillar-v">${r.v == null ? '–' : `<span data-count="${r.v}">${r.v}</span>`}<small>/100</small></p></div>
      <p class="rx-pillar-d">${esc(SC.PILLARS[r.k][en ? 'den' : 'dar'])}</p>
      <div class="rx-meter" role="img" aria-label="${r.v == null ? esc(T.not_measured) : r.v + '/100'}"><i style="--v:${r.v || 0}%"></i></div>
      <p class="rx-pillar-pts">${r.e == null ? esc(T.not_measured) : `<b>${r.e}</b> ${esc(L.earned)} · ${esc(fill(L.of_w, { w: r.w }))}`}</p></article>`).join('')}</div>`;

  /* 03 what AI says */
  const says = brand.length ? `<p class="rx-sub rv">${esc(T.says_t)}</p><div class="rx-says">${brand.map((a) => {
    const st = a.error ? 'err' : a.named ? 'yes' : 'no'; const src = (a.sources || []).slice(0, 3).map(host).filter(Boolean);
    return `<figure class="rx-say rx-say-${st} rv"><figcaption><span class="rx-ai"><i>${esc(LABEL(a.assistant).slice(0, 1))}</i>${esc(LABEL(a.assistant))}</span><span class="rx-pill">${esc(a.error ? T.err : a.named ? T.knows : T.unknown)}</span></figcaption>
      <p class="rx-q" dir="auto">${esc(en ? `What do you know about ${name}?` : `ماذا تعرف عن ${name}؟`)}</p>
      <blockquote dir="auto">${esc(a.error ? '' : quote(a.answer, 360))}</blockquote>${src.length ? `<p class="rx-src" dir="ltr">${src.map(esc).join(' · ')}</p>` : ''}</figure>`; }).join('')}</div>` : '';

  /* 04 questions */
  const qs = [...new Set(disc.map((a) => a.question))];
  const qcards = qs.map((qq) => { const row = disc.filter((a) => a.question === qq); const names = [];
    row.forEach((a) => (a.mentions || []).forEach((m) => { if (!names.includes(m) && names.length < 3) names.push(m); }));
    const any = row.some((a) => a.named);
    return `<li class="rx-qc ${any ? 'is-yes' : 'is-no'} rv" data-named="${any ? 1 : 0}"><p class="rx-qc-q" dir="auto">${esc(qq)}</p>
      <div class="rx-qc-ai">${assistants.map((as) => { const a = row.find((x) => x.assistant === as); const st = !a || a.error ? 'na' : a.named ? 'yes' : 'no';
        return `<span class="rx-chip rx-chip-${st}"><i aria-hidden="true">${st === 'yes' ? '✓' : st === 'no' ? '✕' : '–'}</i>${esc(LABEL(as))}<span class="sr"> ${esc(st === 'yes' ? T.yes : st === 'no' ? T.no : T.err)}</span></span>`; }).join('')}</div>
      ${names.length ? `<p class="rx-qc-n"><small>${esc(L.instead)}</small> <span dir="auto">${names.map(esc).join(sep)}</span></p>` : ''}</li>`; }).join('');
  const yesQ = qs.filter((qq) => disc.some((a) => a.question === qq && a.named)).length;
  const ask = qs.length ? `<p class="rx-sub rv">${esc(T.ask_t)}</p>
    <div class="rx-filter rv" role="group" aria-label="${esc(T.col_q)}"><button type="button" aria-pressed="true" data-f="all">${esc(L.all)} <b>${qs.length}</b></button><button type="button" aria-pressed="false" data-f="1">${esc(L.f_yes)} <b>${yesQ}</b></button><button type="button" aria-pressed="false" data-f="0">${esc(L.f_no)} <b>${qs.length - yesQ}</b></button></div>
    <ul class="rx-qcs">${qcards}</ul>` : '';

  /* 05 rivals + sources */
  const maxR = Math.max(1, sc.named, ...sc.rivals.map((r) => r.count));
  const totalNames = sc.named + sc.rivals.reduce((s, r) => s + r.count, 0);
  const race = sc.measured ? `<div class="rx-card rv"><h3>${esc(L.vs)}</h3><p class="rx-sub">${esc(T.rivals_t)}</p><ol class="rx-race">
      <li class="is-you"><span dir="auto">${esc(T.you)} · ${esc(name)}</span><i style="--v:${pct(sc.named, maxR)}%"></i><b>${sc.named}</b></li>
      ${sc.rivals.slice(0, 7).map((r) => `<li><span dir="auto">${esc(r.name)}</span><i style="--v:${pct(r.count, maxR)}%"></i><b>${r.count}</b></li>`).join('')}</ol>
      ${totalNames ? `<p class="rx-share"><b data-count="${pct(sc.named, totalNames)}">${pct(sc.named, totalNames)}</b><span>%</span> ${esc(L.share)}</p>` : ''}</div>` : '';
  const maxS = Math.max(1, ...sc.sources.map((s) => s.count));
  const sources = sc.sources.length ? `<div class="rx-card rv"><h3>${esc(T.sources_h)}</h3><p class="rx-sub">${esc(T.sources_t)}</p><ul class="rx-srcs">
      ${sc.sources.slice(0, 8).map((s) => `<li><span dir="ltr">${esc(s.domain)}</span><i style="--v:${pct(s.count, maxS)}%"></i><b>${s.count}</b></li>`).join('')}</ul></div>` : '';
  let lose = '';
  if (top) { const lq = [...new Set(disc.filter((a) => !a.error && (a.mentions || []).some((m) => m.toLowerCase() === top.name.toLowerCase())).map((a) => a.question))].filter((qq) => !disc.some((a) => a.question === qq && a.named));
    if (lq.length) lose = `<div class="rx-card rx-lose rv"><h3 dir="auto">${esc(fill(L.lose_h, { r: top.name }))}</h3><p class="rx-sub" dir="auto">${esc(fill(L.lose_t, { r: top.name }))}</p><ul>${lq.slice(0, 6).map((qq) => `<li dir="auto">${esc(qq)}</li>`).join('')}</ul></div>`; }
  const rivals = race || sources ? `<div class="rx-two">${race}${sources}</div>${lose}` : '';

  /* 06 plan: projection + playbook cards, sorted by exact score gain */
  const buckets = ['quick', 'month', 'ongoing'].map((e) => [e, sc.findings.filter((f) => f.effort === e).sort((x, y) => (IM.per[y.key] || 0) - (IM.per[x.key] || 0))]).filter((b) => b[1].length);
  const stops = [[L.now, sc.overall, 'now'], ...(IM.quickN ? [[L.after_q, IM.afterQuick, 'q']] : []), ...(IM.siteN ? [[L.after_s, IM.afterSite, 's']] : []), ...(IM.visRoom > 0 ? [[L.ceil, IM.ceiling, 'c']] : [])];
  const proj = `<div class="rx-proj rv" role="img" aria-label="${esc(L.proj_k)}"><p class="rx-k">${esc(L.proj_k)}</p><ol>${stops.map(([t, v, k]) => `<li class="rx-stop rx-stop-${k}" style="--v:${v}%"><b data-count="${v}">${v}</b><span>${esc(t)}</span></li>`).join('')}</ol>
    <div class="rx-proj-bar">${stops.map(([, v, k]) => `<i class="rx-stop-${k}" style="--v:${v}%"></i>`).reverse().join('')}</div></div>`;
  let stepN = 0;
  const card = (f) => { const d = fText(f.key, lang), P = A.PLAY[f.key] || {}, pl = P[en ? 'en' : 'ar'] || { s: [], v: '' }, gain = IM.per[f.key];
    const meta = [gain > 0 ? `<span class="rx-gain">${esc(fill(L.pts, { n: gain }))}</span>` : f.pillar === 'visibility' ? `<span class="rx-gain rx-gain-on">${esc(L.pts_on)}</span>` : '',
      P.who ? `<span class="rx-meta-i">${esc(L.who[P.who])}</span>` : '', P.ongoing ? `<span class="rx-meta-i">${esc(L.ongoing)}</span>` : P.min ? `<span class="rx-meta-i">${esc(tm(P.min))}</span>` : ''].join('');
    return `<details class="rx-find rx-sev-${f.severity}" data-key="${esc(f.key)}"><summary><span class="rx-pill">${esc(T.sev[f.severity])}</span><b>${esc(d.t)}</b><small>${esc(pillarName(f.pillar, lang))}</small><span class="rx-meta">${meta}</span><i class="rx-plus" aria-hidden="true"></i></summary>
      <div class="rx-find-b"><div><h4>${esc(T.why)}</h4><p>${esc(d.why)}</p></div>${f.note && !/^\d+ of \d+$/.test(f.note) ? `<div><h4>${esc(T.found)}</h4><p dir="auto">${esc(f.note)}</p></div>` : `<div><h4>${esc(T.fix)}</h4><p>${esc(d.fix)}</p></div>`}
      ${pl.s.length ? `<div class="rx-steps"><h4>${esc(L.steps)}</h4><ol>${pl.s.map((t) => { stepN++; const id = `rx-st-${esc(f.key)}-${stepN}`; return `<li><input type="checkbox" id="${id}" data-step><label for="${id}">${esc(t)}</label></li>`; }).join('')}</ol></div>` : ''}
      ${pl.v ? `<div class="rx-verify"><h4>${esc(L.verify)}</h4><p>${esc(pl.v)}</p></div>` : ''}${P.asset && KIT.items[P.asset] ? `<a class="rx-asset-link" href="#rx-kit-${P.asset}">${esc(L.asset_link)} →</a>` : ''}</div></details>`; };
  const plan = sc.findings.length ? `${proj}<p class="rx-sub rv">${esc(T.plan_t)}</p><p class="rx-progress" data-progress="${esc(L.progress)}" aria-live="polite"></p><ol class="rx-time">${buckets.map(([e, list], bi) => `<li class="rx-phase rv">
      <div class="rx-phase-h"><span class="rx-phase-n">${bi + 1}</span><div><h3>${esc(T[e])}</h3><p>${esc(L.phase[e])} · ${esc(fill(L.items, { n: list.length }))}</p></div></div>
      <div class="rx-finds">${list.map(card).join('')}</div></li>`).join('')}</ol>` : '';

  /* kit */
  const kitHtml = `<p class="rx-sub rv">${esc(L.kit_t)}</p>${KIT.missing.length ? `<div class="rx-miss rv"><p>${esc(L.kit_miss)}</p><ul>${KIT.missing.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>` : ''}
    <div class="rx-kit">${KIT.order.filter((k) => KIT.items[k] && KIT.show[k]).map((k) => `<div class="rx-kit-i rv" id="rx-kit-${k}"><div class="rx-kit-h"><div><h3>${esc(L.kit_n[k])}</h3><p>${esc(L.kit_w[k])}</p></div><button type="button" class="rx-copy" data-copy-target="rx-kit-${k}-c" data-done="${esc(L.copied)}">${esc(L.copy)}</button></div><pre id="rx-kit-${k}-c" dir="auto" tabindex="0">${esc(KIT.items[k])}</pre></div>`).join('')}</div>`;

  /* confidence */
  const gaps = [];
  if (CF.missingAI.length) gaps.push(fill(L.g_ai, { list: CF.missingAI.join(sep) }));
  if (CF.errs) gaps.push(CF.errs === 1 ? L.g_err1 : fill(L.g_err, { n: CF.errs }));
  if (CF.manual.length) gaps.push(fill(L.g_manual, { list: CF.manual.map((k) => (SC.LBL[k] ? SC.LBL[k][en ? 0 : 1] : k)).join(sep) }));
  if (!CF.google) gaps.push(L.g_google);
  gaps.push(L.g_once);
  const sure = `<p class="rx-sub rv">${esc(L.sure_t)}</p><div class="rx-sure rv"><div class="rx-sure-l rx-lv-${CF.level}"><p class="rx-k">${esc(L.level[CF.level])}</p><div class="rx-lv"><i></i><i></i><i></i></div></div>
    <dl class="rx-sure-d"><div><dt>${esc(L.s_ai)}</dt><dd>${CF.used.length} <small>${esc(CF.used.map(LABEL).join(sep))}</small></dd></div><div><dt>${esc(L.s_ans)}</dt><dd>${CF.disc}</dd></div><div><dt>${esc(L.s_pages)}</dt><dd>${CF.pages || '–'}</dd></div><div><dt>${esc(L.s_google)}</dt><dd>${esc(CF.google ? L.s_ok : L.s_no)}</dd></div></dl></div>
    <div class="rx-card rx-gaps rv"><h3>${esc(L.gaps_h)}</h3><ul>${gaps.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`;

  /* 07 checks */
  const checks = `<div class="rx-checks">${['access', 'clarity', 'trust'].map((pl) => { const ks = Object.keys(SC.F).filter((k) => SC.F[k][0] === pl && sc.checks[k]);
    const pass = ks.filter((k) => sc.checks[k].status === 'pass').length;
    return `<div class="rx-card rv"><div class="rx-checks-h"><h3>${esc(pillarName(pl, lang))}</h3><span class="rx-pill">${esc(fill(L.passed, { a: pass, b: ks.length }))}</span></div><ul>${ks.map((k) => { const c = sc.checks[k];
      return `<li class="rx-ck rx-ck-${c.status}"><span aria-hidden="true">${c.status === 'pass' ? '✓' : c.status === 'fail' ? '!' : '?'}</span><div><b>${esc(SC.LBL[k] ? SC.LBL[k][en ? 0 : 1] : k)}</b><small>${esc(c.status === 'pass' ? T.pass : c.status === 'fail' ? T.fail : T.manual)}${c.note ? ' · ' : ''}<span dir="auto">${esc(c.note || '')}</span></small></div></li>`; }).join('')}</ul></div>`; }).join('')}</div>`;

  /* 08 profile */
  const social = Object.entries(p.social || {});
  const row = (k, v, ltr) => (v ? `<div><dt>${esc(T[k])}</dt><dd${ltr ? ' dir="ltr"' : ''}>${v}</dd></div>` : '');
  const profile = `<div class="rx-profile rv"><div class="rx-profile-id">${logoMark(run, name, 'lg')}<div><h3 dir="auto">${esc(name)}</h3>${loc ? `<p>${esc(loc)}</p>` : ''}</div></div>
    <dl class="rx-dl">${row('p_name', esc([p.name, p.name_ar && p.name_ar !== p.name ? p.name_ar : ''].filter(Boolean).join(' · ')))}${row('p_cat', esc(pick(lang, p.category, p.category_ar)))}
    ${row('p_where', esc(where))}${row('p_phone', esc(p.phone || ''), true)}${row('p_email', esc(p.email || ''), true)}
    ${row('p_social', social.map(([k, u]) => okUrl(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener nofollow">${esc(SOCIAL[k] || k)}</a>` : esc(SOCIAL[k] || k)).join(' · '))}${row('p_lang', esc((p.languages || []).join(', ')))}${row('p_pages', String((run.audit && run.audit.pages || []).length || ''))}
    ${row('p_services', (p.services || []).slice(0, 8).map((s) => `<span class="rx-tag" dir="auto">${esc(s)}</span>`).join(' '))}</dl>
    <p class="rx-fine"><a href="${esc(wa)}" rel="noopener">${esc(T.p_wrong)}</a></p></div>`;

  const body = [
    ex('start'),
    chap('glance', 0, glance), ex('glance'),
    chap('build', 1, build), ex('build'),
    chap('says', 2, says, 'rx-dark'), ex('says'),
    chap('ask', 3, ask), ex('ask'),
    chap('rivals', 4, rivals), ex('rivals'),
    chap('plan', 5, plan), ex('plan'),
    chap('kit', 8, kitHtml), ex('kit'),
    chap('checks', 6, checks), ex('checks'),
    chap('sure', 9, sure), ex('sure'),
    chap('profile', 7, profile), ex('profile')
  ].join('');

  const siteErr = run.audit && run.audit.error ? `<p class="rx-warn">${esc(R.fill(T.no_site, { err: run.audit.error }))}</p>` : '';
  const toc = `<nav class="rx-toc" aria-label="${esc(L.contents)}"><p class="rx-k">${esc(L.contents)}</p><ol>${chapters.map(([k, t], i) => `<li><a href="#rx-${k}"><span>${two(i + 1)}</span>${esc(t)}</a></li>`).join('')}</ol></nav>`;

  return `<link rel="stylesheet" href="/assets/css/report10.css?v=11"><link rel="stylesheet" href="/assets/css/report11.css?v=11">
<article class="rx" data-report="${esc(token)}" lang="${en ? 'en' : 'ar'}"${style ? ` style="${style}"` : theme ? ` style="--client:${theme}"` : ''}>
  <header class="rx-cover">
    <canvas class="rx-cover-fx" aria-hidden="true"></canvas>
    <div class="rx-cover-in">
      <div class="rx-cover-top"><span class="rx-brand">${LOGO}<span>Tawsiya <em>توصية</em></span></span><span class="rx-cover-meta" dir="ltr">${esc(L.report_no)} ${esc(rid)} · ${esc(date)}</span></div>
      <div class="rx-cover-main">
        <div class="rx-cover-l">
          <p class="rx-k rx-k-gold">${esc(T.kicker)}</p>
          <div class="rx-cover-id">${logoMark(run, name, 'xl')}</div>
          <p class="rx-k">${esc(L.prepared)}</p>
          <h1 dir="auto">${esc(name)}</h1>${alt ? `<p class="rx-alt" dir="auto">${esc(alt)}</p>` : ''}
          ${loc ? `<p class="rx-loc">${esc(loc)}</p>` : ''}
          ${contactCard(run, site, T)}
        </div>
        <div class="rx-cover-r">${cover || ''}
          <div class="rx-gauge">${dial(sc.overall, tone(sc.overall))}<div class="rx-gauge-n"><p class="rx-k">${esc(L.score_k)}</p>${run.audit && run.audit.error ? `<b>–</b><span>${esc(en ? 'The website did not open for us' : 'لم يفتح الموقع معنا')}</span><em class="rx-t-low">${esc(en ? 'Not measured' : 'لم يُقَس')}</em>` : `<b data-count="${sc.overall}">${sc.overall}</b><span>${esc(T.score_of)}</span><em class="rx-t-${tone(sc.overall)}">${esc(g[en ? 0 : 1])}</em>`}</div></div>${badge || ''}
        </div>
      </div>
      <div class="rx-cover-foot"><div class="rx-actions">
        <button class="rx-btn rx-btn-gold" type="button" data-rx-print>${esc(T.pdf)}</button>
        <button class="rx-btn" type="button" data-rx-copy="${esc(url)}" data-done="${esc(T.copied)}">${esc(T.copy)}</button>
        <a class="rx-btn" href="https://wa.me/?text=${encodeURIComponent(name + ' · ' + T.kicker + ': ' + url)}" target="_blank" rel="noopener">${esc(T.share_wa)}</a></div>
        <span class="rx-scroll" aria-hidden="true">${esc(L.scroll)} <i></i></span></div>
    </div>
  </header>
  ${siteErr}
  <div class="rx-body">${toc}<div class="rx-main">${body}</div></div>
  <section class="rx-close">
    <canvas class="rx-cover-fx" aria-hidden="true"></canvas>
    <div class="rx-close-in"><p class="rx-k rx-k-gold">${esc(L.close_k)}</p><h2>${esc(T.cta_h)}</h2><p>${esc(T.cta_t)}</p>
      <div class="rx-actions"><a class="rx-btn rx-btn-gold" href="${prefix(lang)}/plans/">${esc(T.cta_plans)}</a><a class="rx-btn" href="${esc(wa)}" target="_blank" rel="noopener">${esc(T.cta_wa)}</a>${book ? `<a class="rx-btn" href="${esc(book)}" target="_blank" rel="noopener">${esc(T.cta_book)}</a>` : ''}</div>
      <p class="rx-sign">${LOGO}<span>${esc(L.by)} · gettawsiya.com</span></p></div>
  </section>
  <p class="rx-method">${esc(T.method)} <a href="${prefix(lang)}/method/">${esc(T.method_link)}</a></p>
</article>
<script src="/assets/js/report10.js?v=11" defer></script>`;
}

module.exports = { report, X };

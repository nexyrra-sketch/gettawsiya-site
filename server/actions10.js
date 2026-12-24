'use strict';
/* Report v10 action engine. Everything is computed from the scan and the business profile:
   - impact(): the exact score gain of each fix, by re-running the scoring rules with that check passed
   - PLAY: step-by-step playbook per finding (who, estimated time, steps, how to check it worked)
   - kit(): ready-to-paste assets filled only with facts we found; missing facts stay as marked blanks
   - confidence(): what this report could and could not measure */
const SC = require('./engine/scan');

/* ------------------------------------------------------------------ exact impact */
function overallFrom(pillars) {
  let w = 0, s = 0;
  Object.keys(pillars).forEach((p) => { if (pillars[p] != null) { w += SC.PILLARS[p].w; s += SC.PILLARS[p].w * pillars[p]; } });
  return w ? Math.round(s / w) : 0;
}
function pillarFrom(p, checks) {
  let got = 0, tot = 0;
  Object.keys(SC.F).filter((k) => SC.F[k][0] === p).forEach((k) => { const c = checks[k]; if (!c || c.status === 'manual') return; tot += SC.F[k][1]; if (c.status === 'pass') got += SC.F[k][1]; });
  return tot ? Math.round((100 * got) / tot) : null;
}
/* score if the given site checks passed (visibility is measured from AI answers, so it stays as is) */
function scoreIf(sc, keys) {
  const checks = {}; Object.keys(sc.checks).forEach((k) => { checks[k] = Object.assign({}, sc.checks[k]); });
  keys.forEach((k) => { if (checks[k]) checks[k].status = 'pass'; });
  const pillars = Object.assign({}, sc.pillars);
  ['access', 'clarity', 'trust'].forEach((p) => { pillars[p] = pillarFrom(p, checks); });
  return overallFrom(pillars);
}
function impact(sc) {
  const site = sc.findings.filter((f) => f.pillar !== 'visibility');
  const per = {};
  site.forEach((f) => { per[f.key] = scoreIf(sc, [f.key]) - sc.overall; });
  const quick = site.filter((f) => f.effort === 'quick').map((f) => f.key);
  const afterQuick = scoreIf(sc, quick);
  const afterSite = scoreIf(sc, site.map((f) => f.key));
  /* ceiling: every site check passed and AI names you in every answer */
  const pillars = Object.assign({}, sc.pillars, { visibility: sc.pillars.visibility == null ? null : 100 });
  const tmp = Object.assign({}, sc, { pillars });
  const ceiling = scoreIf(tmp, site.map((f) => f.key));
  const visRoom = sc.pillars.visibility == null ? 0 : ceiling - afterSite;
  return { per, afterQuick, afterSite, ceiling, visRoom, quickN: quick.length, siteN: site.length };
}

/* ------------------------------------------------------------------ playbooks
   who: you = business owner, web = whoever edits your website, team = Tawsiya. min = estimated minutes of work. */
const PLAY = {
  ai_named: { who: 'team', min: 0, ongoing: true,
    en: { s: ['Complete every fix in this plan first: they are what assistants read.', 'Get listed and consistent on the sites AI cited for your questions (see "Where AI gets its information").', 'Publish answers to the exact customer questions in this report, in Arabic and English.', 'Ask happy customers for Google reviews that mention the service and area by name.', 'Re-run the same questions every week and track the change.'], v: 'Your name appears in more answers on the weekly re-check.' },
    ar: { s: ['نفّذ كل بنود هذه الخطة أولاً: هي ما تقرؤه المساعدات.', 'سجّل نشاطك بمعلومات موحّدة في المواقع التي استشهد بها الذكاء الاصطناعي (انظر «من أين يأخذ معلوماته»).', 'انشر إجابات للأسئلة نفسها الواردة في هذا التقرير، بالعربية والإنجليزية.', 'اطلب من العملاء الراضين تقييمات على Google تذكر الخدمة والمنطقة بالاسم.', 'أعد طرح الأسئلة نفسها كل أسبوع وتابع التغيّر.'], v: 'يظهر اسمك في عدد أكبر من الإجابات في الفحص الأسبوعي.' } },
  brand_known: { who: 'you', min: 120,
    en: { s: ['Write one clear paragraph: who you are, what you do, where, since when, for whom.', 'Put it on your About page and in your Google Business Profile description.', 'Add the business structured data from the Ready-to-use kit.', 'Use the exact same name, address and phone everywhere.'], v: 'Ask an assistant "What do you know about [your name]?" in two weeks: it should describe you correctly.' },
    ar: { s: ['اكتب فقرة واضحة واحدة: من أنتم، ماذا تقدمون، أين، منذ متى، ولمن.', 'ضعها في صفحة «من نحن» وفي وصف ملفك على Google.', 'أضف البيانات المنظمة الجاهزة من «العُدّة الجاهزة».', 'استخدم الاسم والعنوان والهاتف نفسها في كل مكان.'], v: 'اسأل أحد المساعدات «ماذا تعرف عن [اسمك]؟» بعد أسبوعين: يجب أن يصفك بشكل صحيح.' } },
  crawl: { who: 'web', min: 60,
    en: { s: ['Remove any "noindex" tag from your public pages.', 'Make sure the main text is in the page HTML, not only loaded by JavaScript.', 'Add a few sentences of real text to thin pages.'], v: 'Open the page, choose View Source, and search for your main heading text.' },
    ar: { s: ['احذف أي وسم noindex من صفحاتك العامة.', 'تأكد أن النص الأساسي موجود في HTML الصفحة وليس عبر JavaScript فقط.', 'أضف بضع جمل نصية حقيقية للصفحات الفقيرة بالمحتوى.'], v: 'افتح الصفحة واختر «عرض المصدر» وابحث عن نص العنوان الرئيسي.' } },
  ai_bots: { who: 'web', min: 10, asset: 'robots',
    en: { s: ['Open yourdomain/robots.txt.', 'Delete the lines that block the AI crawlers listed in the finding.', 'Paste the allow rules from the Ready-to-use kit.'], v: 'Re-run the free check: "AI crawlers allowed" turns green.' },
    ar: { s: ['افتح robots.txt على نطاقك.', 'احذف الأسطر التي تمنع برامج الذكاء الاصطناعي المذكورة.', 'الصق قواعد السماح من «العُدّة الجاهزة».'], v: 'أعد الفحص المجاني: يتحول البند إلى ناجح.' } },
  schema: { who: 'web', min: 20, asset: 'schema',
    en: { s: ['Copy the structured data from the Ready-to-use kit.', 'Fill the marked blanks (hours, address) with your real details.', 'Paste it inside the <head> of your home page (or use your site builder\'s "custom code" box).'], v: 'Test the page at search.google.com/test/rich-results: it should find a LocalBusiness.' },
    ar: { s: ['انسخ البيانات المنظمة من «العُدّة الجاهزة».', 'املأ الفراغات المعلّمة (الساعات، العنوان) بمعلوماتك الحقيقية.', 'الصقها داخل <head> في صفحتك الرئيسية (أو في خانة «الكود المخصص» في منصة موقعك).'], v: 'اختبر الصفحة على search.google.com/test/rich-results: يجب أن تظهر LocalBusiness.' } },
  https: { who: 'web', min: 30,
    en: { s: ['Turn on the free SSL certificate in your hosting panel.', 'Redirect http:// to https://.', 'Add a mobile viewport tag if missing.'], v: 'The address bar shows a lock on phone and desktop.' },
    ar: { s: ['فعّل شهادة SSL المجانية من لوحة الاستضافة.', 'حوّل http:// إلى https://.', 'أضف وسم viewport للجوال إن لم يكن موجوداً.'], v: 'يظهر القفل في شريط العنوان على الجوال والكمبيوتر.' } },
  sitemap: { who: 'web', min: 15,
    en: { s: ['Turn on the sitemap in your site builder or SEO plugin.', 'Check that yourdomain/sitemap.xml opens.', 'Submit it in Google Search Console.'], v: 'yourdomain/sitemap.xml lists your pages.' },
    ar: { s: ['فعّل خريطة الموقع من منصة موقعك أو إضافة SEO.', 'تأكد أن sitemap.xml يفتح على نطاقك.', 'أرسلها في Google Search Console.'], v: 'يعرض sitemap.xml صفحات موقعك.' } },
  speed: { who: 'web', min: 120,
    en: { s: ['Compress large images (WebP, under 200 KB each).', 'Remove unused plugins, chat widgets and sliders on the home page.', 'Turn on caching in your hosting.'], v: 'pagespeed.web.dev shows the home page loading in under 2.5 s on mobile.' },
    ar: { s: ['اضغط الصور الكبيرة (WebP، أقل من 200 كيلوبايت لكل صورة).', 'احذف الإضافات وأدوات الدردشة والسلايدر غير الضرورية من الرئيسية.', 'فعّل التخزين المؤقت في الاستضافة.'], v: 'يُظهر pagespeed.web.dev تحميل الرئيسية في أقل من 2.5 ثانية على الجوال.' } },
  meta: { who: 'web', min: 15, asset: 'meta',
    en: { s: ['Use the page title and description from the Ready-to-use kit.', 'Keep the title 30–60 characters and the description 70–160.', 'Set them in your site builder\'s SEO settings for the home page.'], v: 'Search Google for your site: the new title and description show within a few weeks.' },
    ar: { s: ['استخدم العنوان والوصف من «العُدّة الجاهزة».', 'العنوان بين 30 و60 حرفاً والوصف بين 70 و160.', 'اضبطهما في إعدادات SEO للصفحة الرئيسية.'], v: 'ابحث عن موقعك في Google: يظهر العنوان والوصف الجديدان خلال أسابيع.' } },
  llms: { who: 'web', min: 10, asset: 'llms',
    en: { s: ['Copy the llms.txt draft from the Ready-to-use kit.', 'Fill the blanks and correct anything that is not exact.', 'Upload it so it opens at yourdomain/llms.txt.'], v: 'yourdomain/llms.txt opens as plain text.' },
    ar: { s: ['انسخ مسودة llms.txt من «العُدّة الجاهزة».', 'املأ الفراغات وصحّح أي معلومة غير دقيقة.', 'ارفعه ليفتح على نطاقك/llms.txt.'], v: 'يفتح llms.txt كنص عادي على نطاقك.' } },
  name: { who: 'web', min: 15,
    en: { s: ['Put your exact business name in the home page title and main heading.', 'Use the same spelling as on Google Maps and your trade licence.'], v: 'Your exact name is the first words of the browser tab title.' },
    ar: { s: ['ضع اسم نشاطك الدقيق في عنوان الصفحة الرئيسية والعنوان الرئيسي.', 'استخدم التهجئة نفسها في خرائط Google والرخصة التجارية.'], v: 'يظهر اسمك الدقيق في بداية عنوان تبويب المتصفح.' } },
  area: { who: 'web', min: 15,
    en: { s: ['Write your area and city in the home page text and footer, e.g. "Dubai Marina, Dubai".', 'Add your full address on the contact page.'], v: 'Your area is visible on the home page without scrolling far.' },
    ar: { s: ['اكتب منطقتك ومدينتك في نص الرئيسية وأسفل الموقع، مثل «دبي مارينا، دبي».', 'أضف العنوان الكامل في صفحة التواصل.'], v: 'تظهر منطقتك في الصفحة الرئيسية بوضوح.' } },
  services: { who: 'you', min: 90,
    en: { s: ['List every service (or menu section) with one line each.', 'Give the main ones their own page or section with a clear heading.', 'Use the words customers use in the questions in this report.'], v: 'Each service has its own heading on the site.' },
    ar: { s: ['اكتب كل خدمة (أو قسم من القائمة) بسطر واحد لكل منها.', 'خصّص للخدمات الأساسية صفحة أو قسماً بعنوان واضح.', 'استخدم الكلمات التي يستخدمها العملاء في أسئلة هذا التقرير.'], v: 'لكل خدمة عنوان خاص بها في الموقع.' } },
  contact: { who: 'web', min: 10,
    en: { s: ['Show phone, WhatsApp and email in the header or footer of every page.', 'Make the phone number a tap-to-call link.'], v: 'You can call the business from any page on a phone in one tap.' },
    ar: { s: ['اعرض الهاتف وواتساب والبريد في أعلى أو أسفل كل صفحة.', 'اجعل رقم الهاتف قابلاً للاتصال بلمسة.'], v: 'يمكن الاتصال بك من أي صفحة بلمسة واحدة.' } },
  hours: { who: 'you', min: 10,
    en: { s: ['Add your opening hours to the footer or contact page.', 'Add the same hours to the structured data (kit) and Google profile.', 'Mention Friday and public-holiday hours.'], v: 'Hours on the site match Google Maps exactly.' },
    ar: { s: ['أضف ساعات العمل في أسفل الموقع أو صفحة التواصل.', 'أضف الساعات نفسها في البيانات المنظمة (العُدّة) وملف Google.', 'اذكر ساعات الجمعة والعطلات الرسمية.'], v: 'تطابق الساعات في موقعك ما في خرائط Google.' } },
  prices: { who: 'you', min: 45,
    en: { s: ['Show prices or "from AED …" for your main services.', 'If prices vary, give a range and what changes it.'], v: 'A customer can see a starting price for each main service.' },
    ar: { s: ['اعرض الأسعار أو «ابتداءً من … درهم» للخدمات الأساسية.', 'إن كانت الأسعار تختلف، اذكر نطاقاً وما الذي يغيّره.'], v: 'يستطيع العميل رؤية سعر مبدئي لكل خدمة أساسية.' } },
  languages: { who: 'team', min: 240,
    en: { s: ['Translate the home, services and contact pages (Arabic and English).', 'Link the two versions with a clear language switch.', 'Do not machine-translate names of services without checking them.'], v: 'Every main page has a working Arabic and English version.' },
    ar: { s: ['ترجم الصفحة الرئيسية والخدمات والتواصل (عربي وإنجليزي).', 'اربط النسختين بزر واضح لتبديل اللغة.', 'لا تترجم أسماء الخدمات آلياً دون مراجعة.'], v: 'لكل صفحة أساسية نسخة عربية وإنجليزية تعمل.' } },
  faq: { who: 'you', min: 60, asset: 'faq',
    en: { s: ['Start from the questions in the Ready-to-use kit: they are the real questions from this report.', 'Answer each in 2–3 sentences using your real facts.', 'Publish them on a FAQ page or section, in Arabic and English.'], v: 'Your FAQ answers the questions where AI named other businesses.' },
    ar: { s: ['ابدأ من الأسئلة في «العُدّة الجاهزة»: هي الأسئلة الحقيقية من هذا التقرير.', 'أجب عن كل سؤال في 2–3 جمل بمعلوماتك الحقيقية.', 'انشرها في صفحة أو قسم للأسئلة الشائعة، بالعربية والإنجليزية.'], v: 'تجيب أسئلتك الشائعة عن الأسئلة التي رشّح فيها الذكاء الاصطناعي غيرك.' } },
  about: { who: 'you', min: 45,
    en: { s: ['Write an About page: who runs the business, since when, licences, team.', 'Add real photos of the place and people.'], v: 'An About link is in your main menu.' },
    ar: { s: ['اكتب صفحة «من نحن»: من يدير النشاط، منذ متى، التراخيص، الفريق.', 'أضف صوراً حقيقية للمكان والفريق.'], v: 'يوجد رابط «من نحن» في القائمة الرئيسية.' } },
  gbp: { who: 'you', min: 30, asset: 'gbp',
    en: { s: ['Claim or create your profile at business.google.com.', 'Use the description from the Ready-to-use kit, your exact name, category, hours, phone and website.', 'Add at least 10 real photos.'], v: 'Searching your name on Google Maps shows your verified profile.' },
    ar: { s: ['أنشئ ملفك أو استلمه من business.google.com.', 'استخدم الوصف من «العُدّة الجاهزة» واسمك الدقيق والفئة والساعات والهاتف والموقع.', 'أضف 10 صور حقيقية على الأقل.'], v: 'يظهر ملفك الموثّق عند البحث عن اسمك في خرائط Google.' } },
  reviews: { who: 'you', min: 0, ongoing: true,
    en: { s: ['Send your Google review link on WhatsApp after every good visit.', 'Aim for 10+ reviews at 4.0+, then steady new reviews every month.', 'Reply to every review within 48 hours.'], v: 'Your review count grows every month.' },
    ar: { s: ['أرسل رابط تقييم Google عبر واتساب بعد كل زيارة جيدة.', 'استهدف 10 تقييمات فأكثر بمعدل 4.0+، ثم تقييمات جديدة كل شهر.', 'رد على كل تقييم خلال 48 ساعة.'], v: 'يزداد عدد تقييماتك كل شهر.' } },
  listings: { who: 'you', min: 90,
    en: { s: ['Create or claim your profiles on the directories AI cited (see the sources chapter).', 'Use the same name, phone, address and website on each.', 'Link those profiles from your website footer.'], v: 'At least two directory or social profiles are linked from your site.' },
    ar: { s: ['أنشئ ملفاتك أو استلمها في الأدلة التي استشهد بها الذكاء الاصطناعي (انظر فصل المصادر).', 'استخدم الاسم والهاتف والعنوان والموقع نفسها في كل منها.', 'اربط هذه الملفات من أسفل موقعك.'], v: 'يوجد رابطان على الأقل لأدلة أو حسابات من موقعك.' } },
  whatsapp: { who: 'web', min: 10,
    en: { s: ['Add a WhatsApp button linking to https://wa.me/<your number>.', 'Show it on every page, including on phones.'], v: 'Tapping the button opens a chat with your business.' },
    ar: { s: ['أضف زر واتساب يربط إلى https://wa.me/<رقمك>.', 'اعرضه في كل الصفحات، بما فيها على الجوال.'], v: 'الضغط على الزر يفتح محادثة مع نشاطك.' } },
  map: { who: 'web', min: 10,
    en: { s: ['Add a "Get directions" link to your Google Maps listing.', 'Put your full address next to it.'], v: 'The link opens your exact location in Google Maps.' },
    ar: { s: ['أضف رابط «الاتجاهات» إلى موقعك في خرائط Google.', 'ضع العنوان الكامل بجانبه.'], v: 'يفتح الرابط موقعك الدقيق في خرائط Google.' } },
  testimonials: { who: 'you', min: 30,
    en: { s: ['Pick 3–6 real reviews (with permission) and show them on the home page.', 'Link to your Google reviews for the rest.'], v: 'Real customer words are visible on your home page.' },
    ar: { s: ['اختر 3–6 تقييمات حقيقية (بإذن أصحابها) واعرضها في الرئيسية.', 'اربط بتقييماتك على Google لبقية التقييمات.'], v: 'تظهر كلمات عملاء حقيقيين في صفحتك الرئيسية.' } }
};

/* ------------------------------------------------------------------ ready-to-use kit */
const TYPE = [[/school|academy|nursery|college/i, 'School'], [/dent/i, 'Dentist'], [/clinic|medical|doctor|health|derma|physio/i, 'MedicalClinic'], [/caf[eé]|coffee/i, 'CafeOrCoffeeShop'], [/restaurant|food|grill|kitchen|bakery/i, 'Restaurant'], [/salon|beauty|spa|barber|nail/i, 'BeautySalon'], [/real estate|property|realty|broker/i, 'RealEstateAgent'], [/gym|fitness/i, 'ExerciseGym'], [/hotel/i, 'Hotel'], [/law|legal/i, 'LegalService'], [/store|shop|boutique|retail/i, 'Store']];
const BLANK = (en) => (en ? '[fill in]' : '[املأ]');
function kit(sc, p, answers, name, lang, found) {
  const en = lang === 'en', B = BLANK(en);
  const cat = p.category || '', type = (TYPE.find(([re]) => re.test(cat)) || [0, 'LocalBusiness'])[1];
  const g = (found || {}).google || {};
  const site = p.website || '';
  const sameAs = Object.values(p.social || {}).filter((u) => /^https?:\/\//.test(u));
  if (g.url) sameAs.push(g.url);
  const missing = [];
  const need = (v, label) => { if (!v) missing.push(label); return v || B; };
  const ld = {
    '@context': 'https://schema.org', '@type': type, name: p.name || name,
    ...(p.name_ar && p.name_ar !== p.name ? { alternateName: p.name_ar } : {}),
    url: need(site, en ? 'Website address' : 'عنوان الموقع'),
    telephone: need(p.phone, en ? 'Phone number' : 'رقم الهاتف'),
    address: { '@type': 'PostalAddress', streetAddress: need(g.address, en ? 'Street address' : 'العنوان'), addressLocality: p.area || B, addressRegion: p.city || B, addressCountry: 'AE' },
    openingHours: need('', en ? 'Opening hours (e.g. Mo-Sa 09:00-21:00)' : 'ساعات العمل (مثل Mo-Sa 09:00-21:00)'),
    ...(g.rating && g.reviews ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: g.rating, reviewCount: g.reviews } } : {}),
    ...((p.services || []).length ? { makesOffer: p.services.slice(0, 8).map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...((p.languages || []).length ? { availableLanguage: p.languages } : {})
  };
  const schema = '<script type="application/ld+json">\n' + JSON.stringify(ld, null, 2) + '\n</script>';

  const robots = ['# Allow AI assistants to read your site', ...['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'Google-Extended', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot'].map((b) => `User-agent: ${b}\nAllow: /`), site ? `\nSitemap: ${site.replace(/\/$/, '')}/sitemap.xml` : ''].join('\n\n').trim();

  const where = [p.area, p.city].filter(Boolean).join(', ');
  const svc = (p.services || []).slice(0, 6);
  const llms = [`# ${p.name || name}`, '', `> ${p.name || name} is a ${cat || B} in ${where || B}.`, '', '## Facts',
    `- Location: ${where || B}`, `- Phone: ${p.phone || B}`, `- Website: ${site || B}`, `- Opening hours: ${B}`, `- Languages: ${(p.languages || []).join(', ') || B}`,
    '', '## Services', ...(svc.length ? svc.map((s) => `- ${s}`) : [`- ${B}`])].join('\n');

  const title = `${p.name || name} | ${cat ? cat[0].toUpperCase() + cat.slice(1) : B}${p.area ? ' in ' + p.area : ''}`;
  const desc = `${p.name || name}: ${svc.slice(0, 3).join(', ') || cat || B}${where ? ' in ' + where : ''}. ${p.phone ? 'Call or WhatsApp ' + p.phone + '.' : ''}`.trim();
  const meta = `<title>${title}</title>\n<meta name="description" content="${desc.replace(/"/g, '&quot;')}">`;

  const gbp = en
    ? `${p.name || name} is a ${cat || B} in ${where || B}${svc.length ? ', offering ' + svc.slice(0, 4).join(', ') : ''}. ${(p.languages || []).length > 1 ? 'Our team speaks ' + p.languages.join(' and ') + '. ' : ''}${B} (what makes you different, in one sentence). Book by phone or WhatsApp${p.phone ? ' on ' + p.phone : ''}.`
    : `${p.name_ar || p.name || name} ${p.category_ar || cat || B} في ${[p.area_ar, p.city_ar].filter(Boolean).join('، ') || where || B}${svc.length ? '، نقدّم ' + svc.slice(0, 4).join('، ') : ''}. ${B} (ما يميزكم في جملة واحدة). احجز عبر الهاتف أو واتساب${p.phone ? ' على ' + p.phone : ''}.`;

  /* FAQ from the real questions, unnamed first */
  const disc = answers.filter((a) => a.kind !== 'brand');
  const qs = [...new Set(disc.map((a) => a.question))].map((q) => ({ q, named: disc.some((a) => a.question === q && a.named) })).sort((a, b) => a.named - b.named);
  const nm = en ? (p.name || name) : (p.name_ar || name), wh = en ? where : ([p.area_ar, p.city_ar].filter(Boolean).join('، ') || where);
  const faq = qs.slice(0, 8).map(({ q }) => en
    ? `Q: ${q}\nA: ${nm}${wh ? ' in ' + wh : ''} ${B} (2–3 sentences with your real facts: service, price from, hours, how to book).`
    : `س: ${q}\nج: ${nm}${wh ? ' في ' + wh : ''} ${B} (جملتان أو ثلاث بمعلوماتك الحقيقية: الخدمة، السعر المبدئي، الساعات، طريقة الحجز).`).join('\n\n');

  const order = ['schema', 'robots', 'faq', 'gbp', 'meta', 'llms'];
  const items = { schema, robots, faq, gbp, meta, llms };
  /* show an item when one of its related checks failed (or was not measured) */
  const REL = { schema: ['schema', 'brand_known'], robots: ['ai_bots', 'crawl'], faq: ['faq', 'ai_named'], gbp: ['gbp', 'brand_known', 'reviews'], meta: ['meta'], llms: ['llms'] };
  const bad = (k) => { const c = sc.checks[k]; return !c || c.status !== 'pass'; };
  const show = {}; order.forEach((k) => { show[k] = REL[k].some(bad); });
  return { items, order, show, missing: [...new Set(missing)] };
}

/* ------------------------------------------------------------------ confidence: what was and was not measured */
const ALL_AI = ['openai', 'gemini', 'anthropic', 'perplexity'];
function confidence(sc, answers, run, labels) {
  const used = [...new Set(answers.map((a) => a.assistant))];
  const errs = answers.filter((a) => a.error).length;
  const disc = answers.filter((a) => a.kind !== 'brand' && !a.error).length;
  const manual = Object.entries(sc.checks).filter(([, c]) => c.status === 'manual').map(([k]) => k);
  const google = !!(((run.audit || {}).found || {}).google || {}).rating;
  let pts = 0;
  pts += Math.min(40, used.length * 10);          // more assistants, broader picture
  pts += Math.min(30, disc);                       // more answers, less noise
  pts += manual.length ? 0 : 15;                   // every site check ran
  pts += google ? 15 : 0;                          // Google profile verified
  pts -= Math.min(15, errs * 3);
  const level = pts >= 75 ? 'high' : pts >= 45 ? 'medium' : 'low';
  return { used, missingAI: ALL_AI.filter((k) => !used.includes(k)).map(labels), errs, disc, manual, google, level, pages: ((run.audit || {}).pages || []).length };
}

module.exports = { impact, scoreIf, PLAY, kit, confidence };

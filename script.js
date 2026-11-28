document.documentElement.classList.add('js');

// Screenshot/dev hook: ?snap settles the page instantly (no preloader, no reveal wait)
const SNAP = /[?&]snap/.test(location.search);
if (SNAP) {
  document.documentElement.style.scrollBehavior = 'auto';
  document.addEventListener('DOMContentLoaded', () => {
    const p = document.getElementById('preloader');
    if (p) p.style.display = 'none';
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  });
}

// Preloader
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => document.getElementById('preloader').classList.add('done'), 250);
});
// Safety: never trap the user behind the preloader
setTimeout(() => document.getElementById('preloader').classList.add('done'), 1500);

// Reveal on scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Stagger siblings that share a grid
document.querySelectorAll('.cards, .why-list, .certs').forEach((grid) => {
  Array.from(grid.children).forEach((child, i) => {
    child.style.transitionDelay = (i * 70) + 'ms';
  });
});

// Nav state + scroll progress + back-to-top
const nav = document.getElementById('nav');
const progress = document.getElementById('scrollProgress');
const toTop = document.getElementById('toTop');
let ticking = false;
let maxScroll = 0;
function calcMax() { maxScroll = document.documentElement.scrollHeight - window.innerHeight; }
calcMax();
window.addEventListener('resize', calcMax, { passive: true });
window.addEventListener('load', calcMax);
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 10);
  progress.style.transform = 'scaleX(' + (maxScroll > 0 ? Math.min(1, y / maxScroll) : 0) + ')';
  toTop.classList.toggle('show', y > 500);
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Mobile menu
const toggle = document.getElementById('navToggle');
const links = document.getElementById('navLinks');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
links.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});

// Accordion
document.querySelectorAll('.acc-item').forEach((item) => {
  const head = item.querySelector('.acc-head');
  const body = item.querySelector('.acc-body');
  head.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.acc-item.open').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.acc-body').style.maxHeight = null;
      other.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      body.style.maxHeight = body.scrollHeight + 'px';
      head.setAttribute('aria-expanded', 'true');
    }
  });
});

// Card tilt (desktop pointers only)
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.tilt').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(800px) rotateX(' + (-y * 6) + 'deg) rotateY(' + (x * 6) + 'deg) translateY(-4px)';
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  // Hero emblem parallax
  const emblem = document.getElementById('heroEmblem');
  const hero = document.querySelector('.hero');
  hero.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 14;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    emblem.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  });
}

// Hero particles (gold dust), paused when hero is off-screen - skipped on phones for scroll speed
(function () {
  if (window.matchMedia('(max-width: 640px)').matches) return;
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let w, h, dots, running = false, raf;

  function resize() {
    w = canvas.width = canvas.offsetWidth * devicePixelRatio;
    h = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }

  function init() {
    const count = Math.min(55, Math.floor(canvas.offsetWidth / 18));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: (Math.random() * 1.6 + 0.5) * devicePixelRatio,
      vx: (Math.random() - 0.5) * 0.22 * devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.22 * devicePixelRatio,
      a: Math.random() * 0.5 + 0.15
    }));
  }

  function step() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d) => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(231, 197, 90,' + d.a + ')';
      ctx.fill();
    });
    raf = requestAnimationFrame(step);
  }

  function start() { if (!running) { running = true; step(); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize(); init(); start();

  window.addEventListener('resize', () => { resize(); init(); }, { passive: true });
  new IntersectionObserver((entries) => {
    entries[0].isIntersecting ? start() : stop();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });
})();

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Custom gold arrow cursor (no trail or sparkle effect)
if (window.matchMedia('(pointer: fine)').matches) {
  document.documentElement.classList.add('cursor-on');
}
// Magnetic gold buttons (desktop pointers only)
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.btn-gold, .btn-ghost').forEach((b) => {
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.28;
      b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });
}

// Testimonials slider
(function () {
  const slides = document.querySelectorAll('.testi-slide');
  const dotsBox = document.getElementById('testiDots');
  if (!slides.length || !dotsBox) return;
  let i = 0, timer;
  const dots = Array.from(slides).map((_, n) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'رأي ' + (n + 1));
    b.addEventListener('click', () => { show(n); restart(); });
    dotsBox.appendChild(b);
    return b;
  });
  function show(n) {
    i = n;
    slides.forEach((s, k) => s.classList.toggle('active', k === n));
    dots.forEach((d, k) => d.classList.toggle('on', k === n));
  }
  function restart() { clearInterval(timer); timer = setInterval(() => show((i + 1) % slides.length), 6000); }
  show(0); restart();
})();

// Hero photo parallax (desktop only - kept off phones for smooth scroll)
(function () {
  if (window.matchMedia('(max-width: 640px)').matches) return;
  const bg = document.getElementById('heroBg');
  if (!bg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let tick = false;
  function upd() { const y = window.scrollY; if (y < window.innerHeight * 1.3) bg.style.transform = 'translate3d(0,' + (y * 0.35) + 'px,0)'; tick = false; }
  window.addEventListener('scroll', () => { if (!tick) { requestAnimationFrame(upd); tick = true; } }, { passive: true });
})();

// Lightbox (gallery photos + certificates)
(function () {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const img = document.getElementById('lbImg');
  const gItems = Array.from(document.querySelectorAll('.g-item'));
  const cItems = Array.from(document.querySelectorAll('.cert'));
  let items = gItems, cur = 0;

  function srcOf(el) { return el.querySelector('img'); }
  function show(n) {
    cur = (n + items.length) % items.length;
    const s = srcOf(items[cur]);
    img.src = s.src; img.alt = s.alt;
  }
  function open(list, n) { items = list; show(n); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); }
  function close() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }

  gItems.forEach((b, i) => b.addEventListener('click', () => open(gItems, i)));
  cItems.forEach((f, i) => {
    f.addEventListener('click', () => open(cItems, i));
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(cItems, i); } });
  });
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbNext').addEventListener('click', () => show(cur - 1));
  document.getElementById('lbPrev').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur + 1);
    if (e.key === 'ArrowRight') show(cur - 1);
  });
})();

// Theme toggle (light / dark), remembered - all toggle buttons stay in sync
(function () {
  const btns = document.querySelectorAll('.theme-toggle');
  const root = document.documentElement;
  if (!btns.length) return;
  btns.forEach((btn) => btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  }));
})();

// ---------- Booking form ----------
const LAWYER_WA = '201070436266';

const BOOKING_DATA = [
  { label: 'الأحوال الشخصية والأسرة', groups: [{ title: null, items: [
    'دعاوى الطلاق للضرر','دعاوى الخلع','دعاوى النفقة الزوجية','دعاوى نفقة الصغار','دعاوى نفقة العدة والمتعة','دعاوى أجر المسكن','دعاوى أجر الحضانة والرضاعة','دعاوى الحضانة وإسقاط الحضانة','دعاوى الرؤية والاستضافة','دعاوى ضم الصغير','دعاوى إثبات الزواج وإثبات الطلاق','دعاوى تصحيح وثائق الزواج والطلاق','دعاوى الاعتراض على إنذار الطاعة','دعاوى التطليق لعدم الإنفاق','دعاوى التطليق للهجر والغيبة','دعاوى التطليق للضرر وسوء المعاملة','دعاوى النشوز','دعاوى إثبات النسب ونفي النسب','دعاوى مصاريف التعليم والعلاج للصغار','دعاوى زيادة أو تخفيض النفقات','دعاوى إسقاط أو وقف النفقة','دعاوى تمكين مسكن الزوجية','دعاوى استرداد منقولات الزوجية','دعاوى تبديد قائمة المنقولات الزوجية','دعاوى الولاية التعليمية','دعاوى الولاية على المال والوصاية','دعاوى إعلام الوراثة المتعلقة بمنازعات الأسرة','الاستشارات المتعلقة بزواج الأجانب وإثبات الزواج'
  ]}]},
  { label: 'القانون المدني', groups: [{ title: null, items: [
    'دعاوى صحة ونفاذ العقود','دعاوى صحة التوقيع','دعاوى فسخ العقود','دعاوى بطلان العقود','دعاوى التعويض عن الأضرار المادية والأدبية','دعاوى المطالبة بالمبالغ المالية','دعاوى استرداد المبالغ المدفوعة','دعاوى رد مقدمات الحجز والعربون','دعاوى الفسخ لعدم تنفيذ الالتزامات','دعاوى الطرد للغصب','دعاوى الإخلاء لانتهاء عقد الإيجار','منازعات الإيجارات القديمة والجديدة','دعاوى إثبات العلاقة الإيجارية','دعاوى تسليم العقارات والأراضي','دعاوى تثبيت الملكية','دعاوى منع التعرض للحيازة','دعاوى استرداد الحيازة','دعاوى فرز وتجنيب العقارات والأراضي','دعاوى قسمة المال الشائع','دعاوى الريع والمطالبة بمقابل الانتفاع','دعاوى بطلان التصرفات القانونية','منازعات البيع والشراء','منازعات المقاولات والتوريدات','منازعات المسؤولية المدنية','دعاوى المطالبة بالتعويض عن الإخلال بالعقود'
  ]}]},
  { label: 'القانون الجنائي', groups: [{ title: null, items: [
    'قضايا الضرب وإحداث الإصابات','قضايا السب والقذف','قضايا التهديد','قضايا النصب والاحتيال','قضايا خيانة الأمانة','قضايا إيصالات الأمانة','قضايا التبديد','قضايا السرقة','قضايا الشروع في القتل والقتل','قضايا التحرش وهتك العرض','قضايا الاعتداء على العرض','قضايا المخدرات والاتجار والتعاطي','قضايا حيازة وإحراز الأسلحة','قضايا التزوير واستعمال المحررات المزورة','قضايا التعدي على أملاك الغير','قضايا إتلاف الممتلكات','قضايا الابتزاز والتهديد الإلكتروني','جرائم الإنترنت ومواقع التواصل الاجتماعي','قضايا الامتناع عن تنفيذ الأحكام','قضايا التبديد والاستيلاء على الأموال','قضايا الشيكات','قضايا التعدي على الموظفين العموميين','قضايا انتحال الصفة','قضايا التشهير والإساءة عبر الإنترنت','الحضور والتحقيق أمام النيابة العامة','إجراءات المعارضة والاستئناف في الأحكام الجنائية','إجراءات إخلاء السبيل والتظلم من الحبس الاحتياطي','طلبات التصالح في القضايا الجنائية','الطعن على الأحكام الجنائية','تقديم الشكاوى والبلاغات الجنائية'
  ]}]},
  { label: 'قانون الشركات والاستثمار', groups: [{ title: null, items: [
    'تأسيس شركات الأشخاص','تأسيس شركات الأموال','تأسيس شركات ذات مسؤولية محدودة','تأسيس شركات مساهمة','تأسيس شركات الشخص الواحد','تأسيس المنشآت الفردية','استخراج السجل التجاري والبطاقة الضريبية','إعداد وصياغة عقود تأسيس الشركات','صياغة عقود الشراكة','تعديل عقود الشركات','زيادة أو تخفيض رأس المال','دخول أو خروج الشركاء','التنازل عن الحصص والأسهم','نقل ملكية الحصص','تصفية الشركات','حل الشركات','منازعات الشركاء','مسؤولية المديرين ومجالس الإدارة','صياغة ومراجعة العقود التجارية','الاستشارات القانونية للمستثمرين وأصحاب المشروعات','إجراءات التراخيص ومزاولة النشاط','الاستشارات المتعلقة بقانون الاستثمار'
  ]}]},
  { label: 'القانون التجاري', groups: [{ title: null, items: [
    'المنازعات التجارية','منازعات عقود البيع التجاري','منازعات عقود التوريد','منازعات عقود الوكالة التجارية','قضايا الشيكات التجارية','منازعات الكمبيالات والسندات الإذنية','قضايا الإفلاس وإعادة الهيكلة','منازعات التجار والشركات','تحصيل الديون والمستحقات التجارية','صياغة ومراجعة العقود التجارية','المنازعات المتعلقة بالأوراق التجارية','المطالبات المالية بين الشركات'
  ]}]},
  { label: 'القانون العقاري والأراضي', groups: [{ title: null, items: [
    'شراء وبيع العقارات والأراضي','مراجعة عقود البيع قبل التوقيع','تسجيل العقارات ونقل الملكية','دعاوى صحة ونفاذ عقود البيع','منازعات الملكية والحيازة','دعاوى الطرد والتسليم','منازعات تقسيم الميراث العقاري','منازعات الأراضي الزراعية','منازعات البناء والتراخيص','مخالفات البناء والتصالح','منازعات اتحاد الملاك','منازعات المطورين العقاريين','فسخ عقود الوحدات العقارية','استرداد مقدمات حجز الوحدات','منازعات مشروعات الإسكان','فك حظر التصرف في الوحدات السكنية','مراجعة عقود شراء المحلات والوحدات التجارية','منازعات الإيجارات العقارية'
  ]}]},
  { label: 'قانون العمل والتأمينات الاجتماعية', groups: [{ title: null, items: [
    'الفصل التعسفي','المطالبة بمستحقات العامل','المطالبة بالأجور المتأخرة','مكافأة نهاية الخدمة','التعويض عن الفصل','منازعات عقود العمل','الإجازات السنوية والمرضية','إصابات العمل','التأمينات الاجتماعية والمعاشات','الاستقالة وإنهاء علاقة العمل','منازعات أصحاب الأعمال والعمال','التحقيقات والجزاءات التأديبية','النزاعات العمالية أمام المحاكم المختصة'
  ]}]},
  { label: 'القانون الإداري ومجلس الدولة', groups: [{ title: null, items: [
    'دعاوى إلغاء القرارات الإدارية','دعاوى التعويض عن القرارات الإدارية','منازعات التعيين والترقية','منازعات الجزاءات التأديبية','الطعون على قرارات الفصل من الوظيفة','منازعات الموظفين العموميين','منازعات التراخيص الإدارية','منازعات سحب التراخيص','دعاوى التسويات الوظيفية','منازعات المعاشات والمستحقات الوظيفية','التظلمات من القرارات الإدارية','الطعون أمام محاكم مجلس الدولة'
  ]}]},
  { label: 'قضايا الميراث والمواريث', groups: [{ title: null, items: [
    'استخراج إعلام الوراثة','دعاوى تقسيم التركة','دعاوى فرز وتجنيب الميراث','دعاوى المطالبة بالحقوق الشرعية في الميراث','قضايا الامتناع عن تسليم الميراث','دعاوى الريع عن أموال التركة','منازعات ملكية العقارات الموروثة','دعاوى بطلان التصرفات في أموال التركة','منازعات الوصية','منازعات الوصية الواجبة','استرداد نصيب الوارث من التركة','الاستشارات المتعلقة بتوزيع الميراث'
  ]}]},
  { label: 'التنفيذ والمنازعات القضائية', groups: [{ title: null, items: [
    'تنفيذ الأحكام القضائية','إشكالات تنفيذ الأحكام','منازعات التنفيذ الموضوعية والوقتية','الحجز على الأموال والمنقولات','الحجز على الحسابات البنكية وفقاً للقانون','إجراءات الحجز والتنفيذ','تنفيذ أحكام النفقة','تنفيذ أحكام التسليم والطرد','تنفيذ الأحكام المدنية والتجارية','إجراءات المعارضة والاستئناف','التظلم من الأوامر والأحكام','إشكالات وقف التنفيذ','متابعة إجراءات تنفيذ الأحكام'
  ]}]},
  { label: 'صياغة ومراجعة العقود والاستشارات القانونية', groups: [{ title: null, items: [
    'صياغة عقود البيع والشراء','صياغة عقود الإيجار','صياغة عقود الشراكة','صياغة عقود المقاولات','صياغة عقود العمل','صياغة عقود التوريد','صياغة عقود التنازل','مراجعة العقود قبل التوقيع','إعداد الإنذارات القانونية','إعداد التظلمات والشكاوى','إعداد المذكرات والطلبات القانونية','مراجعة المستندات والأوراق القانونية','تقديم الرأي والاستشارة القانونية في مختلف المسائل'
  ]}]},
  { label: 'خدمات الأجانب داخل مصر', groups: [
    { title: 'الإقامة وشؤون الأجانب', items: ['استخراج وتجديد الإقامة للأجانب','الإقامة السياحية','الإقامة بغرض العمل','الإقامة بغرض الاستثمار','الإقامة العقارية','الإقامة الدراسية','الإقامة العائلية ولمّ الشمل','تسوية أوضاع الإقامة للأجانب','الاستشارات المتعلقة بانتهاء الإقامة وغرامات التأخير','إجراءات مغادرة البلاد والعودة إليها'] },
    { title: 'الزواج والأحوال الشخصية للأجانب', items: ['زواج الأجانب في مصر','زواج المصريين من الأجانب','توثيق عقود الزواج للأجانب','الطلاق بين الأجانب داخل مصر','طلاق المصري من أجنبية أو العكس','إثبات الزواج والطلاق','دعاوى النفقة والحضانة والرؤية','منازعات الحضانة بين المصريين والأجانب','توثيق شهادات الميلاد والوفاة','مسائل الجنسية المتعلقة بالزواج والأبناء'] },
    { title: 'الاستثمار وتأسيس الشركات للأجانب', items: ['تأسيس شركات مملوكة لأجانب','تأسيس شركات بمشاركة مصريين وأجانب','تأسيس فروع ومكاتب تمثيل الشركات الأجنبية','استخراج التراخيص الاستثمارية','صياغة عقود الشراكة والاستثمار','مراجعة العقود التجارية والاستثمارية','تعديل عقود الشركات','دخول وخروج الشركاء الأجانب','تصفية الشركات الأجنبية','الاستشارات القانونية للمستثمرين الأجانب'] },
    { title: 'العقارات والتملك للأجانب', items: ['شراء العقارات في مصر للأجانب','مراجعة عقود شراء الوحدات السكنية والتجارية','الاستشارات المتعلقة بضوابط تملك الأجانب للعقارات','تسجيل العقارات ونقل الملكية وفقاً للقانون','منازعات البيع والشراء العقاري','دعاوى فسخ العقود واسترداد مقدمات الحجز','الإيجارات العقارية للأجانب','منازعات المطورين العقاريين','الاستشارات المتعلقة بتملك الأراضي'] },
    { title: 'العمل والتوظيف للأجانب', items: ['استخراج تصاريح عمل الأجانب','تجديد تصاريح العمل','إجراءات تعيين الأجانب بالشركات المصرية','عقود عمل الأجانب','منازعات العمل والفصل التعسفي','مستحقات العاملين الأجانب','الاستشارات المتعلقة بتوظيف العمالة الأجنبية'] },
    { title: 'الجنسية والأوراق الرسمية', items: ['طلبات اكتساب الجنسية المصرية وفقاً للقانون','الاستشارات المتعلقة بالجنسية المصرية','إثبات الجنسية','توثيق وتصديق المستندات الأجنبية','ترجمة المستندات ترجمة معتمدة من الجهات المختصة','إجراءات القنصليات والسفارات','استخراج الشهادات والمستندات الرسمية','إجراءات تسجيل المواليد الأجانب في مصر'] },
    { title: 'التمثيل القانوني للأجانب', items: ['التمثيل أمام أقسام الشرطة','الحضور أمام النيابة العامة','التمثيل أمام المحاكم المصرية','تقديم الشكاوى والبلاغات القانونية','متابعة القضايا الجنائية والمدنية','متابعة إجراءات إخلاء السبيل','الدفاع في القضايا الجنائية','المطالبة بالحقوق والتعويضات','متابعة تنفيذ الأحكام القضائية','تقديم الاستشارات القانونية باللغة العربية أو الإنجليزية حسب المتاح'] },
    { title: 'خدمات قانونية متنوعة للأجانب', items: ['صياغة ومراجعة التوكيلات','إعداد الإنذارات القانونية','صياغة ومراجعة العقود','تحصيل الديون والمستحقات','حل النزاعات القانونية والتجارية','الاستشارات القانونية قبل الاستثمار أو الإقامة في مصر','متابعة الإجراءات القانونية والإدارية أمام الجهات المختصة'] }
  ]},
  { label: 'خدمات جهاز المدينة والمجتمعات العمرانية الجديدة', groups: [
    { title: 'نقل الملكية والتنازل', items: ['إجراءات نقل ملكية الوحدات السكنية','إجراءات التنازل عن الشقق السكنية','نقل ملكية الأراضي السكنية','التنازل عن الأراضي والوحدات التجارية والإدارية','نقل الملكية بين الأقارب','نقل الملكية بموجب عقد بيع ابتدائي','إجراءات التنازل عن الوحدات من المالك إلى المشتري','مراجعة مستندات نقل الملكية','معرفة الرسوم والمصاريف المقررة لنقل الملكية','حل مشكلات رفض أو تعطيل إجراءات التنازل'] },
    { title: 'التعامل مع جهاز المدينة', items: ['تقديم طلبات نقل الملكية','استخراج خطابات عدم الممانعة','استخراج شهادات البيانات','استخراج خطابات الموقف المالي والعقاري','استخراج محاضر الاستلام','استخراج صور طبق الأصل من المستندات','تقديم طلبات التصالح وتسوية المخالفات','متابعة الطلبات والشكاوى أمام جهاز المدينة','التظلم من قرارات جهاز المدينة','حل النزاعات المتعلقة بتخصيص الأراضي والوحدات'] },
    { title: 'الإسكان الاجتماعي والإسكان المتوسط', items: ['نقل ملكية وحدات الإسكان الاجتماعي وفقاً للضوابط القانونية','إجراءات التنازل عن وحدات الإسكان','فك حظر التصرف في الوحدات','الاستعلام عن الموقف القانوني للوحدة','الاستشارات المتعلقة بحظر البيع والتنازل','حل مشكلات مخالفة شروط التخصيص','التعامل مع مخالفات وحدات الإسكان','الاستشارات المتعلقة بسداد الأقساط والمستحقات'] },
    { title: 'الأراضي والتخصيص', items: ['التنازل عن الأراضي المخصصة','نقل ملكية قطع الأراضي','تغيير نشاط الأراضي','تغيير الغرض من التخصيص وفقاً للضوابط','استخراج تراخيص البناء','مد فترات تنفيذ المشروعات','طلبات استكمال إجراءات التخصيص','حل مشكلات سحب الأراضي','التظلم من قرارات سحب التخصيص','تسوية المديونيات والمستحقات المالية'] },
    { title: 'التراخيص والمخالفات', items: ['تراخيص البناء','تراخيص التعديل والإضافة','تغيير النشاط التجاري أو الإداري','مخالفات البناء داخل المدن الجديدة','طلبات التصالح في مخالفات البناء','مخالفات الاشتراطات البنائية','إزالة المخالفات وقرارات الإزالة','التظلم من قرارات جهاز المدينة','استرداد المبالغ المسددة دون وجه حق'] },
    { title: 'المنازعات والدعاوى القضائية', items: ['الطعن على قرارات أجهزة المدن','دعاوى إلغاء قرارات سحب الأراضي','دعاوى إلغاء قرارات سحب الوحدات','دعاوى التعويض عن القرارات الإدارية','منازعات التخصيص والاستلام','منازعات تنفيذ عقود التخصيص','منازعات نقل الملكية والتنازل','المطالبة برد المبالغ المالية','منازعات التأخير في التسليم','التمثيل القانوني أمام الجهات الإدارية ومجلس الدولة'] },
    { title: 'خدمات أخرى', items: ['مراجعة عقود التخصيص والبيع','مراجعة موقف الوحدة أو قطعة الأرض قانونياً','الاستعلام عن صلاحية التنازل ونقل الملكية','تقديم التظلمات والطلبات القانونية','متابعة الملفات أمام جهاز المدينة','استشارات قانونية بشأن وحدات وأراضي المدن الجديدة'] }
  ]}
];

const TIME_SLOTS = ['10:00 صباحًا','11:00 صباحًا','12:00 ظهرًا','1:00 ظهرًا','2:00 عصرًا','3:00 عصرًا','4:00 عصرًا','5:00 مساءً','6:00 مساءً','7:00 مساءً','8:00 مساءً','9:00 مساءً'];

(function () {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  const specSel = document.getElementById('bfSpec');
  const caseSel = document.getElementById('bfCase');
  const timeSel = document.getElementById('bfTime');
  const dateInp = document.getElementById('bfDate');

  BOOKING_DATA.forEach((sec, i) => {
    const o = document.createElement('option');
    o.value = String(i); o.textContent = sec.label;
    specSel.appendChild(o);
  });

  TIME_SLOTS.forEach((t) => {
    const o = document.createElement('option');
    o.value = t; o.textContent = t;
    timeSel.appendChild(o);
  });

  specSel.addEventListener('change', () => {
    const sec = BOOKING_DATA[Number(specSel.value)];
    caseSel.innerHTML = '<option value="" selected disabled>اختر نوع القضية / الخدمة</option>';
    sec.groups.forEach((g) => {
      const host = g.title ? document.createElement('optgroup') : caseSel;
      if (g.title) host.label = g.title;
      g.items.forEach((it) => {
        const o = document.createElement('option');
        o.value = it; o.textContent = it;
        host.appendChild(o);
      });
      if (g.title) caseSel.appendChild(host);
    });
    const other = document.createElement('option');
    other.value = 'خدمة أخرى (سأوضحها في الوصف)';
    other.textContent = 'خدمة أخرى غير موجودة بالقائمة';
    caseSel.appendChild(other);
    caseSel.disabled = false;
  });

  // prevent past dates
  const today = new Date();
  dateInp.min = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const btype = form.querySelector('input[name="btype"]:checked').value;
    const name = document.getElementById('bfName').value.trim();
    const phone = document.getElementById('bfPhone').value.trim();
    const spec = BOOKING_DATA[Number(specSel.value)].label;
    const kase = caseSel.value;
    const date = dateInp.value;
    const time = timeSel.value;
    const desc = document.getElementById('bfDesc').value.trim();

    const lines = [
      'السلام عليكم ورحمة الله،',
      'أود حجز موعد: ' + btype,
      '',
      'الاسم: ' + name,
      'رقم الهاتف: ' + phone,
      'التخصص: ' + spec,
      'نوع القضية / الخدمة: ' + kase,
      'اليوم المفضل: ' + date,
      'الوقت المفضل: ' + time
    ];
    if (desc) lines.push('وصف الحالة: ' + desc);
    lines.push('', '(تم الإرسال من نموذج الحجز بالموقع)');

    const url = 'https://wa.me/' + LAWYER_WA + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
  });
})();

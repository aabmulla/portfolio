'use strict';

const languageButton = document.getElementById('language');
const menuButton = document.getElementById('menu-toggle');
const navigation = document.getElementById('navigation');
const dialog = document.getElementById('project-dialog');
let language = 'ar';
let projectTrigger;

document.querySelectorAll('[data-en]').forEach(element => {
  element.dataset.ar = element.innerHTML;
});

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach(element => {
    if (next === 'ar') element.innerHTML = element.dataset.ar;
    else {
      element.replaceChildren();
      element.dataset.en.replace(/\\n/g, '\n').split('\n').forEach((line, index) => {
        if (index) element.append(document.createElement('br'));
        element.append(document.createTextNode(line));
      });
    }
  });
  languageButton.textContent = next === 'ar' ? 'EN' : 'عربي';
  languageButton.setAttribute('aria-label', next === 'ar' ? 'Switch to English' : 'التبديل للعربية');
  menuButton.setAttribute('aria-label', next === 'ar' ? 'القائمة' : 'Menu');
  document.querySelector('.portrait img').alt = next === 'ar' ? 'عبدالباري عبدالله ملا' : 'Abdulbari Abdullah Mulla';
  document.title = next === 'ar' ? 'عبدالباري ملا — برمجيات وبيانات مكانية' : 'Abdulbari Mulla — Software & Spatial Data';
  document.getElementById('copy-status').textContent = '';
  try { localStorage.setItem('portfolio-language', next); } catch {}
  window.dispatchEvent(new CustomEvent('portfolio:language'));
}
languageButton.addEventListener('click', () => setLanguage(language === 'ar' ? 'en' : 'ar'));
try { if (localStorage.getItem('portfolio-language') === 'en') setLanguage('en'); } catch {}

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('open');
}
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(expanded));
  navigation.classList.toggle('open', expanded);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu(); menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.nav-shell')) closeMenu();
});
matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);

const projects = {
  bulbul: {
    ar: ['البلبل البليغ', 'مشروع التخرج · قيادة وتنسيق واختبار', 'منصة للكتابة والتصحيح باللغة العربية بمساعدة الذكاء الاصطناعي. كان دوري قيادة الفريق واختبار تجربة الموقع.', ['اقترحت خصائص للمشروع ونسّقت العمل وتابعت تقدّم الفريق.', 'اختبرت الموقع ومسارات المستخدم ورصدت المشكلات الوظيفية ومشكلات سهولة الاستخدام.', 'اقترحت تحسينات بناءً على الملاحظات ونتائج الاختبارات. استخدم المشروع Stitch للنماذج الأولية.', 'كانت مساهمتي في القيادة والتنسيق والتقييم، ولم أكتب كود المشروع.']],
    en: ['Al-Bulbul Al-Balegh', 'Graduation project · Leadership, coordination & testing', 'An AI-assisted Arabic writing and correction platform. My contribution was team leadership and testing the website experience.', ['Proposed features, coordinated the work, and followed up on team progress.', 'Tested the website and user flows, reporting functional and usability issues.', 'Suggested improvements from observations and test results. The project used Stitch for interface prototyping.', 'My contribution was leadership, coordination, and evaluation. I did not write the project code.']]
  },
  automation: {
    ar: ['أداة البحث عن الأرقام المميزة', 'Java · PowerToys OCR · أداة شخصية', 'برنامج Java كتبته بنفسي ويعمل من بيئة التطوير ويعرض النتائج في الطرفية.', ['أتمتُّ الماوس ولوحة المفاتيح على ويندوز للتعامل مع شاشة جوال معروضة باستخدام أداة منفصلة.', 'يشغّل البرنامج اختصار PowerToys OCR للحصول على النص، ثم يعالجه وفق قواعد محددة لتقييم أنماط الأرقام.', 'قراءة الصورة تنفذها PowerToys، ويستخدم برنامج Java النص الناتج ويعرض الأرقام المرشحة ودرجاتها في الطرفية.', 'الأداة تعتمد على إحداثيات شاشة ثابتة وما زالت قابلة للتحسين.']],
    en: ['Premium Phone Number Automation', 'Java · PowerToys OCR · Personal tool', 'A Java program I wrote independently, run from an IDE with terminal output.', ['Automates Windows mouse and keyboard actions on a phone screen mirrored through a separate tool.', 'Triggers the PowerToys OCR shortcut, then processes the extracted text using predefined number-pattern rules.', 'PowerToys provides OCR. The Java program uses its text output and displays candidate numbers and scores in the terminal.', 'Uses fixed screen coordinates and still has room for improvement.']]
  },
  notes: {
    ar: ['تطبيق الملاحظات', 'PHP · SQLite · قيد التطوير', 'مشروع تعلّم جارٍ، أطبّق فيه أساسيات الباك إند أثناء تعلّم PHP.', ['أبني تطبيق ملاحظات بسيطًا باستخدام PHP وSQLite.', 'أتدرّب فيه على التوجيه ومعالجة النماذج وعمليات قواعد البيانات.', 'المشروع قيد التطوير، وأستمر في تطوير معرفتي بالباك إند من خلاله.']],
    en: ['Notes Web Application', 'PHP · SQLite · In progress', 'An ongoing learning project for practising backend fundamentals while learning PHP.', ['Building a simple notes application using PHP and SQLite.', 'Practising routing, form handling, and database operations.', 'The project is in progress as I continue building my backend knowledge.']]
  },
  upload: {
    ar: ['أتمتة رفع ملفات التوسيم', 'Python بمساعدة الذكاء الاصطناعي', 'سكربتات تساعد في إدارة رفع ملفات التوسيم المتكررة إلى GitHub.', ['تقارن الملفات المحلية بمحتوى المستودع وتحدد الاختلافات.', 'أحدد أرقام الصفوف أو نطاقاتها المطلوبة، وتساعد السكربتات في رفعها.', 'طوّرتها بمساعدة الذكاء الاصطناعي، وأفهم منطقها وأعدّلها بالمساعدة نفسها.', 'المشهد المعروض تصور عام لسير العمل، ويستخدم عناصر توضيحية دون بيانات العمل.']],
    en: ['Annotation Upload Automation', 'AI-assisted Python', 'Scripts that help manage repetitive annotation-file uploads to GitHub.', ['Compare local files with repository contents and flag differences.', 'I specify the row numbers or ranges to upload, and the scripts handle those uploads.', 'Developed with AI assistance. I understand their logic and modify them with AI help.', 'The visual is a conceptual workflow using illustrative elements without work data.']]
  }
};
document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    projectTrigger = button;
    const [title, category, summary, details] = projects[button.dataset.project][language];
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('dialog-category').textContent = category;
    document.getElementById('dialog-summary').textContent = summary;
    document.getElementById('dialog-details').replaceChildren(...details.map(text => {
      const item = document.createElement('li'); item.textContent = text; return item;
    }));
    dialog.showModal();
    window.dispatchEvent(new CustomEvent('portfolio:dialog', {detail: {keyboard: button.matches(':focus-visible')}}));
    document.body.style.overflow = 'hidden';
  });
});
document.getElementById('close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  projectTrigger?.focus({preventScroll: true});
});
document.getElementById('dialog-contact').addEventListener('click', () => dialog.close());

document.getElementById('copy-email').addEventListener('click', async () => {
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText('aabamula@gmail.com');
    status.textContent = language === 'ar' ? 'تم نسخ البريد' : 'Email copied';
  } catch {
    status.textContent = language === 'ar' ? 'البريد متاح للنسخ من الرابط أعلاه' : 'Select the email address above to copy it.';
  }
});

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navigation.querySelectorAll('a').forEach(link => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-15% 0px -55% 0px' });
  document.querySelectorAll('main>section[id]').forEach(section => sectionObserver.observe(section));
}

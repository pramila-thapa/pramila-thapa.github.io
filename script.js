/*
  English is the text in the page. Each translatable element carries its Nepali
  text in data-ne; strings that only the script writes are listed here.
*/
const words = {
  en: {
    title: 'Pramila Thapa | Accounts and Travel Operations',
    greetings: ['Namaste, my name is', 'नमस्ते, मेरो नाम'],
    hint: 'Tap a place to see what happened there',
    stories: {
      kavre: 'School years: SLC and +2',
      kathmandu: 'College, a bank internship and now my job',
      bhaktapur: 'Home now'
    },
    copy: 'Copy email', copied: 'Copied', failed: 'Copy failed'
  },
  ne: {
    title: 'प्रमिला थापा | लेखा तथा ट्राभल सञ्चालन',
    greetings: ['नमस्ते, मेरो नाम', 'Namaste, my name is'],
    hint: 'के भयो हेर्न ठाउँमा थिच्नुहोस्',
    stories: {
      kavre: 'विद्यालय जीवन: एसएलसी र +२',
      kathmandu: 'कलेज, बैंक इन्टर्नसिप र अहिलेको जागिर',
      bhaktapur: 'अहिलेको घर'
    },
    copy: 'इमेल कपी गर्नुहोस्', copied: 'कपी भयो', failed: 'कपी हुन सकेन'
  }
};

const email = 'pramilathapa488@gmail.com';
const hello = document.querySelector('.hello');
const hint = document.querySelector('.hint');
const toggle = document.getElementById('lang');
const copy = document.getElementById('copy');
const texts = [...document.querySelectorAll('[data-ne]')];
texts.forEach(el => el.dataset.en = el.textContent);

let lang = 'en';
let city = '';
try { lang = localStorage.getItem('lang') || lang; } catch {}
lang = new URLSearchParams(location.search).get('lang') || lang;
if (!words[lang]) lang = 'en';

/* Type one greeting, pause, erase it, then type the next. */
let timer;
const typeGreeting = () => {
  clearTimeout(timer);
  const greetings = words[lang].greetings;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hello.textContent = greetings[0];
    return;
  }
  /* Split into whole characters so Nepali vowel signs are never cut off. */
  const parts = greetings.map(text => [...new Intl.Segmenter('ne').segment(text)].map(s => s.segment));
  let g = 0, n = 0, step = 1;
  const tick = () => {
    n += step;
    hello.textContent = parts[g].slice(0, n).join('') + '|';
    let wait = step > 0 ? 80 : 40;
    if (n >= parts[g].length) { step = -1; wait = 1800; }
    else if (n <= 0) { step = 1; g = (g + 1) % parts.length; wait = 300; }
    timer = setTimeout(tick, wait);
  };
  tick();
};

const showCity = () => {
  document.querySelectorAll('.route button').forEach(stop => stop.setAttribute('aria-pressed', stop.dataset.city === city));
  hint.textContent = words[lang].stories[city] || words[lang].hint;
  /* A place with no entries of its own dims nothing. */
  const any = !!document.querySelector(`.entry[data-city="${city}"]`);
  document.querySelectorAll('.entry').forEach(el => el.classList.toggle('dim', any && el.dataset.city !== city));
};

const apply = () => {
  document.documentElement.lang = lang;
  document.title = words[lang].title;
  texts.forEach(el => el.textContent = el.dataset[lang]);
  toggle.value = lang;
  copy.textContent = words[lang].copy;
  showCity();
  typeGreeting();
};

toggle.onchange = () => {
  lang = toggle.value;
  try { localStorage.setItem('lang', lang); } catch {}
  apply();
};

document.querySelectorAll('.route button').forEach(stop => stop.onclick = () => {
  city = city === stop.dataset.city ? '' : stop.dataset.city;
  showCity();
});

document.getElementById('save').onclick = () => {
  const card = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Thapa;Pramila;;;', 'FN:Pramila Thapa', 'TEL;TYPE=CELL:+9779863423338',
    `EMAIL:${email}`, 'URL:https://pramila-thapa.github.io/', 'END:VCARD'].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([card], { type: 'text/vcard' }));
  link.download = 'pramila-thapa.vcf';
  link.click();
};

copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    copy.textContent = words[lang].copied;
  } catch {
    copy.textContent = words[lang].failed;
  }
  setTimeout(() => copy.textContent = words[lang].copy, 2000);
};

document.getElementById('print').onclick = () => window.print();

apply();

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const watch = new IntersectionObserver(list => list.forEach(item => {
    if (item.isIntersecting) {
      item.target.classList.add('seen');
      watch.unobserve(item.target);
    }
  }));
  document.querySelectorAll('.reveal').forEach(el => watch.observe(el));
}

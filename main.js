const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const languageButton = document.querySelector('.language');
const nightMode = matchMedia('(prefers-color-scheme: dark)');
const prints = [...document.querySelectorAll('.print')];
const captions = [...document.querySelectorAll('.caption a')];
const pager = document.querySelector('.pager');
let page = 0;

function preference(key, fallback) {
  try { return localStorage.getItem(key) || fallback; }
  catch { return fallback; }
}
function remember(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* The controls also work without storage. */ }
}
function showPrint(index) {
  page = (index + prints.length) % prints.length;
  prints.forEach((print, i) => {
    print.hidden = i !== page;
    captions[i].hidden = print.hidden;
  });
  pager.querySelector('.counter').firstChild.textContent = String(page + 1).padStart(2,'0');
}

function updateTheme(value) {
  const dark = value === 'night';
  root.dataset.theme = dark ? 'night' : 'day';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.setAttribute('aria-label', root.lang === 'en' ? 'Dark mode' : '夜间模式');
  themeButton.title = root.lang === 'en'
    ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
    : (dark ? '切到日间模式' : '切到夜间模式');
  showPrint(dark ? 2 : 0);
}

function updateLanguage(language) {
  const english = language === 'en';
  root.lang = english ? 'en' : 'zh-CN';
  document.querySelectorAll('[data-en]').forEach(element => {
    element.dataset.zh ??= element.innerHTML;
    if (english) element.textContent = element.dataset.en;
    else element.innerHTML = element.dataset.zh;
  });
  for (const [key, attr] of [['Label','aria-label'], ['Alt','alt']]) {
    document.querySelectorAll('[data-en-' + key.toLowerCase() + ']').forEach(element => {
      element.dataset['zh' + key] ??= element.getAttribute(attr);
      element.setAttribute(attr, element.dataset[(english ? 'en' : 'zh') + key]);
    });
  }
  languageButton.lang = english ? 'zh-CN' : 'en';
  languageButton.textContent = english ? '中' : 'EN';
  languageButton.setAttribute('aria-label', english ? '切到中文' : 'Switch to English');
  const current = page;
  updateTheme(root.dataset.theme);
  showPrint(current);
}
updateTheme(preference('scene', nightMode.matches ? 'night' : 'day'));
updateLanguage(preference('language', 'zh-CN'));
themeButton.addEventListener('click', () => {
  updateTheme(root.dataset.theme === 'day' ? 'night' : 'day');
  remember('scene', root.dataset.theme);
});
languageButton.addEventListener('click', () => {
  updateLanguage(root.lang === 'en' ? 'zh-CN' : 'en');
  remember('language', root.lang);
});
nightMode.addEventListener('change', event => {
  if (!preference('scene', null)) updateTheme(event.matches ? 'night' : 'day');
});
pager.querySelectorAll('button').forEach((button, i) => {
  button.addEventListener('click', () => showPrint(page + (i ? 1 : -1)));
});
const cat = document.querySelector('.cat');
const books = [...document.querySelectorAll('.shelf li')];
let pick = null;
cat.addEventListener('click', () => {
  const options = books.filter(book => book !== pick);
  pick?.classList.remove('picked');
  pick = options[Math.floor(Math.random() * options.length)];
  pick.classList.add('picked');
  pick.querySelector('.course').focus({preventScroll:true});
  pick.scrollIntoView({block:'nearest'});
});
pager.hidden = cat.hidden = document.querySelector('.controls').hidden = false;

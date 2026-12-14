const theme = document.querySelector('#theme');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;

try {
  const savedTheme = sessionStorage.getItem('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
} catch {
  // Theme switching still works on the current page when storage is unavailable.
}

function syncThemeButton() {
  theme.setAttribute('aria-pressed', String(root.dataset.theme
    ? root.dataset.theme === 'dark' : systemTheme.matches));
}

syncThemeButton();
theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  try {
    sessionStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch {
    // Storage is optional for the current page.
  }
  syncThemeButton();
});
systemTheme.addEventListener('change', syncThemeButton);

const now = new Date();
const options = { timeZone: 'America/Toronto', year: 'numeric' };
const dateLabel = document.querySelector('#edition-date');
dateLabel.textContent = new Intl.DateTimeFormat('en-CA', {
  ...options, weekday: 'long', month: 'long', day: 'numeric'
}).format(now);
dateLabel.dateTime = new Intl.DateTimeFormat('sv-SE', {
  ...options, month: '2-digit', day: '2-digit'
}).format(now);
document.querySelector('#year').textContent = new Intl.DateTimeFormat('en-CA', options).format(now);


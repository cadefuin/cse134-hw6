const KEY = 'theme';
const root = document.documentElement;
const form = document.querySelector('[data-theme-switch]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');


function apply(theme) {
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
}


function applyWithTransition(theme) {
  // Fallback: no API support, or the user asked for less motion.
  if (!document.startViewTransition || reducedMotion.matches) {
    apply(theme);
    return;
  }
  document.startViewTransition(() => apply(theme));
}


function onLoad() {
  // Show the theme switcher
  form.hidden = false;
  let savedTheme;

  // Apply theme on first load: system theme if no saved theme, else saved theme.
  try {
    savedTheme = localStorage.getItem(KEY);
  } catch {
    savedTheme = 'system';
  }
  apply(savedTheme);

  // Set the radio button to the saved theme if applicable.
  const radio = form.querySelector(`input[value="${savedTheme}"]`);
  if (radio) radio.checked = true;
}


// Apply theme on change, and save the choice.
form.addEventListener('change', (event) => {
  const theme = event.target.value;
  applyWithTransition(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage blocked: the choice applies now but is not remembered.
  }
});


onLoad();
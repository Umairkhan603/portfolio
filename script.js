/* script.js — Modern ES6+ module (no framework)
Features:

* Smooth scrolling with header offset
* Active section detection + nav highlight
* Responsive mobile menu (accessible)
* Theme (dark/light) toggle persisted in localStorage
* Contact form graceful fallback when form action is placeholder
  */

const SELECTORS = {
navButtons: '.nav-btn',
mobileItems: '.mobile-item',
mobileToggle: '#mobileToggle',
mobileMenu: '#mobileMenu',
themeToggle: '#themeToggle',
contactForm: '#contactForm',
sections: ['home','about','skills','projects','certifications','contact']
};

/* ---------- Utility helpers ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* Debounce */
const debounce = (fn, wait = 20) => {
let t;
return (...args) => {
clearTimeout(t);
t = setTimeout(() => fn(...args), wait);
};
};

/* Smooth scroll to element by id with header offset */
const scrollToSection = (id) => {
const el = document.getElementById(id);
if (!el) return;
const headerOffset = 72;
const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
window.scrollTo({ top, behavior: 'smooth' });
// Close mobile menu if open
toggleMobile(false);
};

/* ---------- Mobile menu ---------- */
const mobileToggle = $(SELECTORS.mobileToggle);
const mobileMenu = $(SELECTORS.mobileMenu);

const toggleMobile = (force) => {
if (!mobileMenu) return;
const open = typeof force === 'boolean' ? force : !mobileMenu.classList.contains('open');
if (open) {
mobileMenu.classList.add('open');
mobileMenu.style.maxHeight = `${mobileMenu.scrollHeight}px`;
mobileMenu.setAttribute('aria-hidden', 'false');
if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'true');
} else {
mobileMenu.classList.remove('open');
mobileMenu.style.maxHeight = '0px';
mobileMenu.setAttribute('aria-hidden', 'true');
if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
}
};

/* ---------- Active section detection ---------- */
const highlightActiveNav = () => {
const pos = window.scrollY + 120;
let current = SELECTORS.sections[0];
for (const id of SELECTORS.sections) {
const el = document.getElementById(id);
if (!el) continue;
const top = el.offsetTop;
const height = el.offsetHeight;
if (pos >= top && pos < top + height) {
current = id;
break;
}
}
$$(SELECTORS.navButtons).forEach(btn => btn.classList.toggle('active', btn.dataset.target === current));
$$(SELECTORS.mobileItems).forEach(btn => btn.classList.toggle('active', btn.dataset.target === current));
};

/* ---------- Theme toggle (persisted) ---------- */
const themeToggle = $(SELECTORS.themeToggle);

const applyTheme = (mode) => {
if (mode === 'light') {
document.documentElement.classList.add('light');
themeToggle.textContent = '☀️';
} else {
document.documentElement.classList.remove('light');
themeToggle.textContent = '🌙';
}
try { localStorage.setItem('site-theme', mode); } catch (e) { /* ignore */ }
};

const initTheme = () => {
const saved = (() => {
try { return localStorage.getItem('site-theme'); } catch (e) { return null; }
})();
if (saved) {
applyTheme(saved);
} else {
// Respect user's OS preference
const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
applyTheme(prefersLight ? 'light' : 'dark');
}
};

/* ---------- Attach event listeners ---------- */
const initNav = () => {
$$(SELECTORS.navButtons).forEach(btn => {
btn.addEventListener('click', (e) => {
const id = e.currentTarget.dataset.target;
scrollToSection(id);
});
});
$$(SELECTORS.mobileItems).forEach(btn => {
btn.addEventListener('click', (e) => {
const id = e.currentTarget.dataset.target;
scrollToSection(id);
});
});

if (mobileToggle) {
mobileToggle.addEventListener('click', () => toggleMobile());
}

document.addEventListener('click', (e) => {
if (!e.target.closest('.nav') && mobileMenu.classList.contains('open')) toggleMobile(false);
});

document.addEventListener('keydown', (e) => {
if (e.key === 'Escape' && mobileMenu.classList.contains('open')) toggleMobile(false);
});

window.addEventListener('scroll', debounce(highlightActiveNav, 50));
window.addEventListener('resize', debounce(highlightActiveNav, 150));

// Hero/action buttons
$$('.btn').forEach(b => {
if (b.dataset && b.dataset.target) {
b.addEventListener('click', () => scrollToSection(b.dataset.target));
}
});
};

/* ---------- Contact form handling ---------- */
const initContactForm = () => {
const form = document.querySelector(SELECTORS.contactForm);
if (!form) return;

form.addEventListener('submit', (e) => {
const action = (form.getAttribute('action') || '').trim();
const isPlaceholder = action.includes('your-form-id') || action === '' || action === '#';
if (isPlaceholder) {
e.preventDefault();
const name = form.querySelector('#name')?.value.trim();
const email = form.querySelector('#email')?.value.trim();
const message = form.querySelector('#message')?.value.trim();
if (!name || !email || !message) {
alert('Please fill Name, Email and Message.');
return;
}
// UI-only fallback
alert(`Thanks, ${name}! Your message was captured in the UI. Replace the form action with your Formspree (or another form provider) endpoint to enable real delivery.`);
form.reset();
} else {
// Let browser handle real submission to action endpoint
}
});
};

/* ---------- Init on DOM ready ---------- */
document.addEventListener('DOMContentLoaded', () => {
initTheme();
initNav();
initContactForm();

// Add fade-in animation to sections
document.querySelectorAll('section').forEach((s, i) => {
s.classList.add('fade-in');
s.style.animationDelay = `${i * 60}ms`;
});

// Initial highlight
highlightActiveNav();

// Theme toggle click
if (themeToggle) {
themeToggle.addEventListener('click', () => {
const current = document.documentElement.classList.contains('light') ? 'light' : 'dark';
applyTheme(current === 'light' ? 'dark' : 'light');
});
}
});

/* Export nothing (module loaded directly) */
export {};
/* End of script.js */

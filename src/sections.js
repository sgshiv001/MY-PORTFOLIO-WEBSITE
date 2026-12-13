'use strict';
// Side navigation follows ordinary page scroll without intercepting the mouse wheel.
const chapterLinks = [...document.querySelectorAll('.section-nav-link')];
const chapters = [...document.querySelectorAll('main > [data-chapter]')];
const chapterMenuButton = document.querySelector('.section-menu-toggle');
const chapterMenuScrim = document.querySelector('.section-menu-scrim');
const chapterNavigation = document.getElementById('section-navigation');
const chapterSidebar = document.querySelector('.section-sidebar');
const chapterPage = document.querySelector('.page-shell');
const mobileChapterMenu = window.matchMedia('(max-width:700px)');
let chapterFramePending = false;

function setChapterMenu(open, restoreFocus = false) {
  document.body.classList.toggle('section-menu-open', open);
  chapterMenuButton.setAttribute('aria-expanded', String(open));
  chapterMenuButton.setAttribute('aria-label', open ? 'Close sections' : 'Open sections');
  chapterMenuButton.querySelector('[aria-hidden]').textContent = open ? '×' : '☰';
  chapterMenuScrim.hidden = !open;
  chapterNavigation.inert = mobileChapterMenu.matches && !open;
  chapterSidebar.inert = mobileChapterMenu.matches && !open;
  chapterPage.inert = mobileChapterMenu.matches && open;
  if (open) chapterNavigation.querySelector('.is-active')?.focus();
  else if (restoreFocus) chapterMenuButton.focus({preventScroll:true});
}
chapterMenuButton.addEventListener('click', () => setChapterMenu(chapterMenuButton.getAttribute('aria-expanded') !== 'true', true));
chapterMenuScrim.addEventListener('click', () => setChapterMenu(false, true));
chapterLinks.forEach(link => link.addEventListener('click', () => { if (mobileChapterMenu.matches) setChapterMenu(false, true); }));
document.querySelector('.sidebar-brand').addEventListener('click', () => { if (mobileChapterMenu.matches) setChapterMenu(false, true); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && chapterMenuButton.getAttribute('aria-expanded') === 'true') setChapterMenu(false, true);
  if (event.key === 'Tab' && mobileChapterMenu.matches && chapterMenuButton.getAttribute('aria-expanded') === 'true') {
    const targets = [chapterSidebar.querySelector('.sidebar-brand'), ...chapterLinks, chapterMenuButton];
    const index = targets.indexOf(document.activeElement);
    event.preventDefault();
    targets[(index + (event.shiftKey ? -1 : 1) + targets.length) % targets.length].focus();
  }
});
mobileChapterMenu.addEventListener('change', () => setChapterMenu(false));
setChapterMenu(false);

function updateChapters() {
  const paused = document.documentElement.classList.contains('motion-paused');
  const screen = Math.max(window.innerHeight, 1);
  const focusLine = screen * .38;
  let active = chapters[0]?.id;
  chapters.forEach(chapter => {
    const box = chapter.getBoundingClientRect();
    if (box.top <= focusLine) active = chapter.id;
    if (box.bottom >= 0 && box.top <= screen) {
      const progress = Math.min(1, Math.max(0, (screen - box.top) / (screen + box.height)));
      chapter.style.setProperty('--chapter-progress', progress.toFixed(3));
      chapter.style.setProperty('--scene-shift', `${paused ? 0 : (progress - .5) * 85}px`);
    }
  });
  if (window.scrollY + screen >= document.documentElement.scrollHeight - 6) active = chapters.at(-1)?.id;
  if (active === 'projects' && document.getElementById('projects').dataset.folder === 'research') active = 'research';
  chapterLinks.forEach(link => {
    const current = link.hash === `#${active}`;
    link.classList.toggle('is-active', current);
    if (current) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
  });
  const distance = document.documentElement.scrollHeight - screen;
  document.documentElement.style.setProperty('--page-progress', distance > 0 ? Math.min(1,Math.max(0,window.scrollY / distance)).toFixed(3) : '0');
  chapterFramePending = false;
}
window.addEventListener('scroll', () => { if (!chapterFramePending) { chapterFramePending = true; requestAnimationFrame(updateChapters); } }, {passive:true});
window.addEventListener('resize', updateChapters, {passive:true});
updateChapters();

// Native links still point to visible sections when JavaScript is disabled.
const work = document.getElementById('projects');
const workTabs = work.querySelector('.work-tabs');
const tabs = [...workTabs.querySelectorAll('a')];
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
workTabs.setAttribute('role', 'tablist');
tabs.forEach((tab, i) => {
  tab.setAttribute('role', 'tab');
  panels[i].setAttribute('role', 'tabpanel');
  panels[i].setAttribute('aria-labelledby', tab.id);
  panels[i].tabIndex = 0;
});

function revealWork(target) {
  const panel = target === work ? panels[0] : target?.closest('.work-files');
  if (!panel) return;
  panels.forEach((item, i) => {
    const selected = item === panel;
    item.hidden = !selected;
    tabs[i].tabIndex = selected ? 0 : -1;
    tabs[i].setAttribute('aria-selected', String(selected));
  });
  work.dataset.folder = panel.id;
  work.dispatchEvent(new Event('folderchange'));
}

function openTab(tab) {
  if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
  revealWork(document.getElementById(tab.getAttribute('aria-controls')));
  tab.focus({preventScroll:true});
  updateChapters();
}
workTabs.addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;
  const next = {ArrowLeft:(index + tabs.length - 1) % tabs.length,
    ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1, ' ':index};
  if (!Object.hasOwn(next, event.key)) return;
  event.preventDefault();
  openTab(tabs[next[event.key]]);
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (tabs.includes(link)) {
    event.preventDefault();
    openTab(link);
  } else {
    // Reveal an inner anchor before the browser computes its scroll position.
    revealWork(document.getElementById(link.hash.slice(1)));
  }
});
function restoreFolder() {
  const target = document.getElementById(location.hash.slice(1));
  const hidden = target?.closest('.work-files')?.hidden;
  revealWork(target);
  if (panels.includes(target)) work.scrollIntoView?.();
  else if (hidden) target.scrollIntoView?.();
  updateChapters();
}
window.addEventListener('hashchange', restoreFolder);
revealWork(work);
restoreFolder();

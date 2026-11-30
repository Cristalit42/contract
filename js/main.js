(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- header ---------- */
  const header = $('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const setMenu = on => { header.classList.toggle('is-menu', on); document.body.classList.toggle('is-menu-open', on); };
  $('.burger').addEventListener('click', () => setMenu(!header.classList.contains('is-menu')));
  $$('.nav a, .mmenu a, .mmenu button').forEach(a => a.addEventListener('click', () => setMenu(false)));
  $('.mmenu').addEventListener('click', e => { if (e.target.classList.contains('mmenu')) setMenu(false); });

  /* ---------- phone mask ---------- */
  const formatPhone = v => {
    let d = v.replace(/\D/g, '');
    if (v.trim().startsWith('+7')) d = d.slice(1);
    else if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1);
    else if (d.length === 1 && /^[78]/.test(d)) d = '';
    d = d.slice(0, 10);
    if (!d) return '';
    let r = '+7 (' + d.slice(0, 3);
    if (d.length >= 3) r += ') ' + d.slice(3, 6);
    if (d.length >= 6) r += '-' + d.slice(6, 8);
    if (d.length >= 8) r += '-' + d.slice(8, 10);
    return r;
  };
  $$('[data-phone]').forEach(inp => {
    inp.addEventListener('input', () => { inp.value = formatPhone(inp.value); });
    inp.addEventListener('focus', () => {
      if (!inp.value) inp.value = '+7 (';
      requestAnimationFrame(() => inp.setSelectionRange(inp.value.length, inp.value.length));
    });
    inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '').length <= 1) inp.value = ''; });
  });
  const isValid = el => {
    if (el.matches('[data-phone]')) return el.value.replace(/\D/g, '').length === 11;
    return !el.required || el.value.trim() !== '';
  };

  /* ---------- selects colour ---------- */
  $$('select').forEach(s => s.addEventListener('change', () => s.classList.toggle('has-value', !!s.value)));

  /* ---------- modals ---------- */
  let openModal = null;
  const findModal = id => $(`.modal[data-id="${id}"]`) || $(`.modal#${id}`);
  const open = id => {
    const m = findModal(id);
    if (!m) return;
    if (openModal) close(openModal, true);
    m.classList.add('is-open');
    m.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    openModal = m;
    const f = $('input', m);
    if (f && window.matchMedia('(pointer:fine)').matches) setTimeout(() => f.focus(), 250);
  };
  const close = (m = openModal, keepLock) => {
    if (!m) return;
    m.classList.remove('is-open');
    m.setAttribute('aria-hidden', 'true');
    if (!keepLock) document.body.classList.remove('is-locked');
    openModal = null;
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-modal]');
    if (t) { e.preventDefault(); open(t.dataset.modal); return; }
    if (e.target.closest('.modal__x,[data-close]')) { close(); return; }
    if (e.target.classList.contains('modal')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  /* ---------- forms ---------- */
  $$('.js-form').forEach(form => {
    const fields = $$('input[required],select[required]', form);
    const btn = $('[type=submit]', form);
    const strict = form.classList.contains('js-strict');
    const check = () => { if (strict) btn.disabled = !fields.every(isValid); };
    fields.forEach(f => {
      f.addEventListener('input', () => { f.classList.remove('is-error'); check(); });
      f.addEventListener('change', check);
    });
    check();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = fields.filter(f => !isValid(f));
      bad.forEach(f => f.classList.add('is-error'));
      if (bad.length) { bad[0].focus(); return; }
      // Демонстрационная вёрстка: данные никуда не отправляются.
      form.reset();
      $$('select', form).forEach(s => s.classList.remove('has-value'));
      check();
      open('thanks');
    });
  });

  /* ---------- quiz ---------- */
  const quiz = $('.quiz__card');
  if (quiz) {
    const steps = $$('.quiz__step', quiz);
    const back = $('.quiz__back', quiz);
    const next = $('.quiz__next', quiz);
    const total = 5;
    let cur = 1;
    quiz.dataset.cur = 1;
    const show = n => {
      cur = n;
      quiz.dataset.cur = n;
      steps.forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
      back.disabled = n === 1;
      next.textContent = n === total ? 'Отправить' : 'Вперед →';
      quiz.classList.toggle('is-done', n > total);
      const inp = $(`.quiz__step[data-step="${n}"] .quiz__input`, quiz);
      if (inp && window.matchMedia('(pointer:fine)').matches && n > 1) inp.focus();
    };
    const stepValid = () => {
      const s = $(`.quiz__step[data-step="${cur}"]`, quiz);
      const radios = $$('input[type=radio]', s);
      if (radios.length) {
        const ok = radios.some(r => r.checked);
        if (!ok) s.classList.add('shake');
        return ok;
      }
      const inp = $('.quiz__input', s);
      const ok = isValid(inp);
      inp.classList.toggle('is-error', !ok);
      if (!ok) inp.focus();
      return ok;
    };
    next.addEventListener('click', () => { if (stepValid()) show(cur + 1); });
    back.addEventListener('click', () => cur > 1 && show(cur - 1));
    quiz.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); next.click(); } });
    $$('.quiz__input', quiz).forEach(i => i.addEventListener('input', () => i.classList.remove('is-error')));
    $$('input[type=radio]', quiz).forEach(r => r.addEventListener('change', () => setTimeout(() => next.click(), 200)));
  }

  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach(tabs => {
    const group = tabs.dataset.tabs;
    $$('.tabs__btn', tabs).forEach(btn => btn.addEventListener('click', () => {
      $$('.tabs__btn', tabs).forEach(b => b.classList.toggle('is-active', b === btn));
      $$(`[data-pane^="${group}:"]`).forEach(p => p.classList.toggle('is-active', p.dataset.pane === `${group}:${btn.dataset.tab}`));
    }));
  });

  /* ---------- gear slider (mobile) ---------- */
  const gear = $('.gear__list');
  if (gear) {
    const dots = document.createElement('div');
    dots.className = 'gear__dots';
    const items = $$('li', gear);
    items.forEach((li, i) => {
      const d = document.createElement('button');
      d.setAttribute('aria-label', 'Слайд ' + (i + 1));
      d.addEventListener('click', () => gear.scrollTo({ left: li.offsetLeft - gear.offsetLeft - 20, behavior: 'smooth' }));
      dots.appendChild(d);
    });
    gear.after(dots);
    const upd = () => {
      const w = items[0].offsetWidth + 12;
      const i = Math.min(items.length - 1, Math.round(gear.scrollLeft / w));
      [...dots.children].forEach((d, k) => d.classList.toggle('is-active', k === i));
    };
    gear.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  /* ---------- accordion ---------- */
  $$('.acc__q').forEach(q => q.addEventListener('click', () => {
    const item = q.parentElement;
    const wasOpen = item.classList.contains('is-open');
    $$('.acc', item.parentElement).forEach(a => a.classList.remove('is-open'));
    if (!wasOpen) item.classList.add('is-open');
  }));
})();

const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/H6CECL5EM7';

// Only attribute a lead to one of this site's published checklist links.
// Do not forward visitor-supplied query strings or store identifiers.
function tagChecklistLead(lead) {
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return;
  const labels = new Map([
    ["max_1/channel", "MAX · Семейная афиша Томск. Куда пойти с детьми"],
    ["max_2/channel", "MAX · Нескучный Томск · Афиша"],
    ["max_3/channel", "MAX · Томск Афиша Сегодня"],
    ["max_4/channel", "MAX · Мой Томск · Афиша"],
    ["max_5/channel", "MAX · Своими руками · Дом и дача"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  if (channel) lead['Метка источника'] = channel;
}

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* header */
  const header = $('#header');
  const burger = $('#burger');
  const nav = $('#nav');
  burger?.addEventListener('click', () => {
    const open = burger.classList.toggle('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }));

  /* phone mask */
  // Preserve the full value during typing and paste. Format a complete local number on blur.
  function leadPhoneValue(raw) {
    const s = String(raw || '').trim();
    if (!/^\+?[\d\s().–—-]+$/.test(s)) return '';
    const digits = s.replace(/\D/g, '');
    if (s.startsWith('+')) {
      if (digits.startsWith('7')) return digits.length === 11 ? s : '';
      return /^[1-9]\d{7,14}$/.test(digits) ? s : '';
    }
    if (/^[78]\d{10}$/.test(digits)) return '+7' + digits.slice(1);
    if (/^[349]\d{9}$/.test(digits)) return '+7' + digits;
    return '';
  }
  function finishLeadPhone(field) {
    const phone = leadPhoneValue(field.value);
    if (!phone) return;
    if (!phone.startsWith('+7')) return;
    const d = phone.replace(/\D/g, '');
    field.value = '+7 (' + d.slice(1, 4) + ') ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9);
  }
  document.querySelectorAll('#leadForm input[name="phone"]').forEach(field => {
    field.addEventListener('blur', () => finishLeadPhone(field));
  });

  /* данные сцены */
  const ITEMS = [
    { kind: 'Стиральная машина', title: 'Ремонт стиральных машин', desc: 'Находим причину и чиним: не включается, не отжимает, не сливает.', old: 'от 2 500 ₽', now: 'от 2 000 ₽', val: 'Стиральная: ремонт' },
    { kind: 'Стиральная машина', title: 'Замена ТЭНа', desc: 'Машина не греет воду: меняем нагревательный элемент.', old: '2 000 ₽', now: '1 600 ₽', val: 'Стиральная: замена ТЭНа' },
    { kind: 'Стиральная машина', title: 'Замена сливной помпы', desc: 'Вода не уходит из бака: меняем сливную помпу.', old: '2 500 ₽', now: '2 000 ₽', val: 'Стиральная: замена сливной помпы' },
    { kind: 'Стиральная машина', title: 'Замена подшипников', desc: 'Гул и скрежет при отжиме: меняем подшипники барабана.', old: '5 500 ₽', now: '4 400 ₽', val: 'Стиральная: замена подшипников' },
    { kind: 'Стиральная машина', title: 'Замена амортизаторов', desc: 'Машина прыгает при отжиме: меняем амортизаторы.', old: '2 500 ₽', now: '2 000 ₽', val: 'Стиральная: замена амортизаторов' },
    { kind: 'Посудомоечная машина', title: 'Ремонт посудомоечных машин', desc: 'Находим причину и чиним: не моет, не сушит, не включается.', old: 'от 3 000 ₽', now: 'от 2 400 ₽', val: 'Посудомоечная: ремонт' },
    { kind: 'Посудомоечная машина', title: 'Замена ТЭНа', desc: 'Не нагревает воду: меняем нагревательный элемент.', old: '3 500 ₽', now: '2 800 ₽', val: 'Посудомоечная: замена ТЭНа' },
    { kind: 'Посудомоечная машина', title: 'Замена сливной помпы', desc: 'Вода остаётся в камере: меняем сливную помпу.', old: '3 000 ₽', now: '2 400 ₽', val: 'Посудомоечная: замена сливной помпы' },
    { kind: 'Посудомоечная машина', title: 'Устранение течи', desc: 'Вода под машиной: находим место протечки и устраняем.', old: '3 500 ₽', now: '2 800 ₽', val: 'Посудомоечная: устранение течи' },
  ];
  const N = ITEMS.length;
  const STEP = 40;           // градусов на позицию
  const A0 = -160;

  /* деления программатора */
  const ticks = $('#ticks');
  if (ticks) {
    ticks.innerHTML = ITEMS.map((_, i) => {
      const a = (A0 + STEP * i) * Math.PI / 180;
      const x1 = 160 + 112 * Math.sin(a), y1 = 160 - 112 * Math.cos(a);
      const x2 = 160 + 140 * Math.sin(a), y2 = 160 - 140 * Math.cos(a);
      return `<line data-t="${i}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#fff" stroke-opacity=".55" stroke-width="8" stroke-linecap="round"/>`;
    }).join('');
  }

  /* сцена: прогресс скролла -> позиция */
  const scene = $('.scene');
  const knob = $('#knob');
  const card = $('#card');
  const kinds = $$('.kind');
  let shown = -1, pos = 0, targetPos = 0;

  function show(i) {
    if (i === shown) return;
    shown = i;
    const it = ITEMS[i];
    $('#cKind').textContent = it.kind;
    $('#cTitle').textContent = it.title;
    $('#cDesc').textContent = it.desc;
    $('#cOld').textContent = it.old;
    $('#cNew').textContent = it.now;
    $$('#ticks line').forEach((l, k) => {
      l.setAttribute('stroke', k === i ? '#ff7a45' : '#fff');
      l.setAttribute('stroke-opacity', k === i ? '1' : '.55');
    });
    kinds.forEach((k, n) => k.classList.toggle('is-active', n === (i < 5 ? 0 : 1)));
    if (!reduce) {
      card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
    }
  }

  function sceneProgress() {
    if (!scene) return 0;
    const r = scene.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return clamp(-r.top / total, 0, 1);
  }

  kinds.forEach(b => b.addEventListener('click', () => {
    const idx = +b.dataset.jump;
    const total = scene.offsetHeight - window.innerHeight;
    const top = scene.getBoundingClientRect().top + window.scrollY;
    const p = (idx + 0.5) / N;
    window.scrollTo({ top: top + total * p, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* выбор услуги из карточки -> форма */
  $('#cBtn')?.addEventListener('click', () => {
    const sel = $('#service');
    if (sel && shown >= 0) { sel.value = ITEMS[shown].val; updateTotal(); }
  });

  /* форма: цена со скидкой */
  const sel = $('#service');
  const totalEl = $('#total');
  function updateTotal() {
    if (!sel || !totalEl) return;
    const opt = sel.options[sel.selectedIndex];
    const price = opt?.dataset.price;
    totalEl.innerHTML = price
      ? `На первый заказ со скидкой 20%: <strong>${price}</strong>`
      : 'Мастер назовёт цену со скидкой 20% на первый заказ после осмотра';
  }
  sel?.addEventListener('change', updateTotal);
  updateTotal();

  /* hero: барабан и бегущая строка */
  const spin = $('#spin');
  const marquee = $('#marquee');
  let lastY = window.scrollY, vel = 0, mq = 0, ang = 0, last = performance.now();
  function frame(t) {
    const dt = Math.min(64, t - last); last = t;
    const y = window.scrollY;
    vel += ((y - lastY) - vel) * 0.12; lastY = y;
    if (!reduce) {
      ang += dt * 0.045 + vel * 0.35;
      spin?.setAttribute('transform', `rotate(${ang.toFixed(2)} 200 262)`);
      mq -= 0.7 + Math.min(Math.abs(vel), 40) * 0.25;
      if (marquee) {
        const w = marquee.scrollWidth / 3;
        if (-mq > w) mq += w;
        marquee.style.transform = `translate3d(${mq}px,0,0)`;
      }
    }
    // программатор
    const p = sceneProgress();
    targetPos = clamp(p * N - 0.0, 0, N - 0.001);
    pos += (targetPos - pos) * (reduce ? 1 : 0.14);
    const idx = clamp(Math.floor(targetPos), 0, N - 1);
    show(idx);
    if (knob) knob.setAttribute('transform', `rotate(${(A0 + STEP * (pos - 0.5)).toFixed(2)} 160 160)`);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* smooth anchors with offset */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href.length <= 1) return;
    const t = $(href);
    if (!t) return;
    e.preventDefault();
    const top = t.getBoundingClientRect().top + window.scrollY - (href === '#order' || href === '#prices' ? 0 : 64);
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* форма -> Worker */
  const form = $('#leadForm');
  $('input[name="consent"]', form)?.addEventListener('change', e => { if (e.target.checked) $('.agree', form)?.classList.remove('is-error'); });
  let leadPending = false;
  const leadFeedback = document.getElementById('leadFormStatus');
  function showLeadStatus(message, field, fallback) {
    if (!leadFeedback) return;
    leadFeedback.hidden = !message;
    leadFeedback.textContent = message;
    if (fallback) {
      const link = document.createElement('a');
      link.href = fallback.href;
      link.textContent = fallback.label;
      link.style.cssText = 'display:inline-block;padding:8px 0;color:inherit;text-decoration:underline;text-underline-offset:3px';
      if (link.protocol === 'https:') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      leadFeedback.append(document.createElement('br'), link);
    }
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
  }
  form?.addEventListener('input', e => {
    e.target.removeAttribute('aria-invalid');
    if (!leadPending) showLeadStatus('');
  });
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const phoneInput = e.currentTarget.elements.namedItem('phone');
    const dial = leadPhoneValue(phoneInput.value);
    if (dial && !phoneInput.value.trim().startsWith('+')) phoneInput.value = dial;
    if (leadPending) return;
    const btn = form.querySelector('button[type="submit"]');
    const label = $('span', btn);
    const orig = label.textContent;
    const payload = Object.fromEntries(new FormData(form));
    if (payload._gotcha) return;
    const fields = form.elements;
    const contact = (payload.phone || '').trim();
    const validPhone = !!dial;
    payload.name = (payload.name || '').trim();
    if (!payload.name) return showLeadStatus('Укажите, как к вам обращаться.', fields.namedItem('name'));
    if (!validPhone) return showLeadStatus('Укажите номер телефона полностью.', fields.namedItem('phone'));
    payload.phone = contact;
    if (!fields.namedItem('consent').checked) {
      return showLeadStatus('Для отправки заявки отметьте согласие на обработку персональных данных.', fields.namedItem('consent'));
    }
    delete payload.consent;
    delete payload._gotcha;
    const opt = sel.options[sel.selectedIndex];
    payload.price_со_скидкой = opt?.dataset.price || '';
    payload.source = 'Лендинг: ремонт машин, Томск';
    leadPending = true;
    btn.disabled = true;
    label.textContent = 'Отправляем…';
    showLeadStatus('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      tagChecklistLead(payload);
      const response = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
    } catch (error) {
      const message = error.name === 'AbortError'
        ? 'Сервер не подтвердил получение заявки. Введённые данные остались в форме.'
        : 'Не удалось подтвердить отправку. Данные остались в форме. Попробуйте ещё раз.';
      showLeadStatus(message, null, { href: 'tel:+79966376396', label: 'Позвонить +7 996 637-63-96' });
      return;
    } finally {
      clearTimeout(timeout);
      leadPending = false;
      label.textContent = orig;
      btn.disabled = false;
    }
    form.reset();
    updateTotal();
    showLeadStatus('Заявка отправлена. Мы перезвоним.');
  });
})();

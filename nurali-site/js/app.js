(() => {
  const { N, mini, esc } = DEMO, S = SITE, W = window.WORKS || [];
  const $ = id => document.getElementById(id), root = document.documentElement;
  const phone = String(S.whatsapp || '').replace(/\D/g, '');
  const money = n => Math.round(n).toLocaleString('ru-RU') + ' ' + S.currency;
  const plural = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  let tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 4200); };
  const chip = (type, name, value, label, on) => `<label class="chip"><input type="${type}" name="${name}" value="${esc(value)}" ${on ? 'checked' : ''}><span>${label}</span></label>`;

  /* ---------- тема, меню ---------- */
  $('themeBtn').onclick = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
  const menu = o => { $('menu').classList.toggle('open', o); $('menuBtn').setAttribute('aria-expanded', o); };
  $('menuBtn').onclick = () => menu(!$('menu').classList.contains('open'));
  $('menu').onclick = () => menu(false);
  addEventListener('keydown', e => e.key === 'Escape' && menu(false));
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) document.querySelectorAll('#menu a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' });
  document.querySelectorAll('main section').forEach(s => spy.observe(s));
  const seen = new Set(), fab = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); document.querySelector('.fab').classList.toggle('hide', seen.size > 0); });
  [$('tryForm'), $('contact')].forEach(x => fab.observe(x)); // рядом уже есть своя кнопка WhatsApp

  /* ---------- примерка сайта ---------- */
  const moods = { modern: 'Современный', classic: 'Классический', bold: 'Смелый' };
  const st = { niche: 'tour', color: 0, mood: 'modern', name: '' };
  const old = store.get('try2'); if (old && N[old.niche] && moods[old.mood]) Object.assign(st, old, { color: old.color % 4 || 0 });
  const drawColors = () => $('colors').innerHTML = N[st.niche].a.map((c, i) => `<label class="dot" style="--c:${c}"><input type="radio" name="color" value="${i}" aria-label="Цвет ${i + 1}" ${i === st.color ? 'checked' : ''}><span></span></label>`).join('');
  const draw = wipe => {
    const n = N[st.niche], o = { name: st.name, a: n.a[st.color], mood: st.mood };
    $('big').innerHTML = mini(st.niche, o); $('small').innerHTML = mini(st.niche, { ...o, phone: true });
    $('stage').classList.toggle('wipe', !!wipe); store.set('try2', st); links();
  };
  $('niches').innerHTML = Object.entries(N).map(([k, n]) => chip('radio', 'niche', k, n.label, k === st.niche)).join('');
  $('moods').innerHTML = Object.entries(moods).map(([k, v]) => chip('radio', 'mood', k, v, k === st.mood)).join('');
  $('biz').value = st.name; drawColors();
  $('biz').oninput = e => { st.name = e.target.value; draw(); };
  $('nameForm').onsubmit = $('tryForm').onsubmit = e => e.preventDefault();
  $('tryForm').onchange = e => {
    const { name, value } = e.target;
    if (name === 'niche') { st.niche = value; st.color = 0; drawColors(); draw(true); }
    if (name === 'color') { st.color = +value; draw(); }
    if (name === 'mood') { st.mood = value; draw(); }
  };

  /* Экраны на фото. Углы дисплеев ноутбука и телефона в долях снимка hero.jpg:
     макет сайта «натягивается» на них с правильной перспективой. */
  const QUADS = {"laptop": [[0.43442, 0.20555], [0.79926, 0.21075], [0.792, 0.62704], [0.41955, 0.59997]], "phone": [[0.85466, 0.29561], [0.96842, 0.30054], [0.95451, 0.73283], [0.83967, 0.71654]]};
  const fit = (el, w, h, q) => {
    const W0 = $('stage').clientWidth, H0 = $('stage').clientHeight, src = [[0, 0], [w, 0], [w, h], [0, h]], m = [];
    const cx = q.reduce((a, c) => a + c[0], 0) / 4, cy = q.reduce((a, c) => a + c[1], 0) / 4;
    q.forEach(([qx, qy], i) => { const px = cx + (qx - cx) * 1.006, py = cy + (qy - cy) * 1.006; // чуть больше, чтобы закрыть край
      const [x, y] = src[i], X = px * W0, Y = py * H0; m.push([x, y, 1, 0, 0, 0, -X * x, -X * y, X], [0, 0, 0, x, y, 1, -Y * x, -Y * y, Y]); });
    for (let c = 0; c < 8; c++) {
      let p = c; for (let k = c + 1; k < 8; k++) if (Math.abs(m[k][c]) > Math.abs(m[p][c])) p = k;
      [m[c], m[p]] = [m[p], m[c]];
      for (let k = 0; k < 8; k++) if (k !== c) { const f = m[k][c] / m[c][c]; for (let n = c; n < 9; n++) m[k][n] -= f * m[c][n]; }
    }
    const v = m.map((r, i) => r[8] / r[i]);
    el.style.width = w + 'px'; el.style.height = h + 'px';
    el.style.transform = `matrix3d(${[v[0], v[3], 0, v[6], v[1], v[4], 0, v[7], 0, 0, 1, 0, v[2], v[5], 0, 1]})`;
  };
  new ResizeObserver(() => { fit($('big'), 1280, 800, QUADS.laptop); fit($('small'), 390, 855, QUADS.phone); }).observe($('stage'));

  /* ---------- работы ---------- */
  let cat = 'Все', list = W;
  const cats = ['Все', ...new Set(W.map(w => w.category).filter(Boolean))];
  $('cats').innerHTML = cats.length > 2 ? cats.map(c => chip('radio', 'cat', c, esc(c), c === cat)).join('') : '';
  const drawWorks = () => {
    list = W.filter(w => cat === 'Все' || w.category === cat);
    $('grid').innerHTML = list.map(w => {
      const img = w.images?.[0];
      return `<button class="work" type="button" data-id="${esc(w.id)}"><span class="pic">${img ? `<img src="${esc(img)}" alt="Сайт «${esc(w.title)}»" loading="lazy">` : `<img class="blur" src="img/${(N[w.demo] || N.tour).img}.jpg" alt=""><span class="win">${mini(w.demo, { name: w.title })}</span>`}</span>
      <h3>${esc(w.title)}${w.concept ? '<small>Концепт</small>' : ''}</h3><p>${esc(w.summary)}</p></button>`;
    }).join('') || '<div class="empty"><h3>Работы скоро появятся</h3></div>';
  };
  $('cats').onchange = e => { cat = e.target.value; document.startViewTransition ? document.startViewTransition(drawWorks) : drawWorks(); };
  $('grid').onclick = e => { const b = e.target.closest('.work'); if (b) openCase(b.dataset.id); };
  const dlg = $('case');
  function openCase(id) {
    const i = list.findIndex(w => w.id === id), w = list[i]; if (!w) return;
    const block = (t, d) => d ? `<h3>${t}</h3><p>${esc(d)}</p>` : '';
    const url = /^https?:\/\//.test(w.url || '') ? w.url : '';
    $('caseBody').innerHTML = `<button class="close" type="button" data-x aria-label="Закрыть"><svg width="20" viewBox="0 0 20 20"><path d="m4 4 12 12M16 4 4 16" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg></button>
      <div class="shots" tabindex="0" aria-label="Скриншоты">${w.images?.length ? w.images.map((s, n) => `<img src="${esc(s)}" alt="${esc(w.title)}, экран ${n + 1}">`).join('') : mini(w.demo, { name: w.title })}</div>
      <div class="info"><div><h2 id="caseT">${esc(w.title)}</h2><p style="margin-top:12px">${esc(w.summary)}</p>${block('Задача', w.task)}${block('Что сделано', w.solution)}</div>
      <div><ul><li>${esc([w.category, w.year].filter(Boolean).join(', '))}${w.concept ? ' (концепт)' : ''}</li>${(w.features || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div class="acts"><a class="btn wa" data-wa="case" data-title="${esc(w.title)}" href="#contact">Хочу похожий</a>${url ? `<a class="btn ghost" href="${esc(url)}" target="_blank" rel="noopener">Открыть сайт</a>` : ''}
      ${list.length > 1 ? `<button class="btn ghost nav sp" type="button" data-go="${esc(list.at(i - 1).id)}">Назад</button><button class="btn ghost nav" type="button" data-go="${esc(list[(i + 1) % list.length].id)}">Дальше</button>` : ''}</div></div>`;
    links(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
  }
  dlg.onclick = e => { const g = e.target.closest('[data-go]'); if (g) openCase(g.dataset.go); else if (e.target === dlg || e.target.closest('[data-x]')) dlg.close(); };

  /* ---------- до и после ---------- */
  $('after').innerHTML = mini('coffee');
  $('cmp').oninput = e => $('compare').style.setProperty('--p', e.target.value + '%');

  /* ---------- калькулятор ---------- */
  const C = S.calc, calc = { text: '' }; let shown = 0, raf;
  $('types').innerHTML = C.types.map((t, i) => chip('radio', 'type', t.id, `<b>${esc(t.name)}</b>${esc(t.about)}`, !i)).join('');
  $('options').innerHTML = C.options.map(o => chip('checkbox', 'opt', o.id, esc(o.name))).join('');
  const count = () => {
    const box = $('price'), t = C.types.find(x => x.id === box.querySelector('[name=type]:checked').value);
    const pages = +$('pages').value, extra = Math.max(0, pages - t.pages), urgent = $('urgent').checked;
    const opts = [...box.querySelectorAll('[name=opt]:checked')].map(i => C.options.find(o => o.id === i.value));
    const rows = [[t.name, t.price], ...(extra ? [['Ещё ' + plural(extra, 'страница', 'страницы', 'страниц'), extra * C.extraPage.price]] : []), ...opts.map(o => [o.name, o.price])];
    let sum = rows.reduce((a, r) => a + r[1], 0), days = t.days + extra * C.extraPage.days + opts.reduce((a, o) => a + o.days, 0);
    if (urgent) { const add = sum * (C.urgent.priceFactor - 1); rows.push(['Срочность', add]); sum += add; days = Math.ceil(days * C.urgent.daysFactor); }
    $('pagesOut').textContent = pages; $('days').textContent = 'Срок около ' + plural(days, 'дня', 'дней', 'дней');
    $('lines').innerHTML = rows.map(r => `<li><span>${esc(r[0])}</span><b>${money(r[1])}</b></li>`).join('');
    calc.text = `Здравствуйте, Нурали! Посчитал сайт у вас в калькуляторе.\n\n${rows.map(r => '• ' + r[0]).join('\n')}\nСтраниц: ${pages}\nПримерно: ${money(sum)}, срок около ${plural(days, 'дня', 'дней', 'дней')}\n\nДавайте обсудим.`;
    cancelAnimationFrame(raf); const from = shown, t0 = performance.now(), still = !from || matchMedia('(prefers-reduced-motion:reduce)').matches;
    const step = now => { const k = still ? 1 : Math.min(1, Math.max(0, (now - t0) / 380)); shown = from + (sum - from) * (1 - (1 - k) ** 3); $('sum').textContent = money(shown); if (k < 1) raf = requestAnimationFrame(step); };
    step(t0); links();
  };
  $('price').addEventListener('input', e => { if (e.target.name === 'type') $('pages').value = C.types.find(t => t.id === e.target.value).pages; count(); });

  /* ---------- этапы, вопросы ---------- */
  $('steps').innerHTML = S.steps.map(s => `<li>${s.photo ? `<img src="${esc(s.photo)}" alt="" loading="lazy">` : ''}<h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('');
  $('faq').innerHTML = S.faq.map((f, i) => `<details name="faq" ${i ? '' : 'open'}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');

  /* ---------- сообщения в WhatsApp ---------- */
  const val = id => $(id).value.trim();
  const brief = () => ['Здравствуйте, Нурали!' + (val('bName') ? ` Меня зовут ${val('bName')}.` : ''), val('bBiz') && 'Чем занимаюсь: ' + val('bBiz'), val('bText') ? 'Какой сайт нужен: ' + val('bText') : 'Хочу заказать сайт.', 'Когда: ' + $('bWhen').value.toLowerCase()].filter(Boolean).join('\n');
  const text = a => ({
    hero: () => `Здравствуйте, Нурали! Примерил сайт${st.name.trim() ? ` для «${st.name.trim()}»` : ''} у вас на странице.\nСфера: ${N[st.niche].label}\nЦвет: ${N[st.niche].a[st.color]}\nХарактер: ${moods[st.mood].toLowerCase()}\n\nХочу такой, давайте обсудим.`,
    redesign: () => 'Здравствуйте, Нурали! Хочу переделать свой сайт. Вот ссылка: ',
    case: () => `Здравствуйте, Нурали! Понравилась ваша работа «${a.dataset.title}». Хочу похожий сайт.`,
    calc: () => calc.text, brief, fab: () => 'Здравствуйте, Нурали! Хочу заказать сайт.'
  })[a.dataset.wa]();
  function links() {
    $('msg').textContent = brief();
    if (phone) document.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${phone}?text=${encodeURIComponent(text(a))}`; a.target = '_blank'; a.rel = 'noopener'; });
  }
  document.addEventListener('click', e => { if (!phone && e.target.closest('[data-wa]')) { e.preventDefault(); toast('Номер WhatsApp ещё не указан. Впишите его в файле js/config.js'); } });
  $('brief').oninput = links; $('brief').onsubmit = e => e.preventDefault();
  $('copyMsg').onclick = async () => {
    try { await navigator.clipboard.writeText(brief()); toast('Текст скопирован'); }
    catch { getSelection().selectAllChildren($('msg')); toast('Текст выделен, нажмите Ctrl+C'); }
  };

  /* ---------- контакты ---------- */
  if (S.photo) { $('me').src = S.photo; $('me').hidden = false; }
  const L = [phone && ['+' + phone, 'tel:+' + phone], S.telegram && ['Telegram', 'https://t.me/' + S.telegram], S.instagram && ['Instagram', 'https://instagram.com/' + S.instagram], S.email && [S.email, 'mailto:' + S.email]].filter(Boolean);
  $('links').innerHTML = L.map(([t, h]) => `<li><a href="${esc(h)}">${esc(t)}</a></li>`).join('');
  if (phone) {
    const q = qrcode(0, 'M'); q.addData('https://wa.me/' + phone); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('qrBox').hidden = $('vcard').hidden = false;
    $('vcard').onclick = () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([`BEGIN:VCARD\r\nVERSION:3.0\r\nN:${S.name.split(' ').reverse().join(';')};;;\r\nFN:${S.name}\r\nTITLE:Разработчик сайтов\r\nTEL;TYPE=CELL:+${phone}\r\nEND:VCARD`], { type: 'text/vcard' })); a.href = u; a.download = 'Nurali.vcf'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  }
  const clock = () => $('clock').textContent = `Сейчас в городе ${S.city} ` + new Date().toLocaleTimeString('ru-RU', { timeZone: S.timezone, hour: '2-digit', minute: '2-digit' });
  clock(); setInterval(clock, 15000);

  drawWorks(); draw(); count();
})();

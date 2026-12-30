/* КП для Александры: квиз, личный кабинет, типы контента, тарифы. Ничего не отправляет и не сохраняет. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = '<i><svg><use href="#ar"/></svg></i>', ok = '<i><svg><use href="#ok"/></svg></i>';
  const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';

  // Программы: названия, описания, фото и страницы с сайта Александры
  const P = {
    str:   { u: 'course1', t: 'Укрепление мышц тазового дна', d: 'Помогает вернуть контроль над тазовым дном, работает с недержанием и опущением.', i: 'tild6237-3064-4364-b633-366636303564/_2.png' },
    org:   { u: 'course3', t: 'Рефлекс оргазма', d: 'Телесная практика на 70 минут: снимает напряжение и пробуждает чувственность.', i: 'tild3564-6264-4661-b064-353236396363/5_.png' },
    wave:  { u: 'course5', t: 'Волна животом', d: 'Мягко улучшает работу внутренних органов, кровообращение и дыхание.', i: 'tild3530-6536-4533-b863-383862666338/_1.png' },
    nauli: { u: 'course4', t: 'Метод Наули', d: 'Помогает наладить работу кишечника и снизить внутрибрюшное давление.', i: 'tild3531-3463-4266-b866-303530353539/_3.png' },
    lang:  { u: 'course6', t: 'Язык – твой друг', d: 'Помогает снять зажимы в языке, челюсти и лице.', i: 'tild6363-3137-4437-a530-626134663639/rhj_1.png' }
  };
  // Оплата только подпиской на месяц: цены условные, зависят от числа программ
  const SUB = n => n > 2 ? 5000 : n === 2 ? 3500 : 2000;
  // Симптомы со страниц программ. Каждый блок – отдельный экран, название программы человеку не показываем.
  // Звёздочка в начале – признак, при котором сначала нужна консультация
  const S = {
    str: ['Недержание мочи при кашле, смехе, прыжках', 'Тяжесть или ощущение инородного тела во влагалище', 'Опущение органов 1–2 степени', 'Воздух или вода попадают во влагалище', 'Диастаз, «мягкий» живот', 'Слабость мышц тазового дна'],
    relax: ['*Боль или жжение в промежности, тазу, крестце', '*Частые позывы, неполное опорожнение', '*Дискомфорт или боль во время и после секса', '*Боль после операций, травм или родов', 'Трудно расслабиться после стресса', 'Постоянно хочется контролировать тазовое дно'],
    org: ['Снизилось либидо', 'Секс стал рутиной или обязанностью', 'Сложно расслабиться и позволить себе удовольствие', 'Напряжение в тазу, животе, челюсти', 'Много непрожитых эмоций: обида, злость, тревога', 'Живёте в голове и почти не чувствуете тело'],
    wave: ['Вздутие живота', 'Отёки', 'Не нравится живот, хочется его подтянуть', 'Не хватает сил и интереса к своему телу', 'Хочется восстановить тело после родов'],
    nauli: ['Запоры, тяжесть в животе', 'Болезненные менструации', 'Плохо чувствуете живот и тазовое дно', 'Хочется больше сексуальной энергии', 'Занимаетесь йогой и хотите освоить пранаяму'],
    lang: ['Ком в горле, напряжение в челюсти', 'Второй подбородок, «поплывший» овал лица', 'Храп', 'Нечёткая речь', 'Неловкость в поцелуях и оральной близости']
  };
  const txt = s => s.replace('*', '');
  const SITE = 'https://alexandra-bazhan.ru/';
  const q = $('#q');
  let a, step;
  const reset = () => { a = { pain: null, preg: null, op: null, fmt: null }; Object.keys(S).forEach(k => a[k] = []); step = 0; };
  const steps = [
    ...Object.keys(S).map(k => ({ k, multi: true, t: 'Есть ли у вас что-то из этих симптомов?', o: S[k].map((x, i) => [i, txt(x)]) })),
    { k: 'pain', t: 'Бывает ли боль или спазм в области таза?', h: 'От этого зависит, можно ли начинать с укрепления', o: [['no', 'Нет'], ['some', 'Иногда'], ['yes', 'Часто'], ['idk', 'Не уверена']] },
    { k: 'preg', t: 'Беременность и роды', h: 'Это важно, чтобы программа не навредила', o: [['no', 'Ничего из этого'], ['plan', 'Планирую беременность'], ['preg', 'Беременна сейчас'], ['birth', 'Недавно родила']] },
    { k: 'op', t: 'Операции и ограничения', h: 'Это важно, чтобы программа не навредила', o: [['no', 'Ничего из этого'], ['op', 'Недавно была операция'], ['deep', 'Опущение 3–4 степени'], ['doc', 'Врач запретил нагрузку']] },
    { k: 'fmt', t: 'Как вам удобнее заниматься?', o: [['self', 'Самостоятельно, в своём темпе'], ['ind', 'Индивидуально с Александрой']] }
  ];

  function start() {
    q.innerHTML = `<div class="q-start"><div><h3>Не знаете, с какой программы начать?</h3><p>Отметьте, что вас беспокоит. В конце увидите программы под ваш запрос и стоимость подписки.</p><button class="btn" data-go>Подобрать программу ${ar}</button></div><img src="https://static.tildacdn.com/tild3139-3837-4563-b063-643661356635/_1.png" width="1714" height="1198" alt="Александра показывает упражнение"></div>`;
    $('[data-go]', q).onclick = () => { reset(); draw(); };
  }

  const hint = c => c.multi ? (a[c.k].length ? `Выбрано: ${a[c.k].length}` : 'Отметьте всё, что подходит') : c.h;

  function draw() {
    const c = steps[step];
    if (!c) return result();
    const next = () => a[c.k].length ? 'Дальше' : 'Ничего из этого';
    q.innerHTML = `<div class="q-step"><p class="q-n">Вопрос ${step + 1} из ${steps.length}</p><div class="prog" aria-hidden="true">${steps.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><h3 tabindex="-1">${c.t}</h3>${hint(c) ? `<p class="h">${hint(c)}</p>` : ''}<div class="opts${c.multi ? ' multi' : ''}">${c.o.map(([v, t]) => `<button class="opt" data-v="${v}" aria-pressed="${c.multi ? a[c.k].includes(v) : a[c.k] === v}">${t}${ok}</button>`).join('')}</div><div class="q-nav"><button class="link" data-back>Назад</button>${c.multi ? `<button class="btn" data-next><span>${next()}</span> ${ar}</button>` : ''}</div></div>`;
    $('h3', q).focus({ preventScroll: true });
    $('[data-back]', q).onclick = () => { if (step) { step--; draw(); } else start(); };
    let busy = false;
    $$('.opt', q).forEach(b => b.onclick = () => {
      if (c.multi) {
        const v = +b.dataset.v;
        a[c.k] = a[c.k].includes(v) ? a[c.k].filter(x => x !== v) : [...a[c.k], v];
        b.setAttribute('aria-pressed', a[c.k].includes(v));
        $('[data-next] span', q).textContent = next();
        $('.h', q).textContent = hint(c);
      } else {
        if (busy) return; busy = true;
        a[c.k] = b.dataset.v;
        $$('.opt', q).forEach(x => x.setAttribute('aria-pressed', x === b));
        setTimeout(() => { step++; draw(); }, 320);
      }
    });
    const n = $('[data-next]', q); if (n) n.onclick = () => { step++; draw(); };
  }

  function result() {
    const pain = a.pain !== 'no' || a.relax.some(i => S.relax[i][0] === '*');
    const stop = ['preg', 'birth'].includes(a.preg) || a.op !== 'no';
    // Первой идёт программа, где отмечено больше всего симптомов. «Волна» готовит к «Наули», поэтому стоит раньше
    const order = Object.keys(P).filter(k => a[k].length).sort((x, y) => a[y].length - a[x].length);
    const w = order.indexOf('wave'), nl = order.indexOf('nauli');
    if (w > nl && nl > -1) { order.splice(w, 1); order.splice(nl, 0, 'wave'); }
    const said = k => `<p>Вы отметили: ${a[k].slice().sort().slice(0, 3).map(i => { const s = txt(S[k][i]); return s[0].toLowerCase() + s.slice(1); }).join('; ')}${a[k].length > 3 ? ` и ещё ${a[k].length - 3}` : ''}.</p>`;
    const consult = `<article class="r"><h3>Консультация с Александрой</h3><p>Разберёте ситуацию и поймёте, с чего безопасно начать.</p><div class="c"><b>${rub(1000)}</b></div></article>`;
    const relax = `<article class="r"><h3>Расслабление мышц тазового дна</h3>${a.relax.length ? said('relax') : ''}<div class="c"><span>Программа скоро появится, можно оставить заявку</span></div></article>`;
    let t, why, cards = '', btn = 'Записаться на консультацию', buy = null, more = '';
    if (stop) {
      t = 'Сначала лучше посоветоваться с Александрой';
      why = a.preg === 'preg' ? 'Беременность – противопоказание для всех программ. На консультации разберёте, что можно сейчас.' : 'В вашей ситуации программу нельзя подбирать по одному квизу. Если есть запрет врача, сначала обсудите занятия с ним.';
      cards = consult;
    } else if (pain) {
      t = a.pain === 'idk' && !a.relax.length ? 'Сначала уточните причину' : 'Начните с расслабления, а не с укрепления';
      why = 'При боли и спазме укрепление может навредить, поэтому первый шаг – консультация.';
      cards = consult + relax;
    } else if (a.fmt === 'ind') {
      t = 'Вам подойдут индивидуальные занятия';
      why = 'Александра соберёт занятия под то, что вы отметили.';
      cards = `<article class="r"><h3>Онлайн</h3><p>Из любого города.</p><div class="c"><b>${rub(6000)}</b></div></article><article class="r"><h3>Офлайн</h3><p>Во Владивостоке.</p><div class="c"><b>${rub(8000)}</b></div></article>`;
      btn = 'Записаться на занятие';
    } else if (!order.length) {
      t = a.relax.length ? 'Вам подойдёт расслабление' : 'Вы ничего не отметили';
      why = a.relax.length ? 'Пока программа готовится, можно начать с консультации.' : 'Программу подобрать не по чему. Если что-то беспокоит, разберите это на консультации.';
      cards = (a.relax.length ? relax : '') + consult;
    } else {
      buy = order; const many = order.length > 1;
      t = many ? 'Вам подойдут эти программы' : 'Вам подойдёт эта программа';
      why = many ? 'Проходите по порядку. Он собран по вашим ответам.' : 'Она работает с тем, что вы отметили.';
      cards = order.slice(0, 3).map((x, i) => `<article class="r">${many ? `<small>${i ? (i === 1 ? 'Потом' : 'Дальше') : 'Начните с неё'}</small>` : ''}<h3>${P[x].t}</h3>${said(x)}<a class="link" href="${SITE}${P[x].u}" target="_blank" rel="noopener">Ознакомиться с программой</a></article>`).join('');
      if (order.length > 3) more = `<p class="r-more">Ещё в подписке: ${order.slice(3).map(x => P[x].t).join(', ')}.</p>`;
      if (a.relax.length) more += '<p class="r-more">«Расслабление мышц тазового дна» тоже подойдёт. Программа скоро появится.</p>';
      btn = 'Оформить подписку';
    }
    // Страница программы открывается из карточки, внизу одна главная кнопка
    const foot = `<button class="btn" data-buy>${btn} ${ar}</button>`;
    const sub = buy ? `<div class="r-sub"><b>${rub(SUB(buy.length))}&nbsp;в&nbsp;месяц</b><p>${buy.length > 1 ? 'Подписка на все программы из подборки' : 'Подписка на эту программу'}. Доступ открыт, пока она действует.</p></div>` : '';
    q.innerHTML = `<div class="q-res"><h3 class="t" tabindex="-1">${t}</h3><p class="why">${why}</p><div class="r-list">${cards}</div>${more}${sub}<div class="r-foot">${foot}<button class="link" data-again>Пройти ещё раз</button></div></div>`;
    $('.t', q).focus({ preventScroll: true });
    $('[data-again]', q).onclick = () => { reset(); draw(); };
    $('[data-buy]', q).onclick = e => {
      if (buy) { st.tab = 'prog'; st.cur = buy[0]; st.open = false; if (mode === 'you') mode = 'her'; cabinet(buy); $('#cabinet').scrollIntoView(); }
      else { const b = e.currentTarget; b.disabled = true; b.textContent = 'Здесь откроется запись'; b.style.paddingRight = '1.625rem'; }
    };
  }

  // Личный кабинет: повторяет вид курса на Тильде (тёмное меню уроков слева, урок справа)
  const L = [['Вводный модуль', [['v', 'Приветствие и план курса'], ['a', 'Как заниматься']]], ['Практика', [['v', 'Урок 1'], ['v', 'Урок 2'], ['h', 'Домашнее задание']]]];
  const flat = L.flatMap(m => m[1]), done = {};
  const IC = {
    v: '<svg viewBox="0 0 18 14"><rect x=".6" y=".6" width="16.8" height="12.8" fill="none" stroke="currentColor"/><path d="M7 4.200v5.600L11.500 7z" fill="currentColor"/></svg>',
    a: '<span>Aa</span>',
    h: '<svg viewBox="0 0 18 14"><path d="M9 2.500C7 1 4 1 1 1.500v10.500c3-.5 6-.5 8 1 2-1.500 5-1.500 8-1V1.500C14 1 11 1 9 2.500zM9 2.500V13" fill="none" stroke="currentColor"/></svg>'
  };
  const TXT = { v: 'Видео к уроку и короткое пояснение под ним.', a: 'Текстовый урок: правила, подготовка и ответы на вопросы.', h: 'Задание, которое можно выполнить и отметить.' };
  const video = '<div class="tl-v"><img src="https://static.tildacdn.com/tild3161-3830-4565-b233-326439663866/noroot.png" width="1680" height="1120" alt=""><span aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.500v9L10.500 6z" fill="currentColor"/></svg></span></div>';
  function tilda(list, cur, n = 0) {
    const el = $('#cab'); el.className = 'tl';
    if (!cur) {
      el.innerHTML = `<div class="tl-home"><h3>Мои программы</h3>${list.map(x => `<button data-p="${x}"><b>${P[x].t}</b><span>Открыта по подписке</span></button>`).join('')}</div>`;
      $$('[data-p]', el).forEach(b => b.onclick = () => tilda(list, b.dataset.p));
      return;
    }
    const d = done[cur] || (done[cur] = new Set()), k = flat[n][0], last = n === flat.length - 1;
    let i = -1;
    el.innerHTML = `<div class="tl-side"><div class="tl-top"><button class="tl-back" aria-label="Все программы">‹</button><b>${P[cur].t}</b></div>${L.map(m => `<small>${m[0]}</small>${m[1].map(x => { i++; return `<button class="tl-l${i === n ? ' on' : ''}" data-n="${i}"><i>${d.has(i) ? '<svg viewBox="0 0 12 12"><use href="#ok"/></svg>' : IC[x[0]]}</i>${x[1]}</button>`; }).join('')}`).join('')}</div>
      <div class="tl-main"><h3>${flat[n][1]}</h3><p>${TXT[k]}</p>${k === 'v' ? video : '<div class="tl-t" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'}<button class="tl-next">${last ? 'Завершить программу' : 'Следующий урок'}</button></div>`;
    $('.tl-back', el).onclick = () => tilda(list);
    $$('.tl-l', el).forEach(b => b.onclick = () => tilda(list, cur, +b.dataset.n));
    $('.tl-next', el).onclick = () => { d.add(n); last ? tilda(list) : tilda(list, cur, n + 1); };
  }

  // Кабинет на коде: один раздел – одно дело. Всё живёт только на этой странице
  const CODE_HINT = 'Чат, добавление программ и список учениц – тариф 03, остальное с тарифа 02.<br>Имена, уроки, даты и ответы помощника условные.';
  const HINT = {
    tilda: 'Так выглядят курсы на Тильде. Уроки в примере условные.',
    her: 'Программы закреплены в меню: нажмите на любую. Напишите вопрос в чате, затем откройте «На коде: вы» и ответьте.<br>' + CODE_HINT,
    you: 'Выберите ученицу в списке и ответьте ей. Ответ появится у неё в чате.<br>' + CODE_HINT
  };
  const ALL = 12;
  const less = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'урок' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'урока' : 'уроков');
  // Готовые ответы помощника. Вопросы о здоровье он всегда передаёт Александре
  const FAQ = [
    { q: 'Где мои уроки?', re: /урок|программ|где/i, a: 'Выберите программу в меню и нажмите «Продолжить»: откроется урок, где вы остановились.' },
    { q: 'Как отменить подписку?', re: /подписк|отмен|оплат/i, a: 'Откройте «Подписка» и нажмите «Отменить подписку». Доступ останется до конца оплаченного месяца.' },
    { q: 'Во время упражнения стало больно' }
  ];
  const HEALTH = /бол|кров|беремен|операц|спазм|жжен|месячн|врач|шв/i;
  // Ученицы для примера. Первая – та, чей кабинет открыт в соседнем виде
  const G = [
    { n: 'Марина', q: 'недержание мочи, слабость мышц тазового дна' },
    { n: 'Ольга', p: 'wave', l: 9, w: 'Заходила вчера', s: 'до 14 января', q: 'вздутие живота, отёки' },
    { n: 'Елена', p: 'org', l: 2, w: 'Не заходила 4 дня', s: 'до 22 января', q: 'снизилось либидо, напряжение в тазу' },
    { n: 'Ирина', p: 'lang', l: 12, w: 'Заходила сегодня', s: 'до 9 января', q: 'ком в горле, храп' }
  ];
  const st = {
    tab: 'prog', cur: '', les: {}, open: false, off: false, who: 0, wait: false, fresh: false,
    chats: [[['bot', 'Здравствуйте! Выберите вопрос или напишите свой. Если не смогу ответить, передам Александре.']], [], [], []]
  };
  let mode = 'tilda', mine = [];
  // Ответы из квиза, если его прошли на этой странице
  const told = () => {
    const l = Object.keys(S).flatMap(k => a[k].map(i => txt(S[k][i]).toLowerCase()));
    return l.length ? l.slice(0, 3).join('; ') + (l.length > 3 ? ` и ещё ${l.length - 3}` : '') : G[0].q;
  };

  function code() {
    const el = $('#cab'), her = mode === 'her', has = x => mine.includes(x);
    // Урок, на котором ученица остановилась в каждой программе. Для примера первая уже начата
    const at = x => st.les[x] || (x === mine[0] ? 5 : 1), cur = has(st.cur) ? st.cur : mine[0];
    const act = el.contains(document.activeElement) ? JSON.stringify(document.activeElement.dataset) : '';
    if (her && st.tab === 'chat') st.fresh = false;
    el.className = 'tl cc' + (her ? '' : ' own');
    const price = `${rub(SUB(mine.length))}&nbsp;в&nbsp;месяц`, now = P[cur].t, lesson = at(cur), left = lesson > ALL, dot = '<i class="dot"></i>';
    const chat = () => `<div class="cc-m" tabindex="0" role="log" aria-label="Переписка"></div>
      ${her ? `<div class="cc-q">${FAQ.map((f, i) => `<button data-q="${i}">${f.q}</button>`).join('')}</div>` : ''}
      <form class="cc-f"><input type="text" maxlength="300" autocomplete="off" aria-label="${her ? 'Ваш вопрос' : 'Ваш ответ'}" placeholder="${her ? 'Напишите вопрос' : 'Напишите ответ'}"><button aria-label="Отправить">${ar}</button></form>`;
    // Круг: сколько уроков пройдено из всех
    const ring = n => `<svg class="cc-ring" viewBox="0 0 120 120" role="img" aria-label="Пройдено ${n} из ${ALL}"><circle cx="60" cy="60" r="54"/><circle class="on" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="${n / ALL * 100} 100"${n ? '' : ' opacity="0"'}/><text x="60" y="60">${Math.round(n / ALL * 100)}%</text></svg>`;
    const table = l => `<dl class="cc-tb">${l.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    const past = Math.min(lesson - 1, ALL), till = st.off ? 'отменена, до 30 января' : 'до 30 января';
    const pic = x => `<img src="https://static.tildacdn.com/${P[x].i}" alt="" width="920" height="480">`;
    const V = {
      // Своя программа: урок и прогресс. Чужая: что это и как добавить
      prog: () => has(st.cur) ? `<h3>${now}</h3><div class="cc-home">
        <section>${video}<div class="cc-now"><div><h4>${left ? 'Программа пройдена' : `Урок ${lesson} из ${ALL}`}</h4>${left ? '' : '<p>12&nbsp;минут</p>'}</div>${left ? '' : `<button class="tl-next" data-open="1">${lesson > 1 ? 'Продолжить' : 'Начать'}</button>`}</div></section>
        <section><h4>Мой прогресс</h4><div class="cc-pg">${ring(past)}${table([['Пройдено', less(past)], ['Осталось', less(ALL - past)], ['Подписка', till]])}</div></section></div>`
        : `<h3>${P[st.cur].t}</h3><div class="cc-new"><div class="ph ph-${st.cur}">${pic(st.cur)}</div><div><p>${P[st.cur].d}</p><p>${SUB(mine.length + 1) === SUB(mine.length) ? `Стоимость подписки не изменится: ${price}` : `Сейчас подписка ${price}, с&nbsp;этой программой ${rub(SUB(mine.length + 1))}`}</p><div class="cc-act"><button class="tl-next" data-add="${st.cur}">Добавить</button><a class="link" href="${SITE}${P[st.cur].u}" target="_blank" rel="noopener" aria-label="Подробнее: ${P[st.cur].t}">Подробнее</a></div></div></div>`,
      lesson: () => `<button class="cc-back" data-back="1">‹ К программе</button><h3>Урок ${lesson}</h3><p>${now}</p>${video}<div class="cc-act"><button class="tl-next" data-done="1">Завершить урок</button><button class="cc-b" data-tab="chat">Задать вопрос</button></div>`,
      chat: () => `<h3>Чат</h3><p>Помощник отвечает сразу, Александра – когда освободится.</p>${chat()}`,
      sub: () => `<h3>Подписка</h3>${table([['Стоимость', price], [st.off ? 'Статус' : 'Следующая оплата', st.off ? 'отменена, доступ до 30 января' : '30 января'], ['Программы', mine.map(x => P[x].t).join(', ')]])}<button class="cc-b" data-off="1">${st.off ? 'Вернуть подписку' : 'Отменить подписку'}</button>`,
      own: () => {
        const g = st.who ? { ...G[st.who], t: P[G[st.who].p].t } : { ...G[0], t: now, l: past + 1, s: till, q: told() };
        return `<h3>${g.n}</h3><div class="cc-pg">${ring(g.l - 1)}${table([['Программа', g.t], ['Пройдено', `${g.l - 1} из ${less(ALL)}`], ['Подписка', g.s], ['В квизе отметила', g.q]])}</div>${chat()}`;
      }
    };
    const view = her ? (st.open ? 'lesson' : st.tab) : 'own';
    // Меню как список чатов в Телеграме: фото, название и что сейчас происходит
    const item = (d, on, img, t, s, n, id) => `<button ${d} aria-pressed="${on}">${img ? `<span class="av${id ? ` av-${id}` : ''}">${img}</span>` : ''}<span><b>${t}${n ? dot : ''}</b><span>${s}</span></span></button>`;
    const next = mine.find(x => x !== mine[0] && at(x) === 1);
    const state = x => !has(x) ? 'Можно добавить' : at(x) > ALL ? 'Пройдена' : at(x) > 1 ? `Урок ${at(x)} из ${ALL}` : x === next ? 'Следующая' : 'В подписке';
    const side = her
      ? `<b>Александра Бажан</b><div class="cc-pr" role="group" aria-label="Программы">${[...mine, ...Object.keys(P).filter(x => !has(x))].map(x => item(`data-prog="${x}"${has(x) ? '' : ' class="no"'}`, st.tab === 'prog' && st.cur === x, pic(x), P[x].t, state(x), false, x)).join('')}</div><div class="cc-nv">${item('data-tab="chat"', st.tab === 'chat', '', 'Чат', st.wait ? 'Ждём ответ' : st.fresh ? 'Александра ответила' : 'Задать вопрос', st.fresh)}${item('data-tab="sub"', st.tab === 'sub', '', 'Подписка', till)}</div>`
      : `<b>Ученицы</b><div>${G.map((g, i) => item(`data-who="${i}"`, i === st.who, '', g.n, i ? g.w : st.wait ? 'Ждёт ответа' : 'Заходила сегодня', !i && st.wait)).join('')}</div>`;
    const pos = $('.cc-pr', el) ? $('.cc-pr', el).scrollLeft : 0;
    el.innerHTML = `<div class="cc-side">${side}</div><div class="cc-main v-${view}">${V[view]()}</div>`;
    // На телефоне меню листается вбок: выбранная программа остаётся на виду
    const strip = $('.cc-pr', el), sel = strip && $('[aria-pressed="true"]', strip);
    if (strip) { strip.scrollLeft = pos; if (sel) { const a = sel.getBoundingClientRect(), b = strip.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) strip.scrollLeft += a.left - b.left; } }
    const on = (k, f) => $$(`[data-${k}]`, el).forEach(b => b.onclick = () => { f(b.dataset[k]); code(); });
    on('tab', v => { st.tab = v; st.open = false; });
    on('prog', v => { st.tab = 'prog'; st.cur = v; st.open = false; });
    on('open', () => { st.open = true; });
    on('back', () => { st.open = false; });
    on('done', () => { st.open = false; st.les[cur] = lesson + 1; });
    on('add', v => { mine = [...mine, v]; });
    on('off', () => { st.off = !st.off; });
    on('who', v => { st.who = +v; });
    on('q', v => ask(FAQ[v].q));
    seg();
    const m = $('.cc-m', el);
    if (m) {
      // Текст сообщений вставляется как текст, а не как код
      const i = her ? 0 : st.who, who = { her: G[i].n, bot: 'Помощник', you: 'Александра' };
      st.chats[i].forEach(([w, t]) => {
        const d = document.createElement('div'), s = document.createElement('small'), p = document.createElement('p');
        d.className = 'cc-t ' + w + (w === mode ? ' me' : ''); s.textContent = who[w]; p.textContent = t; d.append(s, p); m.append(d);
      });
      if (!st.chats[i].length) m.innerHTML = '<p class="cc-e">Сообщений пока нет.</p>';
      m.scrollTop = m.scrollHeight;
      $('.cc-f', el).onsubmit = e => {
        e.preventDefault();
        const t = $('.cc-f input', el).value.trim(); if (!t) return;
        if (her) ask(t); else { st.chats[st.who].push(['you', t]); if (!st.who) { st.wait = false; st.fresh = true; } }
        code(); $('.cc-f input', el).focus({ preventScroll: true });
      };
    }
    // После перерисовки возвращаем фокус на ту же кнопку
    if (act && act !== '{}') { const b = $$('button', el).find(x => JSON.stringify(x.dataset) === act); if (b) b.focus({ preventScroll: true }); }
  }
  function ask(t) {
    const f = HEALTH.test(t) ? null : [FAQ[1], FAQ[0]].find(x => x.re.test(t));
    st.chats[0].push(['her', t], ['bot', f ? f.a : 'На этот вопрос ответит Александра. Он уже у неё в чате.']);
    if (!f) st.wait = true;
  }

  // Один переключатель на три вида. Точка у «вы» – есть вопрос без ответа
  const seg = () => $$('#cab-seg button').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.k === mode);
    b.classList.toggle('new', b.dataset.k === 'you' && st.wait);
  });
  function cabinet(list, cur) {
    // Новая подборка из квиза: открываем её первую программу
    if (list !== mine) { st.cur = list[0]; st.les = {}; st.tab = 'prog'; st.open = false; }
    mine = list;
    $('#cab-hint').innerHTML = HINT[mode];
    seg();
    mode === 'tilda' ? tilda(list, cur) : code();
  }
  $$('#cab-seg button').forEach(b => b.onclick = () => { mode = b.dataset.k; if (mode === 'you' && st.wait) st.who = 0; cabinet(mine, mine[0]); });

  // Типы контента: только задача, без тем и сценариев
  const T = {
    reach: ['Охваты', 'Приводит новых людей', 'Человек впервые видит вас и останавливается, потому что узнал себя.'],
    sub: ['Подписка', 'Даёт причину остаться', 'Человек понимает, о чём ваш блог и зачем ему возвращаться.'],
    use: ['Польза', 'Экспертный контент, который сохраняют', 'Показывает, что вы разбираетесь в теме, и помогает уже сейчас.'],
    trust: ['Доверие', 'Снимает страхи и сомнения', 'Человек видит, как вы работаете, и чувствует, что с вами безопасно.'],
    sell: ['Продажа', 'Ведёт к программе', 'Спокойно показывает решение и следующий шаг, без давления.']
  };
  const M = ['reach', 'use', 'trust', 'sub', 'use', 'reach', 'sell', 'trust', 'reach', 'trust', 'use', 'sub', 'use', 'reach', 'trust', 'sell'];
  $('#types').innerHTML = Object.keys(T).map(k => `<button class="chip" data-t="${k}">${T[k][0]}</button>`).join('');
  $('#month').innerHTML = M.map((k, i) => `<div data-t="${k}"><small>${i % 2 ? 'Пост' : 'Рилс'}</small>${T[k][0]}</div>`).join('');
  const pick = k => {
    $$('#types .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === k));
    $$('#month div').forEach(d => d.classList.toggle('on', d.dataset.t === k));
    $('#type-d').innerHTML = `<div><h3>${T[k][1]}</h3><p>${T[k][2]}</p></div>`;
  };
  $$('#types .chip').forEach(b => b.onclick = () => pick(b.dataset.t));

  // Ровные строки: предлоги, союзы и числа не отрываются от следующего слова, тире – от предыдущего
  const SHORT = /(^|[\s\u00a0(«])(в|и|с|к|о|у|а|я|на|по|от|до|из|за|не|ни|но|же|со|во|об|для|без|при|или|что|как|\d+) (?=\S)/gi;
  const typo = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
      const t = n.data.replace(SHORT, '$1$2\u00a0').replace(SHORT, '$1$2\u00a0').replace(/ –/g, '\u00a0–');
      if (t !== n.data) n.data = t;
    }
  };
  typo(document.body);
  ['#q', '#cab', '#cab-hint', '#type-d'].forEach(s => new MutationObserver(() => typo($(s))).observe($(s), { childList: true, subtree: true }));

  reset(); start(); cabinet(['str', 'org'], 'str'); pick('trust');

  // Число плавно перетекает в новое
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sp = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  const anim = (el, to) => {
    const from = +el.dataset.n || +el.textContent.replace(/\D/g, '') || 0, t0 = performance.now(), id = el.run = (el.run || 0) + 1;
    el.dataset.n = to;
    if (RM) { el.textContent = sp(to); return; }
    const f = t => { if (el.run !== id) return; const k = Math.max(0, Math.min(1, (t - t0) / 450)), e = 1 - Math.pow(1 - k, 3); el.textContent = sp(Math.round((from + (to - from) * e) / 100) * 100); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
    // Если вкладка притормозила, всё равно показываем точную сумму
    setTimeout(() => { if (el.run === id) { el.run++; el.textContent = sp(to); } }, 550);
  };

  // Тарифы блога: первый месяц со скидкой и дальше
  $$('#pz-seg button').forEach(b => b.onclick = () => {
    const m = b.dataset.m;
    $$('#pz-seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('#pz-plans [data-first]').forEach(c => {
      anim($('.v', c), +c.dataset[m]); $('s', c).hidden = m === 'next';
      $('.pr small', c).textContent = m === 'next' ? 'в месяц' : 'за первый месяц';
      $('.pz-note', c).textContent = m === 'next' ? 'Со второго месяца цена без скидки.' : 'Берёте сразу с ведением – упаковка за 15 000 ₽ идёт бонусом.';
    });
  });

  // Короткие слова не остаются в конце строки
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), tx = [];
  while (w.nextNode()) if (!/SCRIPT|STYLE/.test(w.currentNode.parentElement.tagName)) tx.push(w.currentNode);
  tx.forEach(n => { n.nodeValue = n.nodeValue.replace(/(?<![\p{L}\p{N}])(в|во|к|с|со|о|от|у|и|а|но|на|по|за|до|из|без|для|не|ни|что|или)[ \n]+/giu, '$1\u00a0').replace(/(\d) (?=\d{3}|₽)/g, '$1\u00a0'); });

  // Анимация как в шаблоне: заголовки появляются по словам, блоки плавно выезжают со ступенчатой задержкой
  const split = el => [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/([ \n]+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { f.append(w); return; }
        const sp = document.createElement('span'); sp.className = 'wd'; sp.textContent = w; f.append(sp);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') split(n);
  });
  const bandH = document.querySelector('.band h2');
  if (bandH) bandH.closest('.band').classList.add('head');
  const heads = $$('.head, .sec-head');
  heads.forEach(h => { const t = h.querySelector('h2'); if (!t) return; split(t); $$('.wd', t).forEach((w, i) => w.style.setProperty('--i', i)); });
  $$('.ec, .band, .pz-card').forEach(el => el.classList.add('rv'));
  const rvs = $$('.rv');

  // Подпись под финалом рисуется, когда блок в кадре (как в шаблоне)
  const sig = document.querySelector('#sig3');
  if (sig && !RM && 'IntersectionObserver' in window) {
    const L = Math.ceil(sig.getTotalLength());
    sig.style.strokeDasharray = L; sig.style.strokeDashoffset = L;
    const io2 = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { sig.style.transition = 'stroke-dashoffset 2.4s cubic-bezier(.22,1,.36,1) .3s'; sig.style.strokeDashoffset = 0; io2.disconnect(); }
    }), { threshold: .6 });
    io2.observe(sig);
  }
  if ('IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    rvs.forEach(el => { const sib = [...el.parentElement.children].filter(x => x.classList.contains('rv')); el.style.transitionDelay = (Math.min(sib.indexOf(el), 6) * 90) + 'ms'; io.observe(el); });
    const ioh = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ioh.unobserve(e.target); } }), { threshold: .3 });
    heads.forEach(h => ioh.observe(h));
  } else { rvs.forEach(el => el.classList.add('in')); heads.forEach(h => h.classList.add('in')); }
})();

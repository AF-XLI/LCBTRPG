(function (root) {
  'use strict';

  var PENDING_TEXT = '準備中';
  var DESC = {
    burn: 'ターン終了時、効果威力分の固定ダメージを受ける\nターン終了後、回数が1減少',
    bleed: '攻撃スキルコインの判定時、効果威力分の固定ダメージを受ける\n攻撃スキルコインの判定後、回数が1減少',
    vibration: '振動爆発スキルでダメージを受けるとき、効果威力分混乱区間が前進する\nターン終了後、回数が1減少',
    tremorBurst: '対象の振動威力分、混乱区間を前進させる',
    amplitudeConversion: '対象の振動と変換された振動を別タイプの振動に変換。\n変換時、既存振動の威力・回数は維持される。',
    chain: '- 振動 威力10につき、マッチ威力が1減少(最大3)\n- 振動爆発スキルでダメージを受けるとき、効果威力だけ混乱区間が前進\n- ターン終了後、回数が1減少\n- (振動 威力及び回数を増減させる効果を同様に受ける)',
    decay: '- 対象の振動 威力4につき、防御レベルが1減少\n- 振動爆発スキルでダメージを受けるとき、効果威力だけ混乱区間が前進\n- ターン終了後、回数が1減少\n- (振動 威力及び回数を増減させる効果を同様に受ける)',
    rupture: '攻撃スキルを受けたとき、効果威力分の固定ダメージを受ける\n被ダメージ後、回数が1減少',
    sinking: '攻撃スキルで被ダメージ時、効果威力分の固定精神力ダメージを受ける(精神力のない対象には憂鬱属性に換算)\n被ダメージ後、回数が1減少',
    bind: '1ターンの間、速度が数値だけ減少',
    quick: '1ターンの間、速度が数値だけ増加',
    fragile: '1ターンの間、スキルでの被ダメージが数値に比例して増加(最大10)',
    paralysis: '1ターンの間、数値の枚数分のコイン威力が0に固定',
    aggro: '挑発値が高いスロットであるほど、敵から攻撃される確率が増加する',
    dmgUp: '1ターンの間、スキルでの与ダメージが数値に比例して増加(最大10)',
    atkPowerDown: '1ターンの間、攻撃スキルの最終威力が数値だけ減少',
    defPowerUp: '1ターンの間、守備スキルの最終威力が数値だけ増加',
    defPowerDown: '1ターンの間、守備スキルの最終威力が数値だけ減少',
    offenseLevelDown: '1ターンの間、攻撃レベルが数値に比例して減少',
    protect: '1ターンの間、スキルでの被ダメージが数値に比例して減少(最大10)',
    powerDown: '1ターンの間、スキルの最終威力が数値だけ減少',
    coinWeak: '1ターンの間、加算コイン威力が数値だけ減少',
    charge: '消耗時に特定スキルの能力が上昇。回数を最大20まで獲得可能。ターン終了時に回数が1減少。',
    matchPowerUp: 'マッチ進行時、マッチ威力が数値だけ増加',
    offenseLevelUp: '1ターンの間、攻撃レベルが数値に比例して増加',
    defenseLevelUp: '1ターンの間、防御レベルが数値に比例して増加',
    critDmgUp: '1ターンの間、スキルでのクリティカルダメージ量が数値1につき10%増加',
    chargeBarrier: '- (充電力場 の数値 × 3)分のバリアを得る\n- (充電力場 の数値 × 3)分のバリアを失うと、充電力場 が1減少\n- (効果が付与された対象がW社の職員なら、バリアの数が3の代わりに5で適用)\n- ターン終了時、充電 回数を充電力場 の数値分得て、充電力場 と充電力場効果で得るバリアが消滅',
    dmgDown: '1ターンの間、スキルでの与ダメージが数値に比例して減少(最大10)',
    matchPowerDown: 'マッチ進行時、マッチ威力が数値だけ減少',
    defenseLevelDown: '1ターンの間、防御レベルが数値に比例して減少',
    breath: '的中時、威力に比例した確率でクリティカルを与える\nターン終了時、あるいはクリティカル発動後に回数が1減少',
    powerUp: '1ターンの間、スキルの最終威力が数値だけ増加',
    atkPowerUp: '1ターンの間、攻撃スキルの最終威力が数値だけ増加',
    coinStrong: '1ターンの間、加算コイン威力が数値だけ増加',
    weakDmg: '弱点攻撃時、ダメージが(数値)%増加',
    egoResUp: '1ターンの間、スキル使用時に獲得するE.G.O資源数が数値分増加'
  };
  var TEMPLATES = {
    fragile: '1ターンの間、〇〇属性スキルでの被ダメージが数値に比例して増加(最大10)',
    dmgUp: '1ターンの間、〇〇属性スキルでの与ダメージが数値に比例して増加(最大10)',
    powerUp: '1ターンの間、〇〇属性スキルの最終威力が数値だけ増加',
    protect: '1ターンの間、〇〇属性スキルでの被ダメージが数値に比例して減少(最大10)'
  };
  var ATTR = { wrath: '憤怒', lust: '色欲', sloth: '怠惰', gluttony: '暴食', gloom: '憂鬱', pride: '傲慢', envy: '嫉妬', slash: '斬撃', pierce: '貫通', blunt: '打撃' };
  var SELECTOR = '[data-tip]';
  var tip = null;
  var headEl = null;
  var iconEl = null;
  var nameEl = null;
  var bodyEl = null;
  var openEl = null;
  var watch = null;

  function has(map, k) {
    return Object.prototype.hasOwnProperty.call(map, k);
  }

  function describe(key) {
    key = String(key);
    if (has(DESC, key)) { return DESC[key]; }
    var i = key.indexOf('@');
    if (i > 0) {
      var base = key.slice(0, i);
      var suf = key.slice(i + 1);
      if (has(TEMPLATES, base) && has(ATTR, suf)) { return TEMPLATES[base].replace(/〇〇/g, ATTR[suf]); }
    }
    return PENDING_TEXT;
  }

  function setDescriptions(map) {
    Object.keys(map || {}).forEach(function (k) { DESC[k] = map[k]; });
  }

  function build() {
    if (tip) { return; }
    tip = document.createElement('div');
    tip.className = 'lc-tip';
    tip.setAttribute('role', 'tooltip');
    tip.setAttribute('aria-hidden', 'true');
    headEl = document.createElement('div');
    headEl.className = 'lc-tip-head';
    iconEl = document.createElement('img');
    iconEl.alt = '';
    nameEl = document.createElement('span');
    nameEl.className = 'lc-tip-name';
    bodyEl = document.createElement('p');
    bodyEl.className = 'lc-tip-body';
    headEl.appendChild(iconEl);
    headEl.appendChild(nameEl);
    tip.appendChild(headEl);
    tip.appendChild(bodyEl);
    document.body.appendChild(tip);
  }

  function lastTextNode(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    var last = null;
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.replace(/\s+/g, '')) { last = n; }
    }
    return last;
  }

  function anchorOf(el) {
    var r = el.getBoundingClientRect();
    var a = { left: r.left, top: r.top, height: r.height };
    if (el.classList.contains('kw')) {
      var tn = lastTextNode(el);
      if (tn) {
        var len = tn.nodeValue.replace(/\s+$/, '').length;
        if (len > 0) {
          var range = document.createRange();
          range.setStart(tn, len - 1);
          range.setEnd(tn, len);
          var cr = range.getBoundingClientRect();
          if (cr.width || cr.height) { a = { left: cr.left, top: cr.top, height: cr.height }; }
        }
      }
    }
    return a;
  }

  function hide() {
    if (!tip) { return; }
    tip.classList.remove('is-on');
    tip.setAttribute('aria-hidden', 'true');
    if (openEl) { openEl.classList.remove('is-tip'); }
    openEl = null;
    if (watch) { clearInterval(watch); watch = null; }
  }

  function show(el) {
    build();
    var key = el.getAttribute('data-tip');
    var name = el.getAttribute('data-tip-name') || el.textContent.replace(/\s+/g, ' ').trim();
    var text = el.hasAttribute('data-tip-text') ? el.getAttribute('data-tip-text') : describe(key);
    var img = el.querySelector('img');
    var src = img ? img.getAttribute('src') : '';
    if (src) { iconEl.src = src; iconEl.style.display = ''; } else { iconEl.removeAttribute('src'); iconEl.style.display = 'none'; }
    nameEl.textContent = name;
    bodyEl.textContent = text || PENDING_TEXT;
    if (openEl && openEl !== el) { openEl.classList.remove('is-tip'); }
    openEl = el;
    el.classList.add('is-tip');
    tip.classList.add('is-on');
    tip.setAttribute('aria-hidden', 'false');
    var a = anchorOf(el);
    var w = tip.offsetWidth;
    var h = tip.offsetHeight;
    var x = Math.min(Math.max(12, a.left), window.innerWidth - w - 12);
    var y = a.top + a.height / 3 - h;
    if (y < 8) { y = a.top + a.height * 2 / 3; }
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    if (!watch) {
      watch = setInterval(function () {
        if (!openEl || !document.documentElement.contains(openEl)) { hide(); }
      }, 250);
    }
  }

  function targetOf(e) {
    var t = e.target;
    return t && t.closest ? t.closest(SELECTOR) : null;
  }

  document.addEventListener('click', function (e) {
    var el = targetOf(e);
    if (el) {
      e.preventDefault();
      e.stopPropagation();
      if (openEl === el) { hide(); } else { show(el); }
      return;
    }
    if (tip && tip.contains(e.target)) {
      e.stopPropagation();
      return;
    }
    if (openEl) { hide(); }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openEl) { hide(); }
  });

  document.addEventListener('contextmenu', function (e) {
    if (targetOf(e)) { e.preventDefault(); }
  });

  window.addEventListener('scroll', function () { if (openEl) { hide(); } }, { passive: true, capture: true });
  window.addEventListener('resize', hide);
  window.addEventListener('blur', hide);

  root.LCTip = { describe: describe, setDescriptions: setDescriptions, hide: hide, PENDING_TEXT: PENDING_TEXT };
})(typeof window !== 'undefined' ? window : this);

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LCEffects = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SINS = [
    { id: 'wrath', label: '憤怒', color: 'rgb(220, 60, 50)', text: 'rgb(255, 255, 255)' },
    { id: 'lust', label: '色欲', color: 'rgb(240, 140, 50)', text: 'rgb(255, 255, 255)' },
    { id: 'sloth', label: '怠惰', color: 'rgb(230, 200, 60)', text: 'rgb(24, 16, 6)' },
    { id: 'gluttony', label: '暴食', color: 'rgb(110, 190, 70)', text: 'rgb(255, 255, 255)' },
    { id: 'gloom', label: '憂鬱', color: 'rgb(60, 190, 200)', text: 'rgb(255, 255, 255)' },
    { id: 'pride', label: '傲慢', color: 'rgb(70, 120, 230)', text: 'rgb(255, 255, 255)' },
    { id: 'envy', label: '嫉妬', color: 'rgb(150, 70, 220)', text: 'rgb(255, 255, 255)' }
  ];
  var SIN_BY_ID = {};
  SINS.forEach(function (x) { SIN_BY_ID[x.id] = x; });

  var PHYS = { slash: '斬撃', pierce: '貫通', blunt: '打撃' };

  var STATUS = {
    burn: { label: '火傷', type: 'pc', kind: 'debuff', icon: 'burn.png' },
    bleed: { label: '出血', type: 'pc', kind: 'debuff', icon: 'bleed.png' },
    vibration: { label: '振動', type: 'pc', kind: 'debuff', icon: 'tremor.png' },
    rupture: { label: '破裂', type: 'pc', kind: 'debuff', icon: 'rupture.png' },
    sinking: { label: '沈潜', type: 'pc', kind: 'debuff', icon: 'sinking.png' },
    breath: { label: '呼吸', type: 'pc', kind: 'buff', icon: 'poise.png' },
    charge: { label: '充電', type: 'pc', kind: 'buff', icon: 'charge.png' },
    paralysis: { label: '麻痺', type: 'val', kind: 'debuff', icon: 'paralyze.png' },
    bind: { label: '束縛', type: 'val', kind: 'debuff', icon: 'bind.png' },
    dmgDown: { label: 'ダメージ量減少', type: 'val', kind: 'debuff', icon: 'damage-down.png' },
    fragile: { label: '脆弱', type: 'val', kind: 'debuff', icon: 'fragile.png' },
    powerDown: { label: '威力減少', type: 'val', kind: 'debuff', icon: 'power-down.png' },
    atkPowerDown: { label: '攻撃威力減少', type: 'val', kind: 'debuff', icon: 'attack-power-down.png' },
    defPowerDown: { label: '守備威力減少', type: 'val', kind: 'debuff', icon: 'defense-power-down.png' },
    matchPowerDown: { label: 'マッチ威力減少', type: 'val', kind: 'debuff', icon: 'clash-power-down.png' },
    offenseLevelDown: { label: '攻撃レベル減少', type: 'val', kind: 'debuff', icon: 'offense-level-down.png' },
    defenseLevelDown: { label: '防御レベル減少', type: 'val', kind: 'debuff', icon: 'defense-level-down.png' },
    coinWeak: { label: '加算コイン弱化', type: 'val', kind: 'debuff', icon: 'plus-coin-drop.png' },
    quick: { label: 'クイック', type: 'val', kind: 'buff', icon: 'haste.png' },
    dmgUp: { label: 'ダメージ量増加', type: 'val', kind: 'buff', icon: 'damage-up.png' },
    protect: { label: '保護', type: 'val', kind: 'buff', icon: 'protection.png' },
    powerUp: { label: '威力増加', type: 'val', kind: 'buff', icon: 'power-up.png' },
    atkPowerUp: { label: '攻撃威力増加', type: 'val', kind: 'buff', icon: 'attack-power-up.png' },
    defPowerUp: { label: '守備威力増加', type: 'val', kind: 'buff', icon: 'defense-power-up.png' },
    matchPowerUp: { label: 'マッチ威力増加', type: 'val', kind: 'buff', icon: 'clash-power-up.png' },
    echoesOfTheManor: { label: '邸宅の木霊', type: 'val', kind: 'debuff', icon: 'echoes-of-the-manor.png' },
    defensiveStance: { label: '防御態勢', type: 'val', kind: 'buff', icon: 'defensive-stance.png' },
    offenseLevelUp: { label: '攻撃レベル増加', type: 'val', kind: 'buff', icon: 'offense-level-up.png' },
    defenseLevelUp: { label: '防御レベル増加', type: 'val', kind: 'buff', icon: 'defense-level-up.png' },
    coinStrong: { label: '加算コイン強化', type: 'val', kind: 'buff', icon: 'plus-coin-boost.png' },
    weakDmg: { label: '弱点攻撃時にダメージ量増加', type: 'val', kind: 'buff', icon: 'weak-resist-dmg-boost.png' },
    egoResUp: { label: 'E.G.O資源獲得量+', type: 'val', kind: 'buff', icon: 'e.g.o-resource-amp.png' },
    critDmgUp: { label: 'クリティカルダメージ増加', type: 'val', kind: 'buff', icon: 'crit-dmg-up.png' },
    tremorBurst: { label: '振動爆発', type: 'none', kind: 'neutral', icon: 'tremor-burst.png' },
    chargeBarrier: { label: '充電力場', type: 'val', kind: 'buff', icon: 'charge-barrier.png' },
    amplitudeConversion: { label: '振幅変換', type: 'none', kind: 'neutral', icon: 'amplitude-conversion.png' },
    discard: { label: '捨てる', type: 'none', kind: 'neutral', icon: 'discard.png' }
  };
  var VIB_LABEL = { chain: '振動 - 鎖', decay: '振動 - 崩壊' };
  var DEFAULT_STATUS_COLOR = 'rgb(237, 205, 164)';
  var KIND_COLOR = {
    buff: 'rgb(252, 198, 0)',
    debuff: 'rgb(222, 0, 0)',
    neutral: 'rgb(155, 103, 57)'
  };

  var TIMINGS = {
    battleEnter: { label: '戦闘突入時', coin: false, when: 'firstRound' },
    battleStart: { label: '戦闘開始時', coin: false, when: 'combatStart' },
    turnStart: { label: 'ターン開始時', coin: false, when: 'roundStart' },
    use: { label: '使用時', coin: false, when: 'use', color: 'rgb(37, 191, 236)' },
    beforeAttack: { label: '攻撃前', coin: false, when: 'beforeAttack' },
    matchWin: { label: 'マッチ勝利時', coin: false, when: 'matchWin', color: 'rgb(251, 124, 0)' },
    matchLose: { label: 'マッチ敗北', coin: false, when: 'matchLose', color: 'rgb(222, 0, 0)' },
    kill: { label: '敵討伐時', coin: false, when: 'kill' },
    damaged: { label: '被ダメージ時', coin: false, when: 'damaged' },
    evadeSuccess: { label: '回避成功時', coin: false, when: 'evadeSuccess' },
    hit: { label: '的中時', coin: true, when: 'hit' },
    headsHit: { label: '表面的中時', coin: true, when: 'hit', side: 'heads', color: 'rgb(199, 254, 149)' },
    tailsHit: { label: '裏面的中時', coin: true, when: 'hit', side: 'tails' },
    critHit: { label: 'クリティカル的中時', coin: true, when: 'hit', crit: true },
    hpCond: { label: null, coin: false, cond: true, checkAt: true, when: 'hit' },
    spCond: { label: null, coin: false, cond: true, when: 'hit' }
  };
  var TIMING_COLOR = 'rgb(147, 240, 64)';
  var TIMING_ORDER = ['battleEnter', 'battleStart', 'turnStart', 'use', 'beforeAttack', 'matchWin', 'matchLose', 'hit', 'headsHit', 'tailsHit', 'critHit', 'kill', 'damaged', 'evadeSuccess', 'hpCond', 'spCond'];

  var OPS = { lte: '以下', gte: '以上', lt: '未満', gt: '超' };
  var TARGETS = { self: '自分', target: '対象', ally: '味方', allAllies: '味方全員', enemy: '敵' };
  var IF = { dispelled: '解除したなら、' };
  var DELAY = { nextTurn: '次のターンに' };
  var CHECK_AT = ['beforeDamage', 'afterDamage'];

  function statusInfo(id) {
    var parts = String(id).split('@');
    var def = STATUS[parts[0]];
    var suf = parts[1] || '';
    var sufLabel = suf ? (SIN_BY_ID[suf] ? SIN_BY_ID[suf].label : (PHYS[suf] || suf)) : '';
    var icon = def ? def.icon : parts[0] + '.png';
    if (suf && parts[0] === 'dmgUp') { icon = suf + '-dmg-up.png'; }
    if (suf && parts[0] === 'protect') { icon = suf + '-protection.png'; }
    if (suf && parts[0] === 'dmgDown') { icon = suf + '-dmg-down.png'; }
    if (suf && parts[0] === 'fragile') { icon = suf + '-fragility.png'; }
    if (suf && parts[0] === 'powerUp') { icon = suf + '-power-up.png'; }
    if (suf && parts[0] === 'powerDown') { icon = suf + '-power-down.png'; }
    return {
      known: !!def,
      label: sufLabel + (def ? def.label : parts[0]),
      icon: 'image/icon/status/' + icon,
      color: def ? (KIND_COLOR[def.kind] || DEFAULT_STATUS_COLOR) : DEFAULT_STATUS_COLOR
    };
  }

  function Segs() {
    this.list = [];
  }
  Segs.prototype.text = function (t) {
    if (!t) { return this; }
    var last = this.list[this.list.length - 1];
    if (last && last.text !== undefined) { last.text += t; } else { this.list.push({ text: t }); }
    return this;
  };
  Segs.prototype.status = function (id) {
    this.list.push({ status: id });
    return this;
  };
  Segs.prototype.add = function (other) {
    var self = this;
    other.list.forEach(function (g) { if (g.status) { self.status(g.status); } else { self.text(g.text); } });
    return this;
  };

  function items(e) {
    if (e.items) { return e.items; }
    return [{ status: e.status, power: e.power, count: e.count }];
  }

  var CMP_TEXT = { gte: '以上', lte: '以下', gt: '超', lt: '未満' };

  function whenSegs(e) {
    var s = new Segs();
    if (e.ifStatus) {
      var w = e.ifStatus;
      s.text('自分の').status(w.status).text('回数が' + w.value + CMP_TEXT[w.op] + 'なら、');
    }
    if (e.ifSpent) {
      s.text('スキル使用時に充電回数を' + e.ifSpent.value + CMP_TEXT[e.ifSpent.op] + '消耗したなら、');
    }
    return s;
  }

  function whenCond(e) {
    var c = {};
    var any = false;
    if (e.ifStatus) {
      c.status = { of: 'self', status: e.ifStatus.status, field: 'c', op: BATTLE_OPS[e.ifStatus.op], v: e.ifStatus.value };
      any = true;
    }
    if (e.ifSpent) {
      c.spent = { op: BATTLE_OPS[e.ifSpent.op], v: e.ifSpent.value };
      if (e.ifSpent.status) { c.spent.status = e.ifSpent.status; }
      any = true;
    }
    if (e.ifHpLost) { c.hpLost = true; any = true; }
    if (e.ifSelfHp) { c.hp = hpCond('self', e.ifSelfHp); any = true; }
    if (e.ifTargetHp && e.type !== 'dmgBonus') { c.hp = hpCond('target', e.ifTargetHp); any = true; }
    return any ? c : null;
  }

  function hpCond(of, h) {
    var one = { of: of, op: BATTLE_OPS[h.op] };
    if (h.vs) { one.vs = h.vs; }
    else { one.v = h.value; }
    if (h.unit === 'percent') { one.pct = true; }
    return one;
  }

  function head(e, mid) {
    var s = new Segs();
    s.add(whenSegs(e));
    if (e['if']) { s.text(IF[e['if']]); }
    if (e.delay) { s.text(DELAY[e.delay]); }
    return s.add(mid);
  }

  var BATTLE_TO = { target: 'target', enemy: 'target', self: 'self', allAllies: 'allies', ally: 'allies' };
  var BATTLE_OPS = { lte: '<=', gte: '>=', lt: '<', gt: '>' };

  function battleTo(e) {
    return BATTLE_TO[e.target || 'target'] || 'target';
  }

  function amountKey(id) {
    var def = STATUS[String(id).split('@')[0]];
    return def && def.type === 'val' ? 'v' : 'p';
  }

  var TYPES = {
    grant: {
      required: ['items|status'],
      statuses: function (e) { return items(e).map(function (i) { return i.status; }); },
      grants: function (e) {
        return items(e).map(function (i) {
          var g = { status: i.status, to: battleTo(e) };
          if (i.power !== undefined) { g[amountKey(i.status)] = i.power; }
          if (i.count !== undefined) { g.c = i.count; }
          if (e.delay === 'nextTurn') { g.next = true; }
          return g;
        });
      },
      render: function (e) {
        var s = new Segs();
        if (e.target && e.target !== 'target' && e.target !== 'enemy') { s.text(TARGETS[e.target] + 'に'); }
        items(e).forEach(function (i, n) {
          if (n) { s.text('と'); }
          var amount = '';
          if (i.power !== undefined) { amount += String(i.power); }
          if (i.count !== undefined) { amount += i.power !== undefined ? '(回数' + i.count + ')' : '回数' + i.count; }
          s.status(i.status).text(amount);
        });
        return head(e, s.text('を付与'));
      }
    },
    gain: {
      required: ['status', 'count'],
      statuses: function (e) { return [e.status]; },
      grants: function (e) {
        return [{ status: e.status, c: e.count, to: battleTo(e) }];
      },
      render: function (e) {
        var s = new Segs();
        if (e.target && e.target !== 'target' && e.target !== 'enemy') { s.text(TARGETS[e.target] + 'の'); }
        return head(e, s.status(e.status).text('回数が' + e.count + '増加'));
      }
    },
    dispel: {
      required: ['target', 'count'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ dispel: { count: e.count, kind: e.kind || 'debuff' }, to: battleTo(e) }];
      },
      render: function (e) {
        var s = new Segs();
        s.text(TARGETS[e.target] + 'の解除可能デバフを' + e.count + '種解除');
        return head(e, s);
      }
    },
    burst: {
      required: [],
      statuses: function () { return ['tremorBurst']; },
      grants: function (e) {
        return [{ burst: true, to: battleTo(e) }];
      },
      render: function (e) {
        return head(e, new Segs().status('tremorBurst'));
      }
    },
    discard: {
      required: [],
      statuses: function () { return ['discard']; },
      grants: function () {
        return [{ discard: true, to: 'self' }];
      },
      render: function (e) {
        return head(e, new Segs().status('discard'));
      }
    },
    convert: {
      required: ['vibration'],
      statuses: function () { return ['amplitudeConversion']; },
      grants: function (e) {
        return [{ convert: e.vibration, to: battleTo(e) }];
      },
      render: function (e) {
        var s = new Segs();
        if (e.target && e.target !== 'target' && e.target !== 'enemy') { s.text(TARGETS[e.target] + 'の振動を'); }
        return head(e, s.text((VIB_LABEL[e.vibration] || e.vibration) + 'へ').status('amplitudeConversion'));
      }
    },
    takenBonus: {
      required: ['percent'],
      statuses: function () { return []; },
      grants: function (e) {
        var g = { takenPct: e.percent, to: e.scope === 'allies' ? 'allies' : 'self' };
        if (e.skillKind) { g.takenKind = e.skillKind; }
        return [g];
      },
      render: function (e) {
        var s = new Segs();
        if (e.scope === 'allies') { s.text('味方全員の、'); }
        if (e.skillKind === 'attack') { s.text('攻撃スキルによる'); }
        return head(e, s.text('被ダメージ量 ' + (e.percent >= 0 ? '+' : '') + e.percent + '%'));
      }
    },
    critBonus: {
      required: ['percent'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ critPct: e.percent, to: e.scope === 'allies' ? 'allies' : 'self' }];
      },
      render: function (e) {
        return head(e, new Segs().text((e.scope === 'allies' ? '全員の、' : '') + 'クリティカルダメージ量 ' + (e.percent >= 0 ? '+' : '') + e.percent + '%'));
      }
    },
    breathKeep: {
      required: ['percent'],
      statuses: function () { return ['breath']; },
      grants: function (e) {
        return [{ breathKeep: e.percent, to: 'self' }];
      },
      render: function (e) {
        return head(e, new Segs().text('クリティカル的中時、' + e.percent + '%の確率で').status('breath').text('回数を消耗しない'));
      }
    },
    resGain: {
      required: ['kinds'],
      statuses: function () { return []; },
      grants: function (e) {
        var g = { resGain: { kinds: e.kinds, each: e.each || 1 }, to: 'self' };
        if (e.needFullReso) { g.needFullReso = true; }
        return [g];
      },
      render: function (e) {
        return head(e, new Segs().text('ランダムなE.G.O資源' + (e.kinds > 1 ? e.kinds + '種を' + (e.each || 1) + 'つずつ' : 'を' + (e.each || 1) + 'つ') + '獲得'));
      }
    },
    resoGift: {
      required: ['min', 'count', 'status', 'power'],
      statuses: function (e) { return [e.status]; },
      grants: function (e) {
        return [{ resoGift: { min: e.min, n: e.count, status: e.status, power: e.power, fullExtra: e.fullExtra || 0 }, to: 'self' }];
      },
      render: function (e) {
        var s = new Segs().text('最大共鳴数が' + e.min + '以上なら、ランダムな味方' + e.count + '名が次ターンに').status(e.status).text(e.power + 'を得る');
        return head(e, s);
      }
    },
    finalCoinDmg: {
      required: ['percent'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ dmgPct: e.percent, to: 'self', scope: 'finalCoin' }];
      },
      render: function (e) {
        return head(e, new Segs().text('最終コインのダメージ量 ' + (e.percent >= 0 ? '+' : '') + e.percent + '%'));
      }
    },
    dmgPerCoin: {
      required: ['percentPerCoin'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ perCoinLive: e.percentPerCoin, to: e.scope === 'allies' ? 'allies' : 'self', scope: 'round' }];
      },
      render: function (e) {
        var s = new Segs();
        if (e.scope === 'allies') { s.text('全員の、'); }
        return head(e, s.text('ダメージ量を +(スキルのコイン枚数×' + e.percentPerCoin + ')%'));
      }
    },
    dmgBonus: {
      required: ['percent'],
      statuses: function () { return []; },
      grants: function (e) {
        var win = e.timing === 'matchWin';
        var g = { dmgPct: e.percent, to: e.scope === 'allies' ? 'allies' : 'self', scope: win ? 'skill' : 'round' };
        if (e.when && e.when.targetSp === 'lowerThanSelf') { g.dmgIf = { sp: { of: 'target', vs: 'self', op: '<' } }; }
        if (e.ifTargetHp) { g.dmgIf = { hp: hpCond('target', e.ifTargetHp) }; }
        if (e.ifTargetWeak) { g.weakOnly = true; }
        if (e.ifSpentStatus) { g.dmgIf = { spent: { status: e.ifSpentStatus, op: '>=', v: 1 } }; }
        return [g];
      },
      render: function (e) {
        var s = new Segs();
        if (e.scope === 'allies') { s.text('味方全員が、'); }
        if (e.when && e.when.targetSp === 'lowerThanSelf') { s.text('自分より精神力が低い敵を攻撃時に'); }
        if (e.ifTargetWeak) { s.text('対象を弱点・脆弱属性で攻撃時、'); }
        if (e.ifTargetHp && e.ifTargetHp.vs === 'self') { s.text('対象が自分より現体力が高ければ、'); }
        else if (e.ifTargetHp) { s.text('対象の体力が' + e.ifTargetHp.value + '%' + (e.ifTargetHp.op === 'gte' ? '以上' : e.ifTargetHp.op === 'lt' ? '未満' : '') + 'のとき、'); }
        return head(e, s.text('ダメージ量' + (e.percent >= 0 ? '+' : '') + e.percent + '%'));
      }
    },
    matchPowerBonus: {
      required: ['value'],
      statuses: function () { return []; },
      grants: function (e) {
        var g = { matchPower: e.value, to: 'self' };
        if (e.winProbMax !== undefined) { g.winProbMax = e.winProbMax; }
        return [g];
      },
      render: function (e) {
        var s = new Segs();
        if (e.winProbMax !== undefined) { s.text('マッチの勝率が' + e.winProbMax + '%以下のとき、'); }
        return head(e, s.text('マッチ威力 ' + (e.value >= 0 ? '+' : '') + e.value));
      }
    },
    spend: {
      required: ['status', 'max'],
      statuses: function (e) { return [e.status]; },
      grants: function (e) {
        var list = [{ spend: { status: e.status, max: e.max }, to: 'self' }];
        if (e.dmgPercent) {
          list.push({ dmgPctPerSpent: { per: 1, pct: e.dmgPercent, status: e.status }, to: 'self', scope: 'skill' });
        }
        return list;
      },
      render: function (e) {
        return head(e, new Segs().status(e.status).text('回数を最大' + e.max + '消耗'));
      }
    },
    spentCoin: {
      required: ['status', 'per', 'amount'],
      statuses: function (e) { return [e.status]; },
      grants: function (e) {
        return [{ coinPowerPerSpent: { per: e.per, amount: e.amount, status: e.status }, to: 'self', scope: 'skill', when: 'use' }];
      },
      render: function (e) {
        return head(e, new Segs().text('消耗した').status(e.status).text('回数' + e.per + 'につき、全てのコイン威力+' + e.amount));
      }
    },
    spendReward: {
      required: ['status', 'every', 'reward'],
      statuses: function (e) { return [e.status, e.reward && e.reward.status]; },
      grants: function (e) {
        var g = { status: e.reward.status };
        g[amountKey(e.reward.status)] = e.reward.power;
        return [{ spendReward: { status: e.status, every: e.every, give: g }, to: 'self', scope: 'battle' }];
      },
      render: function (e) {
        return head(e, new Segs().text('戦闘中、累計で自分の').status(e.status).text('回数を' + e.every + '消費する度に').status(e.reward.status).text(e.reward.power + 'を得る'));
      }
    },
    hpLoss: {
      required: ['percent'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ hpLossPct: e.percent, to: 'self' }];
      },
      render: function (e) {
        return head(e, new Segs().text('体力が' + e.percent + '%減少'));
      }
    },
    coinPower: {
      required: ['amount'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ coinPower: e.amount, to: 'self' }];
      },
      render: function (e) {
        return head(e, new Segs().text('コイン威力 ' + (e.amount >= 0 ? '+' : '') + e.amount));
      }
    },
    dmgPerPower: {
      required: ['status', 'percentPer'],
      statuses: function (e) { return [e.status]; },
      grants: function (e) {
        var g = { perPower: { status: e.status, pct: e.percentPer, max: e.max }, to: 'self' };
        if (e.basicOnly) { g.basicOnly = true; }
        if (e.ifSpentStatus) { g.dmgIf = { spent: { status: e.ifSpentStatus, op: '>=', v: 1 } }; }
        return [g];
      },
      render: function (e) {
        var s = new Segs();
        if (e.basicOnly) { s.text('基本攻撃スキルの'); }
        s.text('ダメージ量が(').status(e.status).text('威力×' + e.percentPer + ')%だけ増加');
        if (e.max !== undefined) { s.text(' (最大' + e.max + '%)'); }
        return head(e, s);
      }
    },
    matchBonus: {
      required: ['percentPer', 'max'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ perMatch: e.percentPer, max: e.max, to: 'self', scope: 'skill', when: 'matchWin' }];
      },
      render: function (e) {
        return head(e, new Segs().text('マッチ回数により自分の与ダメージ最大+' + e.max + '%(マッチ毎に+' + e.percentPer + '%)'));
      }
    },
    hpHeal: {
      required: ['amount|percent'],
      statuses: function () { return []; },
      grants: function (e) {
        var g = e.target === 'self' ? { to: 'self' } : { to: 'allies', pick: 'lowestHp' };
        if (e.percent !== undefined) { g.healPct = e.percent; } else { g.heal = e.amount; }
        if (e.count !== undefined) { g.n = e.count; }
        return [g];
      },
      render: function (e) {
        var who = e.target === 'self' ? '自分' : '現在の体力が最も低い味方' + (e.count !== undefined ? e.count : 1) + '名';
        var val = e.percent !== undefined ? '体力最大値の' + e.percent + '%' : String(e.amount);
        return head(e, new Segs().text(who + 'の体力を、' + val + 'だけ回復'));
      }
    },
    spHealLowest: {
      required: ['count', 'amount|perFullReso'],
      statuses: function () { return []; },
      grants: function (e) {
        var g = { to: 'allies', pick: 'lowestSp', n: e.count, skipPanic: true };
        if (e.perFullReso !== undefined) { g.spPerChain = e.perFullReso; g.needFullReso = true; } else { g.sp = e.amount; }
        return [g];
      },
      render: function (e) {
        var who = '現在の精神力が最も低い味方' + (e.count > 1 ? e.count + '名' : '');
        var val = e.perFullReso !== undefined ? '(自分の完全共鳴数×' + e.perFullReso + ')' : String(e.amount);
        return head(e, new Segs().text(who + 'の精神力を' + val + 'だけ回復(パニック状態の味方を除く)'));
      }
    },
    advanceThreshold: {
      required: ['amount', 'skillType'],
      statuses: function () { return []; },
      grants: function (e) {
        return [{ thresholdAdvance: e.amount, to: 'target', when: 'hit', 'if': { skillType: e.skillType } }];
      },
      render: function (e) {
        return head(e, new Segs().text((PHYS[e.skillType] || e.skillType) + '属性スキルで攻撃的中時、攻撃対象の混乱区間を' + e.amount + '前進'));
      }
    },
    spHeal: {
      required: ['amount'],
      statuses: function () { return []; },
      grants: function (e) {
        var g = { sp: e.amount, to: 'self' };
        if (e.when && e.when.self === 'noDebuff') { g['if'] = { noDebuff: 'self' }; }
        return [g];
      },
      render: function (e) {
        var s = new Segs();
        if (e.when && e.when.self === 'noDebuff') { s.text('自分にデバフが無い場合に'); }
        return head(e, s.text('精神力を' + e.amount + '回復'));
      }
    }
  };

  function condLabel(e) {
    var c = e.cond || {};
    var who = c.of === 'self' ? '自分の' : '';
    var what = e.timing === 'hpCond' ? '体力' : '精神力';
    return who + what + 'が' + c.value + (c.unit === 'percent' ? '%' : '') + OPS[c.op] + 'の時';
  }

  function timingLabel(e) {
    var t = TIMINGS[e.timing];
    if (!t) { return e.timing || ''; }
    return t.cond ? condLabel(e) : t.label;
  }

  function timingColor(e) {
    var t = TIMINGS[e.timing];
    return t && t.color ? t.color : TIMING_COLOR;
  }

  function render(e) {
    var type = TYPES[e.type];
    var segs;
    if (e.text !== undefined) {
      segs = new Segs();
      String(e.text).split(/(\{[A-Za-z0-9_@]+\})/).forEach(function (part) {
        var m = /^\{([A-Za-z0-9_@]+)\}$/.exec(part);
        if (m) { segs.status(m[1]); } else { segs.text(part); }
      });
    } else {
      segs = type ? type.render(e) : new Segs().text('(未実装: ' + e.type + ')');
    }
    (e.then || []).forEach(function (t) {
      segs.text('。').add(render(t).segs);
    });
    return {
      coin: e.coin,
      timing: e.timing && e.timingLabel !== false ? timingLabel(e) : null,
      timingColor: e.timing && e.timingLabel !== false ? timingColor(e) : null,
      segs: segs
    };
  }

  function toPlain(r) {
    return (r.timing ? '[' + r.timing + '] ' : '') + r.segs.list.map(function (g) {
      return g.status ? statusInfo(g.status).label : g.text;
    }).join('');
  }

  function sortByTiming(effects) {
    return effects.map(function (e, i) { return { e: e, i: i }; }).sort(function (a, b) {
      var d = TIMING_ORDER.indexOf(a.e.timing) - TIMING_ORDER.indexOf(b.e.timing);
      return d || a.i - b.i;
    }).map(function (x) { return x.e; });
  }


  function toGrants(effects, opts) {
    opts = opts || {};
    var out = [];
    (effects || []).forEach(function (e) {
      var t = e.timing ? TIMINGS[e.timing] : null;
      var type = TYPES[e.type];
      if (!type || !type.grants) {
        throw new Error('戦闘用の変換がない効果種類です: ' + e.type);
      }
      var base = {};
      var when = t ? t.when : opts.defaultWhen;
      if (when) { base.when = when; }
      if (t && t.side) { base.side = t.side; }
      if (t && t.crit) { base.crit = true; }
      if (e.coin !== undefined) { base.coin = e.coin; }
      var cond = null;
      if (t && t.cond) {
        var c = e.cond;
        var key = e.timing === 'hpCond' ? 'hp' : 'sp';
        var one = { of: c.of || 'target', op: BATTLE_OPS[c.op], v: c.value };
        if (c.unit === 'percent') { one.pct = true; }
        cond = {};
        cond[key] = one;
        if (e.checkAt === 'afterDamage') { cond.check = 'after'; }
      }
      var list = type.grants(e);
      var follow = [];
      (e.then || []).forEach(function (x) {
        var sub = {};
        Object.keys(x).forEach(function (k) { sub[k] = x[k]; });
        sub.coin = e.coin;
        sub.timing = e.timing;
        sub.cond = e.cond;
        sub.checkAt = e.checkAt;
        follow = follow.concat(toGrants([sub], opts).map(function (g) {
          if (x['if'] === 'dispelled') { g.ifDispelled = true; }
          return g;
        }));
      });
      var wc = whenCond(e);
      list.forEach(function (g) {
        Object.keys(base).forEach(function (k) { if (g[k] === undefined) { g[k] = base[k]; } });
        if (wc) {
          var m2 = {};
          Object.keys(g['if'] || {}).forEach(function (k) { m2[k] = g['if'][k]; });
          Object.keys(wc).forEach(function (k) { m2[k] = wc[k]; });
          g['if'] = m2;
        }
        if (cond) {
          var merged = {};
          Object.keys(cond).forEach(function (k) { merged[k] = cond[k]; });
          Object.keys(g['if'] || {}).forEach(function (k) { merged[k] = g['if'][k]; });
          g['if'] = merged;
        }
        if (e['if'] === 'dispelled') { g.ifDispelled = true; }
        if (e.once && g.once === undefined) { g.once = true; }
          if (e.limit !== undefined && g.limit === undefined) { g.limit = e.limit; }
        out.push(g);
      });
      out = out.concat(follow);
    });
    return out;
  }

  var ROMAN_NUM = ['', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'];

  function skillText(skill) {
    var max = skill.base + skill.coin * skill.coins;
    var lines = [skill.base + '+' + skill.coin + '×' + skill.coins + '(最大' + max + ')'];
    sortByTiming(skill.effects || []).forEach(function (e) {
      lines.push((e.coin ? ROMAN_NUM[e.coin] : '') + toPlain(render(e)));
    });
    return lines.join('\n');
  }

  function passiveText(effects) {
    return (effects || []).filter(function (e) { return !e.hidden; }).map(function (e) {
      var r = render(e);
      return (e.timing && r.timing ? r.timing + '、' : '') + toPlain({ timing: null, segs: r.segs });
    }).join('\n');
  }

  function has(e, key) {
    return key.split('|').some(function (k) { return e[k] !== undefined && e[k] !== null; });
  }

  function validate(e, ctx) {
    var errors = [];
    var where = (ctx && ctx.where) || '';
    var err = function (m) { errors.push(where + ': ' + m); };
    var type = TYPES[e.type];
    if (e.text === undefined && !type) {
      err('未実装の効果種類 "' + e.type + '"');
      return errors;
    }
    if (type) {
      type.required.forEach(function (k) { if (!has(e, k)) { err('"' + e.type + '" に必須項目 ' + k + ' がありません'); } });
      if (e.type === 'grant') {
        items(e).forEach(function (i) { if (i.power === undefined && i.count === undefined) { err('付与する威力(power)か回数(count)がありません'); } });
      }
      if (e.type === 'convert' && e.vibration !== undefined && !VIB_LABEL[e.vibration]) { err('未登録の振動の種類 "' + e.vibration + '"'); }
      type.statuses(e).forEach(function (id) {
        if (!id) { err('状態異常が指定されていません'); } else if (!statusInfo(id).known) { err('未登録の状態異常 "' + id + '"'); }
      });
    }
    var t = e.timing ? TIMINGS[e.timing] : null;
    if (e.timing && !t) { err('未登録のタイミング "' + e.timing + '"'); }
    if (t) {
      if (t.coin && !ctx.allowCoin) { err('コイン用のタイミング "' + e.timing + '" がコイン効果以外に使われています'); }
      if (t.coin && e.coin === undefined) { err('タイミング "' + e.timing + '" には coin が必要です'); }
      if (t.cond) {
        var c = e.cond;
        if (!c || c.value === undefined || !OPS[c.op] || (c.unit !== 'percent' && c.unit !== 'value')) { err('"' + e.timing + '" の cond(op/value/unit)が不正です'); }
        if (t.checkAt && CHECK_AT.indexOf(e.checkAt) < 0) { err('"' + e.timing + '" には checkAt(beforeDamage / afterDamage)が必要です'); }
      }
    }
    if (e.coin !== undefined && ctx && ctx.coins && (e.coin < 1 || e.coin > ctx.coins)) { err('coin ' + e.coin + ' がコイン枚数(' + ctx.coins + ')を超えています'); }
    if (e.ifStatus && (!statusInfo(e.ifStatus.status).known || !CMP_TEXT[e.ifStatus.op] || e.ifStatus.value === undefined)) { err('ifStatus(status/op/value)が不正です'); }
    if (e.ifSpent && (!CMP_TEXT[e.ifSpent.op] || e.ifSpent.value === undefined)) { err('ifSpent(op/value)が不正です'); }
    if (e.target && !TARGETS[e.target]) { err('未登録の target "' + e.target + '"'); }
    if (e['if'] && !IF[e['if']]) { err('未登録の if "' + e['if'] + '"'); }
    if (e.delay && !DELAY[e.delay]) { err('未登録の delay "' + e.delay + '"'); }
    (e.then || []).forEach(function (x, i) {
      errors = errors.concat(validate(x, { where: where + ' > then[' + i + ']', allowCoin: ctx && ctx.allowCoin, coins: 0 }));
    });
    return errors;
  }

  return {
    SINS: SINS,
    SIN_BY_ID: SIN_BY_ID,
    PHYS: PHYS,
    STATUS: STATUS,
    KIND_COLOR: KIND_COLOR,
    TIMINGS: TIMINGS,
    TIMING_ORDER: TIMING_ORDER,
    TYPES: TYPES,
    statusInfo: statusInfo,
    render: render,
    toPlain: toPlain,
    sortByTiming: sortByTiming,
    validate: validate,
    toGrants: toGrants,
    skillText: skillText,
    passiveText: passiveText
  };
}));

/**
 * 扫雷逻辑层测试 —— 零依赖,直接:node test/minesweeper.test.js
 */
'use strict';

const m = require('../source/games/minesweeper/minesweeper.js');
const { HIDDEN, OPEN, FLAG } = m;

let failed = 0;

function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(
    (ok ? 'PASS ' : 'FAIL ') + name +
    (ok ? '' : '\n     got  ' + JSON.stringify(got) + '\n     want ' + JSON.stringify(want))
  );
}

/** 可复现的伪随机源 */
function seeded(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 用文本画棋盘:'*' 为雷,其余为空:'*..' / '...' */
function craft(rowsText) {
  const rows = rowsText.split('/').map((r) => r.trim());
  const game = m.createGame(rows.length, rows[0].length, 0);
  let mines = 0;
  rows.forEach((line, r) => {
    [...line].forEach((ch, c) => {
      if (ch === '*') {
        game.mine[m.at(game, r, c)] = 1;
        mines++;
      }
    });
  });
  game.mines = mines;
  m.computeAdj(game);
  return game;
}

function mineCount(game) {
  return game.mine.reduce((a, v) => a + v, 0);
}

/* ---------- 建局 ---------- */
const g0 = m.createGame(9, 9, 10);
eq('尺寸正确', [g0.rows, g0.cols, g0.mines, g0.mine.length], [9, 9, 10, 81]);
eq('初始未布雷', [mineCount(g0), g0.placed], [0, false]);
eq('初始全部隐藏', [...new Set(g0.state)], [HIDDEN]);
eq('三档难度雷数', [
  m.DIFFICULTIES.beginner.mines,
  m.DIFFICULTIES.intermediate.mines,
  m.DIFFICULTIES.expert.mines
], [10, 40, 99]);

/* ---------- 布雷 ---------- */
const g1 = m.createGame(9, 9, 10);
const safe = m.at(g1, 4, 4);
m.placeMines(g1, safe, seeded(1));
eq('雷数恰好等于设置', mineCount(g1), 10);
eq('首点安全', g1.mine[safe], 0);
eq('首点 3x3 邻域无雷', m.neighbors(g1, safe).filter((i) => g1.mine[i]).length, 0);
eq('布雷标记 placed', g1.placed, true);

// 邻数自检:与朴素实现对比
function naiveAdj(game, i) {
  const p = m.pos(game, i);
  let n = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = p.r + dr;
      const c = p.c + dc;
      if (r < 0 || r >= game.rows || c < 0 || c >= game.cols) continue;
      n += game.mine[r * game.cols + c];
    }
  }
  return n;
}
const adjOk = [...Array(81).keys()].every((i) => g1.adj[i] === naiveAdj(g1, i));
eq('邻数全部正确', adjOk, true);
eq('邻数范围 0..8', adjOk && Math.max(...g1.adj) <= 8, true);

// 确定性
const ga = m.createGame(9, 9, 10);
const gb = m.createGame(9, 9, 10);
m.placeMines(ga, 0, seeded(7));
m.placeMines(gb, 0, seeded(7));
eq('同一随机源布局一致', [...ga.mine], [...gb.mine]);

// 雷太多放不下时退化:1x2 且 1 雷
const tiny = m.createGame(1, 2, 1);
m.placeMines(tiny, 0, () => 0);
eq('空间不足时仍不漏首点', tiny.mine[0], 0);
eq('空间不足时雷数正确', mineCount(tiny), 1);

/* ---------- 首点永不踩雷(随机 300 次) ---------- */
let firstClickBoom = 0;
for (let s = 1; s <= 300; s++) {
  const g = m.createGame(9, 9, 10);
  const r = Math.floor(s / 9) % 9;
  const c = s % 9;
  const res = m.reveal(g, r, c);
  if (res.exploded) firstClickBoom++;
}
eq('300 次首点均未踩雷', firstClickBoom, 0);

/* ---------- 翻开与洪水填充 ---------- */
const empty = craft('.../.../...');
eq('无雷盘首点展开全盘', (() => {
  const res = m.reveal(empty, 0, 0);
  return [res.changed, empty.revealed, empty.won];
})(), [true, 9, true]);

const cross = craft('.*./.../...');
const cr = m.reveal(cross, 0, 0); // (0,0) 邻雷数 1,不展开
eq('带头格子只开一格', [cr.changed, cross.revealed], [true, 1]);
eq('数字格记录邻数', cross.adj[m.at(cross, 0, 0)], 1);
eq('重复翻开无变化', m.reveal(cross, 0, 0).changed, false);

const flat = craft('...../*****/...../...../.....');
const fr = m.reveal(flat, 4, 0);
eq('洪水填充:展开雷墙下方整片', [fr.changed, flat.revealed, flat.won], [true, 15, false]);
eq('洪水填充不跨过数字格', flat.state.slice(0, 5).every((s) => s === HIDDEN), true);
const flat2 = craft('...../...../..*../...../.....');
eq('0 区格子的邻数为 0', (() => { const g = flat2; return g.adj[m.at(g, 0, 0)]; })(), 0);
eq('越界坐标不改变任何东西', (() => {
  const g = craft('.../.../...');
  const before = [...g.state].join('');
  const r = [m.reveal(g, -1, 0).changed, m.reveal(g, 3, 0).changed, m.reveal(g, 0, 3).changed, m.toggleFlag(g, 9, 9), m.chord(g, -1, -1)];
  return [r, [...g.state].join('') === before];
})(), [[false, false, false, false, false], true]);
eq('洪水填充不会翻开雷', flat.mine.filter((v, i) => v && flat.state[i] === OPEN).length, 0);
const boom = craft('*../.../...');
const br = m.reveal(boom, 0, 0);
eq('踩雷结束游戏', [br.exploded, boom.over, boom.won, boom.exploded === m.at(boom, 0, 0)], [true, true, false, true]);
eq('踩雷后不能再翻', m.reveal(boom, 1, 0).changed, false);

/* ---------- 插旗 ---------- */
const gf = craft('.../.../...');
eq('插旗成功', m.toggleFlag(gf, 0, 0), true);
eq('插旗后状态', [gf.state[0], gf.flags], [FLAG, 1]);
eq('再次插旗取消', [m.toggleFlag(gf, 0, 0), gf.state[0], gf.flags], [true, HIDDEN, 0]);
eq('翻开的格子不能插旗', (() => {
  const g = craft('.../.../...');
  m.reveal(g, 0, 0);
  return m.toggleFlag(g, 0, 0);
})(), false);
eq('插旗的格子不会被翻开', (() => {
  const g = craft('*../.../...');
  m.toggleFlag(g, 0, 0);
  return m.reveal(g, 0, 0).changed;
})(), false);
eq('剩余雷数随旗变化', (() => {
  const g = m.createGame(9, 9, 10);
  m.toggleFlag(g, 0, 0);
  m.toggleFlag(g, 0, 1);
  return m.remainingMines(g);
})(), 8);

/* ---------- 快速展开(chord) ---------- */
const ch = craft('*../.../...');
m.reveal(ch, 0, 1); // 数字 1
eq('旗数不对时不展开', (() => {
  const before = ch.revealed;
  return [m.chord(ch, 0, 1), ch.revealed === before];
})(), [false, true]);
m.toggleFlag(ch, 0, 0);
eq('旗数正确时展开邻格', (() => {
  const changed = m.chord(ch, 0, 1);
  return [changed, ch.state[m.at(ch, 1, 0)], ch.state[m.at(ch, 1, 1)]];
})(), [true, OPEN, OPEN]);
eq('chord 对未翻开格子无效', (() => {
  const g = craft('.../.../...');
  m.reveal(g, 0, 0);
  return m.chord(g, 2, 2);
})(), false);

/* ---------- 胜负判定 ---------- */
const w = craft('*../.../...');
m.toggleFlag(w, 0, 0);
[ [0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2] ].forEach(([r, c]) => {
  if (!w.over) m.reveal(w, r, c);
});
eq('翻开全部非雷格即胜利', [w.won, w.over], [true, true]);
eq('胜利后不能再操作', [m.reveal(w, 0, 0).changed, m.toggleFlag(w, 0, 0)], [false, false]);

/* ---------- 整局模拟:随机点 200 局面,不崩不越界 ---------- */
let crashed = 0;
for (let s = 1; s <= 200; s++) {
  try {
    const g = m.createGame(9, 9, 10);
    const rnd = seeded(s * 31);
    for (let step = 0; step < 60 && !g.over; step++) {
      const i = Math.floor(rnd() * 81);
      const p = m.pos(g, i);
      if (rnd() < 0.2) m.toggleFlag(g, p.r, p.c);
      else if (!m.reveal(g, p.r, p.c)) m.chord(g, p.r, p.c);
    }
    const total = g.revealed + g.flags;
    if (total > 81) crashed++;
    if (g.won && g.revealed !== 81 - 10) crashed++;
  } catch (e) {
    console.log('     异常:' + e.message);
    crashed++;
  }
}
eq('200 局随机操作无异常/无越界', crashed, 0);

console.log(failed ? '\n' + failed + ' 个用例失败' : '\n全部通过');
process.exit(failed ? 1 : 0);

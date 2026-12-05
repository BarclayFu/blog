/**
 * 2048 逻辑层测试 —— 零依赖,直接:node test/2048.test.js
 */
'use strict';

const g = require('../source/games/2048/2048.js');

let failed = 0;

function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(
    (ok ? 'PASS ' : 'FAIL ') + name +
    (ok ? '' : '\n     got  ' + JSON.stringify(got) + '\n     want ' + JSON.stringify(want))
  );
}

/** B('2,2,0,0; 0,0,0,0; ...') -> 4x4 数字棋盘 */
function B(str) {
  return str.split(';').map((row) => row.split(',').map((v) => parseInt(v.trim(), 10)));
}

/* ---------- slideRow ---------- */
eq('slideRow 左推合并', g.slideRow([2, 2, 0, 0]), { row: [4, 0, 0, 0], gained: 4, merges: [0] });
eq('slideRow 成对合并 2,2,2,2', g.slideRow([2, 2, 2, 2]), { row: [4, 4, 0, 0], gained: 8, merges: [0, 1] });
eq('slideRow 4,4,8 只合一次', g.slideRow([4, 4, 8, 0]), { row: [8, 8, 0, 0], gained: 8, merges: [0] });
eq('slideRow 中间空格', g.slideRow([0, 2, 0, 2]), { row: [4, 0, 0, 0], gained: 4, merges: [0] });
eq('slideRow 无变化', g.slideRow([2, 4, 8, 16]), { row: [2, 4, 8, 16], gained: 0, merges: [] });

/* ---------- move 四方向 ---------- */
const horiz = B('2,2,0,0; 0,0,0,0; 0,0,0,0; 0,0,0,0');
eq('move left', g.move(horiz, 'left').board, B('4,0,0,0; 0,0,0,0; 0,0,0,0; 0,0,0,0'));
eq('move right', g.move(horiz, 'right').board, B('0,0,0,4; 0,0,0,0; 0,0,0,0; 0,0,0,0'));
eq('move up 不横向合并', g.move(horiz, 'up').board, horiz);
eq('move down 不横向合并', g.move(horiz, 'down').board, B('0,0,0,0; 0,0,0,0; 0,0,0,0; 2,2,0,0'));

const vert = B('2,0,0,0; 2,0,0,0; 0,0,0,0; 0,0,0,0');
eq('move up 纵向合并', g.move(vert, 'up').board, B('4,0,0,0; 0,0,0,0; 0,0,0,0; 0,0,0,0'));
eq('move down 纵向合并', g.move(vert, 'down').board, B('0,0,0,0; 0,0,0,0; 0,0,0,0; 4,0,0,0'));

eq('moved=false 贴边无变化', g.move(B('4,0,0,0; 0,0,0,0; 0,0,0,0; 0,0,0,0'), 'left').moved, false);
eq('moved=true 可以移动', g.move(B('4,0,0,0; 0,0,0,0; 0,0,0,0; 0,0,0,0'), 'right').moved, true);

/* ---------- 合并位置(用于动画) ---------- */
eq('merges 坐标 right', g.move(horiz, 'right').merges, [{ r: 0, c: 3 }]);
eq('merges 坐标 down', g.move(vert, 'down').merges, [{ r: 3, c: 0 }]);
eq('merges 坐标 left 多行', g.move(B('2,2,0,0; 4,4,0,0; 8,8,0,0; 0,0,0,0'), 'left').merges,
  [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 2, c: 0 }]);

/* ---------- 计分 ---------- */
const scored = g.move(B('2,2,0,0; 4,4,0,0; 8,8,0,0; 0,0,0,0'), 'left');
eq('多行得分累加', scored.gained, 4 + 8 + 16);
eq('多行合并结果', scored.board, B('4,0,0,0; 8,0,0,0; 16,0,0,0; 0,0,0,0'));
eq('一步合两块得分', g.move(B('2,2,2,2; 0,0,0,0; 0,0,0,0; 0,0,0,0'), 'left').gained, 8);

/* ---------- canMove / 终局 ---------- */
eq('canMove 空盘', g.canMove(g.createBoard()), true);
eq('canMove 有空格', g.canMove(B('2,4,6,8; 4,2,4,2; 2,4,2,4; 4,2,4,0')), true);
eq('canMove 满盘无相邻相同', g.canMove(B('2,4,2,4; 4,2,4,2; 2,4,2,4; 4,2,4,2')), false);
eq('canMove 满盘横向可合', g.canMove(B('2,2,4,8; 4,2,4,2; 2,4,2,4; 4,2,4,2')), true);
eq('canMove 满盘纵向可合', g.canMove(B('2,4,8,16; 2,8,16,32; 4,16,32,64; 8,32,64,128')), true);

/* ---------- spawn ---------- */
const empty = g.createBoard();
eq('spawn 落在首个空格', g.spawn(empty, () => 0), { r: 0, c: 0, value: 2 });
eq('spawn 写入棋盘', empty[0][0], 2);
eq('spawn 10% 出 4', g.spawn(g.createBoard(), () => 0.95).value, 4);
eq('spawn 满盘返回 null', g.spawn(B('2,4,2,4; 4,2,4,2; 2,4,2,4; 4,2,4,2')), null);

/* ---------- 其它 ---------- */
eq('maxTile', g.maxTile(B('2,4,0,0; 0,2048,0,0; 0,0,0,0; 0,0,0,0')), 2048);
eq('emptyCells 数量', g.emptyCells(B('2,0,0,0; 0,0,0,0; 0,0,0,0; 0,0,0,0')).length, 15);

/* ---------- 随机走 500 步不崩、不越界 ---------- */
const dirs = ['left', 'right', 'up', 'down'];
let board = g.createBoard();
g.spawn(board);
g.spawn(board);
for (let i = 0; i < 500; i++) {
  const res = g.move(board, dirs[i % 4]);
  if (res.moved) {
    board = res.board;
    g.spawn(board);
  }
  if (!g.canMove(board)) { board = g.createBoard(); g.spawn(board); }
}
eq('随机 500 步后棋盘仍是 4x4', board.length === 4 && board.every((r) => r.length === 4), true);
eq('随机 500 步后数值都是 2 的幂', board.every((r) => r.every((v) => v === 0 || (v & (v - 1)) === 0)), true);

console.log(failed ? '\n' + failed + ' 个用例失败' : '\n全部通过');
process.exit(failed ? 1 : 0);

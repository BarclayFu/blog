/*!
 * 2048 —— 纯前端实现,无第三方依赖
 * 逻辑层为纯函数,可在 node 里直接 require 做单元测试
 */
(function (global) {
  'use strict';

  var SIZE = 4;
  var BEST_KEY = 'sizhe-blog:2048:best';
  var WIN_VALUE = 2048;
  var SWIPE_MIN = 24;

  /* ==================== 逻辑层(纯函数) ==================== */

  function createBoard() {
    var board = [];
    for (var r = 0; r < SIZE; r++) {
      var row = [];
      for (var c = 0; c < SIZE; c++) row.push(0);
      board.push(row);
    }
    return board;
  }

  /**
   * 把一行数字朝索引 0 的方向压实并合并
   * @returns {{row: number[], gained: number, merges: number[]}}
   *   merges 为合并产生的方块在输出行中的索引
   */
  function slideRow(row) {
    var vals = row.filter(function (v) { return v > 0; });
    var out = [];
    var merges = [];
    var gained = 0;

    for (var i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        var merged = vals[i] * 2;
        merges.push(out.length);
        out.push(merged);
        gained += merged;
        i++;
      } else {
        out.push(vals[i]);
      }
    }
    while (out.length < row.length) out.push(0);

    return { row: out, gained: gained, merges: merges };
  }

  /** 每个方向的 4 条读取顺序,坐标从"移动目标端"开始 */
  function linesOf(dir) {
    var lines = [];
    var i, j;
    if (dir === 'left' || dir === 'right') {
      for (i = 0; i < SIZE; i++) {
        var row = [];
        for (j = 0; j < SIZE; j++) row.push(dir === 'left' ? [i, j] : [i, SIZE - 1 - j]);
        lines.push(row);
      }
    } else if (dir === 'up' || dir === 'down') {
      for (j = 0; j < SIZE; j++) {
        var col = [];
        for (i = 0; i < SIZE; i++) col.push(dir === 'up' ? [i, j] : [SIZE - 1 - i, j]);
        lines.push(col);
      }
    } else {
      throw new Error('unknown direction: ' + dir);
    }
    return lines;
  }

  /**
   * 在棋盘上执行一次移动
   * @returns {{board: number[][], gained: number, moved: boolean, merges: {r:number,c:number}[]}}
   */
  function move(board, dir) {
    var next = board.map(function (row) { return row.slice(); });
    var lines = linesOf(dir);
    var gained = 0;
    var moved = false;
    var merges = [];

    lines.forEach(function (line) {
      var values = line.map(function (p) { return board[p[0]][p[1]]; });
      var res = slideRow(values);

      gained += res.gained;
      line.forEach(function (p, idx) {
        if (next[p[0]][p[1]] !== res.row[idx]) moved = true;
        next[p[0]][p[1]] = res.row[idx];
      });
      res.merges.forEach(function (idx) {
        merges.push({ r: line[idx][0], c: line[idx][1] });
      });
    });

    return { board: next, gained: gained, moved: moved, merges: merges };
  }

  function emptyCells(board) {
    var cells = [];
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (board[r][c] === 0) cells.push({ r: r, c: c });
      }
    }
    return cells;
  }

  /** 在随机空位生成一个方块(90% 出 2,10% 出 4) */
  function spawn(board, rng) {
    var cells = emptyCells(board);
    if (!cells.length) return null;
    var random = rng || Math.random;
    var cell = cells[Math.floor(random() * cells.length) % cells.length];
    var value = random() < 0.9 ? 2 : 4;
    board[cell.r][cell.c] = value;
    return { r: cell.r, c: cell.c, value: value };
  }

  function canMove(board) {
    if (emptyCells(board).length) return true;
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var v = board[r][c];
        if (c + 1 < SIZE && board[r][c + 1] === v) return true;
        if (r + 1 < SIZE && board[r + 1][c] === v) return true;
      }
    }
    return false;
  }

  function maxTile(board) {
    var max = 0;
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) if (board[r][c] > max) max = board[r][c];
    }
    return max;
  }

  /* ==================== 存储层 ==================== */

  function readBest() {
    try {
      var v = parseInt(global.localStorage.getItem(BEST_KEY), 10);
      return isFinite(v) && v > 0 ? v : 0;
    } catch (e) {
      return 0;
    }
  }

  function writeBest(value) {
    try {
      global.localStorage.setItem(BEST_KEY, String(value));
    } catch (e) {
      /* 隐私模式下不可写,忽略 */
    }
  }

  /* ==================== 渲染层 ==================== */

  function mount() {
    var root = document.getElementById('g2048');
    if (!root || root.getAttribute('data-ready') === '1') return;
    root.setAttribute('data-ready', '1');

    var boardEl = root.querySelector('#g2048-board');
    var scoreEl = root.querySelector('#g2048-score');
    var bestEl = root.querySelector('#g2048-best');
    var overlayEl = root.querySelector('#g2048-overlay');
    var overlayText = root.querySelector('#g2048-overlay-text');
    var continueBtn = root.querySelector('#g2048-continue');
    var restartBtn = root.querySelector('#g2048-restart');
    var newBtn = root.querySelector('#g2048-new');

    // 背景空格:必须显式定位,否则 auto-placement 会绕开已有方块,把空格挤到隐式行里
    for (var i = 0; i < SIZE * SIZE; i++) {
      var cell = document.createElement('div');
      cell.className = 'g2048-cell';
      cell.style.gridArea = (Math.floor(i / SIZE) + 1) + ' / ' + ((i % SIZE) + 1);
      boardEl.appendChild(cell);
    }

    var state = {
      board: createBoard(),
      score: 0,
      best: readBest(),
      reached: false,   // 是否达成过 2048
      keepPlaying: false,
      over: false,
      newCell: null,
      merges: []
    };

    function render() {
      var old = boardEl.querySelectorAll('.g2048-tile');
      for (var k = 0; k < old.length; k++) old[k].parentNode.removeChild(old[k]);

      var merged = {};
      state.merges.forEach(function (p) { merged[p.r + ':' + p.c] = true; });

      for (var r = 0; r < SIZE; r++) {
        for (var c = 0; c < SIZE; c++) {
          var v = state.board[r][c];
          if (!v) continue;

          var tile = document.createElement('div');
          var cls = 'g2048-tile';
          if (state.newCell && state.newCell.r === r && state.newCell.c === c) cls += ' is-new';
          else if (merged[r + ':' + c]) cls += ' is-merged';
          tile.className = cls;
          tile.setAttribute('data-value', v);
          tile.style.gridArea = (r + 1) + ' / ' + (c + 1);
          tile.innerHTML = '<span>' + v + '</span>';
          boardEl.appendChild(tile);
        }
      }
    }

    function updateHud() {
      scoreEl.textContent = state.score;
      bestEl.textContent = state.best;
    }

    function showOverlay(text, allowContinue) {
      overlayText.textContent = text;
      continueBtn.hidden = !allowContinue;
      overlayEl.hidden = false;
    }

    function hideOverlay() {
      overlayEl.hidden = true;
    }

    function restart() {
      state.board = createBoard();
      state.score = 0;
      state.reached = false;
      state.keepPlaying = false;
      state.over = false;
      state.merges = [];
      state.newCell = spawn(state.board);
      spawn(state.board);
      hideOverlay();
      render();
      updateHud();
    }

    function turn(dir) {
      if (state.over) return;
      if (state.reached && !state.keepPlaying) return;

      var res = move(state.board, dir);
      if (!res.moved) return;

      state.board = res.board;
      state.merges = res.merges;
      state.score += res.gained;
      if (state.score > state.best) {
        state.best = state.score;
        writeBest(state.best);
      }

      var spawned = spawn(state.board);
      state.newCell = spawned ? { r: spawned.r, c: spawned.c } : null;

      if (!state.reached && maxTile(state.board) >= WIN_VALUE) {
        state.reached = true;
      }
      if (!canMove(state.board)) state.over = true;

      render();
      updateHud();

      if (state.reached && !state.keepPlaying) {
        showOverlay('太强了,拼出 ' + WIN_VALUE + '!', true);
      } else if (state.over) {
        showOverlay('无路可走了,本局得分 ' + state.score, false);
      }
    }

    /* ---------- 输入 ---------- */

    var KEYMAP = {
      arrowleft: 'left', arrowright: 'right', arrowup: 'up', arrowdown: 'down',
      a: 'left', d: 'right', w: 'up', s: 'down'
    };

    function boardInView() {
      var rect = boardEl.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < (global.innerHeight || 0);
    }

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var dir = KEYMAP[String(e.key).toLowerCase()];
      if (!dir || !boardInView()) return;
      e.preventDefault();
      turn(dir);
    });

    var touchStart = null;

    boardEl.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });

    boardEl.addEventListener('touchend', function (e) {
      if (!touchStart) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - touchStart.x;
      var dy = t.clientY - touchStart.y;
      touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
      if (e.cancelable) e.preventDefault();
      turn(Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left')
        : (dy > 0 ? 'down' : 'up'));
    }, { passive: false });

    newBtn.addEventListener('click', restart);
    restartBtn.addEventListener('click', restart);
    continueBtn.addEventListener('click', function () {
      state.keepPlaying = true;
      hideOverlay();
    });

    restart();
  }

  /* ==================== 导出 ==================== */

  var api = {
    SIZE: SIZE,
    WIN_VALUE: WIN_VALUE,
    createBoard: createBoard,
    slideRow: slideRow,
    move: move,
    spawn: spawn,
    canMove: canMove,
    emptyCells: emptyCells,
    maxTile: maxTile
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.Game2048 = api;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
      } else {
        mount();
      }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);

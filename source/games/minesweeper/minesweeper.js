/*!
 * 扫雷 —— 纯前端实现,无第三方依赖
 * 逻辑层为纯函数(createGame / placeMines / reveal / toggleFlag / chord),
 * 可在 node 里直接 require 做单元测试。
 */
(function (global) {
  'use strict';

  var HIDDEN = 0;
  var OPEN = 1;
  var FLAG = 2;

  var DIFFICULTIES = {
    beginner: { rows: 9, cols: 9, mines: 10, label: '初级' },
    intermediate: { rows: 16, cols: 16, mines: 40, label: '中级' },
    expert: { rows: 16, cols: 30, mines: 99, label: '高级' }
  };

  var BEST_KEY = 'sizhe-blog:minesweeper:best';
  var DIFF_KEY = 'sizhe-blog:minesweeper:difficulty';
  var LONG_PRESS_MS = 420;

  /* ==================== 逻辑层(纯函数) ==================== */

  function createGame(rows, cols, mines) {
    var n = rows * cols;
    return {
      rows: rows,
      cols: cols,
      mines: mines,
      mine: new Uint8Array(n),
      adj: new Uint8Array(n),
      state: new Uint8Array(n),
      placed: false,
      over: false,
      won: false,
      exploded: -1,
      flags: 0,
      revealed: 0
    };
  }

  function at(game, r, c) {
    return r * game.cols + c;
  }

  function pos(game, i) {
    return { r: Math.floor(i / game.cols), c: i % game.cols };
  }

  function neighbors(game, i) {
    var p = pos(game, i);
    var out = [];
    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        var r = p.r + dr;
        var c = p.c + dc;
        if (r < 0 || r >= game.rows || c < 0 || c >= game.cols) continue;
        out.push(at(game, r, c));
      }
    }
    return out;
  }

  function pickIndex(random, maxExclusive) {
    return Math.min(maxExclusive - 1, Math.floor(random() * maxExclusive));
  }

  function computeAdj(game) {
    for (var i = 0; i < game.rows * game.cols; i++) {
      var count = 0;
      var nb = neighbors(game, i);
      for (var m = 0; m < nb.length; m++) if (game.mine[nb[m]]) count++;
      game.adj[i] = count;
    }
    game.placed = true;
    return game;
  }

  /**
   * 布雷。跳过 safeIndex 及其邻格,保证首点必安全。
   * 若雷数太多、安全区放不下,则退化为只保证 safeIndex 本身不是雷。
   */
  function placeMines(game, safeIndex, rng) {
    var random = rng || Math.random;
    var total = game.rows * game.cols;
    var blocked = {};

    if (typeof safeIndex === 'number' && safeIndex >= 0) {
      blocked[safeIndex] = true;
      neighbors(game, safeIndex).forEach(function (i) { blocked[i] = true; });
    }

    var pool = [];
    for (var i = 0; i < total; i++) if (!blocked[i]) pool.push(i);

    if (pool.length < game.mines) {
      pool = [];
      for (i = 0; i < total; i++) if (i !== safeIndex) pool.push(i);
    }

    // 部分 Fisher-Yates:只洗出前 mines 个
    for (var k = 0; k < game.mines && k < pool.length; k++) {
      var j = k + pickIndex(random, pool.length - k);
      var tmp = pool[k];
      pool[k] = pool[j];
      pool[j] = tmp;
      game.mine[pool[k]] = 1;
    }

    return computeAdj(game);
  }

  function floodReveal(game, start) {
    var stack = [start];
    while (stack.length) {
      var i = stack.pop();
      if (game.state[i] !== HIDDEN) continue;
      game.state[i] = OPEN;
      game.revealed++;
      if (game.adj[i] === 0) {
        var nb = neighbors(game, i);
        for (var k = 0; k < nb.length; k++) {
          if (game.state[nb[k]] === HIDDEN) stack.push(nb[k]);
        }
      }
    }
  }

  /** 翻开一格。首次调用时布雷。返回 { changed, exploded } */
  function reveal(game, r, c) {
    if (game.over) return { changed: false, exploded: false };
    if (r < 0 || r >= game.rows || c < 0 || c >= game.cols) return { changed: false, exploded: false };
    var i = at(game, r, c);
    if (game.state[i] !== HIDDEN) return { changed: false, exploded: false };

    if (!game.placed) placeMines(game, i);

    if (game.mine[i]) {
      game.state[i] = OPEN;
      game.revealed++;
      game.exploded = i;
      game.over = true;
      game.won = false;
      return { changed: true, exploded: true };
    }

    floodReveal(game, i);

    if (game.revealed === game.rows * game.cols - game.mines) {
      game.won = true;
      game.over = true;
    }
    return { changed: true, exploded: false };
  }

  function toggleFlag(game, r, c) {
    if (game.over) return false;
    if (r < 0 || r >= game.rows || c < 0 || c >= game.cols) return false;
    var i = at(game, r, c);
    if (game.state[i] === OPEN) return false;
    if (game.state[i] === FLAG) {
      game.state[i] = HIDDEN;
      game.flags--;
    } else {
      game.state[i] = FLAG;
      game.flags++;
    }
    return true;
  }

  /**
   * 快速展开:已翻开的数字格,若周围旗数与数字相等,翻开其余未标记邻格。
   * 注意会平手引爆(与原版一致)。
   */
  function chord(game, r, c) {
    if (game.over) return false;
    if (r < 0 || r >= game.rows || c < 0 || c >= game.cols) return false;
    var i = at(game, r, c);
    if (game.state[i] !== OPEN || game.adj[i] === 0) return false;

    var nb = neighbors(game, i);
    var flagged = 0;
    for (var k = 0; k < nb.length; k++) if (game.state[nb[k]] === FLAG) flagged++;
    if (flagged !== game.adj[i]) return false;

    var changed = false;
    for (k = 0; k < nb.length; k++) {
      if (game.state[nb[k]] !== HIDDEN) continue;
      var p = pos(game, nb[k]);
      if (reveal(game, p.r, p.c).changed) changed = true;
    }
    return changed;
  }

  function remainingMines(game) {
    return game.mines - game.flags;
  }

  /* ==================== 存储层 ==================== */

  function readBest() {
    try {
      var raw = global.localStorage.getItem(BEST_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeBest(best) {
    try {
      global.localStorage.setItem(BEST_KEY, JSON.stringify(best));
    } catch (e) {
      /* 隐私模式下不可写,忽略 */
    }
  }

  /* ==================== 渲染层 ==================== */

  function mount() {
    var root = document.getElementById('gms');
    if (!root || root.getAttribute('data-ready') === '1') return;
    root.setAttribute('data-ready', '1');

    var boardEl = root.querySelector('#gms-board');
    var wrapEl = root.querySelector('#gms-board-wrap');
    var minesEl = root.querySelector('#gms-mines');
    var timeEl = root.querySelector('#gms-time');
    var bestEl = root.querySelector('#gms-best');
    var modeEl = root.querySelector('#gms-mode');
    var newEl = root.querySelector('#gms-new');
    var overlayEl = root.querySelector('#gms-overlay');
    var overlayText = root.querySelector('#gms-overlay-text');
    var overlayBtn = root.querySelector('#gms-again');
    var diffEls = root.querySelectorAll('[data-diff]');

    var best = readBest();
    var diffKey = 'beginner';
    try {
      var saved = global.localStorage.getItem(DIFF_KEY);
      if (saved && DIFFICULTIES[saved]) diffKey = saved;
    } catch (e) { /* ignore */ }

    var game = null;
    var cellEls = [];
    var timer = null;
    var seconds = 0;
    var started = false;
    var flagMode = false;
    var suppressClick = false;
    var pressTimer = null;

    /* ---------- 布局 ---------- */

    function layout() {
      var gap = 2;
      var chrome = 14; // 棋盘内边距 6*2 + 边框 1*2
      var avail = wrapEl.clientWidth || 320;
      var size = Math.floor((avail - gap * (game.cols - 1) - chrome) / game.cols);
      size = Math.max(16, Math.min(34, size));
      boardEl.style.setProperty('--gms-cell', size + 'px');
      boardEl.style.setProperty('--gms-gap', gap + 'px');
      boardEl.style.gridTemplateColumns = 'repeat(' + game.cols + ', var(--gms-cell))';
    }

    /* ---------- 渲染 ---------- */

    function renderCell(i) {
      var el = cellEls[i];
      if (!el) return;
      var st = game.state[i];
      var lost = game.over && !game.won;
      var cls = 'gms-cell';
      var text = '';

      if (st === OPEN) {
        cls += ' is-open';
        if (game.mine[i]) {
          cls += ' is-mine';
          text = '💣';
          if (i === game.exploded) cls += ' is-boom';
        } else if (game.adj[i]) {
          cls += ' n' + game.adj[i];
          text = String(game.adj[i]);
        }
      } else if (game.won && game.mine[i]) {
        cls += ' is-flag';
        text = '⚑';
      } else if (lost && game.mine[i]) {
        cls += ' is-open is-mine';
        text = '💣';
        if (i === game.exploded) cls += ' is-boom';
      } else if (lost && st === FLAG) {
        cls += ' is-flag is-wrong';
        text = '✕';
      } else if (st === FLAG) {
        cls += ' is-flag';
        text = '⚑';
      }

      el.className = cls;
      if (el.textContent !== text) el.textContent = text;
    }

    function renderAll() {
      for (var i = 0; i < cellEls.length; i++) renderCell(i);
    }

    function fmtTime(sec) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return m > 0 ? m + ':' + (s < 10 ? '0' + s : s) : String(s);
    }

    function syncHud() {
      minesEl.textContent = remainingMines(game);
      timeEl.textContent = fmtTime(seconds);
      var b = best[game.rows + 'x' + game.cols];
      bestEl.textContent = typeof b === 'number' ? fmtTime(b) : '--';
      modeEl.textContent = flagMode ? '插旗' : '挖开';
      modeEl.classList.toggle('is-on', flagMode);
    }

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startTimer() {
      if (timer || game.over) return;
      timer = setInterval(function () {
        seconds++;
        syncHud();
      }, 1000);
    }

    function finish() {
      stopTimer();
      if (game.won) {
        var key = game.rows + 'x' + game.cols;
        if (typeof best[key] !== 'number' || seconds < best[key]) {
          best[key] = seconds;
          writeBest(best);
        }
        overlayText.textContent = '扫雷完成!用时 ' + fmtTime(seconds);
        overlayBtn.textContent = '再来一局';
        overlayEl.hidden = false;
      } else {
        overlayText.textContent = '踩到雷了,用时 ' + fmtTime(seconds);
        overlayBtn.textContent = '再来一局';
        overlayEl.hidden = false;
      }
      syncHud();
    }

    /* ---------- 新局 ---------- */

    function newGame(key) {
      diffKey = DIFFICULTIES[key] ? key : diffKey;
      try {
        global.localStorage.setItem(DIFF_KEY, diffKey);
      } catch (e) { /* ignore */ }

      var cfg = DIFFICULTIES[diffKey];
      game = createGame(cfg.rows, cfg.cols, cfg.mines);
      root.gmsState = game; // 调试/自动化测试用句柄

      stopTimer();
      seconds = 0;
      started = false;
      suppressClick = false;
      pressTimer = null;
      overlayEl.hidden = true;

      // 只清格子,保留覆盖层
      var staleCells = boardEl.querySelectorAll('.gms-cell');
      for (var s = 0; s < staleCells.length; s++) staleCells[s].parentNode.removeChild(staleCells[s]);
      cellEls = [];
      for (var i = 0; i < cfg.rows * cfg.cols; i++) {
        var cell = document.createElement('div');
        cell.className = 'gms-cell';
        cell.setAttribute('data-i', i);
        cell.setAttribute('role', 'gridcell');
        boardEl.appendChild(cell);
        cellEls.push(cell);
      }
      for (i = 0; i < diffEls.length; i++) {
        diffEls[i].classList.toggle('is-on', diffEls[i].getAttribute('data-diff') === diffKey);
      }

      layout();
      renderAll();
      syncHud();
    }

    /* ---------- 操作 ---------- */

    function afterChange() {
      renderAll();
      syncHud();
      if (!started && !game.over) {
        started = true;
        startTimer();
      }
      if (game.over) finish();
    }

    function openAt(i) {
      if (game.over) return;
      var p = pos(game, i);
      if (game.state[i] === OPEN) {
        if (chord(game, p.r, p.c)) afterChange();
        return;
      }
      if (reveal(game, p.r, p.c).changed) afterChange();
    }

    function flagAt(i) {
      if (game.over) return;
      var p = pos(game, i);
      if (toggleFlag(game, p.r, p.c)) afterChange();
    }

    function cellFromEvent(e) {
      var target = e.target;
      while (target && target !== boardEl && !target.hasAttribute('data-i')) {
        target = target.parentNode;
      }
      if (!target || target === boardEl) return -1;
      return parseInt(target.getAttribute('data-i'), 10);
    }

    /* ---------- 事件 ---------- */

    boardEl.addEventListener('click', function (e) {
      var i = cellFromEvent(e);
      if (i < 0) return;
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      if (flagMode) flagAt(i);
      else openAt(i);
    });

    boardEl.addEventListener('contextmenu', function (e) {
      var i = cellFromEvent(e);
      if (i < 0) return;
      e.preventDefault();
      flagAt(i);
    });

    boardEl.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      var i = cellFromEvent(e);
      if (i < 0) return;
      pressTimer = setTimeout(function () {
        pressTimer = null;
        suppressClick = true;
        flagAt(i);
      }, LONG_PRESS_MS);
    }, { passive: true });

    function cancelPress() {
      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    }

    boardEl.addEventListener('touchend', cancelPress, { passive: true });
    boardEl.addEventListener('touchcancel', cancelPress, { passive: true });
    boardEl.addEventListener('touchmove', cancelPress, { passive: true });

    modeEl.addEventListener('click', function () {
      flagMode = !flagMode;
      syncHud();
    });

    newEl.addEventListener('click', function () { newGame(diffKey); });
    overlayBtn.addEventListener('click', function () { newGame(diffKey); });

    for (var d = 0; d < diffEls.length; d++) {
      diffEls[d].addEventListener('click', function (e) {
        newGame(e.currentTarget.getAttribute('data-diff'));
      });
    }

    var resizeTimer = null;
    global.addEventListener('resize', function () {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layout, 120);
    });

    newGame(diffKey);
  }

  /* ==================== 导出 ==================== */

  var api = {
    HIDDEN: HIDDEN,
    OPEN: OPEN,
    FLAG: FLAG,
    DIFFICULTIES: DIFFICULTIES,
    createGame: createGame,
    placeMines: placeMines,
    computeAdj: computeAdj,
    reveal: reveal,
    toggleFlag: toggleFlag,
    chord: chord,
    neighbors: neighbors,
    at: at,
    pos: pos,
    remainingMines: remainingMines
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.Minesweeper = api;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
      } else {
        mount();
      }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);

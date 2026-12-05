---
title: 扫雷
date: 2026-04-12 21:30:00
comment: false
top_img: https://s2.loli.net/2024/01/04/hOiF3sQLjRd7e1K.jpg
---

<link rel="stylesheet" href="/games/minesweeper/minesweeper.css">
<div id="gms">
<div class="gms-hud">
<div class="gms-stat"><span>剩余雷数</span><strong id="gms-mines">10</strong></div>
<div class="gms-stat"><span>用时</span><strong id="gms-time">0</strong></div>
<div class="gms-stat"><span>最佳</span><strong id="gms-best">--</strong></div>
<div class="gms-hud-right">
<button type="button" id="gms-mode">挖开</button>
<button type="button" id="gms-new" class="primary">重开</button>
</div>
</div>
<div class="gms-diff">
<button type="button" data-diff="beginner">初级 9×9</button>
<button type="button" data-diff="intermediate">中级 16×16</button>
<button type="button" data-diff="expert">高级 16×30</button>
</div>
<div class="gms-board-wrap" id="gms-board-wrap">
<div class="gms-board" id="gms-board" role="grid" aria-label="扫雷棋盘">
<div class="gms-overlay" id="gms-overlay" hidden>
<p id="gms-overlay-text"></p>
<button type="button" id="gms-again" class="primary">再来一局</button>
</div>
</div>
</div>
<p class="gms-tip">左键翻开、右键插旗;手机上轻点翻开、长按插旗;点已翻开的数字可快速展开</p>
</div>
<script src="/games/minesweeper/minesweeper.js" defer></script>

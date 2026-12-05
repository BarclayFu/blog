---
title: 2048
date: 2026-04-12 20:00:00
comment: false
top_img: https://s2.loli.net/2024/01/04/hOiF3sQLjRd7e1K.jpg
---

<link rel="stylesheet" href="/games/2048/2048.css">
<div id="g2048">
<div class="g2048-hud">
<div class="g2048-stat"><span>分数</span><strong id="g2048-score">0</strong></div>
<div class="g2048-stat"><span>最高分</span><strong id="g2048-best">0</strong></div>
<button type="button" id="g2048-new">新游戏</button>
</div>
<div class="g2048-stage">
<div class="g2048-board" id="g2048-board" aria-label="2048 棋盘"></div>
<div class="g2048-overlay" id="g2048-overlay" hidden>
<p id="g2048-overlay-text"></p>
<div class="g2048-overlay-actions">
<button type="button" id="g2048-continue" class="primary" hidden>继续挑战</button>
<button type="button" id="g2048-restart" class="primary">再来一局</button>
</div>
</div>
</div>
<p class="g2048-tip">方向键 / WASD 移动,手机上直接滑动棋盘</p>
</div>
<script src="/games/2048/2048.js" defer></script>

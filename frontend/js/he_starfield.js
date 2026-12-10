/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 首页星空背景动画 + 导航数量统计
(function () {
  'use strict';

  var heCanvas = document.getElementById('he_starfield');
  var heCtx = heCanvas.getContext('2d');
  var heReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var heWidth = 0;
  var heHeight = 0;
  var hePixelRatio = 1;
  var heStars = [];
  var heShootingStar = null;
  var heNextShootTime = 3000;
  var hePointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  var heStarColors = ['#ffffff', '#bfe9ff', '#cfc4ff', '#ffe6bf'];

  function heRandom(min, max) {
    return min + Math.random() * (max - min);
  }

  // 创建单颗星星
  function heCreateStar() {
    var heDepth = Math.random();
    return {
      x: Math.random() * heWidth,
      y: Math.random() * heHeight,
      radius: heDepth > 0.92 ? heRandom(1.6, 2.4) : heRandom(0.4, 1.4),
      depth: heDepth,
      alpha: heRandom(0.25, 0.95),
      twinkleSpeed: heRandom(0.0006, 0.0022),
      phase: Math.random() * Math.PI * 2,
      driftX: heRandom(-0.02, 0.02) * (0.4 + heDepth),
      driftY: heRandom(0.01, 0.05) * (0.4 + heDepth),
      color: heStarColors[Math.floor(Math.random() * heStarColors.length)]
    };
  }

  function heRebuildStars() {
    var heCount = Math.round((heWidth * heHeight) / 6500);
    heStars = [];
    for (var i = 0; i < heCount; i++) {
      heStars.push(heCreateStar());
    }
  }

  function heResize() {
    hePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    heWidth = window.innerWidth;
    heHeight = window.innerHeight;
    heCanvas.width = Math.floor(heWidth * hePixelRatio);
    heCanvas.height = Math.floor(heHeight * hePixelRatio);
    heCtx.setTransform(hePixelRatio, 0, 0, hePixelRatio, 0, 0);
    heRebuildStars();
  }

  // 生成一颗流星
  function heSpawnShootingStar() {
    return {
      x: heRandom(heWidth * 0.2, heWidth),
      y: heRandom(-40, heHeight * 0.45),
      vx: heRandom(-10, -6),
      vy: heRandom(3.5, 5.5),
      progress: 0,
      maxLife: heRandom(60, 100)
    };
  }

  function heDrawShootingStar() {
    var heStar = heShootingStar;
    heStar.x += heStar.vx;
    heStar.y += heStar.vy;
    heStar.progress += 1 / heStar.maxLife;

    if (heStar.progress >= 1 || heStar.x < -240 || heStar.y > heHeight + 140) {
      heShootingStar = null;
      return;
    }

    var heFade = Math.sin(Math.PI * heStar.progress);
    var heTailX = heStar.x - heStar.vx * 9;
    var heTailY = heStar.y - heStar.vy * 9;
    var heGradient = heCtx.createLinearGradient(heStar.x, heStar.y, heTailX, heTailY);

    heGradient.addColorStop(0, 'rgba(255, 255, 255, ' + (0.85 * heFade).toFixed(3) + ')');
    heGradient.addColorStop(1, 'rgba(120, 200, 255, 0)');

    heCtx.strokeStyle = heGradient;
    heCtx.lineWidth = 2;
    heCtx.lineCap = 'round';
    heCtx.beginPath();
    heCtx.moveTo(heTailX, heTailY);
    heCtx.lineTo(heStar.x, heStar.y);
    heCtx.stroke();
  }

  // 绘制一帧
  function heDrawStars(heTime) {
    heCtx.clearRect(0, 0, heWidth, heHeight);

    hePointer.x += (hePointer.targetX - hePointer.x) * 0.05;
    hePointer.y += (hePointer.targetY - hePointer.y) * 0.05;

    for (var i = 0; i < heStars.length; i++) {
      var heStar = heStars[i];

      heStar.x += heStar.driftX;
      heStar.y += heStar.driftY;
      if (heStar.y > heHeight + 4) {
        heStar.y = -4;
        heStar.x = Math.random() * heWidth;
      }
      if (heStar.x > heWidth + 4) {
        heStar.x = -4;
      } else if (heStar.x < -4) {
        heStar.x = heWidth + 4;
      }

      var heTwinkle = 0.65 + Math.sin(heTime * heStar.twinkleSpeed + heStar.phase) * 0.35;
      var heAlpha = heStar.alpha * heTwinkle;
      var heX = heStar.x + hePointer.x * heStar.depth * 14;
      var heY = heStar.y + hePointer.y * heStar.depth * 14;

      heCtx.globalAlpha = heAlpha;
      heCtx.fillStyle = heStar.color;
      heCtx.beginPath();
      heCtx.arc(heX, heY, heStar.radius, 0, Math.PI * 2);
      heCtx.fill();

      if (heStar.radius > 1.7) {
        heCtx.globalAlpha = heAlpha * 0.16;
        heCtx.beginPath();
        heCtx.arc(heX, heY, heStar.radius * 4, 0, Math.PI * 2);
        heCtx.fill();
      }
    }

    heCtx.globalAlpha = 1;

    if (!heReduceMotion) {
      if (!heShootingStar && heTime > heNextShootTime) {
        heShootingStar = heSpawnShootingStar();
        heNextShootTime = heTime + heRandom(3500, 9000);
      }
      if (heShootingStar) {
        heDrawShootingStar();
      }
    }
  }

  function heAnimate(heTime) {
    heDrawStars(heTime);
    if (!heReduceMotion) {
      window.requestAnimationFrame(heAnimate);
    }
  }

  // 统计并输出已完成页面导航
  function heInitNavCount() {
    var heNav = document.querySelector('.he_nav');
    if (!heNav) {
      return;
    }

    var heLinks = heNav.querySelectorAll('.he_nav__link:not(.he_nav__link--disabled)');
    var heCountEl = document.getElementById('he_pageCount');

    if (heCountEl) {
      heCountEl.textContent = String(heLinks.length);
    }
    console.log('[he-nav] 已完成页面数量：' + heLinks.length);
    for (var i = 0; i < heLinks.length; i++) {
      console.log('[he-nav] 页面入口：' + heLinks[i].getAttribute('href'));
    }
  }

  heCanvas.addEventListener('pointermove', function (heEvent) {
    hePointer.targetX = (heEvent.clientX / heWidth) * 2 - 1;
    hePointer.targetY = (heEvent.clientY / heHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener('resize', heResize);

  heResize();
  heInitNavCount();

  if (heReduceMotion) {
    heDrawStars(0);
  } else {
    window.requestAnimationFrame(heAnimate);
  }
})();

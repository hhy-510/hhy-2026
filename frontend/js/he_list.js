/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 酒店列表页：筛选、关键词防抖、分页、吸顶筛选条、返回顶部
(function () {
  'use strict';

  var heListBox = document.getElementById('he_listBox');
  var heTotalText = document.getElementById('he_totalText');
  var hePageText = document.getElementById('he_pageText');
  var hePagerInfo = document.getElementById('he_pagerInfo');
  var hePrevBtn = document.getElementById('he_prevBtn');
  var heNextBtn = document.getElementById('he_nextBtn');
  var heBackTop = document.getElementById('he_backTop');
  var heFilters = document.getElementById('he_filters');
  var heFilterToggle = document.getElementById('he_filterToggle');
  var heCityInput = document.getElementById('he_cityInput');
  var heKeywordInput = document.getElementById('he_keywordInput');
  var heTierChips = document.getElementById('he_tierChips');
  var heToastEl = document.getElementById('he_toast');

  var heState = {
    hePage: 1,
    heSize: 8,
    heCity: '',
    heTier: '',
    heKeyword: '',
    heTotal: 0,
    heRequestSeq: 0
  };
  var heDebounceTimer = null;
  var heToastTimer = null;

  function heEscape(heText) {
    var heMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(heText == null ? '' : heText).replace(/[&<>"']/g, function (heChar) {
      return heMap[heChar];
    });
  }

  function heToast(heText) {
    if (!heToastEl) {
      return;
    }
    heToastEl.textContent = heText;
    heToastEl.classList.add('he_is-show');
    clearTimeout(heToastTimer);
    heToastTimer = setTimeout(function () {
      heToastEl.classList.remove('he_is-show');
    }, 2200);
  }

  function heReadRecent() {
    try {
      var heRaw = JSON.parse(localStorage.getItem('he_recent') || '[]');
      if (!Array.isArray(heRaw)) {
        return [];
      }
      return heRaw.map(Number).filter(function (heId) {
        return Number.isInteger(heId) && heId > 0;
      }).slice(-5);
    } catch (heError) {
      console.error('[he-list] 读取浏览记录失败：', heError);
      return [];
    }
  }

  function hePushRecent(heHotelId) {
    var heRecent = heReadRecent().filter(function (heId) {
      return heId !== heHotelId;
    });
    heRecent.push(heHotelId);
    localStorage.setItem('he_recent', JSON.stringify(heRecent.slice(-5)));
    console.log('[he-list] 浏览记录已更新：', heRecent.slice(-5));
  }

  function heHotelCard(heItem) {
    var heScore = Number(heItem.he_score);
    var heScoreText = heItem.he_score == null ? '—' : (heScore < 1 ? heScore.toFixed(2) : heScore.toFixed(1));
    var heReason = heItem.he_reason
      ? '<span class="he_hotel__reason">' + heEscape(heItem.he_reason) + '</span>'
      : '';

    return (
      '<a class="he_hotel" href="detail.html?id=' + Number(heItem.he_id) + '" data-he-id="' + Number(heItem.he_id) + '">' +
        '<img class="he_hotel__cover" src="' + heEscape(heItem.he_cover_img || 'images/he_img_hotel_room.jpg') +
          '" alt="' + heEscape(heItem.he_name) + '" loading="lazy">' +
        '<span class="he_hotel__body">' +
          '<span class="he_hotel__name">' + heEscape(heItem.he_name) + '</span>' +
          '<span class="he_hotel__meta">' +
            '<span class="he_hotel__tier">' + heEscape(heItem.he_brand_tier) + '</span>' +
            '<span>' + heEscape(heItem.he_city) + ' · ' + heEscape(heItem.he_district) + '</span>' +
            '<span class="he_hotel__score">推荐 ' + heScoreText + '</span>' +
          '</span>' +
          heReason +
          '<span class="he_hotel__foot">' +
            '<span class="he_hotel__price">¥' + Number(heItem.he_price).toFixed(0) + '<small> 起/晚</small></span>' +
            '<span class="he_hotel__star">' + Number(heItem.he_star) + ' 星</span>' +
          '</span>' +
        '</span>' +
      '</a>'
    );
  }

  function heUpdatePager(heData) {
    var heTotal = Number(heData.total) || 0;
    var hePage = Number(heData.page) || 1;
    var heSize = Number(heData.size) || heState.heSize;
    var heTotalPages = Math.max(1, Math.ceil(heTotal / heSize));

    heState.heTotal = heTotal;
    heState.hePage = hePage;

    heTotalText.textContent = '共 ' + heTotal + ' 家酒店';
    hePageText.textContent = '第 ' + hePage + ' / ' + heTotalPages + ' 页';
    hePagerInfo.textContent = '第 ' + hePage + ' / ' + heTotalPages + ' 页';
    hePrevBtn.disabled = hePage <= 1;
    heNextBtn.disabled = hePage >= heTotalPages;
  }

  async function heLoadList() {
    var heSeq = ++heState.heRequestSeq;
    var heParams = new URLSearchParams();
    heParams.set('page', String(heState.hePage));
    heParams.set('size', String(heState.heSize));
    if (heState.heCity) {
      heParams.set('city', heState.heCity);
    }
    if (heState.heTier) {
      heParams.set('brand_tier', heState.heTier);
    }
    if (heState.heKeyword) {
      heParams.set('keyword', heState.heKeyword);
    }
    var heRecent = heReadRecent();
    if (heRecent.length) {
      heParams.set('recent', heRecent.join(','));
    }

    heListBox.innerHTML = '<p class="he_listTip">正在加载酒店数据…</p>';

    try {
      var heResponse = await fetch('/api/hotels?' + heParams.toString());
      var heResult = await heResponse.json();
      if (heSeq !== heState.heRequestSeq) {
        return;
      }
      console.log('[he-list] 接口返回：', heResult);

      if (heResult.code !== 0) {
        throw new Error(heResult.msg || '获取酒店列表失败');
      }

      var heList = heResult.data.list || [];
      heUpdatePager(heResult.data);

      if (!heList.length) {
        heListBox.innerHTML = '<p class="he_listTip">没有符合条件的酒店，试试更换城市或关键词</p>';
        return;
      }
      heListBox.innerHTML = heList.map(heHotelCard).join('');
    } catch (heError) {
      if (heSeq !== heState.heRequestSeq) {
        return;
      }
      console.error('[he-list] 获取酒店列表失败：', heError);
      heListBox.innerHTML = '<p class="he_listTip he_is-error">加载失败：' + heEscape(heError.message) +
        '<br>请确认后端服务已启动（端口 8510）</p>';
      hePrevBtn.disabled = true;
      heNextBtn.disabled = true;
    }
  }

  function heResetAndLoad() {
    heState.hePage = 1;
    heLoadList();
  }

  function heInitFromQuery() {
    var heQuery = new URLSearchParams(window.location.search);
    heState.heCity = heQuery.get('city') || '';
    heState.heTier = heQuery.get('brand_tier') || '';
    var heRawKeyword = heQuery.get('keyword') || heQuery.get('keywords') || '';
    // 多关键词以逗号分隔时，列表页取首个关键词查询（完整多关键词由 AI 搜索页处理）
    heState.heKeyword = heRawKeyword.split(',')[0];

    heCityInput.value = heState.heCity;
    heKeywordInput.value = heState.heKeyword;

    var heChips = heTierChips.querySelectorAll('.he_chip');
    for (var heIndex = 0; heIndex < heChips.length; heIndex++) {
      heChips[heIndex].classList.toggle(
        'he_is-active',
        heChips[heIndex].getAttribute('data-he-tier') === heState.heTier
      );
    }
    console.log('[he-list] 初始筛选条件：', heState.heCity, heState.heTier, heState.heKeyword);
  }

  // 关键词 300ms 防抖
  heKeywordInput.addEventListener('input', function () {
    clearTimeout(heDebounceTimer);
    heDebounceTimer = setTimeout(function () {
      heState.heKeyword = heKeywordInput.value.trim();
      heResetAndLoad();
    }, 300);
  });

  heKeywordInput.addEventListener('keydown', function (heEvent) {
    if (heEvent.key === 'Enter') {
      clearTimeout(heDebounceTimer);
      heState.heKeyword = heKeywordInput.value.trim();
      heResetAndLoad();
    }
  });

  heCityInput.addEventListener('input', function () {
    clearTimeout(heDebounceTimer);
    heDebounceTimer = setTimeout(function () {
      heState.heCity = heCityInput.value.trim();
      heResetAndLoad();
    }, 400);
  });

  heTierChips.addEventListener('click', function (heEvent) {
    var heChip = heEvent.target.closest('.he_chip');
    if (!heChip) {
      return;
    }
    var heChips = heTierChips.querySelectorAll('.he_chip');
    for (var heIndex = 0; heIndex < heChips.length; heIndex++) {
      heChips[heIndex].classList.remove('he_is-active');
    }
    heChip.classList.add('he_is-active');
    heState.heTier = heChip.getAttribute('data-he-tier') || '';
    heResetAndLoad();
  });

  hePrevBtn.addEventListener('click', function () {
    if (heState.hePage <= 1) {
      return;
    }
    heState.hePage -= 1;
    heLoadList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  heNextBtn.addEventListener('click', function () {
    heState.hePage += 1;
    heLoadList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if (heFilterToggle && heFilters) {
    heFilterToggle.addEventListener('click', function () {
      var heCollapsed = heFilters.classList.toggle('he_is-collapsed');
      heFilterToggle.textContent = heCollapsed ? '展开' : '筛选';
    });
  }

  heListBox.addEventListener('click', function (heEvent) {
    var heLink = heEvent.target.closest('.he_hotel');
    if (!heLink) {
      return;
    }
    hePushRecent(Number(heLink.getAttribute('data-he-id')));
  });

  var heScrollTicking = false;
  window.addEventListener('scroll', function () {
    if (heScrollTicking) {
      return;
    }
    heScrollTicking = true;
    window.requestAnimationFrame(function () {
      var heTop = window.scrollY || document.documentElement.scrollTop;
      if (heFilters && !heFilters.classList.contains('he_is-collapsed')) {
        heFilters.classList.toggle('he_is-stuck', heTop > 8);
      }
      if (heBackTop) {
        heBackTop.classList.toggle('he_is-show', heTop > 320);
      }
      heScrollTicking = false;
    });
  }, { passive: true });

  if (heBackTop) {
    heBackTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  heInitFromQuery();
  heLoadList();
})();

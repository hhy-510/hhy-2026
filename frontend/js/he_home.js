/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 首页：轮播、自然语言解析、品牌入口、个性化推荐
(function () {
  'use strict';

  var heToastEl = document.getElementById('he_toast');
  var heToastTimer = null;

  var heAiState = {
    heCity: '',
    heTier: '',
    heKeywords: [],
    heDate: ''
  };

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

  async function heRequest(heUrl, heOptions) {
    var heResponse = await fetch(heUrl, heOptions || {});
    return heResponse.json();
  }

  // 最近浏览记录（最近的在末尾，最多 5 个）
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
      console.error('[he-home] 读取浏览记录失败：', heError);
      return [];
    }
  }

  /* ---------------- 轮播 ---------------- */
  function heInitCarousel() {
    var heTrack = document.getElementById('he_carouselTrack');
    var heDots = document.getElementById('he_carouselDots');
    var heRoot = document.getElementById('he_carousel');
    if (!heTrack || !heDots || !heRoot) {
      return;
    }

    var heSlides = heTrack.children;
    var heCount = heSlides.length;
    var heCurrent = 0;
    var heTimer = null;

    for (var heIndex = 0; heIndex < heCount; heIndex++) {
      var heDot = document.createElement('button');
      heDot.type = 'button';
      heDot.className = 'he_carousel__dot' + (heIndex === 0 ? ' he_is-active' : '');
      heDot.setAttribute('aria-label', '第 ' + (heIndex + 1) + ' 张');
      heDot.setAttribute('data-he-index', String(heIndex));
      heDots.appendChild(heDot);
    }

    function heGoTo(heTarget) {
      heCurrent = (heTarget + heCount) % heCount;
      heTrack.style.transform = 'translateX(-' + heCurrent * 100 + '%)';
      var heDotList = heDots.children;
      for (var heI = 0; heI < heDotList.length; heI++) {
        heDotList[heI].classList.toggle('he_is-active', heI === heCurrent);
      }
    }

    function heStart() {
      clearInterval(heTimer);
      heTimer = setInterval(function () {
        heGoTo(heCurrent + 1);
      }, 4000);
    }

    heDots.addEventListener('click', function (heEvent) {
      var heBtn = heEvent.target.closest('.he_carousel__dot');
      if (!heBtn) {
        return;
      }
      heGoTo(Number(heBtn.getAttribute('data-he-index')));
      heStart();
    });

    heRoot.addEventListener('touchstart', function () {
      clearInterval(heTimer);
    }, { passive: true });

    heRoot.addEventListener('touchend', heStart, { passive: true });

    heGoTo(0);
    heStart();
    console.log('[he-home] 轮播初始化完成，共 ' + heCount + ' 张');
  }

  /* ---------------- AI 解析标签 ---------------- */
  function heRenderTags() {
    var heBox = document.getElementById('he_aiTags');
    if (!heBox) {
      return;
    }

    var heHtml = '';
    if (heAiState.heCity) {
      heHtml += '<span class="he_tag"><strong>城市</strong>' + heEscape(heAiState.heCity) +
        '<button class="he_tag__x" type="button" data-he-key="city" aria-label="删除城市">×</button></span>';
    }
    if (heAiState.heTier) {
      heHtml += '<span class="he_tag"><strong>档次</strong>' + heEscape(heAiState.heTier) +
        '<button class="he_tag__x" type="button" data-he-key="tier" aria-label="删除档次">×</button></span>';
    }
    heAiState.heKeywords.forEach(function (heWord, heIndex) {
      heHtml += '<span class="he_tag">' + heEscape(heWord) +
        '<button class="he_tag__x" type="button" data-he-key="keyword" data-he-index="' + heIndex +
        '" aria-label="删除关键词">×</button></span>';
    });
    if (heAiState.heDate) {
      heHtml += '<span class="he_tag"><strong>入住</strong>' + heEscape(heAiState.heDate) + '</span>';
    }

    heBox.innerHTML = heHtml;
  }

  function heInitTagRemove() {
    var heBox = document.getElementById('he_aiTags');
    if (!heBox) {
      return;
    }
    heBox.addEventListener('click', function (heEvent) {
      var heBtn = heEvent.target.closest('.he_tag__x');
      if (!heBtn) {
        return;
      }
      var heKey = heBtn.getAttribute('data-he-key');
      if (heKey === 'city') {
        heAiState.heCity = '';
      } else if (heKey === 'tier') {
        heAiState.heTier = '';
      } else if (heKey === 'keyword') {
        heAiState.heKeywords.splice(Number(heBtn.getAttribute('data-he-index')), 1);
      }
      heRenderTags();
    });
  }

  function heInitAi() {
    var heForm = document.getElementById('he_aiForm');
    var heInput = document.getElementById('he_aiInput');
    var heBtn = document.getElementById('he_aiBtn');
    var heTip = document.getElementById('he_aiTip');
    var heSearchBtn = document.getElementById('he_aiSearch');
    var heResetBtn = document.getElementById('he_aiReset');
    if (!heForm || !heInput || !heBtn) {
      return;
    }

    heForm.addEventListener('submit', async function (heEvent) {
      heEvent.preventDefault();
      var heText = heInput.value.trim();

      if (!heText) {
        heTip.textContent = '请先描述你的住宿需求';
        heTip.classList.add('he_is-error');
        return;
      }

      heBtn.disabled = true;
      heBtn.textContent = '解析中…';
      heTip.classList.remove('he_is-error');
      heTip.textContent = 'AI 正在理解你的需求，请稍候…';

      try {
        var heResult = await heRequest('/api/ai/parse-query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: heText })
        });
        console.log('[he-home] AI 解析返回：', heResult);

        if (heResult.code !== 0) {
          throw new Error(heResult.msg || '解析失败');
        }

        var heData = heResult.data || {};
        heAiState.heCity = heData.city || '';
        heAiState.heTier = heData.brand_tier || '';
        heAiState.heKeywords = Array.isArray(heData.keywords) ? heData.keywords.slice() : [];
        heAiState.heDate = heData.checkin_date || '';
        heRenderTags();

        var heHasCondition = heAiState.heCity || heAiState.heTier || heAiState.heKeywords.length;
        heTip.textContent = heHasCondition
          ? '解析完成（' + (heData.source === 'llm' ? '大模型' : '本地规则') + '），可点击 × 调整条件'
          : '未识别到有效条件，请换一种说法';
        heTip.classList.toggle('he_is-error', !heHasCondition);
      } catch (heError) {
        console.error('[he-home] AI 解析失败：', heError);
        heTip.textContent = '解析失败：' + heError.message;
        heTip.classList.add('he_is-error');
      } finally {
        heBtn.disabled = false;
        heBtn.textContent = '解析';
      }
    });

    if (heSearchBtn) {
      heSearchBtn.addEventListener('click', function () {
        var heHasCondition = heAiState.heCity || heAiState.heTier || heAiState.heKeywords.length;
        if (!heHasCondition) {
          heToast('请先解析或输入搜索条件');
          return;
        }
        var heParams = [];
        if (heAiState.heCity) {
          heParams.push('city=' + encodeURIComponent(heAiState.heCity));
        }
        if (heAiState.heTier) {
          heParams.push('brand_tier=' + encodeURIComponent(heAiState.heTier));
        }
        if (heAiState.heKeywords.length) {
          heParams.push('keywords=' + encodeURIComponent(heAiState.heKeywords.join(',')));
        }
        window.location.href = 'search.html?' + heParams.join('&');
      });
    }

    if (heResetBtn) {
      heResetBtn.addEventListener('click', function () {
        heAiState = { heCity: '', heTier: '', heKeywords: [], heDate: '' };
        heInput.value = '';
        heTip.textContent = '';
        heTip.classList.remove('he_is-error');
        heRenderTags();
      });
    }
  }

  /* ---------------- 品牌入口 ---------------- */
  async function heLoadBrands() {
    var heBox = document.getElementById('he_brandList');
    if (!heBox) {
      return;
    }
    try {
      var heResult = await heRequest('/api/brands');
      console.log('[he-home] 品牌接口返回：', heResult);
      if (heResult.code !== 0) {
        throw new Error(heResult.msg || '品牌加载失败');
      }
      var heList = (heResult.data.list || []).slice(0, 8);
      if (!heList.length) {
        heBox.innerHTML = '<p class="he_listTip">暂无品牌数据</p>';
        return;
      }

      var heHtml = '';
      heList.forEach(function (heItem) {
        var heIcon = /^he-icon-[a-z]+$/.test(String(heItem.he_logo || '')) ? heItem.he_logo : 'he-icon-hotel';
        heHtml +=
          '<a class="he_brand" href="list.html?brand_tier=' + encodeURIComponent(heItem.he_tier) + '">' +
            '<span class="he_brand__icon"><svg class="he_icon" aria-hidden="true"><use href="#' + heIcon + '"></use></svg></span>' +
            '<span class="he_brand__name">' + heEscape(heItem.he_name) + '</span>' +
          '</a>';
      });
      heBox.innerHTML = heHtml;
    } catch (heError) {
      console.error('[he-home] 品牌加载失败：', heError);
      heBox.innerHTML = '<p class="he_listTip">品牌加载失败，请确认后端服务已启动</p>';
    }
  }

  /* ---------------- 为你推荐 ---------------- */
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

  // 浏览记录写入（最近的在末尾，最多 5 个）
  function hePushRecent(heHotelId) {
    var heRecent = heReadRecent().filter(function (heId) {
      return heId !== heHotelId;
    });
    heRecent.push(heHotelId);
    localStorage.setItem('he_recent', JSON.stringify(heRecent.slice(-5)));
  }

  async function heLoadRecommend() {
    var heBox = document.getElementById('he_recommendList');
    if (!heBox) {
      return;
    }
    var heRecent = heReadRecent();
    var heUrl = '/api/hotels?size=4' + (heRecent.length ? '&recent=' + heRecent.join(',') : '');

    try {
      var heResult = await heRequest(heUrl);
      console.log('[he-home] 推荐酒店接口返回：', heResult);
      if (heResult.code !== 0) {
        throw new Error(heResult.msg || '推荐加载失败');
      }
      var heList = heResult.data.list || [];
      if (!heList.length) {
        heBox.innerHTML = '<p class="he_listTip">暂无推荐酒店</p>';
        return;
      }
      heBox.innerHTML = heList.map(heHotelCard).join('');
      heBox.addEventListener('click', function (heEvent) {
        var heLink = heEvent.target.closest('.he_hotel');
        if (heLink) {
          hePushRecent(Number(heLink.getAttribute('data-he-id')));
        }
      });
    } catch (heError) {
      console.error('[he-home] 推荐加载失败：', heError);
      heBox.innerHTML = '<p class="he_listTip">推荐加载失败，请确认后端服务已启动（端口 510）</p>';
    }
  }

  heInitCarousel();
  heInitTagRemove();
  heInitAi();
  heLoadBrands();
  heLoadRecommend();
})();

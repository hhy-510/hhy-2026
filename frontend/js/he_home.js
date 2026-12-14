/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 首页：山景头图、预订卡（tab/城市/chips/日期）、AI 解析、新客券、玩法卡、品牌横滑、吸顶栏
(function () {
  'use strict';

  var heToastEl = document.getElementById('he_toast');
  var heToastTimer = null;

  // 品牌数据与档次映射
  var HE_TIER_MAP = {
    '奢华': ['奢华'],
    '高档': ['高档'],
    '精选': ['中高档'],
    '中档': ['中档'],
    '国民': ['经济型'],
    '旅居': ['旅居']
  };

  var HE_BRAND_IMGS = [
    'images/he_img_hotel_lobby.jpg',
    'images/he_img_hotel_room.jpg',
    'images/he_img_shanghai_bund.jpg',
    'images/he_img_guangzhou_night.jpg',
    'images/gallery/he_gallery_05.svg',
    'images/gallery/he_gallery_02.svg'
  ];

  var HE_BRAND_SLOGANS = {
    '汉庭': '干净舒适，国民之选',
    '宜必思': '国际标准，轻松出行',
    '星程': '中档商务，效率优先',
    '全季': '感受东方的自然得体',
    '桔子': '色彩明快，智能社交',
    '桔子水晶': '设计感与智能客房',
    '漫心': '城市漫游的艺术栖所',
    '美居': '核心商圈的商务之选',
    '花间堂': '古建庭院，在地文化',
    '施柏阁': '城市地标，奢华之享'
  };

  var heState = {
    heCity: '上海',
    heBaseCity: '上海',
    heKeyword: '',
    heAiCity: '',
    heAiTier: '',
    heAiKeywords: [],
    heAiDate: ''
  };

  var heBrandData = [];

  /* ---------------- 工具函数 ---------------- */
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
    }, 2000);
  }

  function hePad(heNum) {
    return (heNum < 10 ? '0' : '') + heNum;
  }

  function heGetDate(heOffset) {
    var heDate = new Date();
    heDate.setDate(heDate.getDate() + heOffset);
    return {
      heMonth: heDate.getMonth() + 1,
      heDay: heDate.getDate(),
      heShort: hePad(heDate.getMonth() + 1) + '-' + hePad(heDate.getDate())
    };
  }

  function heSyncCity(heCity, heIsBase) {
    heState.heCity = heCity;
    if (heIsBase !== false) {
      heState.heBaseCity = heCity;
    }
    var heCityText = document.getElementById('he_cityText');
    var heMiniCity = document.getElementById('he_miniCity');
    if (heCityText) {
      heCityText.textContent = heCity;
    }
    if (heMiniCity) {
      heMiniCity.textContent = heCity;
    }
    console.log('[he-home] 当前城市：' + heCity);
  }

  function heSyncKeyword(heKeyword) {
    heState.heKeyword = heKeyword;
    var heMiniKw = document.getElementById('he_miniKw');
    if (heMiniKw) {
      heMiniKw.textContent = heKeyword || '外滩';
    }
  }

  /* ---------------- 1. 登录态 / 头图 ---------------- */
  function heReadUser() {
    try {
      var heRaw = localStorage.getItem('he_user');
      return heRaw ? JSON.parse(heRaw) : null;
    } catch (heError) {
      console.error('[he-home] 读取登录态失败：', heError);
      return null;
    }
  }

  function heInitHeader() {
    var heUser = heReadUser();
    if (!heUser) {
      console.log('[he-home] 当前未登录，展示登录/注册入口');
      return;
    }

    var heNickname = heUser.he_nickname || '华住会员';
    var heLevel = heUser.he_member_level || '银卡';
    var heHello = document.getElementById('he_hello');
    var heLoginBtn = document.getElementById('he_loginBtn');
    var hePlayLogin = document.getElementById('he_playLogin');

    if (heHello) {
      heHello.textContent = '晚上好，' + heNickname;
    }
    if (heLoginBtn) {
      heLoginBtn.textContent = heNickname + ' · ' + heLevel;
      heLoginBtn.href = 'profile.html';
      heLoginBtn.setAttribute('aria-label', '进入我的会员中心');
    }
    if (hePlayLogin) {
      hePlayLogin.textContent = '我的会员';
      hePlayLogin.href = 'profile.html';
    }
    console.log('[he-home] 已登录：', heNickname, heLevel);
  }

  /* ---------------- 2. 日期与迷你栏 ---------------- */
  function heInitDates() {
    var heToday = heGetDate(0);
    var heTomorrow = heGetDate(1);
    var heInDate = document.getElementById('he_inDate');
    var heOutDate = document.getElementById('he_outDate');
    var heMiniIn = document.getElementById('he_miniIn');
    var heMiniOut = document.getElementById('he_miniOut');

    if (heInDate) {
      heInDate.textContent = heToday.heMonth + '月' + heToday.heDay + '日';
    }
    if (heOutDate) {
      heOutDate.textContent = heTomorrow.heMonth + '月' + heTomorrow.heDay + '日';
    }
    if (heMiniIn) {
      heMiniIn.textContent = heToday.heShort;
    }
    if (heMiniOut) {
      heMiniOut.textContent = heTomorrow.heShort;
    }
  }

  /* ---------------- 3. 预订类型 tab ---------------- */
  function heInitTabs() {
    var heTabs = document.getElementById('he_bookTabs');
    var heInput = document.getElementById('he_keyword');
    if (!heTabs) {
      return;
    }

    var hePlaceholder = {
      '国内/国际': '上海新国际博览中心',
      '时租房': '按小时入住，搜索商圈或酒店',
      '旅居': '长住度假，搜索目的地'
    };

    heTabs.addEventListener('click', function (heEvent) {
      var heBtn = heEvent.target.closest('.he_book__tab');
      if (!heBtn) {
        return;
      }
      var heTabList = heTabs.querySelectorAll('.he_book__tab');
      for (var heI = 0; heI < heTabList.length; heI++) {
        var heActive = heTabList[heI] === heBtn;
        heTabList[heI].classList.toggle('he_is-active', heActive);
        heTabList[heI].setAttribute('aria-selected', heActive ? 'true' : 'false');
      }
      var heName = heBtn.getAttribute('data-he-tab');
      if (heInput && hePlaceholder[heName]) {
        heInput.placeholder = hePlaceholder[heName];
      }
      console.log('[he-home] 切换预订类型：' + heName);
    });
  }

  /* ---------------- 4. 城市选择 ---------------- */
  function heInitCity() {
    var heCityBtn = document.getElementById('he_cityBtn');
    var heCityPanel = document.getElementById('he_cityPanel');
    if (!heCityBtn || !heCityPanel) {
      return;
    }

    function heClosePanel() {
      heCityPanel.hidden = true;
      heCityBtn.setAttribute('aria-expanded', 'false');
    }

    heCityBtn.addEventListener('click', function (heEvent) {
      heEvent.stopPropagation();
      var heOpen = heCityPanel.hidden;
      heCityPanel.hidden = !heOpen;
      heCityBtn.setAttribute('aria-expanded', heOpen ? 'true' : 'false');
    });

    heCityPanel.addEventListener('click', function (heEvent) {
      var heTarget = heEvent.target.closest('button[data-he-city]');
      if (!heTarget) {
        return;
      }
      heSyncCity(heTarget.getAttribute('data-he-city'));
      heClosePanel();
    });

    document.addEventListener('click', function (heEvent) {
      if (!heCityPanel.hidden && !heEvent.target.closest('.he_city')) {
        heClosePanel();
      }
    });

    document.addEventListener('keydown', function (heEvent) {
      if (heEvent.key === 'Escape') {
        heClosePanel();
      }
    });
  }

  /* ---------------- 5. 热门 chips ---------------- */
  function heInitChips() {
    var heBox = document.getElementById('he_chips');
    var heInput = document.getElementById('he_keyword');
    if (!heBox) {
      return;
    }

    heBox.addEventListener('click', function (heEvent) {
      var heChip = heEvent.target.closest('.he_chip');
      if (!heChip) {
        return;
      }
      var heCity = heChip.getAttribute('data-he-city') || heState.heCity;
      var heKeyword = heChip.getAttribute('data-he-kw') || '';
      heSyncCity(heCity);
      if (heInput) {
        heInput.value = heKeyword;
      }
      heSyncKeyword(heKeyword);
      heToast('已填入 ' + heCity + ' · ' + heKeyword);
      console.log('[he-home] 点击热门地：', heCity, heKeyword);
    });
  }

  /* ---------------- 6. 查询跳转 ---------------- */
  function heBuildUrl() {
    var heParams = new URLSearchParams();
    var heCity = heState.heAiCity || heState.heCity;
    if (heCity) {
      heParams.set('city', heCity);
    }
    var heWords = [];
    if (heState.heKeyword) {
      heWords.push(heState.heKeyword);
    }
    heState.heAiKeywords.forEach(function (heWord) {
      if (heWords.indexOf(heWord) === -1) {
        heWords.push(heWord);
      }
    });
    if (heWords.length) {
      heParams.set('keyword', heWords.join(','));
    }
    if (heState.heAiTier) {
      heParams.set('brand_tier', heState.heAiTier);
    }
    return 'list.html?' + heParams.toString();
  }

  function heGoList() {
    var heUrl = heBuildUrl();
    console.log('[he-home] 查询跳转：', heUrl);
    window.location.href = heUrl;
  }

  function heInitQuery() {
    var heQueryBtn = document.getElementById('he_queryBtn');
    var heMiniQuery = document.getElementById('he_miniQuery');
    var heInput = document.getElementById('he_keyword');
    var heEyeBtn = document.getElementById('he_eyeBtn');
    var hePriceBtn = document.getElementById('he_priceBtn');
    var heScanBtn = document.getElementById('he_scanBtn');

    if (heInput) {
      heInput.addEventListener('input', function () {
        heSyncKeyword(heInput.value.trim());
      });
      heInput.addEventListener('keydown', function (heEvent) {
        if (heEvent.key === 'Enter') {
          heEvent.preventDefault();
          heSyncKeyword(heInput.value.trim());
          heGoList();
        }
      });
    }

    if (heQueryBtn) {
      heQueryBtn.addEventListener('click', heGoList);
    }
    if (heMiniQuery) {
      heMiniQuery.addEventListener('click', heGoList);
    }
    if (heEyeBtn) {
      heEyeBtn.addEventListener('click', function () {
        if (heInput) {
          heInput.focus();
        }
        heToast('试试输入酒店名、商圈或地标，如「外滩」');
      });
    }
    if (hePriceBtn) {
      hePriceBtn.addEventListener('click', function () {
        heToast('品牌/价格筛选将在酒店列表页生效');
      });
    }
    if (heScanBtn) {
      heScanBtn.addEventListener('click', function () {
        heToast('扫一扫（演示）');
      });
    }
  }

  /* ---------------- 7. AI 自然语言解析 ---------------- */
  function heRenderTags() {
    var heBox = document.getElementById('he_aiTags');
    if (!heBox) {
      return;
    }

    var heHtml = '';
    if (heState.heAiCity) {
      heHtml += '<span class="he_ai__tag"><strong>城市</strong>' + heEscape(heState.heAiCity) +
        '<button type="button" data-he-key="city" aria-label="删除城市条件">×</button></span>';
    }
    if (heState.heAiTier) {
      heHtml += '<span class="he_ai__tag"><strong>档次</strong>' + heEscape(heState.heAiTier) +
        '<button type="button" data-he-key="tier" aria-label="删除档次条件">×</button></span>';
    }
    heState.heAiKeywords.forEach(function (heWord, heIndex) {
      heHtml += '<span class="he_ai__tag"><strong>关键词</strong>' + heEscape(heWord) +
        '<button type="button" data-he-key="keyword" data-he-index="' + heIndex +
        '" aria-label="删除关键词">×</button></span>';
    });
    if (heState.heAiDate) {
      heHtml += '<span class="he_ai__tag"><strong>入住</strong>' + heEscape(heState.heAiDate) + '</span>';
    }
    heBox.innerHTML = heHtml;
  }

  function heInitTagRemove() {
    var heBox = document.getElementById('he_aiTags');
    if (!heBox) {
      return;
    }
    heBox.addEventListener('click', function (heEvent) {
      var heBtn = heEvent.target.closest('button[data-he-key]');
      if (!heBtn) {
        return;
      }
      var heKey = heBtn.getAttribute('data-he-key');
      if (heKey === 'city') {
        heState.heAiCity = '';
        heSyncCity(heState.heBaseCity);
      } else if (heKey === 'tier') {
        heState.heAiTier = '';
      } else if (heKey === 'keyword') {
        heState.heAiKeywords.splice(Number(heBtn.getAttribute('data-he-index')), 1);
      }
      heRenderTags();
      console.log('[he-home] 删除 AI 条件：' + heKey, heState);
    });
  }

  function heShowTip(heText, heIsError) {
    var heTip = document.getElementById('he_aiTip');
    if (!heTip) {
      return;
    }
    heTip.hidden = !heText;
    heTip.textContent = heText || '';
    heTip.classList.toggle('he_is-error', Boolean(heIsError));
  }

  function heInitAi() {
    var heBtn = document.getElementById('he_aiBtn');
    var heInput = document.getElementById('he_aiInput');
    if (!heBtn || !heInput) {
      return;
    }

    async function heParse() {
      var heText = heInput.value.trim();
      if (!heText) {
        heShowTip('请先描述你的住宿需求，例如「杭州出差，想住西湖附近」', true);
        heInput.focus();
        return;
      }

      heBtn.disabled = true;
      heBtn.classList.add('he_is-loading');
      heBtn.textContent = '解析中';
      heShowTip('AI 正在理解你的需求…', false);

      try {
        var heResponse = await fetch('/api/ai/parse-query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: heText })
        });
        var heResult = await heResponse.json();
        console.log('[he-home] AI 解析请求：', heText);
        console.log('[he-home] AI 解析返回：', heResult);

        if (heResult.code !== 0) {
          throw new Error(heResult.msg || '解析失败');
        }

        var heData = heResult.data || {};
        heState.heAiCity = heData.city || '';
        heState.heAiTier = heData.brand_tier || '';
        heState.heAiKeywords = Array.isArray(heData.keywords) ? heData.keywords.slice() : [];
        heState.heAiDate = heData.checkin_date || '';

        if (heState.heAiCity) {
          heSyncCity(heState.heAiCity, false);
        }
        heRenderTags();

        var heCount = (heState.heAiCity ? 1 : 0) + (heState.heAiTier ? 1 : 0) +
          heState.heAiKeywords.length + (heState.heAiDate ? 1 : 0);
        heShowTip(
          heCount
            ? '解析完成（' + (heData.source === 'llm' ? '大模型' : '本地规则') + '），识别 ' + heCount + ' 个条件，可点 × 删除'
            : '没有识别到有效条件，换个说法再试试',
          !heCount
        );
      } catch (heError) {
        console.error('[he-home] AI 解析失败：', heError);
        heShowTip('解析失败：' + heError.message, true);
      } finally {
        heBtn.disabled = false;
        heBtn.classList.remove('he_is-loading');
        heBtn.textContent = 'AI 解析';
      }
    }

    heBtn.addEventListener('click', heParse);
    heInput.addEventListener('keydown', function (heEvent) {
      if (heEvent.key === 'Enter') {
        heEvent.preventDefault();
        heParse();
      }
    });
  }

  /* ---------------- 8. 新客券 ---------------- */
  function heInitNewUser() {
    var heCard = document.getElementById('he_newuser');
    var heClose = document.getElementById('he_newuserClose');
    var heGet = document.getElementById('he_newuserBtn');

    if (heCard && heClose) {
      heClose.addEventListener('click', function () {
        heCard.classList.add('he_is-hide');
        setTimeout(function () {
          heCard.hidden = true;
        }, 260);
        console.log('[he-home] 关闭新客专享卡');
      });
    }

    if (heGet) {
      heGet.addEventListener('click', function () {
        heToast('新客礼包已领取，可在「我的」查看');
        console.log('[he-home] 领取新客券');
      });
    }
  }

  /* ---------------- 9. 玩法卡 ---------------- */
  function heInitPlay() {
    var heGrid = document.querySelector('.he_play__grid');
    if (!heGrid) {
      return;
    }

    heGrid.addEventListener('click', function (heEvent) {
      var heBtn = heEvent.target.closest('.he_play__btn');
      if (!heBtn) {
        return;
      }
      var heType = heBtn.getAttribute('data-he-play');
      console.log('[he-home] 玩法点击：' + heType);

      if (heType === 'draw') {
        var heReward = ['88 积分', '888 积分', '1000 积分', '谢谢参与，明天再来'][Math.floor(Math.random() * 4)];
        heToast('试手气结果：' + heReward);
        return;
      }
      window.location.href = 'brand.html';
    });
  }

  /* ---------------- 10. 华住品牌 ---------------- */
  function heRenderBrands(heTier) {
    var heBox = document.getElementById('he_brandList');
    if (!heBox) {
      return;
    }
    var heTiers = HE_TIER_MAP[heTier] || [];
    var heList = heBrandData.filter(function (heItem) {
      return heTiers.indexOf(heItem.he_tier) !== -1;
    });

    if (!heList.length) {
      heBox.innerHTML = '<p class="he_tip">该分类品牌即将上线，敬请期待</p>';
      return;
    }

    heBox.innerHTML = heList.map(function (heItem) {
      var heSlogan = HE_BRAND_SLOGANS[heItem.he_name] || String(heItem.he_desc || '').slice(0, 12);
      var heImg = HE_BRAND_IMGS[Number(heItem.he_id) % HE_BRAND_IMGS.length];
      return (
        '<a class="he_brand" href="list.html?brand_tier=' + encodeURIComponent(heItem.he_tier) + '">' +
          '<img class="he_brand__img" src="' + heImg + '" alt="' + heEscape(heItem.he_name) + '" loading="lazy">' +
          '<span class="he_brand__mask" aria-hidden="true"></span>' +
          '<span class="he_brand__name">' + heEscape(heItem.he_name) + '酒店</span>' +
          '<span class="he_brand__slogan">' + heEscape(heSlogan) + '</span>' +
        '</a>'
      );
    }).join('');
  }

  async function heLoadBrands() {
    var heBox = document.getElementById('he_brandList');
    if (!heBox) {
      return;
    }
    try {
      var heResponse = await fetch('/api/brands');
      var heResult = await heResponse.json();
      console.log('[he-home] 品牌接口返回：', heResult);
      if (heResult.code !== 0) {
        throw new Error(heResult.msg || '品牌加载失败');
      }
      heBrandData = (heResult.data && heResult.data.list) || [];
      heRenderBrands('中档');
    } catch (heError) {
      console.error('[he-home] 品牌加载失败：', heError);
      heBox.innerHTML = '<p class="he_tip">品牌加载失败，请确认后端服务已启动（端口 8510）</p>';
    }
  }

  function heInitBrandTabs() {
    var heTabs = document.getElementById('he_brandTabs');
    if (!heTabs) {
      return;
    }
    heTabs.addEventListener('click', function (heEvent) {
      var heBtn = heEvent.target.closest('.he_brands__tab');
      if (!heBtn) {
        return;
      }
      var heTabList = heTabs.querySelectorAll('.he_brands__tab');
      for (var heI = 0; heI < heTabList.length; heI++) {
        var heActive = heTabList[heI] === heBtn;
        heTabList[heI].classList.toggle('he_is-active', heActive);
        heTabList[heI].setAttribute('aria-selected', heActive ? 'true' : 'false');
      }
      var heTier = heBtn.getAttribute('data-he-tier');
      heRenderBrands(heTier);
      console.log('[he-home] 切换品牌档次：' + heTier);
    });
  }

  /* ---------------- 11. 吸顶迷你栏 ---------------- */
  function heInitSticky() {
    var heMinibar = document.getElementById('he_minibar');
    if (!heMinibar) {
      return;
    }

    function heOnScroll() {
      var heShow = window.scrollY > 190;
      if (heMinibar.classList.contains('he_is-show') === heShow) {
        return;
      }
      heMinibar.classList.toggle('he_is-show', heShow);
      heMinibar.setAttribute('aria-hidden', heShow ? 'false' : 'true');
    }

    window.addEventListener('scroll', heOnScroll, { passive: true });
    heOnScroll();
  }

  /* ---------------- 启动 ---------------- */
  heInitHeader();
  heInitDates();
  heInitTabs();
  heInitCity();
  heInitChips();
  heInitQuery();
  heInitTagRemove();
  heInitAi();
  heInitNewUser();
  heInitPlay();
  heInitBrandTabs();
  heLoadBrands();
  heInitSticky();
})();

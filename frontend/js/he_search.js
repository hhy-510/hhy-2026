/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// AI 搜索页：自然语言解析 + 条件标签 + 酒店结果列表
(function () {
  'use strict';

  var heForm = document.getElementById('he_searchForm');
  var heInput = document.getElementById('he_searchInput');
  var heParseBtn = document.getElementById('he_parseBtn');
  var heTagsBox = document.getElementById('he_aiTags');
  var heTip = document.getElementById('he_searchTip');
  var heSearchBtn = document.getElementById('he_doSearch');
  var heClearBtn = document.getElementById('he_clearBtn');
  var heResultBox = document.getElementById('he_resultBox');
  var heTotalText = document.getElementById('he_totalText');
  var heToastEl = document.getElementById('he_toast');

  var heState = {
    heCity: '',
    heTier: '',
    heKeywords: [],
    heDate: '',
    heSeq: 0
  };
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
      console.error('[he-search] 读取浏览记录失败：', heError);
      return [];
    }
  }

  function hePushRecent(heHotelId) {
    var heRecent = heReadRecent().filter(function (heId) {
      return heId !== heHotelId;
    });
    heRecent.push(heHotelId);
    localStorage.setItem('he_recent', JSON.stringify(heRecent.slice(-5)));
  }

  function heRenderTags() {
    if (!heTagsBox) {
      return;
    }
    var heHtml = '';
    if (heState.heCity) {
      heHtml += '<span class="he_tag"><strong>城市</strong>' + heEscape(heState.heCity) +
        '<button class="he_tag__x" type="button" data-he-key="city" aria-label="删除城市">×</button></span>';
    }
    if (heState.heTier) {
      heHtml += '<span class="he_tag"><strong>档次</strong>' + heEscape(heState.heTier) +
        '<button class="he_tag__x" type="button" data-he-key="tier" aria-label="删除档次">×</button></span>';
    }
    heState.heKeywords.forEach(function (heWord, heIndex) {
      heHtml += '<span class="he_tag">' + heEscape(heWord) +
        '<button class="he_tag__x" type="button" data-he-key="keyword" data-he-index="' + heIndex +
        '" aria-label="删除关键词">×</button></span>';
    });
    if (heState.heDate) {
      heHtml += '<span class="he_tag"><strong>入住</strong>' + heEscape(heState.heDate) + '</span>';
    }
    heTagsBox.innerHTML = heHtml;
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

  // 关键字：按条件请求，多关键词时分别查询后按 he_id 去重合并
  async function heFetchKeyword(heKeyword, heSeq) {
    var heParams = new URLSearchParams();
    heParams.set('size', '20');
    if (heState.heCity) {
      heParams.set('city', heState.heCity);
    }
    if (heState.heTier) {
      heParams.set('brand_tier', heState.heTier);
    }
    if (heKeyword) {
      heParams.set('keyword', heKeyword);
    }
    var heRecent = heReadRecent();
    if (heRecent.length) {
      heParams.set('recent', heRecent.join(','));
    }

    var heResponse = await fetch('/api/hotels?' + heParams.toString());
    var heResult = await heResponse.json();
    console.log('[he-search] 请求 keyword=' + (heKeyword || '-') + ' 返回：', heResult);
    if (heSeq !== heState.heSeq) {
      return null;
    }
    if (heResult.code !== 0) {
      throw new Error(heResult.msg || '搜索失败');
    }
    return heResult.data.list || [];
  }

  async function heSearch() {
    var heHasCondition = heState.heCity || heState.heTier || heState.heKeywords.length;
    var heSeq = ++heState.heSeq;

    if (!heHasCondition) {
      heToast('请先解析需求或输入搜索条件');
      heTotalText.textContent = '输入需求开始搜索';
      heResultBox.innerHTML = '<p class="he_listTip">AI 会先解析你的条件，再为你匹配酒店</p>';
      return;
    }

    heResultBox.innerHTML = '<p class="he_listTip">正在为你匹配酒店…</p>';

    try {
      var heKeywordGroups = heState.heKeywords.length ? heState.heKeywords : [''];
      var heLists = await Promise.all(heKeywordGroups.map(function (heKeyword) {
        return heFetchKeyword(heKeyword, heSeq);
      }));
      if (heSeq !== heState.heSeq) {
        return;
      }

      var heSeen = {};
      var heMerged = [];
      heLists.forEach(function (heList) {
        (heList || []).forEach(function (heItem) {
          if (!heSeen[heItem.he_id]) {
            heSeen[heItem.he_id] = true;
            heMerged.push(heItem);
          }
        });
      });
      heMerged.sort(function (heA, heB) {
        return Number(heB.he_score) - Number(heA.he_score);
      });

      heTotalText.textContent = '找到 ' + heMerged.length + ' 家酒店';
      if (!heMerged.length) {
        heResultBox.innerHTML = '<p class="he_listTip">未找到匹配的酒店，试试更换城市或关键词</p>';
        return;
      }
      heResultBox.innerHTML = heMerged.map(heHotelCard).join('');
    } catch (heError) {
      if (heSeq !== heState.heSeq) {
        return;
      }
      console.error('[he-search] 搜索失败：', heError);
      heTotalText.textContent = '搜索失败';
      heResultBox.innerHTML = '<p class="he_listTip he_is-error">搜索失败：' + heEscape(heError.message) +
        '<br>请确认后端服务已启动（端口 8510）</p>';
    }
  }

  function heInitForm() {
    if (!heForm) {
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

      heParseBtn.disabled = true;
      heParseBtn.textContent = '解析中…';
      heTip.classList.remove('he_is-error');
      heTip.textContent = 'AI 正在理解你的需求，请稍候…';

      try {
        var heResponse = await fetch('/api/ai/parse-query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: heText })
        });
        var heResult = await heResponse.json();
        console.log('[he-search] AI 解析返回：', heResult);

        if (heResult.code !== 0) {
          throw new Error(heResult.msg || '解析失败');
        }

        var heData = heResult.data || {};
        heState.heCity = heData.city || '';
        heState.heTier = heData.brand_tier || '';
        heState.heKeywords = Array.isArray(heData.keywords) ? heData.keywords.slice() : [];
        heState.heDate = heData.checkin_date || '';
        heRenderTags();

        heTip.textContent = '解析完成（' + (heData.source === 'llm' ? '大模型' : '本地规则') + '），可点击 × 调整条件';
        heSearch();
      } catch (heError) {
        console.error('[he-search] AI 解析失败：', heError);
        heTip.textContent = '解析失败：' + heError.message;
        heTip.classList.add('he_is-error');
      } finally {
        heParseBtn.disabled = false;
        heParseBtn.textContent = '解析';
      }
    });

    if (heSearchBtn) {
      heSearchBtn.addEventListener('click', heSearch);
    }

    if (heClearBtn) {
      heClearBtn.addEventListener('click', function () {
        heState.heCity = '';
        heState.heTier = '';
        heState.heKeywords = [];
        heState.heDate = '';
        heState.heSeq += 1;
        heInput.value = '';
        heTip.textContent = '支持城市、品牌档次、关键词与入住日期识别';
        heTip.classList.remove('he_is-error');
        heRenderTags();
        heTotalText.textContent = '输入需求开始搜索';
        heResultBox.innerHTML = '<p class="he_listTip">AI 会先解析你的条件，再为你匹配酒店</p>';
      });
    }

    if (heTagsBox) {
      heTagsBox.addEventListener('click', function (heEvent) {
        var heBtn = heEvent.target.closest('.he_tag__x');
        if (!heBtn) {
          return;
        }
        var heKey = heBtn.getAttribute('data-he-key');
        if (heKey === 'city') {
          heState.heCity = '';
        } else if (heKey === 'tier') {
          heState.heTier = '';
        } else if (heKey === 'keyword') {
          heState.heKeywords.splice(Number(heBtn.getAttribute('data-he-index')), 1);
        }
        heRenderTags();
      });
    }

    heResultBox.addEventListener('click', function (heEvent) {
      var heLink = heEvent.target.closest('.he_hotel');
      if (heLink) {
        hePushRecent(Number(heLink.getAttribute('data-he-id')));
      }
    });
  }

  // 支持从首页带参进入：?city=&brand_tier=&keywords=a,b
  function heInitFromQuery() {
    var heQuery = new URLSearchParams(window.location.search);
    heState.heCity = heQuery.get('city') || '';
    heState.heTier = heQuery.get('brand_tier') || '';
    heState.heKeywords = String(heQuery.get('keywords') || '')
      .split(',')
      .map(function (heWord) {
        return heWord.trim();
      })
      .filter(function (heWord) {
        return !!heWord;
      });

    if (!heState.heCity && !heState.heTier && !heState.heKeywords.length) {
      return;
    }

    heInput.value = [heState.heCity, heState.heKeywords.join(' ')].filter(Boolean).join(' ');
    heRenderTags();
    heTip.textContent = '已根据首页条件自动搜索';
    heSearch();
  }

  heInitForm();
  heInitFromQuery();
})();

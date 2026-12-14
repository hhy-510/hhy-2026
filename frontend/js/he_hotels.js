/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 酒店列表页：调用 /api/hotels 渲染卡片并支持搜索
(function () {
  'use strict';

  var heForm = document.getElementById('he_searchForm');
  var heCityInput = document.getElementById('he_cityInput');
  var heKeywordInput = document.getElementById('he_keywordInput');
  var heGrid = document.getElementById('he_hotelGrid');
  var heStatus = document.getElementById('he_listStatus');
  var heTotal = document.getElementById('he_total');

  function heEscape(heText) {
    var heMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(heText == null ? '' : heText).replace(/[&<>"']/g, function (heChar) {
      return heMap[heChar];
    });
  }

  function heShowStatus(heText, heIsError) {
    heStatus.textContent = heText;
    heStatus.classList.remove('he_list__status--hidden');
    heStatus.classList.toggle('he_list__status--error', Boolean(heIsError));
  }

  function heHideStatus() {
    heStatus.classList.add('he_list__status--hidden');
  }

  // 渲染酒店卡片
  function heRenderCards(heList) {
    var heHtml = '';

    heList.forEach(function (heItem, heIndex) {
      var heTags = String(heItem.he_tags || '').split(',').filter(function (heTag) {
        return heTag;
      });
      var heTagHtml = heTags.map(function (heTag) {
        return '<span>' + heEscape(heTag) + '</span>';
      }).join('');

      heHtml +=
        '<article class="he_hotel">' +
          '<div class="he_hotel__cover he_hotel__cover--' + (heIndex % 5) + '">' +
            '<span class="he_hotel__brand">' + heEscape(heItem.he_brand) + '</span>' +
            '<span class="he_hotel__score">' + Number(heItem.he_score).toFixed(1) + ' 分</span>' +
          '</div>' +
          '<div class="he_hotel__body">' +
            '<h3 class="he_hotel__name">' + heEscape(heItem.he_name) + '</h3>' +
            '<p class="he_hotel__loc">' + heEscape(heItem.he_city) + ' · ' + heEscape(heItem.he_district) + '</p>' +
            '<p class="he_hotel__desc">' + heEscape(heItem.he_desc) + '</p>' +
            '<div class="he_hotel__tags">' + heTagHtml + '</div>' +
            '<div class="he_hotel__foot">' +
              '<span class="he_hotel__price"><strong>¥' + Number(heItem.he_price).toFixed(0) + '</strong>起/晚</span>' +
              '<span class="he_hotel__star">' + Number(heItem.he_star) + ' 星</span>' +
            '</div>' +
          '</div>' +
        '</article>';
    });

    heGrid.innerHTML = heHtml;
  }

  async function heLoadHotels() {
    var heCity = heCityInput.value.trim();
    var heKeyword = heKeywordInput.value.trim();
    var heQuery = '?city=' + encodeURIComponent(heCity) + '&keyword=' + encodeURIComponent(heKeyword);

    heShowStatus('正在加载酒店数据…', false);
    heGrid.innerHTML = '';

    try {
      var heResponse = await fetch('/api/hotels' + heQuery);
      var heResult = await heResponse.json();
      console.log('[he-hotels] 接口返回：', heResult);

      if (heResult.code !== 0) {
        console.error('[he-hotels] 获取酒店列表失败：', heResult.msg);
        heTotal.textContent = '0';
        heShowStatus(heResult.msg || '获取酒店列表失败', true);
        return;
      }

      var heList = heResult.data.list || [];
      heTotal.textContent = String(heResult.data.total || 0);

      if (!heList.length) {
        heShowStatus('未找到符合条件的酒店，请更换城市或关键词', false);
        return;
      }

      heHideStatus();
      heRenderCards(heList);
    } catch (heError) {
      console.error('[he-hotels] 请求异常：', heError);
      heTotal.textContent = '0';
      heShowStatus('无法获取酒店列表，请确认后端服务已启动（端口 8510）', true);
    }
  }

  heForm.addEventListener('submit', function (heEvent) {
    heEvent.preventDefault();
    heLoadHotels();
  });

  heLoadHotels();
})();

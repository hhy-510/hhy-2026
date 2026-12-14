/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 科技新闻列表页：调用 /api/news 渲染新闻数据，并展示后端接口链接
(function () {
  'use strict';

  var heApiLink = document.getElementById('he_apiLink');
  var heListBox = document.getElementById('he_newsList');
  var heStatus = document.getElementById('he_newsStatus');
  var heTotal = document.getElementById('he_total');
  var heApiPath = '/api/news';

  function heEscape(heText) {
    var heMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(heText == null ? '' : heText).replace(/[&<>"']/g, function (heChar) {
      return heMap[heChar];
    });
  }

  function heShowStatus(heText, heIsError) {
    heStatus.textContent = heText;
    heStatus.classList.remove('he_news__status--hidden');
    heStatus.classList.toggle('he_news__status--error', Boolean(heIsError));
  }

  function heHideStatus() {
    heStatus.classList.add('he_news__status--hidden');
  }

  // 页面展示后端接口的完整地址
  function heInitApiLink() {
    var heUrl = window.location.origin + heApiPath;
    heApiLink.href = heApiPath;
    heApiLink.textContent = 'GET ' + heUrl;
    heApiLink.title = '点击查看接口返回的原始 JSON';
  }

  function heRenderNews(heList) {
    var heHtml = '';

    heList.forEach(function (heItem, heIndex) {
      heHtml +=
        '<article class="he_news">' +
          '<span class="he_news__index">' + String(heIndex + 1).padStart(2, '0') + '</span>' +
          '<div class="he_news__body">' +
            '<h3 class="he_news__name">' + heEscape(heItem.he_title) + '</h3>' +
            '<p class="he_news__summary">' + heEscape(heItem.he_summary) + '</p>' +
            '<div class="he_news__meta">' +
              '<span class="he_news__tag">' + heEscape(heItem.he_category) + '</span>' +
              '<span>' + heEscape(heItem.he_source) + '</span>' +
              '<span>' + heEscape(heItem.he_publish_time) + '</span>' +
            '</div>' +
          '</div>' +
        '</article>';
    });

    heListBox.innerHTML = heHtml;
  }

  async function heLoadNews() {
    heShowStatus('正在加载新闻数据…', false);
    heListBox.innerHTML = '';

    try {
      var heResponse = await fetch(heApiPath);
      var heResult = await heResponse.json();
      console.log('[he-news] 接口返回：', heResult);

      if (heResult.code !== 0) {
        console.error('[he-news] 获取新闻失败：', heResult.msg);
        heTotal.textContent = '0';
        heShowStatus(heResult.msg || '获取新闻失败', true);
        return;
      }

      var heList = heResult.data.list || [];
      heTotal.textContent = String(heResult.data.total || 0);

      if (!heList.length) {
        heShowStatus('暂无科技新闻数据', false);
        return;
      }

      heHideStatus();
      heRenderNews(heList);
    } catch (heError) {
      console.error('[he-news] 请求异常：', heError);
      heTotal.textContent = '0';
      heShowStatus('无法获取新闻数据，请确认后端服务已启动（端口 8510）', true);
    }
  }

  heInitApiLink();
  heLoadNews();
})();

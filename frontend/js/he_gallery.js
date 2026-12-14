/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 图文列表页：调用 /api/gallery 渲染图文，并展示后端接口链接
(function () {
  'use strict';

  var heApiLink = document.getElementById('he_apiLink');
  var heListBox = document.getElementById('he_galleryList');
  var heStatus = document.getElementById('he_galleryStatus');
  var heTotal = document.getElementById('he_total');
  var heApiPath = '/api/gallery';

  function heEscape(heText) {
    var heMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(heText == null ? '' : heText).replace(/[&<>"']/g, function (heChar) {
      return heMap[heChar];
    });
  }

  function heShowStatus(heText, heIsError) {
    heStatus.textContent = heText;
    heStatus.classList.remove('he_gallery__status--hidden');
    heStatus.classList.toggle('he_gallery__status--error', Boolean(heIsError));
  }

  function heHideStatus() {
    heStatus.classList.add('he_gallery__status--hidden');
  }

  // 页面展示后端接口的完整地址
  function heInitApiLink() {
    heApiLink.href = heApiPath;
    heApiLink.textContent = 'GET ' + window.location.origin + heApiPath;
    heApiLink.title = '点击查看接口返回的原始 JSON';
  }

  function heRenderGallery(heList) {
    var heHtml = '';

    heList.forEach(function (heItem) {
      heHtml +=
        '<article class="he_galleryCard">' +
          '<div class="he_galleryCard__img">' +
            '<img src="' + heEscape(heItem.he_img) + '" alt="' + heEscape(heItem.he_title) + '" loading="lazy">' +
          '</div>' +
          '<div class="he_galleryCard__body">' +
            '<span class="he_galleryCard__tag">' + heEscape(heItem.he_tag) + '</span>' +
            '<h3 class="he_galleryCard__title">' + heEscape(heItem.he_title) + '</h3>' +
            '<p class="he_galleryCard__desc">' + heEscape(heItem.he_desc) + '</p>' +
            '<div class="he_galleryCard__meta">' +
              '<span>' + heEscape(heItem.he_author) + '</span>' +
              '<span>' + heEscape(heItem.he_created_at) + '</span>' +
            '</div>' +
          '</div>' +
        '</article>';
    });

    heListBox.innerHTML = heHtml;
  }

  async function heLoadGallery() {
    heShowStatus('正在加载图文数据…', false);
    heListBox.innerHTML = '';

    try {
      var heResponse = await fetch(heApiPath);
      var heResult = await heResponse.json();
      console.log('[he-gallery] 接口返回：', heResult);

      if (heResult.code !== 0) {
        console.error('[he-gallery] 获取图文失败：', heResult.msg);
        heTotal.textContent = '0';
        heShowStatus(heResult.msg || '获取图文失败', true);
        return;
      }

      var heList = heResult.data.list || [];
      heTotal.textContent = String(heResult.data.total || 0);

      if (!heList.length) {
        heShowStatus('暂无图文数据', false);
        return;
      }

      heHideStatus();
      heRenderGallery(heList);
    } catch (heError) {
      console.error('[he-gallery] 请求异常：', heError);
      heTotal.textContent = '0';
      heShowStatus('无法获取图文数据，请确认后端服务已启动（端口 8510）', true);
    }
  }

  heInitApiLink();
  heLoadGallery();
})();

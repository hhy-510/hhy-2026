/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 品牌矩阵页：按档次分组展示 /api/brands 数据
(function () {
  'use strict';

  var heGroupsBox = document.getElementById('he_brandGroups');
  var HE_TIER_ORDER = ['奢华', '高档', '中高档', '中档', '经济型'];
  // 分组展示名（接口返回的档次值 -> 页面分组名），跳转仍使用接口原始值
  var HE_TIER_LABEL = {
    '奢华': '奢华',
    '高档': '高档',
    '中高档': '精选',
    '中档': '中档',
    '经济型': '国民'
  };

  function heEscape(heText) {
    var heMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(heText == null ? '' : heText).replace(/[&<>"']/g, function (heChar) {
      return heMap[heChar];
    });
  }

  function heTierLabel(heTier) {
    return HE_TIER_LABEL[heTier] || heTier;
  }

  function heBrandCard(heItem) {
    var heIcon = /^he-icon-[a-z]+$/.test(String(heItem.he_logo || '')) ? heItem.he_logo : 'he-icon-hotel';
    var heTier = heItem.he_tier || '';

    return (
      '<a class="he_brandcard" href="list.html?brand_tier=' + encodeURIComponent(heTier) + '">' +
        '<span class="he_brandcard__icon">' +
          '<svg class="he_icon" aria-hidden="true"><use href="#' + heIcon + '"></use></svg>' +
        '</span>' +
        '<span class="he_brandcard__name">' + heEscape(heItem.he_name) + '</span>' +
        '<span class="he_brandcard__tier">' + heEscape(heTierLabel(heTier)) + '</span>' +
        '<span class="he_brandcard__desc">' + heEscape(heItem.he_desc) + '</span>' +
        '<span class="he_brandcard__more">查看该档次酒店' +
          '<svg class="he_icon" aria-hidden="true"><use href="#he-icon-arrow"></use></svg>' +
        '</span>' +
      '</a>'
    );
  }

  function heRenderBrands(heList) {
    if (!heGroupsBox) {
      return;
    }
    if (!heList.length) {
      heGroupsBox.innerHTML = '<p class="he_tip">暂无品牌数据</p>';
      return;
    }

    var heGrouped = {};
    heList.forEach(function (heItem) {
      var heTier = heItem.he_tier || '其他';
      if (!heGrouped[heTier]) {
        heGrouped[heTier] = [];
      }
      heGrouped[heTier].push(heItem);
    });

    var heTiers = HE_TIER_ORDER.filter(function (heTier) {
      return heGrouped[heTier] && heGrouped[heTier].length;
    });
    Object.keys(heGrouped).forEach(function (heTier) {
      if (heTiers.indexOf(heTier) === -1) {
        heTiers.push(heTier);
      }
    });

    heGroupsBox.innerHTML = heTiers.map(function (heTier, heIndex) {
      var heBrands = heGrouped[heTier].slice().sort(function (heA, heB) {
        return Number(heA.he_sort) - Number(heB.he_sort);
      });
      return (
        '<section class="he_group' + (heBrands.length === 1 ? ' he_group--single' : '') +
          '" style="animation-delay:' + (heIndex * 0.06).toFixed(2) + 's">' +
          '<div class="he_group__head">' +
            '<h2 class="he_group__title">' + heEscape(heTierLabel(heTier)) + '</h2>' +
            '<span class="he_group__count">' + heBrands.length + ' 个品牌</span>' +
          '</div>' +
          '<div class="he_group__grid">' + heBrands.map(heBrandCard).join('') + '</div>' +
        '</section>'
      );
    }).join('');

    console.log('[he-brand] 品牌分组渲染完成：', heTiers);
  }

  async function heLoadBrands() {
    if (!heGroupsBox) {
      return;
    }
    try {
      var heResponse = await fetch('/api/brands');
      var heResult = await heResponse.json();
      console.log('[he-brand] 品牌接口返回：', heResult);

      if (heResult.code !== 0) {
        throw new Error(heResult.msg || '品牌加载失败');
      }
      heRenderBrands(heResult.data.list || []);
    } catch (heError) {
      console.error('[he-brand] 品牌加载失败：', heError);
      heGroupsBox.innerHTML = '<p class="he_tip he_is-error">品牌加载失败：' + heEscape(heError.message) +
        '<br>请确认后端服务已启动（端口 8510）</p>';
    }
  }

  heLoadBrands();
})();

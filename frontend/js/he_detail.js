/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 酒店详情页：详情渲染、房型/设施/评价 Tab、收藏与预订提示
(function () {
  'use strict';

  var heQuery = new URLSearchParams(window.location.search);
  var heHotelId = Number(heQuery.get('id'));

  var heMain = document.getElementById('he_detailMain');
  var heErrorBox = document.getElementById('he_errorBox');
  var heErrorMsg = document.getElementById('he_errorMsg');
  var heBookingBar = document.getElementById('he_bookingBar');
  var heFavBtn = document.getElementById('he_favBtn');
  var heFavText = document.getElementById('he_favText');
  var heTabs = document.getElementById('he_tabs');
  var heToastEl = document.getElementById('he_toast');

  var heFavorited = false;
  var heToastTimer = null;
  var heTabBoxes = document.querySelectorAll('.he_tabbox');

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

  function heShowError(heText) {
    if (heMain) {
      heMain.hidden = true;
    }
    if (heBookingBar) {
      heBookingBar.hidden = true;
    }
    if (heErrorBox) {
      heErrorBox.hidden = false;
    }
    if (heErrorMsg) {
      heErrorMsg.textContent = heText;
    }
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
      console.error('[he-detail] 读取浏览记录失败：', heError);
      return [];
    }
  }

  function hePushRecent() {
    var heRecent = heReadRecent().filter(function (heId) {
      return heId !== heHotelId;
    });
    heRecent.push(heHotelId);
    localStorage.setItem('he_recent', JSON.stringify(heRecent.slice(-5)));
    console.log('[he-detail] 浏览记录已更新：', heRecent.slice(-5));
  }

  function heRenderRooms(heRooms) {
    var heBox = document.getElementById('he_roomList');
    if (!heBox) {
      return;
    }
    if (!heRooms || !heRooms.length) {
      heBox.innerHTML = '<p class="he_tip">暂无房型信息</p>';
      return;
    }
    heBox.innerHTML = heRooms.map(function (heRoom) {
      return (
        '<div class="he_room">' +
          '<div>' +
            '<span class="he_room__name">' + heEscape(heRoom.name) + '</span>' +
            '<span class="he_room__sub">可免费取消 · 含双早</span>' +
          '</div>' +
          '<span class="he_room__price">¥' + Number(heRoom.price).toFixed(0) + '<small> /晚</small></span>' +
        '</div>'
      );
    }).join('');
  }

  function heRenderFacilities(heFacilities) {
    var heBox = document.getElementById('he_facilityList');
    if (!heBox) {
      return;
    }
    if (!heFacilities || !heFacilities.length) {
      heBox.innerHTML = '<p class="he_tip">暂无设施信息</p>';
      return;
    }
    heBox.innerHTML = heFacilities.map(function (heItem) {
      return (
        '<span class="he_facility">' +
          '<svg class="he_icon" aria-hidden="true"><use href="#he-icon-wifi"></use></svg>' +
          heEscape(heItem) +
        '</span>'
      );
    }).join('');
  }

  function heRenderReviews(heScore) {
    var heScoreText = Number(heScore).toFixed(1);
    var heScoreEl = document.getElementById('he_reviewScore');
    if (heScoreEl) {
      heScoreEl.textContent = heScoreText;
    }
    var heList = document.getElementById('he_reviewList');
    if (!heList) {
      return;
    }
    var heReviews = [
      { heName: '会员 138****0001', heText: '位置很好，前台办理入住很快，房间安静。' },
      { heName: '会员 139****2233', heText: '床品舒适，含早品类丰富，下次还会再订。' },
      { heName: '会员 137****6688', heText: '交通方便，周边配套齐全，性价比不错。' }
    ];
    heList.innerHTML = heReviews.map(function (heItem) {
      return (
        '<div class="he_review__item">' +
          '<div class="he_review__user">' + heEscape(heItem.heName) +
            '<span>' + heEscape(heScoreText) + ' 分</span>' +
          '</div>' +
          '<p class="he_review__text">' + heEscape(heItem.heText) + '</p>' +
        '</div>'
      );
    }).join('');
  }

  function heRenderDetail(heData) {
    document.getElementById('he_coverImg').src = heData.he_cover_img || 'images/he_img_hotel_room.jpg';
    document.getElementById('he_coverTier').textContent = heData.he_brand_tier || '酒店';
    document.getElementById('he_name').textContent = heData.he_name || '酒店详情';
    document.getElementById('he_score').textContent = heData.he_score == null ? '—' : Number(heData.he_score).toFixed(1) + ' 分';
    document.getElementById('he_star').textContent = Number(heData.he_star) + ' 星酒店';
    document.getElementById('he_brand').textContent = heData.he_brand || '';
    document.getElementById('he_address').textContent =
      [heData.he_city, heData.he_district, heData.he_address].filter(Boolean).join(' · ');
    document.getElementById('he_desc').textContent = heData.he_desc || '';
    document.getElementById('he_bottomPrice').textContent = '¥' + Number(heData.he_price).toFixed(0);

    var heTagList = String(heData.he_tags || '').split(',').filter(function (heTag) {
      return !!heTag.trim();
    });
    document.getElementById('he_tags').innerHTML = heTagList.map(function (heTag) {
      return '<span class="he_tag">' + heEscape(heTag.trim()) + '</span>';
    }).join('');

    heRenderRooms(heData.he_rooms);
    heRenderFacilities(heData.he_facilities);
    heRenderReviews(heData.he_score);

    if (heBookingBar) {
      heBookingBar.hidden = false;
    }
  }

  function heSetFavoriteState(heActive) {
    heFavorited = !!heActive;
    if (!heFavBtn) {
      return;
    }
    heFavBtn.classList.toggle('he_is-active', heFavorited);
    if (heFavText) {
      heFavText.textContent = heFavorited ? '已收藏' : '收藏';
    }
  }

  async function heLoadFavoriteState() {
    var heToken = localStorage.getItem('he_token');
    if (!heToken) {
      heSetFavoriteState(false);
      return;
    }
    try {
      var heResponse = await fetch('/api/favorite/list', {
        headers: { Authorization: 'Bearer ' + heToken }
      });
      var heResult = await heResponse.json();
      console.log('[he-detail] 收藏列表返回：', heResult);
      if (heResult.code !== 0) {
        return;
      }
      var heList = heResult.data.list || [];
      var heExists = heList.some(function (heItem) {
        return Number(heItem.he_id) === heHotelId;
      });
      heSetFavoriteState(heExists);
    } catch (heError) {
      console.error('[he-detail] 获取收藏状态失败：', heError);
    }
  }

  function heInitTabs() {
    if (!heTabs) {
      return;
    }
    heTabs.addEventListener('click', function (heEvent) {
      var heBtn = heEvent.target.closest('.he_tabs__item');
      if (!heBtn) {
        return;
      }
      var heTab = heBtn.getAttribute('data-he-tab');
      var heButtons = heTabs.querySelectorAll('.he_tabs__item');
      for (var heIndex = 0; heIndex < heButtons.length; heIndex++) {
        heButtons[heIndex].classList.toggle('he_is-active', heButtons[heIndex] === heBtn);
      }
      for (var heJ = 0; heJ < heTabBoxes.length; heJ++) {
        heTabBoxes[heJ].classList.toggle(
          'he_is-active',
          heTabBoxes[heJ].getAttribute('data-he-panel') === heTab
        );
      }
    });
  }

  async function heLoadDetail() {
    if (!Number.isInteger(heHotelId) || heHotelId <= 0) {
      heShowError('缺少酒店 ID 参数或参数不合法，无法显示详情');
      console.error('[he-detail] 无效的酒店 ID：', heQuery.get('id'));
      return;
    }

    try {
      var heResponse = await fetch('/api/hotels/' + heHotelId);
      var heResult = await heResponse.json();
      console.log('[he-detail] 详情接口返回：', heResult);

      if (heResult.code !== 0) {
        heShowError(heResult.msg || '酒店不存在');
        return;
      }
      heRenderDetail(heResult.data);
      hePushRecent();
      heLoadFavoriteState();
    } catch (heError) {
      console.error('[he-detail] 获取详情失败：', heError);
      heShowError('请求失败，请确认后端服务已启动（端口 8510）');
    }
  }

  function heInitFavorite() {
    if (!heFavBtn) {
      return;
    }
    heFavBtn.addEventListener('click', async function () {
      var heToken = localStorage.getItem('he_token');
      if (!heToken) {
        heToast('请先登录后再收藏');
        setTimeout(function () {
          window.location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + heHotelId);
        }, 900);
        return;
      }

      heFavBtn.disabled = true;
      try {
        var heResponse = await fetch('/api/favorite/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + heToken
          },
          body: JSON.stringify({ hotelId: heHotelId })
        });
        var heResult = await heResponse.json();
        console.log('[he-detail] 收藏接口返回：', heResult);

        if (heResult.code === 401) {
          localStorage.removeItem('he_token');
          localStorage.removeItem('he_user');
          heToast('登录已过期，请重新登录');
          setTimeout(function () {
            window.location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + heHotelId);
          }, 900);
          return;
        }
        if (heResult.code !== 0) {
          throw new Error(heResult.msg || '收藏失败');
        }
        heSetFavoriteState(heResult.data.favorited);
        heToast(heResult.data.favorited ? '已加入收藏' : '已取消收藏');
      } catch (heError) {
        console.error('[he-detail] 收藏操作失败：', heError);
        heToast(heError.message);
      } finally {
        heFavBtn.disabled = false;
      }
    });
  }

  function heInitBook() {
    var heBookBtn = document.getElementById('he_bookBtn');
    if (!heBookBtn) {
      return;
    }
    heBookBtn.addEventListener('click', function () {
      heToast('演示项目，暂未接入支付');
    });
  }

  heInitTabs();
  heInitFavorite();
  heInitBook();
  heLoadDetail();
})();

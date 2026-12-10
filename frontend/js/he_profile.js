/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 个人中心：登录态展示、收藏列表与取消收藏、退出登录、管理端入口
(function () {
  'use strict';

  var heUserCard = document.getElementById('he_userCard');
  var heGuestCard = document.getElementById('he_guestCard');
  var heFavSection = document.getElementById('he_favSection');
  var heFavList = document.getElementById('he_favList');
  var heFavCountEl = document.getElementById('he_favCount');
  var heFavCountText = document.getElementById('he_favCountText');
  var heLogoutBtn = document.getElementById('he_logout');
  var heToastEl = document.getElementById('he_toast');
  var heToastTimer = null;
  var heFavoriteTotal = 0;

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

  function heGetToken() {
    return localStorage.getItem('he_token') || '';
  }

  function heClearLogin() {
    localStorage.removeItem('he_token');
    localStorage.removeItem('he_user');
  }

  function heMaskPhone(hePhone) {
    var heValue = String(hePhone || '');
    if (heValue.length !== 11) {
      return heValue || '—';
    }
    return heValue.slice(0, 3) + '****' + heValue.slice(-4);
  }

  function heSetFavoriteCount(heCount) {
    heFavoriteTotal = Math.max(0, Number(heCount) || 0);
    if (heFavCountEl) {
      heFavCountEl.textContent = String(heFavoriteTotal);
    }
    if (heFavCountText) {
      heFavCountText.textContent = heFavoriteTotal + ' 家';
    }
  }

  function heRenderGuest() {
    if (heUserCard) {
      heUserCard.hidden = true;
    }
    if (heGuestCard) {
      heGuestCard.hidden = false;
    }
    if (heFavSection) {
      heFavSection.hidden = true;
    }
    if (heLogoutBtn) {
      heLogoutBtn.hidden = true;
    }
  }

  function heRenderUser(heUser) {
    var heNickname = heUser.he_nickname || '华住会员';
    document.getElementById('he_avatar').textContent = heNickname.slice(0, 1);
    document.getElementById('he_nickname').textContent = heNickname;
    document.getElementById('he_level').textContent = heUser.he_member_level || '银卡';
    document.getElementById('he_phone').textContent = heMaskPhone(heUser.he_phone);
    document.getElementById('he_points').textContent = String(Number(heUser.he_id || 0) * 120);

    if (heUserCard) {
      heUserCard.hidden = false;
    }
    if (heGuestCard) {
      heGuestCard.hidden = true;
    }
    if (heFavSection) {
      heFavSection.hidden = false;
    }
    if (heLogoutBtn) {
      heLogoutBtn.hidden = false;
    }

    localStorage.setItem('he_user', JSON.stringify(heUser));
  }

  function heFavRow(heItem) {
    return (
      '<div class="he_fav" data-he-id="' + Number(heItem.he_id) + '">' +
        '<a class="he_fav__main" href="detail.html?id=' + Number(heItem.he_id) + '">' +
          '<img class="he_fav__cover" src="' + heEscape(heItem.he_cover_img || 'images/he_img_hotel_room.jpg') +
            '" alt="' + heEscape(heItem.he_name) + '" loading="lazy">' +
          '<span class="he_fav__body">' +
            '<span class="he_fav__name">' + heEscape(heItem.he_name) + '</span>' +
            '<span class="he_fav__meta">' + heEscape(heItem.he_city) + ' · ' + heEscape(heItem.he_brand_tier) + '</span>' +
            '<span class="he_fav__price">¥' + Number(heItem.he_price).toFixed(0) + ' 起/晚</span>' +
          '</span>' +
        '</a>' +
        '<button class="he_fav__cancel" type="button" data-he-cancel="' + Number(heItem.he_id) + '">取消收藏</button>' +
      '</div>'
    );
  }

  function heRenderFavorites(heList) {
    if (!heFavList) {
      return;
    }
    heSetFavoriteCount(heList.length);
    if (!heList.length) {
      heFavList.innerHTML = '<p class="he_tip">还没有收藏酒店，去列表页看看吧</p>';
      return;
    }
    heFavList.innerHTML = heList.map(heFavRow).join('');
  }

  async function heLoadFavorites(heToken) {
    try {
      var heResponse = await fetch('/api/favorite/list', {
        headers: { Authorization: 'Bearer ' + heToken }
      });
      var heResult = await heResponse.json();
      console.log('[he-profile] 收藏列表返回：', heResult);

      if (heResult.code === 401) {
        heClearLogin();
        heRenderGuest();
        return;
      }
      if (heResult.code !== 0) {
        throw new Error(heResult.msg || '收藏列表加载失败');
      }
      heRenderFavorites(heResult.data.list || []);
    } catch (heError) {
      console.error('[he-profile] 加载收藏失败：', heError);
      if (heFavList) {
        heFavList.innerHTML = '<p class="he_tip">收藏加载失败，请稍后重试</p>';
      }
    }
  }

  async function heLoadProfile() {
    var heToken = heGetToken();
    if (!heToken) {
      heRenderGuest();
      return;
    }

    try {
      var heResponse = await fetch('/api/user/me', {
        headers: { Authorization: 'Bearer ' + heToken }
      });
      var heResult = await heResponse.json();
      console.log('[he-profile] 用户信息返回：', heResult);

      if (heResult.code === 401) {
        heClearLogin();
        heRenderGuest();
        return;
      }
      if (heResult.code !== 0) {
        throw new Error(heResult.msg || '获取用户信息失败');
      }

      var heData = heResult.data || {};
      var heUser = heData.user || heData;
      heRenderUser(heUser);
      heSetFavoriteCount(heData.favoriteCount != null ? heData.favoriteCount : heData.he_favoriteCount);
      heLoadFavorites(heToken);
    } catch (heError) {
      console.error('[he-profile] 加载用户信息失败：', heError);
      heRenderGuest();
      heToast('获取用户信息失败，请确认后端服务已启动');
    }
  }

  function heInitFavoriteCancel() {
    if (!heFavList) {
      return;
    }
    heFavList.addEventListener('click', async function (heEvent) {
      var heBtn = heEvent.target.closest('.he_fav__cancel');
      if (!heBtn) {
        return;
      }
      var heHotelId = Number(heBtn.getAttribute('data-he-cancel'));
      heBtn.disabled = true;

      try {
        var heResponse = await fetch('/api/favorite/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + heGetToken()
          },
          body: JSON.stringify({ hotelId: heHotelId })
        });
        var heResult = await heResponse.json();
        console.log('[he-profile] 取消收藏返回：', heResult);

        if (heResult.code === 401) {
          heClearLogin();
          heRenderGuest();
          heToast('登录已过期，请重新登录');
          return;
        }
        if (heResult.code !== 0) {
          throw new Error(heResult.msg || '取消收藏失败');
        }

        var heRow = heBtn.closest('.he_fav');
        if (heRow) {
          heRow.remove();
        }
        heSetFavoriteCount(heFavoriteTotal - 1);
        if (heFavList.children.length === 0) {
          heFavList.innerHTML = '<p class="he_tip">还没有收藏酒店，去列表页看看吧</p>';
        }
        heToast('已取消收藏');
      } catch (heError) {
        console.error('[he-profile] 取消收藏失败：', heError);
        heToast(heError.message);
        heBtn.disabled = false;
      }
    });
  }

  function heInitLogout() {
    if (!heLogoutBtn) {
      return;
    }
    heLogoutBtn.addEventListener('click', function () {
      heClearLogin();
      heRenderGuest();
      heToast('已退出登录');
      console.log('[he-profile] 已清除本地登录态');
    });
  }

  function heInitSettings() {
    var heSettings = document.getElementById('he_settings');
    if (!heSettings) {
      return;
    }
    heSettings.addEventListener('click', function () {
      heToast('设置功能演示中');
    });
  }

  heInitFavoriteCancel();
  heInitLogout();
  heInitSettings();
  heLoadProfile();
})();

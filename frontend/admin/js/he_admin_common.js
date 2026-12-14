/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 后台管理公共脚本：登录校验、统一请求封装、侧边导航、分页、弹窗、轻提示

// ---------- 登录态 ----------
function heGetToken() {
  return localStorage.getItem('he_token') || '';
}

function heGetUser() {
  try {
    return JSON.parse(localStorage.getItem('he_user') || 'null');
  } catch (heError) {
    console.error('[he-admin] 读取本地用户信息失败：', heError);
    return null;
  }
}

function heClearAuth() {
  localStorage.removeItem('he_token');
  localStorage.removeItem('he_user');
}

// 页面进入时校验 token，无 token 直接跳登录页
function heRequireLogin() {
  if (!heGetToken()) {
    console.warn('[he-admin] 未检测到 token，跳转登录页');
    location.replace('../login.html');
    return false;
  }
  return true;
}

function heLogout() {
  heClearAuth();
  console.log('[he-admin] 已退出登录');
  location.replace('../login.html');
}

// ---------- 统一请求封装 ----------
// 401（后端以 code=401 返回）时清空 token 并跳转登录页；其他错误抛出，由页面提示
async function heFetchData(url, options) {
  var heOptions = Object.assign({}, options || {});
  heOptions.headers = Object.assign({}, heOptions.headers || {}, {
    Authorization: 'Bearer ' + heGetToken()
  });

  if (heOptions.body && typeof heOptions.body !== 'string') {
    heOptions.headers['Content-Type'] = 'application/json';
    heOptions.body = JSON.stringify(heOptions.body);
  }

  var heResponse;
  try {
    heResponse = await fetch(url, heOptions);
  } catch (heError) {
    console.error('[he-admin] 网络请求失败：', url, heError);
    throw new Error('网络请求失败，请确认后端服务已启动（端口 8510）');
  }

  var heResult;
  try {
    heResult = await heResponse.json();
  } catch (heError) {
    console.error('[he-admin] 响应解析失败：', url, heError);
    throw new Error('接口返回内容解析失败');
  }

  console.log('[he-admin] 接口返回：', url, heResult);

  if (heResult.code === 401) {
    heClearAuth();
    heToast('登录已过期，请重新登录', 'error');
    setTimeout(function () {
      location.replace('../login.html');
    }, 800);
    throw new Error(heResult.msg || '未登录或登录已过期');
  }

  if (heResult.code !== 0) {
    console.error('[he-admin] 接口业务失败：', url, heResult.msg);
    throw new Error(heResult.msg || '请求失败');
  }

  return heResult.data;
}

// ---------- 轻提示 ----------
function heToast(heMessage, heType) {
  var heBox = document.getElementById('he_toastBox');
  if (!heBox) {
    heBox = document.createElement('div');
    heBox.id = 'he_toastBox';
    heBox.className = 'he_toastBox';
    document.body.appendChild(heBox);
  }

  var heItem = document.createElement('div');
  heItem.className = 'he_toast' + (heType === 'error' ? ' he_toast--error' : (heType === 'success' ? ' he_toast--ok' : ''));
  heItem.textContent = heMessage;
  heBox.appendChild(heItem);

  setTimeout(function () {
    heItem.remove();
  }, 2600);
}

// ---------- 工具 ----------
function heEscapeHtml(heValue) {
  var heMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(heValue === null || heValue === undefined ? '' : heValue).replace(/[&<>"']/g, function (heChar) {
    return heMap[heChar];
  });
}

function heDebounce(heFn, heWait) {
  var heTimer = null;
  return function () {
    var heArgs = arguments;
    var heContext = this;
    clearTimeout(heTimer);
    heTimer = setTimeout(function () {
      heFn.apply(heContext, heArgs);
    }, heWait || 300);
  };
}

// ---------- 侧边导航与顶栏 ----------
function heInitLayout(heActivePage) {
  var heLinks = document.querySelectorAll('.he_nav__link');
  heLinks.forEach(function (heLink) {
    heLink.classList.toggle('is-active', heLink.getAttribute('data-he-page') === heActivePage);
  });

  var heUserBox = document.getElementById('he_adminUser');
  if (heUserBox) {
    var heUser = heGetUser();
    heUserBox.textContent = heUser && heUser.he_nickname ? heUser.he_nickname : '管理员';
  }

  var heLogoutBtn = document.getElementById('he_logoutBtn');
  if (heLogoutBtn) {
    heLogoutBtn.addEventListener('click', function () {
      if (window.confirm('确定退出登录吗？')) {
        heLogout();
      }
    });
  }
}

// ---------- 分页渲染 ----------
function heRenderPager(heTarget, heMeta, heOnChange) {
  var heBox = typeof heTarget === 'string' ? document.getElementById(heTarget) : heTarget;
  if (!heBox) {
    return;
  }

  var heTotal = Number(heMeta.total || 0);
  var heSize = Number(heMeta.size || 10);
  var hePage = Number(heMeta.page || 1);
  var heTotalPages = Math.max(1, Math.ceil(heTotal / heSize));

  heBox.innerHTML =
    '<span class="he_pager__info">共 <strong>' + heTotal + '</strong> 条 · 第 <strong>' + hePage + '</strong> / ' + heTotalPages + ' 页</span>' +
    '<span class="he_pager__btns">' +
      '<button class="he_btn he_btn--sm he_btn--ghost" type="button" data-he-page="prev"' + (hePage <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<button class="he_btn he_btn--sm he_btn--ghost" type="button" data-he-page="next"' + (hePage >= heTotalPages ? ' disabled' : '') + '>下一页</button>' +
    '</span>';

  heBox.querySelectorAll('[data-he-page]').forEach(function (heBtn) {
    heBtn.addEventListener('click', function () {
      var heDir = heBtn.getAttribute('data-he-page');
      var heNext = heDir === 'prev' ? hePage - 1 : hePage + 1;
      if (heNext < 1 || heNext > heTotalPages || heNext === hePage) {
        return;
      }
      heOnChange(heNext);
    });
  });
}

// ---------- 弹窗 ----------
function heOpenModal(heId) {
  var heModal = document.getElementById(heId);
  if (heModal) {
    heModal.classList.add('is-open');
  }
}

function heCloseModal(heId) {
  var heModal = document.getElementById(heId);
  if (heModal) {
    heModal.classList.remove('is-open');
  }
}

// 点击遮罩、关闭按钮、ESC 关闭弹窗
function heBindModalClose(heId) {
  var heModal = document.getElementById(heId);
  if (!heModal) {
    return;
  }

  heModal.addEventListener('click', function (heEvent) {
    if (heEvent.target === heModal || heEvent.target.hasAttribute('data-he-close')) {
      heCloseModal(heId);
    }
  });

  document.addEventListener('keydown', function (heEvent) {
    if (heEvent.key === 'Escape') {
      heCloseModal(heId);
    }
  });
}

// ---------- 表单值读取 ----------
function heReadForm(heForm) {
  var heData = {};
  var heElements = heForm.querySelectorAll('[name]');
  heElements.forEach(function (heEl) {
    heData[heEl.name] = heEl.value.trim();
  });
  return heData;
}

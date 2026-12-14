/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 登录 / 注册页：实时校验、提交 loading、token 与用户信息本地存储
(function () {
  'use strict';

  var hePage = document.body.getAttribute('data-he-page') || 'login';
  var heForm = document.getElementById('he_authForm');
  var hePhone = document.getElementById('he_phone');
  var hePassword = document.getElementById('he_password');
  var heNickname = document.getElementById('he_nickname');
  var heConfirm = document.getElementById('he_confirm');
  var heFormError = document.getElementById('he_formError');
  var heSubmit = document.getElementById('he_submit');
  var heToastEl = document.getElementById('he_toast');
  var heToastTimer = null;
  var hePhoneReg = /^1[3-9]\d{9}$/;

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

  function heSetFieldError(heInput, heMsg) {
    if (!heInput) {
      return;
    }
    var heField = heInput.closest('.he_input');
    var heErrorEl = heField ? heField.querySelector('.he_input__error') : null;
    if (heField) {
      heField.classList.toggle('he_is-invalid', !!heMsg);
    }
    if (heErrorEl) {
      heErrorEl.textContent = heMsg || '';
    }
  }

  function heValidatePhone() {
    var heValue = hePhone ? hePhone.value.trim() : '';
    var heMsg = '';
    if (!heValue) {
      heMsg = '请输入手机号';
    } else if (!hePhoneReg.test(heValue)) {
      heMsg = '手机号格式不正确，需为 11 位手机号';
    }
    heSetFieldError(hePhone, heMsg);
    return !heMsg;
  }

  function heValidatePassword() {
    var heValue = hePassword ? hePassword.value : '';
    var heMsg = '';
    if (!heValue) {
      heMsg = '请输入密码';
    } else if (heValue.length < 6) {
      heMsg = '密码长度不能少于 6 位';
    }
    heSetFieldError(hePassword, heMsg);
    return !heMsg;
  }

  function heValidateNickname() {
    if (!heNickname) {
      return true;
    }
    var heValue = heNickname.value.trim();
    var heMsg = '';
    if (!heValue) {
      heMsg = '请输入昵称';
    } else if (heValue.length > 12) {
      heMsg = '昵称不能超过 12 个字符';
    }
    heSetFieldError(heNickname, heMsg);
    return !heMsg;
  }

  function heValidateConfirm() {
    if (!heConfirm) {
      return true;
    }
    var heMsg = '';
    if (!heConfirm.value) {
      heMsg = '请再次输入密码';
    } else if (heConfirm.value !== (hePassword ? hePassword.value : '')) {
      heMsg = '两次输入的密码不一致';
    }
    heSetFieldError(heConfirm, heMsg);
    return !heMsg;
  }

  function heBindRealtime(heInput, heValidator) {
    if (!heInput) {
      return;
    }
    heInput.addEventListener('blur', heValidator);
    heInput.addEventListener('input', function () {
      var heField = heInput.closest('.he_input');
      if (heField && heField.classList.contains('he_is-invalid')) {
        heValidator();
      }
    });
  }

  // 只允许站内相对地址，避免被跳转到外部站点
  function heGetRedirect() {
    var heRedirect = new URLSearchParams(window.location.search).get('redirect') || '';
    if (heRedirect && !/^[a-z][a-z0-9+.-]*:/i.test(heRedirect) && heRedirect.indexOf('//') !== 0) {
      return heRedirect;
    }
    return 'profile.html';
  }

  function heSaveLogin(heData) {
    if (heData.token) {
      localStorage.setItem('he_token', heData.token);
    }
    if (heData.user) {
      localStorage.setItem('he_user', JSON.stringify(heData.user));
    }
    console.log('[he-auth] 登录态已保存：', heData.user);
  }

  async function heSubmitForm() {
    var heValid = heValidatePhone();
    heValid = heValidatePassword() && heValid;

    if (hePage === 'register') {
      heValid = heValidateNickname() && heValid;
      heValid = heValidateConfirm() && heValid;
    }

    if (!heValid) {
      return;
    }

    var heIsRegister = hePage === 'register';
    var heUrl = heIsRegister ? '/api/user/register' : '/api/user/login';
    var heBody = {
      phone: hePhone.value.trim(),
      password: hePassword.value
    };
    if (heIsRegister) {
      heBody.nickname = heNickname.value.trim();
    }

    heFormError.textContent = '';
    heSubmit.disabled = true;
    var heOriginText = heSubmit.textContent;
    heSubmit.textContent = heIsRegister ? '注册中…' : '登录中…';

    try {
      var heResponse = await fetch(heUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(heBody)
      });
      var heResult = await heResponse.json();
      console.log('[he-auth] ' + heUrl + ' 返回：', heResult);

      if (heResult.code !== 0) {
        heFormError.textContent = heResult.msg || (heIsRegister ? '注册失败' : '登录失败');
        return;
      }

      heSaveLogin(heResult.data || {});
      heToast(heIsRegister ? '注册成功，正在进入个人中心' : '登录成功');
      var heTarget = heIsRegister ? 'profile.html' : heGetRedirect();
      setTimeout(function () {
        window.location.href = heTarget;
      }, 600);
    } catch (heError) {
      console.error('[he-auth] 请求异常：', heError);
      heFormError.textContent = '网络异常，请确认后端服务已启动（端口 8510）';
    } finally {
      heSubmit.disabled = false;
      heSubmit.textContent = heOriginText;
    }
  }

  if (heForm) {
    heForm.addEventListener('submit', function (heEvent) {
      heEvent.preventDefault();
      heSubmitForm();
    });
  }

  heBindRealtime(hePhone, heValidatePhone);
  heBindRealtime(hePassword, heValidatePassword);
  heBindRealtime(heNickname, heValidateNickname);
  heBindRealtime(heConfirm, heValidateConfirm);
})();

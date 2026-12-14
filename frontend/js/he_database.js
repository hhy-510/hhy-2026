/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 数据库连接测试页面逻辑
(function () {
  'use strict';

  var heForm = document.getElementById('he_dbForm');
  var heUsernameInput = document.getElementById('he_username');
  var hePasswordInput = document.getElementById('he_password');
  var heSubmitButton = document.getElementById('he_submit');
  var heStatusBox = document.getElementById('he_status');
  var heStatusText = document.getElementById('he_statusText');
  var heStatusDetail = document.getElementById('he_statusDetail');
  var heStatusMark = heStatusBox.querySelector('.he_db__statusMark');
  var heSubmitting = false;

  // 统一渲染状态提示
  function heRenderStatus(heType, heText, heDetail) {
    heStatusBox.className = 'he_db__status he_db__status--' + heType;
    heStatusText.textContent = heText;
    heStatusDetail.textContent = heDetail || '';
    heStatusMark.textContent = heType === 'success' ? '✓' : (heType === 'error' ? '!' : '·');
  }

  function heSetSubmitting(heState) {
    heSubmitting = heState;
    heSubmitButton.disabled = heState;
    heSubmitButton.textContent = heState ? '连接中…' : '连接数据库';
  }

  async function heHandleSubmit(heEvent) {
    heEvent.preventDefault();
    if (heSubmitting) {
      return;
    }

    var heUsername = heUsernameInput.value.trim();
    var hePassword = hePasswordInput.value;

    if (!heUsername || !hePassword) {
      heRenderStatus('error', '请输入用户名和密码', '两个字段均为必填项');
      return;
    }

    heSetSubmitting(true);
    heRenderStatus('loading', '正在连接数据库…', '');

    try {
      var heResponse = await fetch('/api/database/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: heUsername, password: hePassword })
      });
      var heResult = await heResponse.json();

      if (heResult.code === 0) {
        console.log('[he-db] 连接成功：', heResult);
        heRenderStatus(
          'success',
          heResult.msg,
          'MySQL ' + heResult.data.version + ' · 主机 ' + heResult.data.host + ' · 用户 ' + heResult.data.user
        );
      } else {
        console.error('[he-db] 连接失败：', heResult);
        heRenderStatus('error', heResult.msg, heResult.data && heResult.data.errorCode ? '错误码：' + heResult.data.errorCode : '');
      }
    } catch (heError) {
      console.error('[he-db] 请求异常：', heError);
      heRenderStatus('error', '请求失败，请确认后端服务已启动（端口 8510）', String(heError.message || heError));
    } finally {
      heSetSubmitting(false);
    }
  }

  heForm.addEventListener('submit', heHandleSubmit);
})();

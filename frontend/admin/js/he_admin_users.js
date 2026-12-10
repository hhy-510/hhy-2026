/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 用户管理：列表搜索 + 分页 + 编辑（昵称 / 会员等级 / 手机号）与删除
(function () {
  'use strict';

  if (!heRequireLogin()) {
    return;
  }

  var heState = { page: 1, size: 10, keyword: '', total: 0, list: [], editingId: null };

  var heBody = document.getElementById('he_userBody');
  var heKeywordInput = document.getElementById('he_keyword');
  var heSaveBtn = document.getElementById('he_saveBtn');
  var heForm = document.getElementById('he_userForm');
  var heModalTitle = document.getElementById('he_modalTitle');

  async function heLoadList() {
    heBody.innerHTML = '<tr><td colspan="6" class="he_empty">正在加载用户数据…</td></tr>';

    var heUrl = '/api/admin/users?keyword=' + encodeURIComponent(heState.keyword) +
      '&page=' + heState.page + '&size=' + heState.size;

    try {
      var heData = await heFetchData(heUrl);
      heState.total = Number(heData.total || 0);
      heState.page = Number(heData.page || 1);
      heState.size = Number(heData.size || 10);
      heState.list = heData.list || [];
      heRenderRows();
      heRenderPager('he_pager', heState, function (hePage) {
        heState.page = hePage;
        heLoadList();
      });
    } catch (heError) {
      console.error('[he-admin-users] 获取用户列表失败：', heError);
      heBody.innerHTML = '<tr><td colspan="6" class="he_empty">获取用户列表失败：' + heEscapeHtml(heError.message) + '</td></tr>';
      heToast('获取用户列表失败：' + heError.message, 'error');
    }
  }

  function heRenderRows() {
    if (!heState.list.length) {
      heBody.innerHTML = '<tr><td colspan="6" class="he_empty">没有符合条件的用户</td></tr>';
      return;
    }

    heBody.innerHTML = heState.list.map(function (heItem) {
      var heLevel = heItem.he_member_level || '银卡';
      var heLevelClass = heLevel === '铂金' ? 'he_tag--violet' : (heLevel === '金卡' ? 'he_tag--warn' : 'he_tag--muted');

      return '<tr>' +
        '<td class="he_table__id">' + heItem.he_id + '</td>' +
        '<td><span class="he_table__name">' + heEscapeHtml(heItem.he_nickname || '未设置昵称') + '</span></td>' +
        '<td>' + heEscapeHtml(heItem.he_phone || '-') + '</td>' +
        '<td><span class="he_tag ' + heLevelClass + '">' + heEscapeHtml(heLevel) + '</span></td>' +
        '<td>' + heEscapeHtml(heItem.he_created_at || '-') + '</td>' +
        '<td class="he_table__ops">' +
          '<button class="he_btn he_btn--sm he_btn--ghost" type="button" data-he-act="edit" data-he-id="' + heItem.he_id + '">编辑</button>' +
          '<button class="he_btn he_btn--sm he_btn--danger" type="button" data-he-act="del" data-he-id="' + heItem.he_id + '">删除</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function heFillForm(heItem) {
    heState.editingId = heItem.he_id;
    heModalTitle.textContent = '编辑用户 · ' + (heItem.he_nickname || heItem.he_phone);
    heForm.elements.he_nickname.value = heItem.he_nickname || '';
    heForm.elements.he_phone.value = heItem.he_phone || '';
    heForm.elements.he_member_level.value = heItem.he_member_level || '银卡';
  }

  async function heSave() {
    if (!heForm.reportValidity()) {
      return;
    }

    var heRaw = heReadForm(heForm);
    if (!heRaw.he_nickname || !heRaw.he_phone) {
      heToast('昵称与手机号为必填项', 'error');
      return;
    }

    heSaveBtn.disabled = true;
    try {
      await heFetchData('/api/admin/users/' + heState.editingId, {
        method: 'PUT',
        body: {
          he_nickname: heRaw.he_nickname,
          he_phone: heRaw.he_phone,
          he_member_level: heRaw.he_member_level
        }
      });
      heCloseModal('he_userModal');
      heToast('修改用户成功', 'success');
      heLoadList();
    } catch (heError) {
      console.error('[he-admin-users] 修改用户失败：', heError);
      heToast('修改失败：' + heError.message, 'error');
    } finally {
      heSaveBtn.disabled = false;
    }
  }

  async function heDelete(heId) {
    var heItem = heState.list.find(function (heRow) {
      return Number(heRow.he_id) === Number(heId);
    });
    var heName = heItem ? (heItem.he_nickname || heItem.he_phone) : '该用户';

    if (!window.confirm('确定删除用户「' + heName + '」吗？删除后不可恢复。')) {
      return;
    }

    try {
      await heFetchData('/api/admin/users/' + heId, { method: 'DELETE' });
      heToast('删除用户成功', 'success');
      if (heState.list.length === 1 && heState.page > 1) {
        heState.page -= 1;
      }
      heLoadList();
    } catch (heError) {
      console.error('[he-admin-users] 删除用户失败：', heError);
      heToast('删除失败：' + heError.message, 'error');
    }
  }

  heKeywordInput.addEventListener('input', heDebounce(function () {
    heState.keyword = heKeywordInput.value.trim();
    heState.page = 1;
    heLoadList();
  }, 300));

  heSaveBtn.addEventListener('click', heSave);

  heForm.addEventListener('submit', function (heEvent) {
    heEvent.preventDefault();
    heSave();
  });

  heBody.addEventListener('click', function (heEvent) {
    var heBtn = heEvent.target.closest('[data-he-act]');
    if (!heBtn) {
      return;
    }

    var heId = Number(heBtn.getAttribute('data-he-id'));
    if (heBtn.getAttribute('data-he-act') === 'del') {
      heDelete(heId);
      return;
    }

    var heItem = heState.list.find(function (heRow) {
      return Number(heRow.he_id) === heId;
    });
    if (heItem) {
      heFillForm(heItem);
      heOpenModal('he_userModal');
    }
  });

  heInitLayout('users');
  heBindModalClose('he_userModal');
  heLoadList();
})();

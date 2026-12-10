/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 品牌管理：列表搜索 + 分页 + 新增 / 编辑 / 删除
(function () {
  'use strict';

  if (!heRequireLogin()) {
    return;
  }

  var heState = { page: 1, size: 10, keyword: '', total: 0, list: [], editingId: null };

  var heBody = document.getElementById('he_brandBody');
  var heKeywordInput = document.getElementById('he_keyword');
  var heAddBtn = document.getElementById('he_addBtn');
  var heSaveBtn = document.getElementById('he_saveBtn');
  var heForm = document.getElementById('he_brandForm');
  var heModalTitle = document.getElementById('he_modalTitle');

  async function heLoadList() {
    heBody.innerHTML = '<tr><td colspan="7" class="he_empty">正在加载品牌数据…</td></tr>';

    var heUrl = '/api/admin/brands?keyword=' + encodeURIComponent(heState.keyword) +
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
      console.error('[he-admin-brands] 获取品牌列表失败：', heError);
      heBody.innerHTML = '<tr><td colspan="7" class="he_empty">获取品牌列表失败：' + heEscapeHtml(heError.message) + '</td></tr>';
      heToast('获取品牌列表失败：' + heError.message, 'error');
    }
  }

  function heRenderRows() {
    if (!heState.list.length) {
      heBody.innerHTML = '<tr><td colspan="7" class="he_empty">没有符合条件的品牌</td></tr>';
      return;
    }

    heBody.innerHTML = heState.list.map(function (heItem) {
      return '<tr>' +
        '<td class="he_table__id">' + heItem.he_id + '</td>' +
        '<td><span class="he_table__name">' + heEscapeHtml(heItem.he_name) + '</span></td>' +
        '<td><span class="he_tag he_tag--violet">' + heEscapeHtml(heItem.he_tier || '-') + '</span></td>' +
        '<td>' + heEscapeHtml(heItem.he_logo || '-') + '</td>' +
        '<td>' + Number(heItem.he_sort || 0) + '</td>' +
        '<td><span class="he_table__ellipsis" title="' + heEscapeHtml(heItem.he_desc || '') + '">' + heEscapeHtml(heItem.he_desc || '-') + '</span></td>' +
        '<td class="he_table__ops">' +
          '<button class="he_btn he_btn--sm he_btn--ghost" type="button" data-he-act="edit" data-he-id="' + heItem.he_id + '">编辑</button>' +
          '<button class="he_btn he_btn--sm he_btn--danger" type="button" data-he-act="del" data-he-id="' + heItem.he_id + '">删除</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function heResetForm() {
    heForm.reset();
    heState.editingId = null;
    heModalTitle.textContent = '新增品牌';
  }

  function heFillForm(heItem) {
    heState.editingId = heItem.he_id;
    heModalTitle.textContent = '编辑品牌 · ' + heItem.he_name;

    heForm.elements.he_name.value = heItem.he_name || '';
    heForm.elements.he_tier.value = heItem.he_tier || '';
    heForm.elements.he_logo.value = heItem.he_logo || '';
    heForm.elements.he_sort.value = heItem.he_sort === null || heItem.he_sort === undefined ? '' : heItem.he_sort;
    heForm.elements.he_desc.value = heItem.he_desc || '';
  }

  function heBuildPayload() {
    var heRaw = heReadForm(heForm);
    var hePayload = {
      he_name: heRaw.he_name,
      he_tier: heRaw.he_tier,
      he_logo: heRaw.he_logo,
      he_desc: heRaw.he_desc
    };

    if (heRaw.he_sort !== '') {
      hePayload.he_sort = Number(heRaw.he_sort);
    }

    return hePayload;
  }

  async function heSave() {
    if (!heForm.reportValidity()) {
      return;
    }

    var hePayload = heBuildPayload();
    if (!hePayload.he_name || !hePayload.he_tier) {
      heToast('品牌名称与档次为必填项', 'error');
      return;
    }

    var heIsEdit = heState.editingId !== null;
    var heUrl = heIsEdit ? '/api/admin/brands/' + heState.editingId : '/api/admin/brands';

    heSaveBtn.disabled = true;
    try {
      await heFetchData(heUrl, {
        method: heIsEdit ? 'PUT' : 'POST',
        body: hePayload
      });
      heCloseModal('he_brandModal');
      heToast(heIsEdit ? '修改品牌成功' : '新增品牌成功', 'success');
      if (!heIsEdit) {
        heState.page = 1;
      }
      heLoadList();
    } catch (heError) {
      console.error('[he-admin-brands] 保存品牌失败：', heError);
      heToast('保存失败：' + heError.message, 'error');
    } finally {
      heSaveBtn.disabled = false;
    }
  }

  async function heDelete(heId) {
    var heItem = heState.list.find(function (heRow) {
      return Number(heRow.he_id) === Number(heId);
    });
    var heName = heItem ? heItem.he_name : '该品牌';

    if (!window.confirm('确定删除品牌「' + heName + '」吗？删除后不可恢复。')) {
      return;
    }

    try {
      await heFetchData('/api/admin/brands/' + heId, { method: 'DELETE' });
      heToast('删除品牌成功', 'success');
      if (heState.list.length === 1 && heState.page > 1) {
        heState.page -= 1;
      }
      heLoadList();
    } catch (heError) {
      console.error('[he-admin-brands] 删除品牌失败：', heError);
      heToast('删除失败：' + heError.message, 'error');
    }
  }

  heKeywordInput.addEventListener('input', heDebounce(function () {
    heState.keyword = heKeywordInput.value.trim();
    heState.page = 1;
    heLoadList();
  }, 300));

  heAddBtn.addEventListener('click', function () {
    heResetForm();
    heOpenModal('he_brandModal');
  });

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
      heOpenModal('he_brandModal');
    }
  });

  heInitLayout('brands');
  heBindModalClose('he_brandModal');
  heLoadList();
})();

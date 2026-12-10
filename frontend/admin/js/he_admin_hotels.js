/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 酒店管理：列表搜索 + 分页 + 新增 / 编辑 / 删除
(function () {
  'use strict';

  if (!heRequireLogin()) {
    return;
  }

  var heState = { page: 1, size: 10, keyword: '', total: 0, list: [], editingId: null };

  var heBody = document.getElementById('he_hotelBody');
  var heKeywordInput = document.getElementById('he_keyword');
  var heAddBtn = document.getElementById('he_addBtn');
  var heSaveBtn = document.getElementById('he_saveBtn');
  var heForm = document.getElementById('he_hotelForm');
  var heModalTitle = document.getElementById('he_modalTitle');

  // 列表加载
  async function heLoadList() {
    heBody.innerHTML = '<tr><td colspan="10" class="he_empty">正在加载酒店数据…</td></tr>';

    var heUrl = '/api/admin/hotels?keyword=' + encodeURIComponent(heState.keyword) +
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
      console.error('[he-admin-hotels] 获取酒店列表失败：', heError);
      heBody.innerHTML = '<tr><td colspan="10" class="he_empty">获取酒店列表失败：' + heEscapeHtml(heError.message) + '</td></tr>';
      heToast('获取酒店列表失败：' + heError.message, 'error');
    }
  }

  // 表格渲染
  function heRenderRows() {
    if (!heState.list.length) {
      heBody.innerHTML = '<tr><td colspan="10" class="he_empty">没有符合条件的酒店</td></tr>';
      return;
    }

    heBody.innerHTML = heState.list.map(function (heItem) {
      var heStatus = Number(heItem.he_available) === 1
        ? '<span class="he_tag he_tag--ok">可订</span>'
        : '<span class="he_tag he_tag--muted">停售</span>';
      var heNewTag = Number(heItem.he_is_new) === 1 ? ' <span class="he_tag he_tag--warn">新店</span>' : '';
      var heLocation = [heItem.he_city, heItem.he_district].filter(Boolean).join(' · ');

      return '<tr>' +
        '<td class="he_table__id">' + heItem.he_id + '</td>' +
        '<td>' +
          '<span class="he_table__name">' + heEscapeHtml(heItem.he_name) + '</span>' +
          '<div class="he_table__sub">' + heEscapeHtml(heItem.he_address || '暂无地址') + '</div>' +
        '</td>' +
        '<td>' + heEscapeHtml(heItem.he_brand || '-') + '</td>' +
        '<td><span class="he_tag he_tag--violet">' + heEscapeHtml(heItem.he_brand_tier || '-') + '</span></td>' +
        '<td>' + heEscapeHtml(heLocation || '-') + '</td>' +
        '<td>' + Number(heItem.he_star || 0) + ' 星</td>' +
        '<td>' + Number(heItem.he_score || 0).toFixed(1) + '</td>' +
        '<td>¥' + Number(heItem.he_price || 0) + '</td>' +
        '<td>' + heStatus + heNewTag + '</td>' +
        '<td class="he_table__ops">' +
          '<button class="he_btn he_btn--sm he_btn--ghost" type="button" data-he-act="edit" data-he-id="' + heItem.he_id + '">编辑</button>' +
          '<button class="he_btn he_btn--sm he_btn--danger" type="button" data-he-act="del" data-he-id="' + heItem.he_id + '">删除</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  // 表单填充 / 重置
  function heResetForm() {
    heForm.reset();
    heState.editingId = null;
    heModalTitle.textContent = '新增酒店';
  }

  function heFillForm(heItem) {
    heState.editingId = heItem.he_id;
    heModalTitle.textContent = '编辑酒店 · ' + heItem.he_name;

    ['he_name', 'he_brand', 'he_brand_tier', 'he_city', 'he_district', 'he_address',
      'he_star', 'he_score', 'he_price', 'he_price_range', 'he_cover_img', 'he_phone',
      'he_tags', 'he_facilities', 'he_rooms', 'he_desc'].forEach(function (heKey) {
      var heEl = heForm.elements[heKey];
      if (heEl) {
        heEl.value = heItem[heKey] === null || heItem[heKey] === undefined ? '' : heItem[heKey];
      }
    });

    heForm.elements.he_is_new.value = String(Number(heItem.he_is_new) === 1 ? 1 : 0);
    heForm.elements.he_available.value = String(Number(heItem.he_available) === 1 ? 1 : 0);
  }

  // 组装提交数据（空的可选数值字段不提交）
  function heBuildPayload() {
    var heRaw = heReadForm(heForm);
    var hePayload = {
      he_name: heRaw.he_name,
      he_brand: heRaw.he_brand,
      he_brand_tier: heRaw.he_brand_tier,
      he_city: heRaw.he_city,
      he_district: heRaw.he_district,
      he_address: heRaw.he_address,
      he_price: Number(heRaw.he_price),
      he_price_range: heRaw.he_price_range,
      he_cover_img: heRaw.he_cover_img,
      he_phone: heRaw.he_phone,
      he_is_new: Number(heRaw.he_is_new),
      he_available: Number(heRaw.he_available),
      he_tags: heRaw.he_tags,
      he_facilities: heRaw.he_facilities,
      he_rooms: heRaw.he_rooms,
      he_desc: heRaw.he_desc
    };

    if (heRaw.he_star !== '') {
      hePayload.he_star = Number(heRaw.he_star);
    }
    if (heRaw.he_score !== '') {
      hePayload.he_score = Number(heRaw.he_score);
    }

    return hePayload;
  }

  // 保存（新增 / 编辑）
  async function heSave() {
    if (!heForm.reportValidity()) {
      return;
    }

    var hePayload = heBuildPayload();
    if (!hePayload.he_name || !hePayload.he_city || isNaN(hePayload.he_price) || !hePayload.he_brand_tier) {
      heToast('酒店名称、城市、起价、品牌档次为必填项', 'error');
      return;
    }

    var heIsEdit = heState.editingId !== null;
    var heUrl = heIsEdit ? '/api/admin/hotels/' + heState.editingId : '/api/admin/hotels';

    heSaveBtn.disabled = true;
    try {
      await heFetchData(heUrl, {
        method: heIsEdit ? 'PUT' : 'POST',
        body: hePayload
      });
      heCloseModal('he_hotelModal');
      heToast(heIsEdit ? '修改酒店成功' : '新增酒店成功', 'success');
      if (!heIsEdit) {
        heState.page = 1;
      }
      heLoadList();
    } catch (heError) {
      console.error('[he-admin-hotels] 保存酒店失败：', heError);
      heToast('保存失败：' + heError.message, 'error');
    } finally {
      heSaveBtn.disabled = false;
    }
  }

  // 删除
  async function heDelete(heId) {
    var heItem = heState.list.find(function (heRow) {
      return Number(heRow.he_id) === Number(heId);
    });
    var heName = heItem ? heItem.he_name : '该酒店';

    if (!window.confirm('确定删除酒店「' + heName + '」吗？删除后不可恢复。')) {
      return;
    }

    try {
      await heFetchData('/api/admin/hotels/' + heId, { method: 'DELETE' });
      heToast('删除酒店成功', 'success');
      if (heState.list.length === 1 && heState.page > 1) {
        heState.page -= 1;
      }
      heLoadList();
    } catch (heError) {
      console.error('[he-admin-hotels] 删除酒店失败：', heError);
      heToast('删除失败：' + heError.message, 'error');
    }
  }

  // 事件绑定
  heKeywordInput.addEventListener('input', heDebounce(function () {
    heState.keyword = heKeywordInput.value.trim();
    heState.page = 1;
    heLoadList();
  }, 300));

  heAddBtn.addEventListener('click', function () {
    heResetForm();
    heOpenModal('he_hotelModal');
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
    var heAct = heBtn.getAttribute('data-he-act');

    if (heAct === 'del') {
      heDelete(heId);
      return;
    }

    var heItem = heState.list.find(function (heRow) {
      return Number(heRow.he_id) === heId;
    });
    if (heItem) {
      heFillForm(heItem);
      heOpenModal('he_hotelModal');
    }
  });

  heInitLayout('hotels');
  heBindModalClose('he_hotelModal');
  heLoadList();
})();

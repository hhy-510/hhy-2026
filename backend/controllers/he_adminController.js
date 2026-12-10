/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const {
  heFindHotelsPage,
  heCountHotels,
  heCreateHotel,
  heUpdateHotel,
  heDeleteHotel
} = require('../models/he_hotelModel');
const {
  heFindBrandsPage,
  heCountBrands,
  heCreateBrand,
  heUpdateBrand,
  heDeleteBrand
} = require('../models/he_brandModel');
const {
  heFindUsersPage,
  heCountUsers,
  heUpdateUser,
  heDeleteUser,
  heFindUserByPassword
} = require('../models/he_userModel');
const { heGetTierStat, heGetFavoriteTrend } = require('../models/he_statModel');

const HE_HOTEL_ALLOWED = [
  'he_name', 'he_brand', 'he_brand_tier', 'he_city', 'he_district', 'he_address',
  'he_star', 'he_score', 'he_price', 'he_price_range', 'he_is_new', 'he_cover_img',
  'he_available', 'he_tags', 'he_facilities', 'he_rooms', 'he_phone', 'he_desc'
];
const HE_BRAND_ALLOWED = ['he_name', 'he_tier', 'he_logo', 'he_desc', 'he_sort'];
const HE_USER_ALLOWED = ['he_nickname', 'he_member_level', 'he_phone'];
const HE_MEMBER_LEVELS = ['银卡', '金卡', '铂金'];

// 解析分页参数
function heReadPaging(query) {
  const hePage = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const heSize = Math.min(50, Math.max(1, Number.parseInt(query.size, 10) || 10));
  return { hePage, heSize, heOffset: (hePage - 1) * heSize };
}

// 按白名单挑出请求体字段
function hePickFields(heBody, heAllowed) {
  const heFields = {};
  heAllowed.forEach((heKey) => {
    if (heBody[heKey] !== undefined) {
      heFields[heKey] = heBody[heKey];
    }
  });
  return heFields;
}

// GET /api/admin/hotels 后台酒店列表
async function heGetAdminHotels(req, res) {
  const heKeyword = String(req.query.keyword || '').trim();
  const { hePage, heSize, heOffset } = heReadPaging(req.query);
  console.log(`[he-api] GET /api/admin/hotels keyword=${heKeyword || '-'} page=${hePage} size=${heSize}`);

  try {
    const [heList, heTotal] = await Promise.all([
      heFindHotelsPage(heKeyword, heSize, heOffset),
      heCountHotels(heKeyword)
    ]);
    return res.json({
      code: 0,
      msg: '获取酒店列表成功',
      data: { total: heTotal, page: hePage, size: heSize, list: heList }
    });
  } catch (heError) {
    console.error('[he-api] 后台获取酒店列表失败：', heError.message);
    return res.json({ code: 1, msg: `获取酒店列表失败：${heError.message}`, data: {} });
  }
}

// POST /api/admin/hotels 新增酒店
async function heCreateAdminHotel(req, res) {
  const heFields = hePickFields(req.body, HE_HOTEL_ALLOWED);
  console.log(`[he-api] POST /api/admin/hotels name=${heFields.he_name || '-'}`);

  if (!heFields.he_name || !heFields.he_city || heFields.he_price === undefined || !heFields.he_brand_tier) {
    return res.json({ code: 1, msg: '酒店名称、城市、起价、品牌档次为必填项', data: {} });
  }

  try {
    const heHotelId = await heCreateHotel(heFields);
    return res.json({ code: 0, msg: '新增酒店成功', data: { he_id: heHotelId } });
  } catch (heError) {
    console.error('[he-api] 新增酒店失败：', heError.message);
    return res.json({ code: 1, msg: `新增酒店失败：${heError.message}`, data: {} });
  }
}

// PUT /api/admin/hotels/:id 修改酒店
async function heUpdateAdminHotel(req, res) {
  const heHotelId = Number(req.params.id);
  const heFields = hePickFields(req.body, HE_HOTEL_ALLOWED);
  console.log(`[he-api] PUT /api/admin/hotels/${req.params.id}`);

  if (!Number.isInteger(heHotelId) || heHotelId <= 0) {
    return res.json({ code: 1, msg: '酒店不存在', data: {} });
  }
  if (!Object.keys(heFields).length) {
    return res.json({ code: 1, msg: '没有需要修改的字段', data: {} });
  }

  try {
    const heAffected = await heUpdateHotel(heHotelId, heFields);
    if (!heAffected) {
      return res.json({ code: 1, msg: '酒店不存在', data: {} });
    }
    return res.json({ code: 0, msg: '修改酒店成功', data: { he_id: heHotelId } });
  } catch (heError) {
    console.error('[he-api] 修改酒店失败：', heError.message);
    return res.json({ code: 1, msg: `修改酒店失败：${heError.message}`, data: {} });
  }
}

// DELETE /api/admin/hotels/:id 删除酒店
async function heDeleteAdminHotel(req, res) {
  const heHotelId = Number(req.params.id);
  console.log(`[he-api] DELETE /api/admin/hotels/${req.params.id}`);

  if (!Number.isInteger(heHotelId) || heHotelId <= 0) {
    return res.json({ code: 1, msg: '酒店不存在', data: {} });
  }

  try {
    const heAffected = await heDeleteHotel(heHotelId);
    if (!heAffected) {
      return res.json({ code: 1, msg: '酒店不存在', data: {} });
    }
    return res.json({ code: 0, msg: '删除酒店成功', data: { he_id: heHotelId } });
  } catch (heError) {
    console.error('[he-api] 删除酒店失败：', heError.message);
    return res.json({ code: 1, msg: `删除酒店失败：${heError.message}`, data: {} });
  }
}

// GET /api/admin/brands 后台品牌列表
async function heGetAdminBrands(req, res) {
  const heKeyword = String(req.query.keyword || '').trim();
  const { hePage, heSize, heOffset } = heReadPaging(req.query);
  console.log(`[he-api] GET /api/admin/brands keyword=${heKeyword || '-'} page=${hePage} size=${heSize}`);

  try {
    const [heList, heTotal] = await Promise.all([
      heFindBrandsPage(heKeyword, heSize, heOffset),
      heCountBrands(heKeyword)
    ]);
    return res.json({
      code: 0,
      msg: '获取品牌列表成功',
      data: { total: heTotal, page: hePage, size: heSize, list: heList }
    });
  } catch (heError) {
    console.error('[he-api] 后台获取品牌列表失败：', heError.message);
    return res.json({ code: 1, msg: `获取品牌列表失败：${heError.message}`, data: {} });
  }
}

// POST /api/admin/brands 新增品牌
async function heCreateAdminBrand(req, res) {
  const heFields = hePickFields(req.body, HE_BRAND_ALLOWED);
  console.log(`[he-api] POST /api/admin/brands name=${heFields.he_name || '-'}`);

  if (!heFields.he_name || !heFields.he_tier) {
    return res.json({ code: 1, msg: '品牌名称与档次为必填项', data: {} });
  }

  try {
    const heBrandId = await heCreateBrand(heFields);
    return res.json({ code: 0, msg: '新增品牌成功', data: { he_id: heBrandId } });
  } catch (heError) {
    console.error('[he-api] 新增品牌失败：', heError.message);
    return res.json({ code: 1, msg: `新增品牌失败：${heError.message}`, data: {} });
  }
}

// PUT /api/admin/brands/:id 修改品牌
async function heUpdateAdminBrand(req, res) {
  const heBrandId = Number(req.params.id);
  const heFields = hePickFields(req.body, HE_BRAND_ALLOWED);
  console.log(`[he-api] PUT /api/admin/brands/${req.params.id}`);

  if (!Number.isInteger(heBrandId) || heBrandId <= 0) {
    return res.json({ code: 1, msg: '品牌不存在', data: {} });
  }
  if (!Object.keys(heFields).length) {
    return res.json({ code: 1, msg: '没有需要修改的字段', data: {} });
  }

  try {
    const heAffected = await heUpdateBrand(heBrandId, heFields);
    if (!heAffected) {
      return res.json({ code: 1, msg: '品牌不存在', data: {} });
    }
    return res.json({ code: 0, msg: '修改品牌成功', data: { he_id: heBrandId } });
  } catch (heError) {
    console.error('[he-api] 修改品牌失败：', heError.message);
    return res.json({ code: 1, msg: `修改品牌失败：${heError.message}`, data: {} });
  }
}

// DELETE /api/admin/brands/:id 删除品牌
async function heDeleteAdminBrand(req, res) {
  const heBrandId = Number(req.params.id);
  console.log(`[he-api] DELETE /api/admin/brands/${req.params.id}`);

  if (!Number.isInteger(heBrandId) || heBrandId <= 0) {
    return res.json({ code: 1, msg: '品牌不存在', data: {} });
  }

  try {
    const heAffected = await heDeleteBrand(heBrandId);
    if (!heAffected) {
      return res.json({ code: 1, msg: '品牌不存在', data: {} });
    }
    return res.json({ code: 0, msg: '删除品牌成功', data: { he_id: heBrandId } });
  } catch (heError) {
    console.error('[he-api] 删除品牌失败：', heError.message);
    return res.json({ code: 1, msg: `删除品牌失败：${heError.message}`, data: {} });
  }
}

// GET /api/admin/users 后台用户列表（不返回密码）
async function heGetAdminUsers(req, res) {
  const heKeyword = String(req.query.keyword || '').trim();
  const { hePage, heSize, heOffset } = heReadPaging(req.query);
  console.log(`[he-api] GET /api/admin/users keyword=${heKeyword || '-'} page=${hePage} size=${heSize}`);

  try {
    const [heList, heTotal] = await Promise.all([
      heFindUsersPage(heKeyword, heSize, heOffset),
      heCountUsers(heKeyword)
    ]);
    return res.json({
      code: 0,
      msg: '获取用户列表成功',
      data: { total: heTotal, page: hePage, size: heSize, list: heList }
    });
  } catch (heError) {
    console.error('[he-api] 后台获取用户列表失败：', heError.message);
    return res.json({ code: 1, msg: `获取用户列表失败：${heError.message}`, data: {} });
  }
}

// PUT /api/admin/users/:id 修改用户
async function heUpdateAdminUser(req, res) {
  const heUserId = Number(req.params.id);
  const heFields = hePickFields(req.body, HE_USER_ALLOWED);
  console.log(`[he-api] PUT /api/admin/users/${req.params.id}`);

  if (!Number.isInteger(heUserId) || heUserId <= 0) {
    return res.json({ code: 1, msg: '用户不存在', data: {} });
  }
  if (!Object.keys(heFields).length) {
    return res.json({ code: 1, msg: '没有需要修改的字段', data: {} });
  }
  if (heFields.he_phone !== undefined && !/^1[3-9]\d{9}$/.test(String(heFields.he_phone))) {
    return res.json({ code: 1, msg: '手机号格式不正确', data: {} });
  }
  if (heFields.he_member_level !== undefined && !HE_MEMBER_LEVELS.includes(heFields.he_member_level)) {
    return res.json({ code: 1, msg: '会员等级只能是银卡/金卡/铂金', data: {} });
  }
  if (heFields.he_phone !== undefined) {
    const heExist = await heFindUserByPassword(heFields.he_phone);
    if (heExist && heExist.he_id !== heUserId) {
      return res.json({ code: 1, msg: '该手机号已被其他用户使用', data: {} });
    }
  }

  try {
    const heAffected = await heUpdateUser(heUserId, heFields);
    if (!heAffected) {
      return res.json({ code: 1, msg: '用户不存在', data: {} });
    }
    return res.json({ code: 0, msg: '修改用户成功', data: { he_id: heUserId } });
  } catch (heError) {
    console.error('[he-api] 修改用户失败：', heError.message);
    return res.json({ code: 1, msg: `修改用户失败：${heError.message}`, data: {} });
  }
}

// DELETE /api/admin/users/:id 删除用户
async function heDeleteAdminUser(req, res) {
  const heUserId = Number(req.params.id);
  console.log(`[he-api] DELETE /api/admin/users/${req.params.id}`);

  if (!Number.isInteger(heUserId) || heUserId <= 0) {
    return res.json({ code: 1, msg: '用户不存在', data: {} });
  }

  try {
    const heAffected = await heDeleteUser(heUserId);
    if (!heAffected) {
      return res.json({ code: 1, msg: '用户不存在', data: {} });
    }
    return res.json({ code: 0, msg: '删除用户成功', data: { he_id: heUserId } });
  } catch (heError) {
    console.error('[he-api] 删除用户失败：', heError.message);
    return res.json({ code: 1, msg: `删除用户失败：${heError.message}`, data: {} });
  }
}

// GET /api/admin/stat/overview 后台统计概览
async function heGetStatOverview(req, res) {
  console.log('[he-api] GET /api/admin/stat/overview');
  try {
    const [heTierStat, heFavoriteTrend] = await Promise.all([
      heGetTierStat(),
      heGetFavoriteTrend()
    ]);
    return res.json({
      code: 0,
      msg: '获取统计概览成功',
      data: { tierStat: heTierStat, favoriteTrend: heFavoriteTrend }
    });
  } catch (heError) {
    console.error('[he-api] 获取统计概览失败：', heError.message);
    return res.json({ code: 1, msg: `获取统计概览失败：${heError.message}`, data: {} });
  }
}

module.exports = {
  heGetAdminHotels,
  heCreateAdminHotel,
  heUpdateAdminHotel,
  heDeleteAdminHotel,
  heGetAdminBrands,
  heCreateAdminBrand,
  heUpdateAdminBrand,
  heDeleteAdminBrand,
  heGetAdminUsers,
  heUpdateAdminUser,
  heDeleteAdminUser,
  heGetStatOverview
};

/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const {
  heFindFavorite,
  heAddFavorite,
  heRemoveFavorite,
  heFindFavoritesByUser
} = require('../models/he_favoriteModel');
const { heFindHotelById } = require('../models/he_hotelModel');

// POST /api/favorite/toggle 收藏/取消收藏
async function heToggleFavorite(req, res) {
  const heUserId = req.heUser.he_id;
  const heHotelId = Number(req.body.hotelId);

  console.log(`[he-api] POST /api/favorite/toggle userId=${heUserId} hotelId=${req.body.hotelId}`);

  if (!Number.isInteger(heHotelId) || heHotelId <= 0) {
    return res.json({ code: 1, msg: '请传入有效的酒店 ID', data: {} });
  }

  try {
    const heHotel = await heFindHotelById(heHotelId);
    if (!heHotel) {
      return res.json({ code: 1, msg: '酒店不存在', data: {} });
    }

    const heExist = await heFindFavorite(heUserId, heHotelId);
    if (heExist) {
      await heRemoveFavorite(heUserId, heHotelId);
      return res.json({ code: 0, msg: '已取消收藏', data: { favorited: false } });
    }

    await heAddFavorite(heUserId, heHotelId);
    return res.json({ code: 0, msg: '收藏成功', data: { favorited: true } });
  } catch (heError) {
    console.error('[he-api] 收藏操作失败：', heError.message);
    return res.json({ code: 1, msg: `收藏操作失败：${heError.message}`, data: {} });
  }
}

// GET /api/favorite/list 当前用户收藏列表
async function heGetFavoriteList(req, res) {
  const heUserId = req.heUser.he_id;
  console.log(`[he-api] GET /api/favorite/list userId=${heUserId}`);

  try {
    const heList = await heFindFavoritesByUser(heUserId);
    return res.json({
      code: 0,
      msg: '获取收藏列表成功',
      data: { total: heList.length, list: heList }
    });
  } catch (heError) {
    console.error('[he-api] 获取收藏列表失败：', heError.message);
    return res.json({ code: 1, msg: `获取收藏列表失败：${heError.message}`, data: {} });
  }
}

module.exports = { heToggleFavorite, heGetFavoriteList };

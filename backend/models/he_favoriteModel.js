/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { hePool } = require('../config/he_mysql');

// 查询某用户对某酒店的收藏记录
async function heFindFavorite(heUserId, heHotelId) {
  const [heRows] = await hePool.query(
    'SELECT he_id FROM he_favorite WHERE he_user_id = ? AND he_hotel_id = ? LIMIT 1',
    [heUserId, heHotelId]
  );
  return heRows[0] || null;
}

// 新增收藏
async function heAddFavorite(heUserId, heHotelId) {
  const [heResult] = await hePool.query(
    'INSERT INTO he_favorite (he_user_id, he_hotel_id) VALUES (?, ?)',
    [heUserId, heHotelId]
  );
  return heResult.insertId;
}

// 取消收藏
async function heRemoveFavorite(heUserId, heHotelId) {
  const [heResult] = await hePool.query(
    'DELETE FROM he_favorite WHERE he_user_id = ? AND he_hotel_id = ?',
    [heUserId, heHotelId]
  );
  return heResult.affectedRows;
}

// 查询某用户的收藏酒店列表，按收藏时间倒序
async function heFindFavoritesByUser(heUserId) {
  const [heRows] = await hePool.query(
    `SELECT f.he_id AS he_favoriteId,
            DATE_FORMAT(f.he_created_at, '%Y-%m-%d %H:%i:%s') AS he_created_at,
            h.he_id, h.he_name, h.he_brand, h.he_brand_tier, h.he_city, h.he_district,
            h.he_address, h.he_star, h.he_score, h.he_price, h.he_price_range, h.he_is_new,
            h.he_cover_img, h.he_available, h.he_tags, h.he_facilities, h.he_phone, h.he_desc
     FROM he_favorite f
     INNER JOIN he_hotel h ON h.he_id = f.he_hotel_id
     WHERE f.he_user_id = ?
     ORDER BY f.he_created_at DESC, f.he_id DESC`,
    [heUserId]
  );
  return heRows;
}

module.exports = {
  heFindFavorite,
  heAddFavorite,
  heRemoveFavorite,
  heFindFavoritesByUser
};

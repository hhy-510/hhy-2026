/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { hePool } = require('../config/he_mysql');

// 列表与收藏等场景使用的酒店字段（不含房型长文本）
const HE_HOTEL_FIELDS = `he_id, he_name, he_brand, he_brand_tier, he_city, he_district, he_address,
  he_star, he_score, he_price, he_price_range, he_is_new, he_cover_img, he_available,
  he_tags, he_facilities, he_phone, he_desc,
  DATE_FORMAT(he_created_at, '%Y-%m-%d %H:%i:%s') AS he_created_at`;

// 后台可写入的字段白名单
const HE_HOTEL_WRITABLE = [
  'he_name', 'he_brand', 'he_brand_tier', 'he_city', 'he_district', 'he_address',
  'he_star', 'he_score', 'he_price', 'he_price_range', 'he_is_new', 'he_cover_img',
  'he_available', 'he_tags', 'he_facilities', 'he_rooms', 'he_phone', 'he_desc'
];

// 按城市、关键词、品牌档次查询酒店列表（SQL 过滤，推荐排序由服务层完成）
async function heFindHotels(heCity, heKeyword, heBrandTier) {
  const heConditions = [];
  const heParams = [];

  if (heCity) {
    heConditions.push('he_city LIKE ?');
    heParams.push(`%${heCity}%`);
  }

  if (heKeyword) {
    const heLike = `%${heKeyword}%`;
    heConditions.push('(he_name LIKE ? OR he_brand LIKE ? OR he_district LIKE ?)');
    heParams.push(heLike, heLike, heLike);
  }

  if (heBrandTier) {
    heConditions.push('he_brand_tier = ?');
    heParams.push(heBrandTier);
  }

  const heWhere = heConditions.length ? `WHERE ${heConditions.join(' AND ')}` : '';
  const heSql = `
    SELECT ${HE_HOTEL_FIELDS}
    FROM he_hotel
    ${heWhere}
    ORDER BY he_score DESC, he_id ASC`;

  const [heRows] = await hePool.query(heSql, heParams);
  return heRows;
}

// 按 ID 批量查询酒店（用于取最近浏览酒店的标签与品牌名）
async function heFindHotelsByIds(heIds) {
  if (!heIds || !heIds.length) {
    return [];
  }
  const [heRows] = await hePool.query(
    `SELECT he_id, he_name, he_brand, he_brand_tier, he_price_range, he_is_new, he_score
     FROM he_hotel WHERE he_id IN (?)`,
    [heIds]
  );
  return heRows;
}

// 按 ID 查询单条酒店（含房型）
async function heFindHotelById(heHotelId) {
  const [heRows] = await hePool.query(
    `SELECT ${HE_HOTEL_FIELDS}, he_rooms
     FROM he_hotel WHERE he_id = ? LIMIT 1`,
    [heHotelId]
  );
  return heRows[0] || null;
}

// 后台：分页查询酒店（搜索名称/品牌/城市）
async function heFindHotelsPage(heKeyword, heLimit, heOffset) {
  const heParams = [];
  let heWhere = '';
  if (heKeyword) {
    const heLike = `%${heKeyword}%`;
    heWhere = 'WHERE (he_name LIKE ? OR he_brand LIKE ? OR he_city LIKE ?)';
    heParams.push(heLike, heLike, heLike);
  }
  heParams.push(heLimit, heOffset);

  const [heRows] = await hePool.query(
    `SELECT ${HE_HOTEL_FIELDS}, he_rooms
     FROM he_hotel
     ${heWhere}
     ORDER BY he_id ASC
     LIMIT ? OFFSET ?`,
    heParams
  );
  return heRows;
}

// 后台：酒店总数
async function heCountHotels(heKeyword) {
  const heParams = [];
  let heWhere = '';
  if (heKeyword) {
    const heLike = `%${heKeyword}%`;
    heWhere = 'WHERE (he_name LIKE ? OR he_brand LIKE ? OR he_city LIKE ?)';
    heParams.push(heLike, heLike, heLike);
  }
  const [heRows] = await hePool.query(
    `SELECT COUNT(*) AS he_count FROM he_hotel ${heWhere}`,
    heParams
  );
  return heRows[0].he_count;
}

// 后台：新增酒店
async function heCreateHotel(heFields) {
  const [heResult] = await hePool.query(
    `INSERT INTO he_hotel
      (he_name, he_brand, he_brand_tier, he_city, he_district, he_address, he_star, he_score,
       he_price, he_price_range, he_is_new, he_cover_img, he_available, he_tags, he_facilities,
       he_rooms, he_phone, he_desc)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      heFields.he_name,
      heFields.he_brand || '',
      heFields.he_brand_tier,
      heFields.he_city,
      heFields.he_district || '',
      heFields.he_address || '',
      heFields.he_star === undefined ? 3 : heFields.he_star,
      heFields.he_score === undefined ? 4.5 : heFields.he_score,
      heFields.he_price,
      heFields.he_price_range || '',
      heFields.he_is_new || 0,
      heFields.he_cover_img || '',
      heFields.he_available === undefined ? 1 : heFields.he_available,
      heFields.he_tags || '',
      heFields.he_facilities || '',
      heFields.he_rooms || null,
      heFields.he_phone || '',
      heFields.he_desc || ''
    ]
  );
  return heResult.insertId;
}

// 后台：按白名单更新酒店
async function heUpdateHotel(heHotelId, heFields) {
  const heColumns = Object.keys(heFields).filter((heColumn) => HE_HOTEL_WRITABLE.includes(heColumn));
  if (!heColumns.length) {
    return 0;
  }
  const heSet = heColumns.map((heColumn) => `${heColumn} = ?`).join(', ');
  const heParams = heColumns.map((heColumn) => heFields[heColumn]);
  heParams.push(heHotelId);

  const [heResult] = await hePool.query(
    `UPDATE he_hotel SET ${heSet} WHERE he_id = ?`,
    heParams
  );
  return heResult.affectedRows;
}

// 后台：删除酒店
async function heDeleteHotel(heHotelId) {
  const [heResult] = await hePool.query('DELETE FROM he_hotel WHERE he_id = ?', [heHotelId]);
  return heResult.affectedRows;
}

module.exports = {
  heFindHotels,
  heFindHotelsByIds,
  heFindHotelById,
  heFindHotelsPage,
  heCountHotels,
  heCreateHotel,
  heUpdateHotel,
  heDeleteHotel
};

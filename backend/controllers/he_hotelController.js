/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const {
  heFindHotels,
  heFindHotelsByIds,
  heFindHotelById
} = require('../models/he_hotelModel');
const { heRecommend } = require('../services/he_recommend');

// 解析逗号分隔的最近浏览酒店 ID（保留顺序，最近的在末尾）
function heParseRecent(heRecent) {
  if (!heRecent) {
    return [];
  }
  return String(heRecent)
    .split(',')
    .map((heItem) => Number(String(heItem).trim()))
    .filter((heId) => Number.isInteger(heId) && heId > 0);
}

// 解析房型文本 '高级大床房:399,高级双床房:429' 为 [{name, price}]
function heParseRooms(heRooms) {
  if (!heRooms) {
    return [];
  }
  return String(heRooms)
    .split(',')
    .map((heItem) => heItem.trim())
    .filter((heItem) => !!heItem)
    .map((heItem) => {
      const heParts = heItem.split(':');
      return {
        name: (heParts[0] || '').trim(),
        price: Number(heParts[1]) || 0
      };
    });
}

// 解析设施文本为数组
function heParseFacilities(heFacilities) {
  if (!heFacilities) {
    return [];
  }
  return String(heFacilities)
    .split(',')
    .map((heItem) => heItem.trim())
    .filter((heItem) => !!heItem);
}

// GET /api/hotels 查询酒店列表（推荐排序 + 内存分页）
async function heGetHotels(req, res) {
  const heCity = String(req.query.city || '').trim();
  const heKeyword = String(req.query.keyword || '').trim();
  const heBrandTier = String(req.query.brand_tier || '').trim();
  const heRecentIds = heParseRecent(req.query.recent);

  const hePage = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const heSize = Math.min(20, Math.max(1, Number.parseInt(req.query.size, 10) || 8));

  console.log(`[he-api] GET /api/hotels city=${heCity || '-'} keyword=${heKeyword || '-'} brand_tier=${heBrandTier || '-'} page=${hePage} size=${heSize} recent=${heRecentIds.join(',') || '-'}`);

  try {
    const heCandidates = await heFindHotels(heCity, heKeyword, heBrandTier);
    const heDistinctRecent = [...new Set(heRecentIds)];
    const heRecentHotels = await heFindHotelsByIds(heDistinctRecent);
    const heRecommended = heRecommend(heCandidates, heRecentIds, heRecentHotels);

    const heStart = (hePage - 1) * heSize;
    const heList = heRecommended.slice(heStart, heStart + heSize);

    res.json({
      code: 0,
      msg: '获取酒店列表成功',
      data: {
        total: heRecommended.length,
        page: hePage,
        size: heSize,
        list: heList
      }
    });
  } catch (heError) {
    console.error('[he-api] 获取酒店列表失败：', heError.message);
    res.json({
      code: 1,
      msg: `获取酒店列表失败：${heError.message}`,
      data: {}
    });
  }
}

// GET /api/hotels/:id 查询单条酒店详情
async function heGetHotelDetail(req, res) {
  const heHotelId = Number(req.params.id);
  console.log(`[he-api] GET /api/hotels/${req.params.id}`);

  if (!Number.isInteger(heHotelId) || heHotelId <= 0) {
    return res.json({ code: 1, msg: '酒店不存在', data: {} });
  }

  try {
    const heHotel = await heFindHotelById(heHotelId);
    if (!heHotel) {
      return res.json({ code: 1, msg: '酒店不存在', data: {} });
    }

    heHotel.he_facilities = heParseFacilities(heHotel.he_facilities);
    heHotel.he_rooms = heParseRooms(heHotel.he_rooms);

    return res.json({ code: 0, msg: '获取酒店详情成功', data: heHotel });
  } catch (heError) {
    console.error('[he-api] 获取酒店详情失败：', heError.message);
    return res.json({
      code: 1,
      msg: `获取酒店详情失败：${heError.message}`,
      data: {}
    });
  }
}

module.exports = { heGetHotels, heGetHotelDetail };

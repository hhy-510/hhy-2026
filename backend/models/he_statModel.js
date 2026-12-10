/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { hePool } = require('../config/he_mysql');

// 本地日期格式化为 YYYY-MM-DD
function heFormatDate(heDate) {
  const heYear = heDate.getFullYear();
  const heMonth = String(heDate.getMonth() + 1).padStart(2, '0');
  const heDay = String(heDate.getDate()).padStart(2, '0');
  return `${heYear}-${heMonth}-${heDay}`;
}

// 按品牌档次统计酒店数量
async function heGetTierStat() {
  const [heRows] = await hePool.query(
    `SELECT he_brand_tier AS tier, COUNT(*) AS count
     FROM he_hotel
     GROUP BY he_brand_tier
     ORDER BY count DESC, tier ASC`
  );
  return heRows.map((heRow) => ({ tier: heRow.tier, count: Number(heRow.count) }));
}

// 最近 7 天（含今天）收藏趋势，缺失日期补 0
async function heGetFavoriteTrend() {
  const [heRows] = await hePool.query(
    `SELECT DATE_FORMAT(he_created_at, '%Y-%m-%d') AS he_date, COUNT(*) AS he_count
     FROM he_favorite
     WHERE he_created_at >= CURDATE() - INTERVAL 6 DAY
     GROUP BY he_date`
  );

  const heCountMap = {};
  heRows.forEach((heRow) => {
    heCountMap[heRow.he_date] = Number(heRow.he_count);
  });

  const heToday = new Date();
  heToday.setHours(0, 0, 0, 0);

  const heTrend = [];
  for (let heOffset = 6; heOffset >= 0; heOffset -= 1) {
    const heDate = new Date(heToday);
    heDate.setDate(heDate.getDate() - heOffset);
    const heKey = heFormatDate(heDate);
    heTrend.push({ date: heKey, count: heCountMap[heKey] || 0 });
  }
  return heTrend;
}

module.exports = { heGetTierStat, heGetFavoriteTrend };

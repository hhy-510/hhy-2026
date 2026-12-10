/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { hePool } = require('../config/he_mysql');

// 按发布时间倒序查询全部科技新闻
async function heFindNews() {
  const [heRows] = await hePool.query(`
    SELECT he_id, he_title, he_category, he_source, he_summary,
           DATE_FORMAT(he_publish_time, '%Y-%m-%d %H:%i') AS he_publish_time
    FROM he_news
    ORDER BY he_publish_time DESC, he_id DESC`);

  return heRows;
}

module.exports = { heFindNews };

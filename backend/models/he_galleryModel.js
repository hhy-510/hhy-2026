/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { hePool } = require('../config/he_mysql');

// 查询全部图文数据
async function heFindGallery() {
  const [heRows] = await hePool.query(`
    SELECT he_id, he_title, he_img, he_desc, he_tag, he_author,
           DATE_FORMAT(he_created_at, '%Y-%m-%d') AS he_created_at
    FROM he_gallery
    ORDER BY he_id ASC`);

  return heRows;
}

module.exports = { heFindGallery };

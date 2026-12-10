/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { heFindGallery } = require('../models/he_galleryModel');

// GET /api/gallery 查询图文列表
async function heGetGallery(req, res) {
  console.log('[he-api] GET /api/gallery');

  try {
    const heList = await heFindGallery();
    res.json({
      code: 0,
      msg: '获取图文列表成功',
      data: {
        total: heList.length,
        list: heList
      }
    });
  } catch (heError) {
    console.error('[he-api] 获取图文列表失败：', heError.message);
    res.json({
      code: 1,
      msg: `获取图文列表失败：${heError.message}`,
      data: {}
    });
  }
}

module.exports = { heGetGallery };

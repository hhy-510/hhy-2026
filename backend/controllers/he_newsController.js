/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { heFindNews } = require('../models/he_newsModel');

// GET /api/news 查询科技新闻列表
async function heGetNews(req, res) {
  console.log('[he-api] GET /api/news');

  try {
    const heList = await heFindNews();
    res.json({
      code: 0,
      msg: '获取科技新闻列表成功',
      data: {
        total: heList.length,
        list: heList
      }
    });
  } catch (heError) {
    console.error('[he-api] 获取科技新闻列表失败：', heError.message);
    res.json({
      code: 1,
      msg: `获取科技新闻列表失败：${heError.message}`,
      data: {}
    });
  }
}

module.exports = { heGetNews };

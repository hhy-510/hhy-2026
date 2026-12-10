/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { heFindBrands } = require('../models/he_brandModel');

// GET /api/brands 查询全部品牌（按 he_sort 升序）
async function heGetBrands(req, res) {
  console.log('[he-api] GET /api/brands');
  try {
    const heList = await heFindBrands();
    res.json({
      code: 0,
      msg: '获取品牌列表成功',
      data: { list: heList }
    });
  } catch (heError) {
    console.error('[he-api] 获取品牌列表失败：', heError.message);
    res.json({ code: 1, msg: `获取品牌列表失败：${heError.message}`, data: {} });
  }
}

module.exports = { heGetBrands };

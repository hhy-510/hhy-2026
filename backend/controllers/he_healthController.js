/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 服务健康检查控制器
const heGetHealth = (req, res) => {
  console.log('[he-api] GET /api/health');

  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      service: 'he-photography-api',
      time: new Date().toISOString()
    }
  });
};

module.exports = { heGetHealth };

/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { heTestMysqlConnection } = require('../config/he_mysql');

// POST /api/database/test 测试数据库连接
async function heTestDatabase(req, res) {
  const heUsername = (req.body.username || '').trim();
  const hePassword = String(req.body.password || '');

  console.log(`[he-api] POST /api/database/test  username=${heUsername}`);

  if (!heUsername || !hePassword) {
    res.json({ code: 1, msg: '请输入用户名和密码', data: {} });
    return;
  }

  try {
    const heInfo = await heTestMysqlConnection(heUsername, hePassword);
    console.log('[he-api] 数据库连接成功');

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        user: heUsername,
        host: heInfo.host,
        version: heInfo.version
      }
    });
  } catch (heError) {
    console.error('[he-api] 数据库连接失败：', heError.code, heError.message);

    const heMessages = {
      ER_ACCESS_DENIED_ERROR: '用户名或密码错误，无法连接数据库',
      ECONNREFUSED: '无法连接数据库服务，请确认 MySQL 已启动',
      ETIMEDOUT: '连接数据库超时，请检查网络或服务状态',
      ENOTFOUND: '数据库主机地址无法解析'
    };

    res.json({
      code: 1,
      msg: heMessages[heError.code] || `数据库连接失败：${heError.message}`,
      data: { errorCode: heError.code || 'UNKNOWN' }
    });
  }
}

module.exports = { heTestDatabase };

/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const jsonwebtoken = require('jsonwebtoken');

// JWT 密钥从 .env 读取，未配置时使用固定开发默认值
const HE_JWT_SECRET = process.env.JWT_SECRET || 'he-huazhu-dev-secret-2026-hehaoyan';
const HE_JWT_EXPIRES_IN = '7d';

// 签发 token（7 天有效）
function heSignToken(heUser) {
  return jsonwebtoken.sign(
    {
      he_id: heUser.he_id,
      he_phone: heUser.he_phone,
      he_nickname: heUser.he_nickname
    },
    HE_JWT_SECRET,
    { expiresIn: HE_JWT_EXPIRES_IN }
  );
}

// 从请求头解析 token，兼容 "Bearer xxx" 与裸 token
function heParseToken(req) {
  const heAuth = String(req.headers.authorization || '').trim();
  if (!heAuth) {
    return '';
  }
  return heAuth.toLowerCase().startsWith('bearer ') ? heAuth.slice(7).trim() : heAuth;
}

// 校验 token，失败统一返回 HTTP 200 + code=401
function heAuth(req, res, next) {
  const heToken = heParseToken(req);
  if (!heToken) {
    console.warn(`[he-auth] 未携带 token：${req.method} ${req.originalUrl}`);
    return res.json({ code: 401, msg: '未登录或登录已过期', data: {} });
  }

  try {
    const hePayload = jsonwebtoken.verify(heToken, HE_JWT_SECRET);
    req.heUser = {
      he_id: hePayload.he_id,
      he_phone: hePayload.he_phone,
      he_nickname: hePayload.he_nickname
    };
    return next();
  } catch (heError) {
    console.warn(`[he-auth] token 校验失败：${heError.message}，${req.method} ${req.originalUrl}`);
    return res.json({ code: 401, msg: '未登录或登录已过期', data: {} });
  }
}

module.exports = { heSignToken, heAuth };

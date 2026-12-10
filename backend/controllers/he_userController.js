/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const bcrypt = require('bcryptjs');
const {
  heFindUserByPassword,
  heFindUserById,
  heCreateUser,
  heCountUserFavorite
} = require('../models/he_userModel');
const { heSignToken } = require('../middlewares/he_auth');

const HE_PHONE_REG = /^1[3-9]\d{9}$/;

// 去掉密码字段，返回可对外输出的用户信息
function heToPublicUser(heUser) {
  if (!heUser) {
    return null;
  }
  const { he_password, ...hePublicUser } = heUser;
  return hePublicUser;
}

// POST /api/user/register 用户注册
async function heRegister(req, res) {
  const hePhone = String(req.body.phone || '').trim();
  const hePassword = String(req.body.password || '');
  const heNickname = String(req.body.nickname || '').trim();

  console.log(`[he-api] POST /api/user/register phone=${hePhone || '-'}`);

  if (!HE_PHONE_REG.test(hePhone)) {
    return res.json({ code: 1, msg: '手机号格式不正确，需为 11 位手机号', data: {} });
  }
  if (hePassword.length < 6) {
    return res.json({ code: 1, msg: '密码长度不能少于 6 位', data: {} });
  }

  try {
    const heExist = await heFindUserByPassword(hePhone);
    if (heExist) {
      return res.json({ code: 1, msg: '该手机号已注册', data: {} });
    }

    const hePasswordHash = await bcrypt.hash(hePassword, 10);
    const heDefaultNickname = heNickname || `华住会员${hePhone.slice(-4)}`;
    const heUserId = await heCreateUser(hePhone, heDefaultNickname, hePasswordHash, '银卡');
    const heUser = await heFindUserById(heUserId);
    const heToken = heSignToken(heUser);

    console.log(`[he-api] 注册成功 userId=${heUserId}`);
    return res.json({
      code: 0,
      msg: '注册成功',
      data: { token: heToken, user: heUser }
    });
  } catch (heError) {
    if (heError.code === 'ER_DUP_ENTRY') {
      return res.json({ code: 1, msg: '该手机号已注册', data: {} });
    }
    console.error('[he-api] 注册失败：', heError.message);
    return res.json({ code: 1, msg: `注册失败：${heError.message}`, data: {} });
  }
}

// POST /api/user/login 用户登录
async function heLogin(req, res) {
  const hePhone = String(req.body.phone || '').trim();
  const hePassword = String(req.body.password || '');

  console.log(`[he-api] POST /api/user/login phone=${hePhone || '-'}`);

  if (!hePhone || !hePassword) {
    return res.json({ code: 1, msg: '请输入手机号与密码', data: {} });
  }

  try {
    const heUser = await heFindUserByPassword(hePhone);
    if (!heUser) {
      return res.json({ code: 1, msg: '手机号或密码错误', data: {} });
    }

    const heMatched = await bcrypt.compare(hePassword, heUser.he_password);
    if (!heMatched) {
      return res.json({ code: 1, msg: '手机号或密码错误', data: {} });
    }

    const heToken = heSignToken(heUser);
    console.log(`[he-api] 登录成功 userId=${heUser.he_id}`);
    return res.json({
      code: 0,
      msg: '登录成功',
      data: { token: heToken, user: heToPublicUser(heUser) }
    });
  } catch (heError) {
    console.error('[he-api] 登录失败：', heError.message);
    return res.json({ code: 1, msg: `登录失败：${heError.message}`, data: {} });
  }
}

// GET /api/user/me 获取当前登录用户信息
async function heGetMe(req, res) {
  const heUserId = req.heUser.he_id;
  console.log(`[he-api] GET /api/user/me userId=${heUserId}`);

  try {
    const heUser = await heFindUserById(heUserId);
    if (!heUser) {
      return res.json({ code: 401, msg: '未登录或登录已过期', data: {} });
    }
    const heFavoriteCount = await heCountUserFavorite(heUserId);
    return res.json({
      code: 0,
      msg: '获取用户信息成功',
      data: { ...heUser, he_favoriteCount: heFavoriteCount }
    });
  } catch (heError) {
    console.error('[he-api] 获取用户信息失败：', heError.message);
    return res.json({ code: 1, msg: `获取用户信息失败：${heError.message}`, data: {} });
  }
}

module.exports = { heRegister, heLogin, heGetMe };

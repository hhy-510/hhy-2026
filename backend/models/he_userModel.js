/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { hePool } = require('../config/he_mysql');

// 用户对外字段（不含密码）
const HE_USER_FIELDS = `he_id, he_phone, he_nickname, he_member_level, he_avatar,
  DATE_FORMAT(he_created_at, '%Y-%m-%d %H:%i:%s') AS he_created_at`;

// 按手机号查询用户（含密码哈希，仅用于登录校验）
async function heFindUserByPassword(hePhone) {
  const [heRows] = await hePool.query(
    `SELECT he_id, he_phone, he_nickname, he_password, he_member_level, he_avatar,
            DATE_FORMAT(he_created_at, '%Y-%m-%d %H:%i:%s') AS he_created_at
     FROM he_user WHERE he_phone = ? LIMIT 1`,
    [hePhone]
  );
  return heRows[0] || null;
}

// 按 ID 查询用户（不含密码）
async function heFindUserById(heUserId) {
  const [heRows] = await hePool.query(
    `SELECT ${HE_USER_FIELDS} FROM he_user WHERE he_id = ? LIMIT 1`,
    [heUserId]
  );
  return heRows[0] || null;
}

// 新增用户，返回新用户 ID
async function heCreateUser(hePhone, heNickname, hePasswordHash, heMemberLevel) {
  const [heResult] = await hePool.query(
    `INSERT INTO he_user (he_phone, he_nickname, he_password, he_member_level)
     VALUES (?, ?, ?, ?)`,
    [hePhone, heNickname, hePasswordHash, heMemberLevel]
  );
  return heResult.insertId;
}

// 统计某用户的收藏数量
async function heCountUserFavorite(heUserId) {
  const [heRows] = await hePool.query(
    'SELECT COUNT(*) AS he_count FROM he_favorite WHERE he_user_id = ?',
    [heUserId]
  );
  return heRows[0].he_count;
}

// 后台：分页查询用户（不含密码）
async function heFindUsersPage(heKeyword, heLimit, heOffset) {
  const heParams = [];
  let heWhere = '';
  if (heKeyword) {
    const heLike = `%${heKeyword}%`;
    heWhere = 'WHERE (he_phone LIKE ? OR he_nickname LIKE ? OR he_member_level LIKE ?)';
    heParams.push(heLike, heLike, heLike);
  }
  heParams.push(heLimit, heOffset);

  const [heRows] = await hePool.query(
    `SELECT ${HE_USER_FIELDS} FROM he_user
     ${heWhere}
     ORDER BY he_id ASC
     LIMIT ? OFFSET ?`,
    heParams
  );
  return heRows;
}

// 后台：用户总数
async function heCountUsers(heKeyword) {
  const heParams = [];
  let heWhere = '';
  if (heKeyword) {
    const heLike = `%${heKeyword}%`;
    heWhere = 'WHERE (he_phone LIKE ? OR he_nickname LIKE ? OR he_member_level LIKE ?)';
    heParams.push(heLike, heLike, heLike);
  }
  const [heRows] = await hePool.query(
    `SELECT COUNT(*) AS he_count FROM he_user ${heWhere}`,
    heParams
  );
  return heRows[0].he_count;
}

// 后台：按字段白名单更新用户
async function heUpdateUser(heUserId, heFields) {
  const heColumns = Object.keys(heFields);
  if (!heColumns.length) {
    return 0;
  }
  const heSet = heColumns.map((heColumn) => `${heColumn} = ?`).join(', ');
  const heParams = heColumns.map((heColumn) => heFields[heColumn]);
  heParams.push(heUserId);

  const [heResult] = await hePool.query(
    `UPDATE he_user SET ${heSet} WHERE he_id = ?`,
    heParams
  );
  return heResult.affectedRows;
}

// 后台：删除用户
async function heDeleteUser(heUserId) {
  const [heResult] = await hePool.query('DELETE FROM he_user WHERE he_id = ?', [heUserId]);
  return heResult.affectedRows;
}

module.exports = {
  heFindUserByPassword,
  heFindUserById,
  heCreateUser,
  heCountUserFavorite,
  heFindUsersPage,
  heCountUsers,
  heUpdateUser,
  heDeleteUser
};

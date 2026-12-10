/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { hePool } = require('../config/he_mysql');

const HE_BRAND_FIELDS = `he_id, he_name, he_tier, he_logo, he_desc, he_sort,
  DATE_FORMAT(he_created_at, '%Y-%m-%d %H:%i:%s') AS he_created_at`;

// 查询全部品牌，按排序值升序
async function heFindBrands() {
  const [heRows] = await hePool.query(
    `SELECT ${HE_BRAND_FIELDS} FROM he_brand ORDER BY he_sort ASC, he_id ASC`
  );
  return heRows;
}

// 按 ID 查询品牌
async function heFindBrandById(heBrandId) {
  const [heRows] = await hePool.query(
    `SELECT ${HE_BRAND_FIELDS} FROM he_brand WHERE he_id = ? LIMIT 1`,
    [heBrandId]
  );
  return heRows[0] || null;
}

// 后台：分页查询品牌
async function heFindBrandsPage(heKeyword, heLimit, heOffset) {
  const heParams = [];
  let heWhere = '';
  if (heKeyword) {
    const heLike = `%${heKeyword}%`;
    heWhere = 'WHERE (he_name LIKE ? OR he_tier LIKE ? OR he_desc LIKE ?)';
    heParams.push(heLike, heLike, heLike);
  }
  heParams.push(heLimit, heOffset);

  const [heRows] = await hePool.query(
    `SELECT ${HE_BRAND_FIELDS} FROM he_brand
     ${heWhere}
     ORDER BY he_sort ASC, he_id ASC
     LIMIT ? OFFSET ?`,
    heParams
  );
  return heRows;
}

// 后台：品牌总数
async function heCountBrands(heKeyword) {
  const heParams = [];
  let heWhere = '';
  if (heKeyword) {
    const heLike = `%${heKeyword}%`;
    heWhere = 'WHERE (he_name LIKE ? OR he_tier LIKE ? OR he_desc LIKE ?)';
    heParams.push(heLike, heLike, heLike);
  }
  const [heRows] = await hePool.query(
    `SELECT COUNT(*) AS he_count FROM he_brand ${heWhere}`,
    heParams
  );
  return heRows[0].he_count;
}

// 后台：新增品牌
async function heCreateBrand(heFields) {
  const [heResult] = await hePool.query(
    `INSERT INTO he_brand (he_name, he_tier, he_logo, he_desc, he_sort)
     VALUES (?, ?, ?, ?, ?)`,
    [
      heFields.he_name,
      heFields.he_tier,
      heFields.he_logo || '',
      heFields.he_desc || '',
      heFields.he_sort || 0
    ]
  );
  return heResult.insertId;
}

// 后台：更新品牌
async function heUpdateBrand(heBrandId, heFields) {
  const heColumns = Object.keys(heFields);
  if (!heColumns.length) {
    return 0;
  }
  const heSet = heColumns.map((heColumn) => `${heColumn} = ?`).join(', ');
  const heParams = heColumns.map((heColumn) => heFields[heColumn]);
  heParams.push(heBrandId);

  const [heResult] = await hePool.query(
    `UPDATE he_brand SET ${heSet} WHERE he_id = ?`,
    heParams
  );
  return heResult.affectedRows;
}

// 后台：删除品牌
async function heDeleteBrand(heBrandId) {
  const [heResult] = await hePool.query('DELETE FROM he_brand WHERE he_id = ?', [heBrandId]);
  return heResult.affectedRows;
}

module.exports = {
  heFindBrands,
  heFindBrandById,
  heFindBrandsPage,
  heCountBrands,
  heCreateBrand,
  heUpdateBrand,
  heDeleteBrand
};

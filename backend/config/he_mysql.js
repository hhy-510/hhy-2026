/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const mysql = require('mysql2/promise');

// 业务查询连接池（读取 .env 中的数据库配置）
const hePool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'he_huazhu',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  decimalNumbers: true,
  allowPublicKeyRetrieval: true
});

// 使用传入的账号密码测试 MySQL 连接（不指定具体数据库）
async function heTestMysqlConnection(heUser, hePassword) {
  const heConnection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: heUser,
    password: hePassword,
    connectTimeout: 5000,
    // MySQL 8 默认 caching_sha2_password，本地开发允许获取公钥完成认证
    allowPublicKeyRetrieval: true
  });

  try {
    const [heRows] = await heConnection.query('SELECT VERSION() AS he_version');
    return {
      host: process.env.DB_HOST || 'localhost',
      version: heRows[0].he_version
    };
  } finally {
    await heConnection.end();
  }
}

module.exports = { heTestMysqlConnection, hePool };

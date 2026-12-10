/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const path = require('path');
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const heApiRoutes = require('./routes/he_index');

const heApp = express();
const hePort = Number(process.env.PORT) || 510;

// 支持所有跨域访问
heApp.use(cors());
heApp.use(express.json());
heApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
heApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有接口统一以 /api 为前缀
heApp.use('/api', heApiRoutes);

// 未匹配接口统一返回 404
heApp.use((req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: {} });
});

heApp.listen(hePort, () => {
  console.log(`[he-server] 服务已启动：http://localhost:${hePort}`);
});

/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heDatabaseController = require('../controllers/he_databaseController');

const heDatabaseRouter = express.Router();

// 测试 MySQL 连接
heDatabaseRouter.post('/test', heDatabaseController.heTestDatabase);

module.exports = heDatabaseRouter;

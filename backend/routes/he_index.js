/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heHealthController = require('../controllers/he_healthController');

const heRouter = express.Router();

// 服务健康检查
heRouter.get('/health', heHealthController.heGetHealth);

module.exports = heRouter;

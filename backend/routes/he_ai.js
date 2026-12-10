/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heAiController = require('../controllers/he_aiController');

const heAiRouter = express.Router();

// 自然语言查询解析
heAiRouter.post('/parse-query', heAiController.heParseQuery);

module.exports = heAiRouter;

/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heBrandController = require('../controllers/he_brandController');

const heBrandRouter = express.Router();

// 品牌矩阵列表
heBrandRouter.get('/', heBrandController.heGetBrands);

module.exports = heBrandRouter;

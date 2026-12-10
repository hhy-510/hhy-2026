/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heFavoriteController = require('../controllers/he_favoriteController');
const { heAuth } = require('../middlewares/he_auth');

const heFavoriteRouter = express.Router();

// 全部收藏接口需登录
heFavoriteRouter.post('/toggle', heAuth, heFavoriteController.heToggleFavorite);
heFavoriteRouter.get('/list', heAuth, heFavoriteController.heGetFavoriteList);

module.exports = heFavoriteRouter;

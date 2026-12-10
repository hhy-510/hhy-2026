/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heUserController = require('../controllers/he_userController');
const { heAuth } = require('../middlewares/he_auth');

const heUserRouter = express.Router();

// 注册
heUserRouter.post('/register', heUserController.heRegister);

// 登录
heUserRouter.post('/login', heUserController.heLogin);

// 当前登录用户信息（需 token）
heUserRouter.get('/me', heAuth, heUserController.heGetMe);

module.exports = heUserRouter;

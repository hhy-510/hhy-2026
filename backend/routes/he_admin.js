/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heAdminController = require('../controllers/he_adminController');
const { heAuth } = require('../middlewares/he_auth');

const heAdminRouter = express.Router();

// 后台接口全部需要登录
heAdminRouter.use(heAuth);

// 酒店管理
heAdminRouter.get('/hotels', heAdminController.heGetAdminHotels);
heAdminRouter.post('/hotels', heAdminController.heCreateAdminHotel);
heAdminRouter.put('/hotels/:id', heAdminController.heUpdateAdminHotel);
heAdminRouter.delete('/hotels/:id', heAdminController.heDeleteAdminHotel);

// 品牌管理
heAdminRouter.get('/brands', heAdminController.heGetAdminBrands);
heAdminRouter.post('/brands', heAdminController.heCreateAdminBrand);
heAdminRouter.put('/brands/:id', heAdminController.heUpdateAdminBrand);
heAdminRouter.delete('/brands/:id', heAdminController.heDeleteAdminBrand);

// 用户管理
heAdminRouter.get('/users', heAdminController.heGetAdminUsers);
heAdminRouter.put('/users/:id', heAdminController.heUpdateAdminUser);
heAdminRouter.delete('/users/:id', heAdminController.heDeleteAdminUser);

// 统计概览
heAdminRouter.get('/stat/overview', heAdminController.heGetStatOverview);

module.exports = heAdminRouter;

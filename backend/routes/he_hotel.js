/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const express = require('express');
const heHotelController = require('../controllers/he_hotelController');

const heHotelRouter = express.Router();

// 酒店列表（支持城市/关键词/档次筛选、推荐排序与分页）
heHotelRouter.get('/', heHotelController.heGetHotels);

// 酒店详情
heHotelRouter.get('/:id', heHotelController.heGetHotelDetail);

module.exports = heHotelRouter;

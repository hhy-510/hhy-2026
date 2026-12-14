<!--
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
-->

# 华住会

- 学号：24001010510
- 姓名：何昊岩
- 项目类别：模仿
- 项目名称：华住会（华住集团会员服务平台：酒店预订、会员权益、积分兑换）

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（无第三方库与框架）
- 后端：Node.js + Express，RESTful + MVC，接口统一 `/api/` 前缀，端口 `510`
- 数据库：MySQL（凭据保存在 `backend/.env`，未提交到仓库）

## 目录结构

```
.
├── AGENTS.md               # 项目协作规则
├── hehaoyan_prompt.md      # 提示词记录
├── readme.md
├── frontend/               # 前端静态资源（由后端托管）
│   ├── index.html          # 项目首页与页面导航
│   ├── css/
│   ├── js/
│   ├── fonts/
│   └── images/
└── backend/                # 后端服务
    ├── app.js              # 入口（端口 8510、跨域、静态托管）
    ├── routes/             # 路由层
    ├── controllers/        # 控制器层
    ├── models/             # 数据模型层
    ├── config/             # 配置
    ├── .env                # 数据库凭据（不提交）
    ├── he_interface.md     # 接口记录
    └── he_database.md      # 数据库变更记录
```

## 素材说明

- 图标：`frontend/fonts/iconfont.js` + `iconfont.css`（Symbol 方式，本地图标集，含首页、数据库、酒店、新闻、图片等 13 个图标）
- 图片：`frontend/images/` 为从 Wikimedia Commons 下载的主题图片（酒店大堂、酒店客房、上海外滩、广州夜景），文件名均为英文且语义明确
- `frontend/images/gallery/` 为本地绘制的 SVG 插图，供图文列表页使用

## 页面清单（移动端）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 首页 | `frontend/index.html` | 轮播、AI 自然语言搜索、品牌入口、推荐酒店、更多页面入口 |
| 酒店列表 | `frontend/list.html` | 城市/档次筛选、关键词防抖搜索、分页、推荐理由 |
| 酒店详情 | `frontend/detail.html?id=1` | 房型/设施/评价 Tab、收藏、预订提示 |
| AI 搜索 | `frontend/search.html` | 解析标签展示 + 关键词搜索 |
| 登录 / 注册 | `frontend/login.html`、`register.html` | 表单校验、JWT 登录态 |
| 我的 | `frontend/profile.html` | 用户信息、收藏、**管理端入口** |
| 品牌矩阵 | `frontend/brand.html` | 经济型至奢华品牌介绍 |
| 后台管理 | `frontend/admin/index.html` | 仪表盘（ECharts）、酒店/品牌/用户管理 |
| 技术演示页 | `database.html`、`hotels.html`、`news.html`、`gallery.html` | 阶段一页面，保留可访问 |

## 演示账号

- 手机号：`13800000001`，密码：`123456`（后台管理使用同一账号登录）

## AI 配置

- 硅基流动 Key 写入 `backend/.env` 的 `SILICONFLOW_API_KEY`；未配置时 `/api/ai/parse-query` 自动降级为本地规则解析，页面功能不受影响。

## 本地运行

```bash
cd backend
cnpm i          # 或 npm i
node app.js
```

浏览器访问 <http://localhost:8510>，接口示例：<http://localhost:8510/api/health>。

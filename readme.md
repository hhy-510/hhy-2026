<!--
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
-->

# 星轨摄影社区

- 学号：24001010510
- 姓名：何昊岩
- 项目类别：自选
- 项目名称：星轨摄影社区（校园摄影作品分享与活动交流平台）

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
    ├── app.js              # 入口（端口 510、跨域、静态托管）
    ├── routes/             # 路由层
    ├── controllers/        # 控制器层
    ├── models/             # 数据模型层
    ├── config/             # 配置
    ├── .env                # 数据库凭据（不提交）
    ├── he_interface.md     # 接口记录
    └── he_database.md      # 数据库变更记录
```

## 本地运行

```bash
cd backend
cnpm i          # 或 npm i
node app.js
```

浏览器访问 <http://localhost:510>，接口示例：<http://localhost:510/api/health>。

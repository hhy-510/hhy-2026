# Tasks

- [x] Task 1: 数据库扩展与种子数据（MySQL `he_huazhu`）
  - [x] SubTask 1.1: `he_hotel` 增加 `he_brand_tier`（经济型/中档/中高档/高档/奢华）、`he_price_range`、`he_is_new`、`he_cover_img`、`he_available`、`he_facilities` 字段，并补齐 10 家酒店数据
  - [x] SubTask 1.2: 新建 `he_brand`（品牌矩阵）、`he_user`（手机号/密码哈希/会员等级）、`he_favorite`（用户收藏）三表，每表插入 ≥8 条测试数据
  - [x] SubTask 1.3: 将全部 SQL 按执行顺序追加至 `backend/he_database.md`

- [x] Task 2: 后端鉴权基础
  - [x] SubTask 2.1: 安装 `bcryptjs`、`jsonwebtoken`，新增 `backend/middlewares/he_auth.js`（签发/校验 token，未登录返回 `{ code: 401 }`）
  - [x] SubTask 2.2: 新增 `he_userModel` / `he_userController` / `he_user` 路由：`POST /api/user/register`、`POST /api/user/login`、`GET /api/user/me`
  - [x] SubTask 2.3: `.env` 增加 `JWT_SECRET`（不写入代码与文档）

- [x] Task 3: 推荐排序服务
  - [x] SubTask 3.1: 新增 `backend/services/he_recommend.js`：会话内标签衰减 `0.75^步数`、`0.7×偏好 + 0.2×评分 + 0.1×新店` 打分、冷启动兜底
  - [x] SubTask 3.2: 输出每家酒店 `he_score` 与 `he_reason`（如「因为你看了全季」「新开业」）

- [x] Task 4: 酒店与品牌接口
  - [x] SubTask 4.1: `GET /api/hotels?city=&keyword=&brand_tier=&page=&size=8&recent=` 分页 + 筛选 + 推荐排序，返回 `{ total, page, list }`
  - [x] SubTask 4.2: `GET /api/hotels/:id` 详情（含设施、房型）
  - [x] SubTask 4.3: `GET /api/brands` 品牌矩阵列表

- [x] Task 5: AI 语义解析接口
  - [x] SubTask 5.1: `.env` 增加 `SILICONFLOW_API_KEY`，新增 `backend/services/he_llm.js` 调用 `https://api.siliconflow.cn/v1/chat/completions`（模型 `deepseek-ai/DeepSeek-V4-Flash`），后端拼接 System Prompt
  - [x] SubTask 5.2: 新增 `POST /api/ai/parse-query`，严格返回 `{ city, brand_tier, keywords, checkin_date }`，JSON 解析失败或请求异常时降级为本地规则解析
  - [x] SubTask 5.3: 前端调用日志：请求体与响应体 `console.log`，错误 `console.error`

- [x] Task 6: 收藏接口
  - [x] SubTask 6.1: `POST /api/favorite/toggle`（需 token）与 `GET /api/favorite/list`（需 token），返回最新收藏状态

- [x] Task 7: 后台管理接口
  - [x] SubTask 7.1: 酒店/品牌/用户三实体管理接口：`GET（分页+搜索）/ POST / PUT / DELETE`，统一经 token 中间件
  - [x] SubTask 7.2: `GET /api/admin/stat/overview`：按品牌档次聚合酒店数量、近 7 天收藏趋势（SQL 聚合，禁止写死）
  - [x] SubTask 7.3: 将全部接口（含请求示例与响应 JSON）追加至 `backend/he_interface.md`

- [x] Task 8: 移动端公共样式与首页改造
  - [x] SubTask 8.1: 新增 `he_home.css`，统一移动端容器（max-width 480 居中）、头部、底部、「更多页面」入口区样式
  - [x] SubTask 8.2: 改造 `index.html`：轮播（自动+手动指示点）、自然语言搜索框、品牌快捷入口、推荐酒店卡片、更多页面入口（database/hotels/news/gallery）
  - [x] SubTask 8.3: 新增 `he_home.js`：轮播、AI 解析标签渲染（可删除标签）、跳转 `list.html` 携带参数、Canvas 背景保留

- [x] Task 9: 酒店列表页 `list.html`
  - [x] SubTask 9.1: 城市/档次筛选、关键词搜索（防抖）、返回顶部、滚动吸顶
  - [x] SubTask 9.2: 卡片展示封面、档次、评分、价格、推荐理由标签；分页「加载更多/上一页下一页」
  - [x] SubTask 9.3: 浏览记录写入 `localStorage` 并作为 `recent` 参数参与排序

- [x] Task 10: 酒店详情页 `detail.html`
  - [x] SubTask 10.1: 读取 `?id=` 调用详情接口，展示封面、名称、地址、评分、价格、设施标签
  - [x] SubTask 10.2: 「房型 / 设施 / 评价」Tab 切换（JS 效果）
  - [x] SubTask 10.3: 收藏按钮（未登录跳登录页），参数非法时显示错误提示

- [x] Task 11: 登录、注册、我的页面
  - [x] SubTask 11.1: `login.html` / `register.html`：手机号与密码正则校验、提交反馈、token 存 `localStorage`
  - [x] SubTask 11.2: `profile.html`：用户信息、会员等级、收藏列表、退出登录
  - [x] SubTask 11.3: 在「我的」页面添加**管理端入口**卡片，链接 `admin/index.html`

- [x] Task 12: 搜索页与品牌页
  - [x] SubTask 12.1: `search.html`：展示 AI 解析结果标签 + 关键词搜索，复用列表接口
  - [x] SubTask 12.2: `brand.html`：品牌矩阵静态页（经济型到奢华），数据来自 `GET /api/brands`

- [x] Task 13: 后台管理页面（`frontend/admin/`）
  - [x] SubTask 13.1: `admin/index.html` 仪表盘：ECharts 饼图（品牌档次占比）+ 柱状图（近 7 天收藏）
  - [x] SubTask 13.2: `admin/hotels.html`、`brands.html`、`users.html`：表格 + 搜索 + 分页 + 弹窗表单增删改
  - [x] SubTask 13.3: 统一 `fetchData` 封装，401 拦截跳转登录页

- [x] Task 14: 联调、验证与交付记录
  - [x] SubTask 14.1: 按 checklist 逐项自测（接口 200/401、AI 解析驱动页面、推荐理由、图表随数据变化）
  - [x] SubTask 14.2: 追加 `hehaoyan_prompt.md` 记录，更新 `readme.md`（页面清单、运行方式）
  - [ ] SubTask 14.3: 分阶段 git 提交并推送至 `https://github.com/hhy-510/hhy-2026`（需用户提供个人凭据）
    - 说明：本地已完成 4 次分阶段提交（初始化 / 后端接口 / 前端页面 / 文档），远程推送因缺少仓库凭据且属对外发布行为，需用户本人执行 `git remote add origin` 与 `git push`。

# Task Dependencies

- Task 2、Task 3 依赖 Task 1
- Task 4、Task 5、Task 6 依赖 Task 1、Task 2
- Task 7 依赖 Task 1、Task 2
- Task 8 依赖 Task 5（首页 AI 搜索入口）
- Task 9、Task 10 依赖 Task 3、Task 4、Task 6
- Task 11 依赖 Task 2、Task 6
- Task 12 依赖 Task 4、Task 5
- Task 13 依赖 Task 7
- Task 14 依赖全部任务

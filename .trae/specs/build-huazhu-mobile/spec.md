# 华住会移动端 App 模仿与实现 Spec

## Why

阶段一已完成目录、规则、初始化、MySQL 连接页与三个技术演示页（酒店列表、科技新闻、图文）。阶段二需要以「华住会」为题目，把项目升级为**移动端 App 模仿**，并围绕「AI 行程管家（自然语言搜索解析）+ 会话内轻量推荐算法」形成差异化能力，满足指导书评分项 1/4/5/7/8/9/11/12/13/14/18/19。

## What Changes

- 将 `frontend/index.html` 改造为移动端华住会首页：轮播、自然语言搜索框、品牌快捷入口、推荐酒店；原星空导航页降级为首页底部的「更多页面」入口区，继续保留 `database.html`、`hotels.html`、`news.html`、`gallery.html` 四个技术演示页可访问。
- 新增移动端业务页：`list.html`（酒店列表）、`detail.html`（酒店详情，`?id=` 传参）、`search.html`（AI 解析结果 + 关键词搜索）、`login.html`、`register.html`、`profile.html`（我的）、`brand.html`（品牌矩阵）。
- 新增后台管理目录 `frontend/admin/`：`index.html`（仪表盘）、`hotels.html`、`brands.html`、`users.html`；**管理端入口链接放在 `profile.html`（我的）页面中**。
- 扩展 MySQL：`he_hotel` 增加品牌档次、价格区间、新店标记、封面图、可订状态等字段；新增 `he_brand`、`he_user`、`he_favorite` 表，每表插入 ≥8 条真实业务测试数据。
- 新增后端能力：AI 语义解析（硅基流动 DeepSeek-V4-Flash，后端代理，Key 仅存 `.env`）、会话内推荐排序、JWT 登录鉴权（bcrypt 密码哈希）、收藏、后台 CRUD 与统计接口。
- 新增 ECharts 仪表盘（品牌档次占比、近 7 天收藏趋势），数据全部来自聚合查询。
- **BREAKING**（仅限前端首页）：`index.html` 由「页面导航页」改为「移动端 App 首页」，原导航结构调整为首页内入口区，路径 `/` 内容改变。

## Impact

- 受影响规范：页面体系、接口契约、数据库结构、素材与图标规范、开发记录规范。
- 受影响目录/文件：
  - `frontend/index.html`（改造）、`frontend/list.html`、`detail.html`、`search.html`、`login.html`、`register.html`、`profile.html`、`brand.html`（新增）
  - `frontend/admin/index.html`、`hotels.html`、`brands.html`、`users.html`（新增）
  - `frontend/css/`、`frontend/js/`（新增 `he_home.css`、`he_list.css`、`he_detail.css`、`he_auth.css`、`he_profile.css`、`he_search.css`、`he_brand.css`、`he_admin.css` 及对应脚本）
  - `frontend/images/`（新增酒店封面等图片，文件名纯英文）
  - `backend/routes/`、`controllers/`、`models/`、`middlewares/`、`services/`（新增用户、收藏、品牌、AI、管理、统计相关模块）
  - `backend/.env`（新增 `SILICONFLOW_API_KEY`、`JWT_SECRET`，不写入代码与文档）
  - `backend/he_interface.md`、`backend/he_database.md`、`hehaoyan_prompt.md`（持续追加）
- 保持不变：端口 `510`、`express.static` 托管 `frontend/`、全量跨域、统一响应 `{ code, msg, data }`、`he_` 命名前缀、文件头注释块。

## ADDED Requirements

### Requirement: 移动端页面体系

系统 SHALL 提供移动优先（viewport 正确、宽度 ≤768px 单列、触控目标 ≥40px）的前台页面：首页、列表、详情、搜索、登录、注册、我的、品牌介绍，共 8 个；后台 4 个页面；所有页面统一头部/页脚风格、主色为华住会深蓝与白色。

#### Scenario: 页面可访问
- **WHEN** 用户在移动端宽度下访问任一前台页面
- **THEN** 页面无横向滚动、布局单列自适应、底部导航或返回入口可用

#### Scenario: 技术演示页保留
- **WHEN** 用户在首页「更多页面」区域点击「数据库连接 / 酒店列表 / 科技新闻 / 图文列表」
- **THEN** 对应旧页面正常打开且原功能不受影响

### Requirement: 首页（index.html 改造）

系统 SHALL 将首页改造为华住会 App 风格首页，包含：自动轮播（含指示点与手动切换）、自然语言搜索框（placeholder 提示示例）、品牌快捷入口、推荐酒店卡片、以及「更多页面」入口区。

#### Scenario: AI 搜索入口
- **WHEN** 用户在首页搜索框输入「下周去杭州出差，想住西湖附近、安静、有健身房的中档酒店」并提交
- **THEN** 前端调用 `POST /api/ai/parse-query`，在搜索框下方以标签形式展示解析结果（城市/档次/关键词/日期），标签可删除或手动修正，点击「搜索」跳转 `list.html` 并携带结构化参数

### Requirement: 酒店列表与推荐排序

系统 SHALL 提供分页酒店列表（每页 8 家），支持城市、关键词、品牌档次筛选与排序；当请求携带会话内最近浏览酒店 ID 时，按 `0.7×偏好匹配 + 0.2×评分 + 0.1×新店加权` 计算排序分，并在卡片上展示可解释推荐理由（如「因为你看了全季」「新开业」）。

#### Scenario: 冷启动
- **WHEN** 用户无任何浏览记录进入列表页
- **THEN** 列表按评分与新店加权排序，页面正常展示，不出现空白或报错

#### Scenario: 会话内推荐生效
- **WHEN** 用户连续查看 2-3 家同档次酒店后返回列表
- **THEN** 同档次酒店排序提前，且卡片展示对应推荐理由标签

### Requirement: 酒店详情

系统 SHALL 提供 `detail.html?id=<hotelId>` 详情页，展示封面图、名称、档次、地址、评分、设施/房型 Tab 切换、价格与「收藏」按钮；详情信息量多于列表卡片。

#### Scenario: 参数缺失或非法
- **WHEN** 访问 `detail.html` 未带 `id` 或 id 不存在
- **THEN** 页面展示友好错误提示并给出返回列表入口

### Requirement: AI 语义搜索解析

系统 SHALL 提供 `POST /api/ai/parse-query`，由后端拼接 System Prompt 调用硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，返回结构化 JSON（`city / brand_tier / keywords / checkin_date`）；API Key 仅存于后端 `.env`；调用失败时降级为本地规则解析，保证演示可用。

#### Scenario: 结构化输出驱动页面
- **WHEN** 前端提交自然语言文本
- **THEN** 接口返回 `code=0` 与结构化字段，前端据此填充标签并驱动列表查询参数

#### Scenario: Key 不暴露
- **WHEN** 打开浏览器 Network 面板
- **THEN** 任意请求中都不出现模型 API Key

### Requirement: 登录注册与鉴权

系统 SHALL 提供注册、登录接口与页面，密码使用 bcrypt 哈希存储，登录成功返回 token；个人中心与收藏、管理端接口需携带 `Authorization: Bearer <token>`，未登录返回 `{ code: 401 }` 并由前端跳转登录页。

#### Scenario: 登录态保持
- **WHEN** 用户登录成功后刷新页面或跳转「我的」
- **THEN** 登录态保持，展示用户名、会员等级、收藏数量

### Requirement: 收藏与「我的」页面

系统 SHALL 提供收藏切换与收藏列表接口；`profile.html` 展示用户信息、收藏酒店列表、退出登录，并提供**「管理端入口」链接**（指向 `admin/index.html`）。

#### Scenario: 收藏闭环
- **WHEN** 用户在详情页点击收藏并在「我的」页查看
- **THEN** 收藏状态与列表一致，取消收藏后列表同步移除

#### Scenario: 管理端入口存在
- **WHEN** 用户打开「我的」页面
- **THEN** 页面中存在可点击的「管理端」入口，点击进入后台仪表盘

### Requirement: 后台管理与鉴权

系统 SHALL 提供后台 `admin/` 页面，对酒店、品牌、用户三实体实现列表、搜索、分页、新增、编辑、删除；管理接口全部经过 token 校验，未登录返回 401。

#### Scenario: 未登录访问后台
- **WHEN** 未登录直接访问管理页或调用管理接口
- **THEN** 前端拦截跳转 `login.html`，接口返回 `code=401`

### Requirement: 仪表盘图表

系统 SHALL 使用 ECharts 在 `admin/index.html` 展示：品牌档次酒店数量占比（饼图）与近 7 天收藏数趋势（柱状图/折线图），数据来自 `GET /api/admin/stat/overview` 聚合查询，禁止前端写死。

#### Scenario: 数据一致性
- **WHEN** 后台新增/删除酒店后刷新仪表盘
- **THEN** 图表数值随数据库变化

### Requirement: 数据库与开发记录

系统 SHALL 使用 MySQL 库 `he_huazhu`，所有表名与字段以 `he_` 开头，每张表建立后插入 ≥8 条测试数据；所有建表/改表/插入 SQL 追加写入 `backend/he_database.md`，所有接口契约追加写入 `backend/he_interface.md`，每次 AI 指令追加写入 `hehaoyan_prompt.md`。

#### Scenario: 可重建
- **WHEN** 在新机器按 `he_database.md` 顺序执行 SQL 并配置 `.env`
- **THEN** 可完整重建数据库并支撑全部页面

### Requirement: 移动端视觉与动效

系统 SHALL 提供 ≥6 个 JS 交互（轮播、Tab、搜索防抖、滚动吸顶/返回顶部、localStorage、表单校验、AI 结果渲染）与 ≥3 类动画（transition、animation、Canvas 粒子），并保证移动端触控与可读性。

#### Scenario: 动效可见
- **WHEN** 演示人员操作轮播、切换详情页 Tab、触发 AI 解析加载
- **THEN** 对应过渡动画与加载脉冲正常呈现

## MODIFIED Requirements

### Requirement: 首页入口规则

原「新建 HTML 页面后在 `frontend/index.html` 追加超链接入口」调整为：新建前台页面在首页「更多页面」入口区追加链接；文件名包含 `detail` 的页面除外；后台页面统一从「我的」页管理端入口进入。

## REMOVED Requirements

### Requirement: 星空导航式首页

**Reason**：首页改为移动端华住会 App 首页，导航职能下沉为首页内入口区。

**Migration**：`database.html`、`hotels.html`、`news.html`、`gallery.html` 链接保留在首页「更多页面」区域，功能与路径不变。

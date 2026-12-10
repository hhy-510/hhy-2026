<!--
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
-->

# 接口记录

> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功，非 0 表示失败。

---

## 2026-12-10 16:10:00

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无

```
GET /api/health
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "he-photography-api",
    "time": "2026-12-10T08:10:00.000Z"
  }
}
```

- 修改时间：2026-12-10 16:10:00

---

## 2026-12-10 16:15:44

- 接口路径：`/api/database/test`
- HTTP 方法：`POST`
- 请求参数：

```json
{
  "username": "root",
  "password": "123456"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "user": "root",
    "host": "localhost",
    "version": "8.0.43"
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "用户名或密码错误，无法连接数据库",
  "data": {
    "errorCode": "ER_ACCESS_DENIED_ERROR"
  }
}
```

- 修改时间：2026-12-10 16:15:44

---

## 2026-12-10 16:19:04

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 变更说明：项目定名为「华住会」，响应字段 `service` 由 `he-photography-api` 改为 `he-huazhu-api`，其余不变
- 请求参数：无

- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "he-huazhu-api",
    "time": "2026-12-10T08:19:04.000Z"
  }
}
```

- 修改时间：2026-12-10 16:19:04

---

## 2026-12-10 16:35:53

- 接口路径：`/api/hotels`
- HTTP 方法：`GET`
- 请求参数（Query，均可选）：

```
GET /api/hotels?city=上海&keyword=全季
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| city | string | 否 | 城市，模糊匹配 `he_city` |
| keyword | string | 否 | 关键词，模糊匹配酒店名、品牌、行政区 |

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取酒店列表成功",
  "data": {
    "total": 2,
    "list": [
      {
        "he_id": 9,
        "he_name": "漫心酒店（上海新天地店）",
        "he_brand": "漫心",
        "he_city": "上海",
        "he_district": "黄浦区",
        "he_address": "黄浦区马当路245号",
        "he_star": 4,
        "he_score": 4.7,
        "he_price": 519,
        "he_tags": "设计感,近地铁,免费WiFi",
        "he_phone": "021-63851588",
        "he_desc": "新天地商圈内，海派风格设计酒店"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 16:35:53

---

## 2026-12-10 16:37:47

- 接口路径：`/api/news`
- HTTP 方法：`GET`
- 请求参数：无

```
GET /api/news
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取科技新闻列表成功",
  "data": {
    "total": 10,
    "list": [
      {
        "he_id": 1,
        "he_title": "国产大模型发布 2.0 版本，推理成本下降四成",
        "he_category": "人工智能",
        "he_source": "量子位",
        "he_summary": "新版本在中文长文本与代码生成评测中保持领先，推理成本较上一代下降约 40%，并同步开放模型权重。",
        "he_publish_time": "2026-12-09 09:20"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 16:37:47

---

## 2026-12-10 16:40:35

- 接口路径：`/api/gallery`
- HTTP 方法：`GET`
- 请求参数：无

```
GET /api/gallery
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取图文列表成功",
  "data": {
    "total": 8,
    "list": [
      {
        "he_id": 1,
        "he_title": "清晨的外滩，城市刚刚醒来",
        "he_img": "/images/gallery/he_gallery_01.svg",
        "he_desc": "从全季酒店步行十分钟就能抵达江边，看第一缕阳光落在万国建筑群上。",
        "he_tag": "城市漫游",
        "he_author": "何昊岩",
        "he_created_at": "2026-12-10"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 16:40:35

---

> 以下为 Task2~Task7 新增接口。鉴权方式：请求头 `Authorization: Bearer <token>`；未登录或 token 失效统一返回 HTTP 200 + `{ "code": 401, "msg": "未登录或登录已过期", "data": {} }`。

## 2026-12-10 18:29:30

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数：

```json
{
  "phone": "13900001111",
  "password": "123456",
  "nickname": "何昊岩"
}
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| phone | string | 是 | 11 位手机号，且不能与已有用户重复 |
| password | string | 是 | 不少于 6 位，服务端 bcrypt 哈希后入库 |
| nickname | string | 否 | 昵称，缺省为「华住会员+手机号后 4 位」 |

- 响应格式（成功，默认会员等级「银卡」）：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxx.yyy",
    "user": {
      "he_id": 9,
      "he_phone": "13900001111",
      "he_nickname": "何昊岩",
      "he_member_level": "银卡",
      "he_avatar": "",
      "he_created_at": "2026-12-10 18:29:30"
    }
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "手机号格式不正确，需为 11 位手机号", "data": {} }`；重复手机号为 `{ "code": 1, "msg": "该手机号已注册", "data": {} }`
- 修改时间：2026-12-10 18:29:30

---

## 2026-12-10 18:29:34

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数：

```json
{
  "phone": "13800000001",
  "password": "123456"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxx.yyy",
    "user": {
      "he_id": 1,
      "he_phone": "13800000001",
      "he_nickname": "何昊岩",
      "he_member_level": "铂金",
      "he_avatar": "",
      "he_created_at": "2026-12-10 18:24:16"
    }
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "手机号或密码错误", "data": {} }`
- 修改时间：2026-12-10 18:29:34

---

## 2026-12-10 18:29:38

- 接口路径：`/api/user/me`
- HTTP 方法：`GET`
- 请求参数：需请求头 `Authorization: Bearer <token>`，无请求体

```
GET /api/user/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxx.yyy
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取用户信息成功",
  "data": {
    "he_id": 1,
    "he_phone": "13800000001",
    "he_nickname": "何昊岩",
    "he_member_level": "铂金",
    "he_avatar": "",
    "he_created_at": "2026-12-10 18:24:16",
    "he_favoriteCount": 2
  }
}
```

- 响应格式（未登录）：`{ "code": 401, "msg": "未登录或登录已过期", "data": {} }`
- 修改时间：2026-12-10 18:29:38

---

## 2026-12-10 18:29:41

- 接口路径：`/api/hotels`
- HTTP 方法：`GET`
- 变更说明：新增品牌档次筛选、最近浏览推荐排序与内存分页，返回结构中每项新增 `he_score`（推荐得分，保留 3 位小数）与 `he_reason`（推荐理由）
- 请求参数（Query，均可选）：

```
GET /api/hotels?city=上海&keyword=全季&brand_tier=中档&page=1&size=8&recent=1,9
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| city | string | 否 | 城市，模糊匹配 `he_city` |
| keyword | string | 否 | 关键词，模糊匹配酒店名、品牌、行政区 |
| brand_tier | string | 否 | 品牌档次，精确匹配 `he_brand_tier` |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 8，最大 20 |
| recent | string | 否 | 最近浏览酒店 ID，逗号分隔，最近的在最后 |

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取酒店列表成功",
  "data": {
    "total": 2,
    "page": 1,
    "size": 8,
    "list": [
      {
        "he_id": 9,
        "he_name": "漫心酒店（上海新天地店）",
        "he_brand": "漫心",
        "he_brand_tier": "中高档",
        "he_city": "上海",
        "he_district": "黄浦区",
        "he_address": "黄浦区马当路245号",
        "he_star": 4,
        "he_score": 0.688,
        "he_price": 519,
        "he_price_range": "500-700",
        "he_is_new": 1,
        "he_cover_img": "/images/gallery/he_gallery_05.svg",
        "he_available": 1,
        "he_tags": "设计感,近地铁,免费WiFi",
        "he_facilities": "免费WiFi,近地铁,设计感,健身房",
        "he_phone": "021-63851588",
        "he_desc": "新天地商圈内，海派风格设计酒店",
        "he_created_at": "2026-12-10 16:32:20",
        "he_reason": "因为你看了漫心"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 18:29:41

---

## 2026-12-10 18:29:44

- 接口路径：`/api/hotels/:id`
- HTTP 方法：`GET`
- 请求参数：

```
GET /api/hotels/1
```

- 响应格式（成功，`he_facilities` 为数组，`he_rooms` 为 `[{name, price}]`）：

```json
{
  "code": 0,
  "msg": "获取酒店详情成功",
  "data": {
    "he_id": 1,
    "he_name": "全季酒店（上海外滩店）",
    "he_brand": "全季",
    "he_brand_tier": "中档",
    "he_city": "上海",
    "he_district": "黄浦区",
    "he_address": "黄浦区中山东二路88号",
    "he_star": 4,
    "he_score": 4.8,
    "he_price": 459,
    "he_price_range": "400-500",
    "he_is_new": 0,
    "he_cover_img": "/images/he_img_hotel_lobby.jpg",
    "he_available": 1,
    "he_tags": "近地铁,含早,免费WiFi,健身房",
    "he_facilities": ["免费WiFi", "健身房", "含早", "近地铁", "停车场"],
    "he_phone": "021-63210088",
    "he_desc": "步行可达外滩与南京东路，地铁10号线豫园站约300米",
    "he_created_at": "2026-12-10 16:32:20",
    "he_rooms": [
      { "name": "高级大床房", "price": 429 },
      { "name": "高级双床房", "price": 459 },
      { "name": "行政套房", "price": 699 }
    ]
  }
}
```

- 响应格式（不存在）：`{ "code": 1, "msg": "酒店不存在", "data": {} }`
- 修改时间：2026-12-10 18:29:44

---

## 2026-12-10 18:29:47

- 接口路径：`/api/brands`
- HTTP 方法：`GET`
- 请求参数：无

```
GET /api/brands
```

- 响应格式（按 `he_sort` 升序）：

```json
{
  "code": 0,
  "msg": "获取品牌列表成功",
  "data": {
    "list": [
      {
        "he_id": 1,
        "he_name": "汉庭",
        "he_tier": "经济型",
        "he_logo": "he-icon-hotel",
        "he_desc": "国民酒店品牌，主打干净舒适与高性价比，覆盖全国主要城市。",
        "he_sort": 1,
        "he_created_at": "2026-12-10 18:24:16"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 18:29:47

---

## 2026-12-10 18:29:50

- 接口路径：`/api/ai/parse-query`
- HTTP 方法：`POST`
- 请求参数：

```json
{
  "text": "明天去上海出差，想找一家近地铁、含早的中档酒店"
}
```

- 响应格式（LLM 解析成功，`source` 为 `llm`，`raw` 为模型原文截断 500 字）：

```json
{
  "code": 0,
  "msg": "解析成功",
  "data": {
    "city": "上海",
    "brand_tier": "中档",
    "keywords": ["近地铁", "含早"],
    "checkin_date": "2026-12-11",
    "source": "llm",
    "raw": "{\"city\":\"上海\",\"brand_tier\":\"中档\",\"keywords\":[\"近地铁\",\"含早\"],\"checkin_date\":\"2026-12-11\"}"
  }
}
```

- 响应格式（无 Key / 超时 / 非 JSON 时降级本地规则，`source` 为 `rule`）：

```json
{
  "code": 0,
  "msg": "已使用本地规则解析",
  "data": {
    "city": "上海",
    "brand_tier": "中档",
    "keywords": ["近地铁", "含早"],
    "checkin_date": "2026-12-11",
    "source": "rule"
  }
}
```

- 响应格式（text 为空）：`{ "code": 1, "msg": "请输入需要解析的查询内容", "data": {} }`
- 修改时间：2026-12-10 18:29:50

---

## 2026-12-10 18:29:53

- 接口路径：`/api/favorite/toggle`
- HTTP 方法：`POST`
- 请求参数（需登录）：

```json
{
  "hotelId": 3
}
```

- 响应格式（成功，已收藏则取消、未收藏则新增）：

```json
{
  "code": 0,
  "msg": "收藏成功",
  "data": {
    "favorited": true
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "酒店不存在", "data": {} }`、`{ "code": 1, "msg": "请传入有效的酒店 ID", "data": {} }`
- 修改时间：2026-12-10 18:29:53

---

## 2026-12-10 18:29:56

- 接口路径：`/api/favorite/list`
- HTTP 方法：`GET`
- 请求参数：需登录，无请求体

```
GET /api/favorite/list
Authorization: Bearer <token>
```

- 响应格式（按收藏时间倒序）：

```json
{
  "code": 0,
  "msg": "获取收藏列表成功",
  "data": {
    "total": 2,
    "list": [
      {
        "he_favoriteId": 1,
        "he_created_at": "2026-12-10 16:24:16",
        "he_id": 1,
        "he_name": "全季酒店（上海外滩店）",
        "he_brand": "全季",
        "he_brand_tier": "中档",
        "he_city": "上海",
        "he_district": "黄浦区",
        "he_address": "黄浦区中山东二路88号",
        "he_star": 4,
        "he_score": 4.8,
        "he_price": 459,
        "he_price_range": "400-500",
        "he_is_new": 0,
        "he_cover_img": "/images/he_img_hotel_lobby.jpg",
        "he_available": 1,
        "he_tags": "近地铁,含早,免费WiFi,健身房",
        "he_facilities": "免费WiFi,健身房,含早,近地铁,停车场",
        "he_phone": "021-63210088",
        "he_desc": "步行可达外滩与南京东路，地铁10号线豫园站约300米"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 18:29:56

---

## 2026-12-10 18:29:59

- 接口路径：`/api/admin/hotels`
- HTTP 方法：`GET`（需登录）
- 请求参数（Query，均可选）：

```
GET /api/admin/hotels?keyword=上海&page=1&size=10
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| keyword | string | 否 | 模糊匹配 `he_name`/`he_brand`/`he_city` |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 50 |

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取酒店列表成功",
  "data": {
    "total": 2,
    "page": 1,
    "size": 3,
    "list": [
      {
        "he_id": 1,
        "he_name": "全季酒店（上海外滩店）",
        "he_brand": "全季",
        "he_brand_tier": "中档",
        "he_city": "上海",
        "he_score": 4.8,
        "he_price": 459,
        "he_rooms": "高级大床房:429,高级双床房:459,行政套房:699",
        "he_created_at": "2026-12-10 16:32:20"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 18:29:59

---

## 2026-12-10 18:30:02

- 接口路径：`/api/admin/hotels`
- HTTP 方法：`POST`（需登录）
- 请求参数（`he_name`、`he_city`、`he_price`、`he_brand_tier` 必填，其余可选）：

```json
{
  "he_name": "测试酒店（上海人民广场店）",
  "he_city": "上海",
  "he_price": 199,
  "he_brand_tier": "经济型",
  "he_brand": "汉庭",
  "he_district": "黄浦区",
  "he_star": 3,
  "he_score": 4.4,
  "he_is_new": 1,
  "he_facilities": "免费WiFi,近地铁",
  "he_rooms": "标准大床房:199,标准双床房:229"
}
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "新增酒店成功",
  "data": {
    "he_id": 11
  }
}
```

- 响应格式（缺少必填）：`{ "code": 1, "msg": "酒店名称、城市、起价、品牌档次为必填项", "data": {} }`
- 修改时间：2026-12-10 18:30:02

---

## 2026-12-10 18:30:05

- 接口路径：`/api/admin/hotels/:id`
- HTTP 方法：`PUT`（需登录）
- 请求参数（按字段白名单更新，任选若干）：

```json
{
  "he_price": 219,
  "he_is_new": 1,
  "he_desc": "地铁口步行 3 分钟"
}
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "修改酒店成功",
  "data": {
    "he_id": 11
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "酒店不存在", "data": {} }`、`{ "code": 1, "msg": "没有需要修改的字段", "data": {} }`
- 修改时间：2026-12-10 18:30:05

---

## 2026-12-10 18:30:08

- 接口路径：`/api/admin/hotels/:id`
- HTTP 方法：`DELETE`（需登录）
- 请求参数：无（路径参数 `id`）

```
DELETE /api/admin/hotels/11
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "删除酒店成功",
  "data": {
    "he_id": 11
  }
}
```

- 响应格式（不存在）：`{ "code": 1, "msg": "酒店不存在", "data": {} }`
- 修改时间：2026-12-10 18:30:08

---

## 2026-12-10 18:30:11

- 接口路径：`/api/admin/brands`
- HTTP 方法：`GET`（需登录）
- 请求参数（Query，均可选）：

```
GET /api/admin/brands?keyword=中档&page=1&size=10
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取品牌列表成功",
  "data": {
    "total": 10,
    "page": 1,
    "size": 5,
    "list": [
      {
        "he_id": 1,
        "he_name": "汉庭",
        "he_tier": "经济型",
        "he_logo": "he-icon-hotel",
        "he_desc": "国民酒店品牌，主打干净舒适与高性价比，覆盖全国主要城市。",
        "he_sort": 1,
        "he_created_at": "2026-12-10 18:24:16"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 18:30:11

---

## 2026-12-10 18:30:14

- 接口路径：`/api/admin/brands`
- HTTP 方法：`POST`（需登录）
- 请求参数（`he_name`、`he_tier` 必填）：

```json
{
  "he_name": "城际",
  "he_tier": "中档",
  "he_logo": "he-icon-hotel",
  "he_desc": "面向商旅的中档品牌",
  "he_sort": 11
}
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "新增品牌成功",
  "data": {
    "he_id": 11
  }
}
```

- 响应格式（缺少必填）：`{ "code": 1, "msg": "品牌名称与档次为必填项", "data": {} }`
- 修改时间：2026-12-10 18:30:14

---

## 2026-12-10 18:30:17

- 接口路径：`/api/admin/brands/:id`
- HTTP 方法：`PUT`（需登录）
- 请求参数（任选若干）：

```json
{
  "he_desc": "临时描述",
  "he_sort": 99
}
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "修改品牌成功",
  "data": {
    "he_id": 11
  }
}
```

- 响应格式（不存在）：`{ "code": 1, "msg": "品牌不存在", "data": {} }`
- 修改时间：2026-12-10 18:30:17

---

## 2026-12-10 18:30:20

- 接口路径：`/api/admin/brands/:id`
- HTTP 方法：`DELETE`（需登录）
- 请求参数：无（路径参数 `id`）

```
DELETE /api/admin/brands/11
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "删除品牌成功",
  "data": {
    "he_id": 11
  }
}
```

- 响应格式（不存在）：`{ "code": 1, "msg": "品牌不存在", "data": {} }`
- 修改时间：2026-12-10 18:30:20

---

## 2026-12-10 18:30:23

- 接口路径：`/api/admin/users`
- HTTP 方法：`GET`（需登录，不返回密码）
- 请求参数（Query，均可选）：

```
GET /api/admin/users?keyword=138&page=1&size=10
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "total": 8,
    "page": 1,
    "size": 3,
    "list": [
      {
        "he_id": 1,
        "he_phone": "13800000001",
        "he_nickname": "何昊岩",
        "he_member_level": "铂金",
        "he_avatar": "",
        "he_created_at": "2026-12-10 18:24:16"
      }
    ]
  }
}
```

- 修改时间：2026-12-10 18:30:23

---

## 2026-12-10 18:30:26

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`PUT`（需登录）
- 请求参数（仅支持 `he_nickname`、`he_member_level`、`he_phone`）：

```json
{
  "he_nickname": "临时改名",
  "he_member_level": "金卡"
}
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "修改用户成功",
  "data": {
    "he_id": 9
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "用户不存在", "data": {} }`、`{ "code": 1, "msg": "会员等级只能是银卡/金卡/铂金", "data": {} }`、`{ "code": 1, "msg": "该手机号已被其他用户使用", "data": {} }`
- 修改时间：2026-12-10 18:30:26

---

## 2026-12-10 18:30:29

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`DELETE`（需登录）
- 请求参数：无（路径参数 `id`）

```
DELETE /api/admin/users/9
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "删除用户成功",
  "data": {
    "he_id": 9
  }
}
```

- 响应格式（不存在）：`{ "code": 1, "msg": "用户不存在", "data": {} }`
- 修改时间：2026-12-10 18:30:29

---

## 2026-12-10 18:30:32

- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：`GET`（需登录）
- 请求参数：无

```
GET /api/admin/stat/overview
```

- 响应格式（`tierStat` 由 `GROUP BY he_brand_tier` 统计，`favoriteTrend` 为最近 7 天含今天、缺失日期补 0）：

```json
{
  "code": 0,
  "msg": "获取统计概览成功",
  "data": {
    "tierStat": [
      { "tier": "中档", "count": 3 },
      { "tier": "中高档", "count": 3 },
      { "tier": "经济型", "count": 2 },
      { "tier": "奢华", "count": 1 },
      { "tier": "高档", "count": 1 }
    ],
    "favoriteTrend": [
      { "date": "2026-12-04", "count": 1 },
      { "date": "2026-12-05", "count": 1 },
      { "date": "2026-12-06", "count": 1 },
      { "date": "2026-12-07", "count": 1 },
      { "date": "2026-12-08", "count": 1 },
      { "date": "2026-12-09", "count": 1 },
      { "date": "2026-12-10", "count": 2 }
    ]
  }
}
```

- 修改时间：2026-12-10 18:30:32






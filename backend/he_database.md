<!--
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库变更记录

> 按执行顺序追加，仅凭本文件即可在新机器上完整重建数据库（MySQL 8+）。

---

## 2026-12-10 16:32:30 创建数据库与酒店表

```sql
-- 创建数据库
CREATE DATABASE IF NOT EXISTS he_huazhu
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE he_huazhu;

-- 酒店信息表
CREATE TABLE IF NOT EXISTS he_hotel (
  he_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '酒店ID',
  he_name VARCHAR(60) NOT NULL COMMENT '酒店名称',
  he_brand VARCHAR(30) NOT NULL COMMENT '品牌',
  he_city VARCHAR(30) NOT NULL COMMENT '城市',
  he_district VARCHAR(50) NOT NULL COMMENT '行政区',
  he_address VARCHAR(120) NOT NULL COMMENT '详细地址',
  he_star TINYINT NOT NULL DEFAULT 3 COMMENT '星级',
  he_score DECIMAL(2,1) NOT NULL DEFAULT 4.5 COMMENT '评分',
  he_price DECIMAL(8,2) NOT NULL COMMENT '起价（元/晚）',
  he_tags VARCHAR(100) NOT NULL DEFAULT '' COMMENT '标签',
  he_phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '电话',
  he_desc VARCHAR(255) NOT NULL DEFAULT '' COMMENT '简介',
  he_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (he_id),
  KEY he_idx_city (he_city)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '酒店信息表';
```

## 2026-12-10 16:32:30 插入酒店测试数据

```sql
INSERT INTO he_hotel
  (he_name, he_brand, he_city, he_district, he_address, he_star, he_score, he_price, he_tags, he_phone, he_desc)
VALUES
  ('全季酒店（上海外滩店）', '全季', '上海', '黄浦区', '黄浦区中山东二路88号', 4, 4.8, 459.00, '近地铁,含早,免费WiFi,健身房', '021-63210088', '步行可达外滩与南京东路，地铁10号线豫园站约300米'),
  ('汉庭酒店（北京国贸店）', '汉庭', '北京', '朝阳区', '朝阳区建国路99号', 3, 4.5, 289.00, '近地铁,免费WiFi,24小时前台', '010-65881122', '紧邻国贸商圈，地铁1号线大望路站步行5分钟'),
  ('桔子水晶酒店（杭州西湖店）', '桔子水晶', '杭州', '西湖区', '西湖区曙光路120号', 4, 4.7, 399.00, '湖景,含早,免费WiFi', '0571-87996655', '距西湖断桥约800米，客房配备智能客控'),
  ('美居酒店（成都春熙路店）', '美居', '成都', '锦江区', '锦江区春熙路正街45号', 4, 4.6, 429.00, '商圈中心,近地铁,免费WiFi', '028-86667788', '位于春熙路商圈核心，步行可至太古里'),
  ('桔子酒店（广州天河店）', '桔子', '广州', '天河区', '天河区天河路208号', 3, 4.4, 329.00, '近地铁,免费WiFi,健身房', '020-38881234', '地铁3号线石牌桥站步行3分钟'),
  ('宜必思酒店（深圳南山店）', '宜必思', '深圳', '南山区', '南山区科技南路18号', 3, 4.3, 259.00, '近科技园,免费WiFi,停车场', '0755-86660099', '毗邻深圳湾科技生态园，适合商务出行'),
  ('花间堂（南京夫子庙店）', '花间堂', '南京', '秦淮区', '秦淮区贡院街15号', 5, 4.9, 699.00, '古建庭院,含早,免费WiFi', '025-52223366', '坐落夫子庙景区内，江南庭院式精品酒店'),
  ('星程酒店（武汉光谷店）', '星程', '武汉', '洪山区', '洪山区光谷步行街9号', 3, 4.2, 239.00, '近地铁,免费WiFi,24小时前台', '027-87651234', '光谷步行街旁，地铁2号线光谷广场站步行8分钟'),
  ('漫心酒店（上海新天地店）', '漫心', '上海', '黄浦区', '黄浦区马当路245号', 4, 4.7, 519.00, '设计感,近地铁,免费WiFi', '021-63851588', '新天地商圈内，海派风格设计酒店'),
  ('施柏阁酒店（苏州金鸡湖店）', '施柏阁', '苏州', '工业园区', '工业园区星港街199号', 5, 4.9, 899.00, '湖景,行政酒廊,含早,泳池', '0512-62889900', '金鸡湖畔高端酒店，配备无边泳池与行政酒廊');

---

## 2026-12-10 16:37:00 创建科技新闻表

```sql
USE he_huazhu;

-- 科技新闻表
CREATE TABLE IF NOT EXISTS he_news (
  he_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  he_title VARCHAR(120) NOT NULL COMMENT '新闻标题',
  he_category VARCHAR(20) NOT NULL COMMENT '分类',
  he_source VARCHAR(40) NOT NULL COMMENT '来源媒体',
  he_summary VARCHAR(500) NOT NULL COMMENT '摘要',
  he_publish_time DATETIME NOT NULL COMMENT '发布时间',
  he_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (he_id),
  KEY he_idx_category (he_category),
  KEY he_idx_publish (he_publish_time)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '科技新闻表';
```

## 2026-12-10 16:37:00 插入科技新闻测试数据

```sql
INSERT INTO he_news
  (he_title, he_category, he_source, he_summary, he_publish_time)
VALUES
  ('国产大模型发布 2.0 版本，推理成本下降四成', '人工智能', '量子位', '新版本在中文长文本与代码生成评测中保持领先，推理成本较上一代下降约 40%，并同步开放模型权重。', '2026-12-09 09:20:00'),
  ('新一代 2nm 手机芯片量产，能效比提升 35%', '芯片', '芯智讯', '该芯片采用 2nm 制程与全新大小核架构，官方称同性能下功耗降低 35%，首批机型将于明年一季度上市。', '2026-12-08 14:05:00'),
  ('开源数据库迎来 LTS 版本，支持向量检索', '开源', 'InfoQ', '新版本将向量索引纳入核心能力，单节点可支撑千万级向量检索，并提供与主流大模型框架的官方适配。', '2026-12-08 10:30:00'),
  ('国内云厂商上线 AI 编程助手，覆盖开发全流程', '人工智能', '36氪', '新工具支持需求拆解、代码生成与自动化测试，官方数据显示开发者平均编码效率提升约 30%。', '2026-12-07 16:40:00'),
  ('折叠屏手机出货量创新高，渗透率突破 5%', '硬件', 'IT之家', '报告称今年三季度折叠屏手机出货同比增长 48%，铰链与屏幕成本下降推动价格带下探至 5000 元档。', '2026-12-06 11:15:00'),
  ('浏览器新标准落地，网页渲染性能提升明显', '互联网', '少数派', '新特性优化了样式计算与布局流程，复杂页面首屏渲染时间平均缩短 20%，主流浏览器均已提供支持。', '2026-12-05 09:00:00'),
  ('自动驾驶芯片完成车规认证，明年量产上车', '芯片', '车东西', '该芯片算力达 500 TOPS，已通过 AEC-Q100 车规认证，并与多家主机厂签署量产合作协议。', '2026-12-04 15:25:00'),
  ('开源社区发布跨平台开发框架 4.0', '开源', 'OSCHINA', '新版本重写渲染层，支持一套代码编译到桌面与移动端，冷启动时间缩短 30%，插件生态同步迁移。', '2026-12-03 10:10:00'),
  ('数据中心液冷方案规模化落地，PUE 降至 1.1', '互联网', '通信世界', '多个新建智算中心采用冷板式液冷，全年平均 PUE 降至 1.1 以下，单机柜功率密度提升至 50kW。', '2026-12-02 13:50:00'),
  ('个人信息保护新规实施，App 权限调用更透明', '政策', '新华网', '新规要求应用在调用相机、麦克风等敏感权限时提供实时提示，并支持用户一键撤回授权。', '2026-12-01 08:30:00');

---

## 2026-12-10 16:40:00 创建图文表并插入测试数据

```sql
USE he_huazhu;

-- 图文信息表
CREATE TABLE IF NOT EXISTS he_gallery (
  he_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  he_title VARCHAR(100) NOT NULL COMMENT '标题',
  he_img VARCHAR(200) NOT NULL COMMENT '图片地址（本地 SVG）',
  he_desc VARCHAR(300) NOT NULL COMMENT '文字描述',
  he_tag VARCHAR(20) NOT NULL COMMENT '标签',
  he_author VARCHAR(30) NOT NULL COMMENT '作者',
  he_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (he_id),
  KEY he_idx_tag (he_tag)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '图文信息表';

INSERT INTO he_gallery
  (he_title, he_img, he_desc, he_tag, he_author)
VALUES
  ('清晨的外滩，城市刚刚醒来', '/images/gallery/he_gallery_01.svg', '从全季酒店步行十分钟就能抵达江边，看第一缕阳光落在万国建筑群上。', '城市漫游', '何昊岩'),
  ('西湖边的一场慢旅行', '/images/gallery/he_gallery_02.svg', '从白堤走到孤山，用一整个上午看雾气从湖面升起。', '湖光山色', '沈知远'),
  ('在成都的巷子里吃一顿早茶', '/images/gallery/he_gallery_03.svg', '推开窄门，红油与茶香一起涌出来，这是成都最日常的清晨。', '市井烟火', '林小雨'),
  ('胡同深处，藏着一座城的旧时光', '/images/gallery/he_gallery_04.svg', '青砖灰瓦之间，鸽哨声掠过屋顶，时间在这里走得很慢。', '城市记忆', '赵明川'),
  ('珠江夜色：广州塔下的两小时', '/images/gallery/he_gallery_05.svg', '沿江散步，看小蛮腰的灯光次第亮起，江风带着潮湿的暖意。', '夜景', '苏晓桐'),
  ('园林里的一个下午', '/images/gallery/he_gallery_06.svg', '漏窗框住一树芭蕉，假山与水榭之间，光线一寸寸移动。', '江南园林', '顾清和'),
  ('海风与咖啡：厦门环岛路', '/images/gallery/he_gallery_07.svg', '租一辆单车沿海骑行，把海风、沙滩与咖啡香一起装进午后。', '海岛旅行', '陈一舟'),
  ('城墙之上看长安', '/images/gallery/he_gallery_08.svg', '站在城墙上俯瞰，车流与鼓楼灯火交汇，古今在同一视野里。', '历史人文', '孙伯言');
```

```

```

---

## 2026-12-10 18:24:16 扩展酒店表字段（品牌档次/价格区间/新开业/封面/可预订/设施/房型）

```sql
USE he_huazhu;

ALTER TABLE he_hotel
  ADD COLUMN he_brand_tier VARCHAR(20) NOT NULL DEFAULT '中档' COMMENT '品牌档次（经济型/中档/中高档/高档/奢华）' AFTER he_brand,
  ADD COLUMN he_price_range VARCHAR(20) NOT NULL DEFAULT '' COMMENT '价格区间（如 200-300）' AFTER he_price,
  ADD COLUMN he_is_new TINYINT NOT NULL DEFAULT 0 COMMENT '是否新开业（1 是 0 否）' AFTER he_price_range,
  ADD COLUMN he_cover_img VARCHAR(200) NOT NULL DEFAULT '' COMMENT '封面图路径' AFTER he_is_new,
  ADD COLUMN he_available TINYINT NOT NULL DEFAULT 1 COMMENT '是否可预订（1 可预订 0 已满房）' AFTER he_cover_img,
  ADD COLUMN he_facilities VARCHAR(200) NOT NULL DEFAULT '' COMMENT '酒店设施（逗号分隔）' AFTER he_tags,
  ADD COLUMN he_rooms TEXT NULL COMMENT '房型与价格（格式：房型:价格,房型:价格）' AFTER he_facilities;
```

## 2026-12-10 18:24:16 补齐 10 家酒店扩展字段数据

```sql
USE he_huazhu;

UPDATE he_hotel SET he_brand_tier='中档', he_price_range='400-500', he_is_new=0, he_cover_img='/images/he_img_hotel_lobby.jpg', he_available=1, he_facilities='免费WiFi,健身房,含早,近地铁,停车场', he_rooms='高级大床房:429,高级双床房:459,行政套房:699' WHERE he_name='全季酒店（上海外滩店）';
UPDATE he_hotel SET he_brand_tier='经济型', he_price_range='200-300', he_is_new=0, he_cover_img='/images/he_img_hotel_room.jpg', he_available=1, he_facilities='免费WiFi,24小时前台,近地铁,停车场', he_rooms='标准大床房:269,标准双床房:289,商务套房:399' WHERE he_name='汉庭酒店（北京国贸店）';
UPDATE he_hotel SET he_brand_tier='中高档', he_price_range='300-400', he_is_new=0, he_cover_img='/images/he_img_shanghai_bund.jpg', he_available=1, he_facilities='免费WiFi,含早,湖景,健身房', he_rooms='湖景大床房:399,湖景双床房:429,湖景套房:599' WHERE he_name='桔子水晶酒店（杭州西湖店）';
UPDATE he_hotel SET he_brand_tier='中高档', he_price_range='400-500', he_is_new=0, he_cover_img='/images/he_img_guangzhou_night.jpg', he_available=1, he_facilities='免费WiFi,近地铁,商圈中心,健身房', he_rooms='高级大床房:429,高级双床房:459,行政套房:659' WHERE he_name='美居酒店（成都春熙路店）';
UPDATE he_hotel SET he_brand_tier='中档', he_price_range='300-400', he_is_new=0, he_cover_img='/images/gallery/he_gallery_01.svg', he_available=1, he_facilities='免费WiFi,健身房,近地铁,含早', he_rooms='标准大床房:329,标准双床房:359,商务套房:459' WHERE he_name='桔子酒店（广州天河店）';
UPDATE he_hotel SET he_brand_tier='经济型', he_price_range='200-300', he_is_new=0, he_cover_img='/images/gallery/he_gallery_02.svg', he_available=1, he_facilities='免费WiFi,停车场,近科技园,含早', he_rooms='标准大床房:259,标准双床房:279' WHERE he_name='宜必思酒店（深圳南山店）';
UPDATE he_hotel SET he_brand_tier='高档', he_price_range='500-700', he_is_new=0, he_cover_img='/images/gallery/he_gallery_03.svg', he_available=1, he_facilities='免费WiFi,含早,古建庭院,停车场', he_rooms='庭院大床房:699,庭院套房:899,家庭房:799' WHERE he_name='花间堂（南京夫子庙店）';
UPDATE he_hotel SET he_brand_tier='中档', he_price_range='200-300', he_is_new=0, he_cover_img='/images/gallery/he_gallery_04.svg', he_available=1, he_facilities='免费WiFi,24小时前台,近地铁,停车场', he_rooms='标准大床房:239,标准双床房:259,商务套房:329' WHERE he_name='星程酒店（武汉光谷店）';
UPDATE he_hotel SET he_brand_tier='中高档', he_price_range='500-700', he_is_new=1, he_cover_img='/images/gallery/he_gallery_05.svg', he_available=1, he_facilities='免费WiFi,近地铁,设计感,健身房', he_rooms='设计大床房:519,设计双床房:559,漫心套房:759' WHERE he_name='漫心酒店（上海新天地店）';
UPDATE he_hotel SET he_brand_tier='奢华', he_price_range='700-1000', he_is_new=1, he_cover_img='/images/gallery/he_gallery_06.svg', he_available=1, he_facilities='免费WiFi,含早,湖景,行政酒廊,泳池,健身房', he_rooms='豪华湖景大床房:899,行政套房:1099,金鸡湖景观套房:1299' WHERE he_name='施柏阁酒店（苏州金鸡湖店）';
```

## 2026-12-10 18:24:16 创建品牌矩阵表 he_brand 并插入 10 条品牌数据

```sql
USE he_huazhu;

-- 品牌矩阵表
CREATE TABLE IF NOT EXISTS he_brand (
  he_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '品牌ID',
  he_name VARCHAR(30) NOT NULL COMMENT '品牌名称',
  he_tier VARCHAR(20) NOT NULL COMMENT '品牌档次（经济型/中档/中高档/高档/奢华）',
  he_logo VARCHAR(60) NOT NULL DEFAULT '' COMMENT '品牌图标（iconfont symbol 名，可为空）',
  he_desc VARCHAR(200) NOT NULL DEFAULT '' COMMENT '品牌简介',
  he_sort INT NOT NULL DEFAULT 0 COMMENT '排序值（越小越靠前）',
  he_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (he_id),
  KEY he_idx_tier (he_tier)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '品牌矩阵表';

INSERT INTO he_brand
  (he_name, he_tier, he_logo, he_desc, he_sort)
VALUES
  ('汉庭', '经济型', 'he-icon-hotel', '国民酒店品牌，主打干净舒适与高性价比，覆盖全国主要城市。', 1),
  ('宜必思', '经济型', 'he-icon-hotel', '国际连锁经济型品牌，标准化服务，适合商旅与年轻出行。', 2),
  ('星程', '中档', 'he-icon-star', '中档商务酒店，注重睡眠与出行效率，多位于交通枢纽附近。', 3),
  ('全季', '中档', 'he-icon-home', '东方人文中档品牌，以简约设计和高品质床品著称。', 4),
  ('桔子', '中档', 'he-icon-hotel', '年轻化中档酒店，色彩明快，强调智能与社交空间。', 5),
  ('桔子水晶', '中高档', 'he-icon-star', '中高档次品牌，设计感强，配备智能客控与精选洗护。', 6),
  ('漫心', '中高档', 'he-icon-image', '海派设计酒店，融合在地文化与艺术陈设，适宜城市漫游。', 7),
  ('美居', '中高档', 'he-icon-location', '中高档次品牌，多布局核心商圈，兼顾商务与休闲。', 8),
  ('花间堂', '高档', 'he-icon-home', '精品度假品牌，以古建庭院与在地文化体验为核心。', 9),
  ('施柏阁', '奢华', 'he-icon-star', '奢华品牌，选址城市地标与湖畔，提供行政酒廊与无边泳池。', 10);
```

## 2026-12-10 18:24:16 创建用户表 he_user 并插入 8 条测试用户数据

```sql
USE he_huazhu;

-- 用户表
CREATE TABLE IF NOT EXISTS he_user (
  he_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  he_phone VARCHAR(20) NOT NULL COMMENT '手机号（登录账号）',
  he_nickname VARCHAR(30) NOT NULL COMMENT '昵称',
  he_password VARCHAR(100) NOT NULL COMMENT '密码（bcrypt 哈希，成本 10）',
  he_member_level VARCHAR(20) NOT NULL DEFAULT '银卡' COMMENT '会员等级（银卡/金卡/铂金）',
  he_avatar VARCHAR(200) NOT NULL DEFAULT '' COMMENT '头像路径',
  he_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (he_id),
  UNIQUE KEY he_uniq_phone (he_phone)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '用户表';

-- 说明：he_password 为明文 123456 的 bcrypt 哈希（成本 10）。
-- 生成方式：cd backend; node -e "console.log(require('bcryptjs').hashSync('123456',10))"
-- 执行时按下方占位符 <%=he_bcrypt_hash%> 替换为实际哈希（同一哈希可被 8 个用户复用，bcrypt 校验时盐值已包含在哈希内）。
-- 本次已按上述命令生成哈希并写入 8 个用户（明文均为 123456，成本 10）。
INSERT INTO he_user
  (he_phone, he_nickname, he_password, he_member_level, he_avatar)
VALUES
  ('13800000001', '何昊岩', '<%=he_bcrypt_hash%>', '铂金', ''),
  ('13800000002', '沈知远', '<%=he_bcrypt_hash%>', '金卡', ''),
  ('13800000003', '林小雨', '<%=he_bcrypt_hash%>', '银卡', ''),
  ('13800000004', '赵明川', '<%=he_bcrypt_hash%>', '金卡', ''),
  ('13800000005', '苏晓桐', '<%=he_bcrypt_hash%>', '银卡', ''),
  ('13800000006', '顾清和', '<%=he_bcrypt_hash%>', '铂金', ''),
  ('13800000007', '陈一舟', '<%=he_bcrypt_hash%>', '银卡', ''),
  ('13800000008', '孙伯言', '<%=he_bcrypt_hash%>', '金卡', '');
```

## 2026-12-10 18:24:16 创建收藏表 he_favorite 并插入 8 条收藏测试数据

```sql
USE he_huazhu;

-- 收藏表
CREATE TABLE IF NOT EXISTS he_favorite (
  he_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏ID',
  he_user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  he_hotel_id INT UNSIGNED NOT NULL COMMENT '酒店ID',
  he_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (he_id),
  UNIQUE KEY he_uniq_user_hotel (he_user_id, he_hotel_id),
  KEY he_idx_user (he_user_id),
  KEY he_idx_hotel (he_hotel_id)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COMMENT = '收藏表';

-- 收藏时间分散在最近 7 天内，用于「近 7 天收藏趋势」图表
INSERT INTO he_favorite
  (he_user_id, he_hotel_id, he_created_at)
VALUES
  (1, 1, NOW() - INTERVAL 0 DAY - INTERVAL 2 HOUR),
  (1, 7, NOW() - INTERVAL 0 DAY - INTERVAL 5 HOUR),
  (2, 2, NOW() - INTERVAL 1 DAY - INTERVAL 3 HOUR),
  (3, 3, NOW() - INTERVAL 2 DAY - INTERVAL 4 HOUR),
  (4, 5, NOW() - INTERVAL 3 DAY - INTERVAL 2 HOUR),
  (5, 9, NOW() - INTERVAL 4 DAY - INTERVAL 6 HOUR),
  (6, 10, NOW() - INTERVAL 5 DAY - INTERVAL 3 HOUR),
  (8, 4, NOW() - INTERVAL 6 DAY - INTERVAL 2 HOUR);
```

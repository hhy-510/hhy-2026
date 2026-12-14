/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/

const HE_LLM_URL = 'https://api.siliconflow.cn/v1/chat/completions';
const HE_LLM_MODEL = 'deepseek-ai/DeepSeek-V4-Flash';
const HE_LLM_TIMEOUT = 30000;

// 城市白名单（本地规则解析使用）
const HE_CITIES = ['上海', '北京', '杭州', '成都', '广州', '深圳', '南京', '武汉', '苏州', '西安'];
// 关键词白名单（本地规则解析使用）
const HE_KEYWORDS = ['健身房', '安静', '西湖', '近地铁', '含早', '亲子', '商圈'];
// 档次关键词映射
const HE_TIER_WORDS = [
  { heWord: '经济', heTier: '经济型' },
  { heWord: '便宜', heTier: '经济型' },
  { heWord: '中档', heTier: '中档' },
  { heWord: '中高档', heTier: '中高档' },
  { heWord: '高档', heTier: '高档' },
  { heWord: '高端', heTier: '高档' },
  { heWord: '奢华', heTier: '奢华' }
];
const HE_TIERS = ['经济型', '中档', '中高档', '高档', '奢华'];

const HE_SYSTEM_PROMPT = `你是酒店搜索意图解析助手。请从用户输入中提取酒店搜索条件，并且只返回一个 JSON 对象，不要输出任何解释或 Markdown 代码块。
JSON 字段要求：
- city: 城市名，字符串；未提及则为 null
- brand_tier: 品牌档次，只能是 "经济型"、"中档"、"中高档"、"高档"、"奢华" 之一，未提及则为 null
- keywords: 关键词数组，从 "健身房"、"安静"、"西湖"、"近地铁"、"含早"、"亲子"、"商圈" 中选择，未提及则为空数组 []
- checkin_date: 入住日期，格式 "YYYY-MM-DD"；未提及则为 null
示例输出：{"city":"上海","brand_tier":"中档","keywords":["近地铁"],"checkin_date":"2026-12-11"}`;

// 本地格式化日期为 YYYY-MM-DD
function heFormatDate(heDate) {
  const heYear = heDate.getFullYear();
  const heMonth = String(heDate.getMonth() + 1).padStart(2, '0');
  const heDay = String(heDate.getDate()).padStart(2, '0');
  return `${heYear}-${heMonth}-${heDay}`;
}

// 去掉 ```json 包裹，并截取首个 { 到最后一个 } 之间的内容
function heExtractJson(heContent) {
  let heText = String(heContent || '').trim();
  heText = heText.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const heStart = heText.indexOf('{');
  const heEnd = heText.lastIndexOf('}');
  if (heStart === -1 || heEnd === -1 || heEnd <= heStart) {
    throw new Error('LLM 返回内容不是 JSON');
  }
  return heText.slice(heStart, heEnd + 1);
}

// 校验并规范化 LLM 解析结果
function heNormalizeResult(heRaw) {
  const heCity = typeof heRaw.city === 'string' && heRaw.city.trim() ? heRaw.city.trim() : null;
  const heTier = typeof heRaw.brand_tier === 'string' && HE_TIERS.includes(heRaw.brand_tier.trim())
    ? heRaw.brand_tier.trim()
    : null;
  const heKeywords = Array.isArray(heRaw.keywords)
    ? heRaw.keywords.filter((heWord) => typeof heWord === 'string' && heWord.trim()).map((heWord) => heWord.trim())
    : [];
  const heDate = typeof heRaw.checkin_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(heRaw.checkin_date.trim())
    ? heRaw.checkin_date.trim()
    : null;

  return {
    city: heCity,
    brand_tier: heTier,
    keywords: heKeywords,
    checkin_date: heDate
  };
}

// 调用硅基流动大模型解析自然语言查询（超时 15 秒）
async function heParseByLlm(heText) {
  const heKey = process.env.SILICONFLOW_API_KEY;
  if (!heKey) {
    throw new Error('未配置 SILICONFLOW_API_KEY');
  }

  const heAbort = new AbortController();
  const heTimer = setTimeout(() => heAbort.abort(), HE_LLM_TIMEOUT);
  try {
    const heResponse = await fetch(HE_LLM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${heKey}`
      },
      body: JSON.stringify({
        model: HE_LLM_MODEL,
        messages: [
          { role: 'system', content: HE_SYSTEM_PROMPT },
          { role: 'user', content: heText }
        ],
        temperature: 0.1,
        stream: false
      }),
      signal: heAbort.signal
    });

    if (!heResponse.ok) {
      const heBody = await heResponse.text().catch(() => '');
      throw new Error(`大模型接口返回 HTTP ${heResponse.status}：${heBody.slice(0, 200)}`);
    }

    const heJson = await heResponse.json();
    const heContent = heJson && heJson.choices && heJson.choices[0] && heJson.choices[0].message
      ? heJson.choices[0].message.content
      : '';
    const heParsed = JSON.parse(heExtractJson(heContent));
    return {
      data: heNormalizeResult(heParsed),
      raw: String(heContent || '')
    };
  } finally {
    clearTimeout(heTimer);
  }
}

// 本地规则解析（LLM 不可用时降级）
function heParseByRule(heText) {
  const heInput = String(heText || '');
  const heCity = HE_CITIES.find((heName) => heInput.includes(heName)) || null;
  const heTierItem = HE_TIER_WORDS.find((heItem) => heInput.includes(heItem.heWord));
  const heKeywords = HE_KEYWORDS.filter((heWord) => heInput.includes(heWord));

  let heCheckinDate = null;
  const heToday = new Date();
  heToday.setHours(0, 0, 0, 0);

  if (heInput.includes('明天')) {
    const heTarget = new Date(heToday);
    heTarget.setDate(heTarget.getDate() + 1);
    heCheckinDate = heFormatDate(heTarget);
  } else if (heInput.includes('后天')) {
    const heTarget = new Date(heToday);
    heTarget.setDate(heTarget.getDate() + 2);
    heCheckinDate = heFormatDate(heTarget);
  } else {
    const heWeekMap = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 };
    const heMatch = heInput.match(/下周([一二三四五六日天])/);
    if (heMatch) {
      const heTargetIndex = heWeekMap[heMatch[1]];
      const heTodayIndex = ((heToday.getDay() + 6) % 7) + 1;
      const heDaysToNextMonday = 8 - heTodayIndex;
      const heTarget = new Date(heToday);
      heTarget.setDate(heTarget.getDate() + heDaysToNextMonday + (heTargetIndex - 1));
      heCheckinDate = heFormatDate(heTarget);
    }
  }

  return {
    city: heCity,
    brand_tier: heTierItem ? heTierItem.heTier : null,
    keywords: heKeywords,
    checkin_date: heCheckinDate
  };
}

module.exports = { heParseByLlm, heParseByRule };

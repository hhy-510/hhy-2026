/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
const { heParseByLlm, heParseByRule } = require('../services/he_llm');

// POST /api/ai/parse-query 自然语言查询解析（LLM 优先，异常时降级本地规则）
async function heParseQuery(req, res) {
  const heText = String(req.body.text || '').trim();

  console.log(`[he-api] POST /api/ai/parse-query text=${heText || '-'}`);

  if (!heText) {
    return res.json({ code: 1, msg: '请输入需要解析的查询内容', data: {} });
  }

  try {
    const heResult = await heParseByLlm(heText);
    console.log('[he-api] AI 解析成功（大模型）');
    return res.json({
      code: 0,
      msg: '解析成功',
      data: {
        ...heResult.data,
        source: 'llm',
        raw: String(heResult.raw || '').slice(0, 500)
      }
    });
  } catch (heError) {
    console.error('[he-api] 大模型解析失败，降级为本地规则：', heError.message);
    const heRuleResult = heParseByRule(heText);
    return res.json({
      code: 0,
      msg: '已使用本地规则解析',
      data: {
        ...heRuleResult,
        source: 'rule'
      }
    });
  }
}

module.exports = { heParseQuery };

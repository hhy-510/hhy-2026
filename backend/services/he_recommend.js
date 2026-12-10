/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/

// 浏览行为的时间衰减系数：每一步衰减为前一步的 0.75
const HE_RECENT_DECAY = 0.75;

// 取酒店参与推荐的两个标签：品牌档次、价格区间
function heHotelTags(heHotel) {
  return [heHotel.he_brand_tier, heHotel.he_price_range].filter((heTag) => !!heTag);
}

/**
 * 个性化推荐排序
 * @param {Array} heHotels 候选酒店数组（SQL 过滤后的结果）
 * @param {Array} heRecentIds 最近浏览酒店 ID，最近的在数组末尾
 * @param {Array} heRecentHotels 可选，最近浏览酒店的行数据（不在候选集中时用于取标签与品牌名）
 * @returns {Array} 带 he_score（推荐得分，保留 3 位小数）与 he_reason（推荐理由）的酒店数组
 */
function heRecommend(heHotels, heRecentIds, heRecentHotels) {
  const heLookup = {};
  (heRecentHotels || []).forEach((heHotel) => {
    heLookup[heHotel.he_id] = heHotel;
  });
  heHotels.forEach((heHotel) => {
    heLookup[heHotel.he_id] = heHotel;
  });

  const heIds = (heRecentIds || [])
    .map((heId) => Number(heId))
    .filter((heId) => Number.isInteger(heId) && heId > 0);

  // 标签权重：w(tag) = Σ 0.75^(距离当前步数)
  const heTagWeight = {};
  // 每个标签最近的来源酒店，用于生成推荐理由
  const heTagRef = {};
  heIds.forEach((heId, heIndex) => {
    const heHotel = heLookup[heId];
    if (!heHotel) {
      return;
    }
    const heSteps = heIds.length - 1 - heIndex;
    const heWeight = Math.pow(HE_RECENT_DECAY, heSteps);
    heHotelTags(heHotel).forEach((heTag) => {
      heTagWeight[heTag] = (heTagWeight[heTag] || 0) + heWeight;
      const heRef = heTagRef[heTag];
      if (!heRef || heSteps < heRef.heSteps) {
        heTagRef[heTag] = { heSteps, heHotel };
      }
    });
  });

  const heTags = Object.keys(heTagWeight);
  const heMaxWeight = heTags.reduce((heMax, heTag) => Math.max(heMax, heTagWeight[heTag]), 0);
  const heTotalWeight = heTags.reduce((heSum, heTag) => heSum + heTagWeight[heTag], 0);

  // 最高权重标签（并列时取来源最近的那个）
  let heTopTag = null;
  heTags.forEach((heTag) => {
    if (Math.abs(heTagWeight[heTag] - heMaxWeight) > 1e-9) {
      return;
    }
    if (!heTopTag || heTagRef[heTag].heSteps < heTagRef[heTopTag].heSteps) {
      heTopTag = heTag;
    }
  });

  const heScored = heHotels.map((heHotel) => {
    const heTagsOfHotel = heHotelTags(heHotel);
    let heMatchWeight = 0;
    heTagsOfHotel.forEach((heTag) => {
      if (heTagWeight[heTag]) {
        heMatchWeight += heTagWeight[heTag];
      }
    });

    // 偏好匹配度 0~1：命中标签权重 / 全部标签权重；无浏览记录时为 0
    const hePreferenceMatch = heTotalWeight > 0 ? Math.min(1, heMatchWeight / heTotalWeight) : 0;
    const heRating = Number(heHotel.he_score) || 0;
    const heIsNew = Number(heHotel.he_is_new) === 1 ? 1 : 0;
    const heFinalScore = 0.7 * hePreferenceMatch + 0.2 * (heRating / 5) + 0.1 * heIsNew;

    let heReason = '高分优选';
    if (heTopTag && heTagsOfHotel.includes(heTopTag)) {
      heReason = `因为你看了${heTagRef[heTopTag].heHotel.he_brand}`;
    } else if (heIsNew === 1) {
      heReason = '新开业';
    }

    return {
      heHotel,
      heRating,
      heScore: Number(heFinalScore.toFixed(3)),
      heReason
    };
  });

  heScored.sort((heA, heB) => {
    if (heB.heScore !== heA.heScore) {
      return heB.heScore - heA.heScore;
    }
    if (heB.heRating !== heA.heRating) {
      return heB.heRating - heA.heRating;
    }
    return heA.heHotel.he_id - heB.heHotel.he_id;
  });

  return heScored.map((heItem) => ({
    ...heItem.heHotel,
    he_score: heItem.heScore,
    he_reason: heItem.heReason
  }));
}

module.exports = { heRecommend };

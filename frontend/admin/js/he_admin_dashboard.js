/*
姓名：何昊岩 | 学号：24001010510 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/
// 后台仪表盘：统计卡片 + 品牌档次饼图 + 近 7 天收藏趋势柱状图
(function () {
  'use strict';

  if (!heRequireLogin()) {
    return;
  }

  var heTierChart = null;
  var heTrendChart = null;
  var HE_CHART_COLORS = ['#4fd8e8', '#8d7bff', '#5ee2a0', '#ffb547', '#ff6b81', '#7fb2ff'];

  // 统计卡片：通过列表接口的 total 汇总
  async function heLoadCounts() {
    var hePairs = [
      { heKey: 'he_statHotels', heUrl: '/api/admin/hotels?page=1&size=1', heLabel: '酒店' },
      { heKey: 'he_statBrands', heUrl: '/api/admin/brands?page=1&size=1', heLabel: '品牌' },
      { heKey: 'he_statUsers', heUrl: '/api/admin/users?page=1&size=1', heLabel: '用户' }
    ];

    await Promise.all(hePairs.map(async function (heItem) {
      try {
        var heData = await heFetchData(heItem.heUrl);
        var heValue = Number(heData.total || 0);
        document.getElementById(heItem.heKey).textContent = String(heValue);
      } catch (heError) {
        console.error('[he-admin-dashboard] 获取' + heItem.heLabel + '总数失败：', heError);
        document.getElementById(heItem.heKey).textContent = '--';
        heToast('获取' + heItem.heLabel + '总数失败：' + heError.message, 'error');
      }
    }));
  }

  // 品牌档次饼图
  function heRenderTierChart(heTierStat) {
    var heDom = document.getElementById('he_tierChart');
    if (!window.echarts) {
      heDom.innerHTML = '<p class="he_empty">图表库加载失败，请检查 CDN 网络</p>';
      return;
    }

    heTierChart = window.echarts.init(heDom);
    heTierChart.setOption({
      color: HE_CHART_COLORS,
      tooltip: { trigger: 'item', formatter: '{b}：{c} 家（{d}%）' },
      legend: {
        bottom: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { color: '#93a0bd', fontSize: 12 }
      },
      series: [{
        name: '酒店数量',
        type: 'pie',
        radius: ['46%', '70%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#0b1022', borderWidth: 2 },
        label: { color: '#e8ecf8', fontSize: 12, formatter: '{b}\n{c} 家' },
        labelLine: { lineStyle: { color: 'rgba(255,255,255,0.25)' } },
        data: heTierStat.map(function (heItem) {
          return { name: heItem.tier, value: Number(heItem.count) };
        })
      }]
    });
  }

  // 近 7 天收藏趋势柱状图
  function heRenderTrendChart(heFavoriteTrend) {
    var heDom = document.getElementById('he_trendChart');
    if (!window.echarts) {
      heDom.innerHTML = '<p class="he_empty">图表库加载失败，请检查 CDN 网络</p>';
      return;
    }

    heTrendChart = window.echarts.init(heDom);
    heTrendChart.setOption({
      grid: { left: 8, right: 18, top: 26, bottom: 8, containLabel: true },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: {
        type: 'category',
        data: heFavoriteTrend.map(function (heItem) {
          return heItem.date;
        }),
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } },
        axisTick: { show: false },
        axisLabel: { color: '#93a0bd', fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#93a0bd', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)' } }
      },
      series: [{
        name: '收藏量',
        type: 'bar',
        barMaxWidth: 34,
        data: heFavoriteTrend.map(function (heItem) {
          return Number(heItem.count);
        }),
        itemStyle: {
          borderRadius: [8, 8, 0, 0],
          color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#8d7bff' },
            { offset: 1, color: '#4fd8e8' }
          ])
        }
      }]
    });
  }

  async function heLoadStat() {
    try {
      var heData = await heFetchData('/api/admin/stat/overview');
      heRenderTierChart(heData.tierStat || []);
      heRenderTrendChart(heData.favoriteTrend || []);
    } catch (heError) {
      console.error('[he-admin-dashboard] 获取统计概览失败：', heError);
      heToast('获取统计概览失败：' + heError.message, 'error');
    }
  }

  function heBindResize() {
    window.addEventListener('resize', function () {
      if (heTierChart) {
        heTierChart.resize();
      }
      if (heTrendChart) {
        heTrendChart.resize();
      }
    });
  }

  heInitLayout('dashboard');
  heLoadCounts();
  heLoadStat();
  heBindResize();
})();

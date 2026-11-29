<template>
  <div class="analysis">
    <PageHeader
      eyebrow="MULTI-DIMENSIONAL ANALYSIS"
      title="多维统计分析"
      subtitle="从学院、地区、行业与时间维度透视就业质量"
    >
      <el-select v-model="year" class="filter-select" @change="loadData">
        <el-option v-for="item in yearOptions" :key="item" :label="`${item} 届`" :value="item" />
      </el-select>
      <el-select v-model="college" class="filter-select wide" clearable placeholder="全部学院" @change="loadData">
        <el-option v-for="item in collegeOptions" :key="item" :label="item" :value="item" />
      </el-select>
      <el-button :icon="Refresh" :loading="loading" @click="loadData">重新计算</el-button>
      <el-button type="primary" :icon="Download" @click="exportAnalysis">导出分析</el-button>
    </PageHeader>

    <section class="analysis-banner panel">
      <div>
        <span class="panel-kicker">ANALYSIS SNAPSHOT</span>
        <span class="banner-tag">LIVE</span>
        <h2>{{ college || '全校' }} · {{ year }} 届就业画像</h2>
        <p>共纳入 {{ overview.graduateCount }} 名毕业生、{{ overview.destinationCount }} 条毕业去向记录。</p>
      </div>
      <div class="banner-score">
        <span>综合落实指数</span>
        <b>{{ compositeScore }}</b>
        <small>满分 100</small>
      </div>
    </section>

    <section class="kpi-strip">
      <div class="kpi-panel panel" v-for="item in kpis" :key="item.label">
        <span class="kpi-label">{{ item.label }}</span>
        <b>{{ item.value }}</b>
        <i :style="{ background: item.color }"></i>
        <small>{{ item.hint }}</small>
      </div>
    </section>

    <section class="analysis-grid">
      <article class="panel span-8">
        <div class="panel-head">
          <div><span class="panel-kicker">TREND / 05Y</span><h3>历年落实率走势</h3><p>筛选学院后按届别重算</p></div>
          <el-tag effect="plain" round>TREND</el-tag>
        </div>
        <ChartPanel :option="trendOption" :height="275" :loading="loading" />
      </article>

      <article class="panel span-4">
        <div class="panel-head">
          <div><span class="panel-kicker">DISTRIBUTION</span><h3>去向结构</h3><p>已审核记录类型分布</p></div>
        </div>
        <ChartPanel :option="pieOption" :height="275" :loading="loading" />
      </article>

      <article class="panel span-6">
        <div class="panel-head">
          <div><span class="panel-kicker">COLLEGE COMPARE</span><h3>学院落实率对比</h3><p>按毕业生规模与落实人数计算</p></div>
        </div>
        <ChartPanel :option="collegeOption" :height="280" :loading="loading" />
      </article>

      <article class="panel span-6">
        <div class="panel-head">
          <div><span class="panel-kicker">INDUSTRY FLOW</span><h3>行业流向</h3><p>已审核就业记录所属行业</p></div>
        </div>
        <ChartPanel :option="industryOption" :height="280" :loading="loading" />
      </article>

      <article class="panel span-7">
        <div class="panel-head">
          <div><span class="panel-kicker">MOMENTUM</span><h3>月度落实曲线</h3><p>累计落实人数与当月新增</p></div>
        </div>
        <ChartPanel :option="monthlyOption" :height="270" :loading="loading" />
      </article>

      <article class="panel span-5">
        <div class="panel-head">
          <div><span class="panel-kicker">CAPABILITY RADAR</span><h3>能力雷达</h3><p>多维指标对标</p></div>
        </div>
        <ChartPanel :option="radarOption" :height="270" :loading="loading" />
      </article>
    </section>

    <section class="panel matrix-panel">
      <div class="panel-head">
        <div><span class="panel-kicker">QUALITY MATRIX</span><h3>学院就业质量矩阵</h3><p>可横向比较各学院关键指标</p></div>
        <el-tag effect="plain">{{ matrixRows.length }} 个学院</el-tag>
      </div>
      <el-table :data="matrixRows" stripe style="width: 100%" :default-sort="{ prop: 'rate', order: 'descending' }">
        <el-table-column prop="name" label="学院" min-width="180" />
        <el-table-column prop="total" label="毕业生" width="100" sortable />
        <el-table-column prop="settled" label="已落实" width="100" sortable />
        <el-table-column prop="employed" label="签约就业" width="110" sortable />
        <el-table-column prop="study" label="升学" width="90" sortable />
        <el-table-column prop="pending" label="待落实" width="100" sortable />
        <el-table-column prop="pendingAudit" label="待审核" width="100" sortable />
        <el-table-column prop="rate" label="落实率" width="120" sortable>
          <template #default="scope">
            <div class="rate-cell">
              <div class="rate-bar"><i :style="{ width: `${scope.row.rate}%` }"></i></div>
              <b>{{ scope.row.rate }}%</b>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import api from '../api'
import { chartTheme } from '../theme'
import { ElMessage } from 'element-plus'
import { Refresh, Download } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import ChartPanel from '../components/ChartPanel.vue'
import { downloadCsv } from '../utils/file'

export default {
  name: 'AnalysisView',
  components: { PageHeader, ChartPanel, Refresh, Download },
  data() {
    return {
      year: 2026,
      college: '',
      loading: false,
      summary: null
    }
  },
  computed: {
    colors() { return chartTheme.value },
    overview() { return this.summary?.overview || {} },
    yearOptions() {
      const years = this.summary?.trend?.years || []
      return [...new Set([...years.map(Number), 2026, 2025, 2024])].sort((a, b) => b - a)
    },
    collegeOptions() {
      return (this.summary?.colleges || []).map(item => item.name)
    },
    matrixRows() {
      const rows = this.summary?.colleges || []
      return this.college ? rows.filter(item => item.name === this.college) : rows
    },
    compositeScore() {
      const overview = this.overview
      if (!overview.graduateCount) return 0
      const rate = Number(overview.employmentRate || 0)
      const audit = overview.destinationCount
        ? ((overview.approvedDestinationCount || 0) / overview.destinationCount) * 100
        : 0
      const follow = 100 - Math.min(100, ((overview.pendingCount || 0) / overview.graduateCount) * 100)
      return Math.round(rate * 0.6 + audit * 0.2 + follow * 0.2)
    },
    kpis() {
      const t = this.colors
      return [
        { label: '落实率', value: `${this.overview.employmentRate || 0}%`, hint: '签约 + 升学 + 灵活就业', color: t.accent },
        { label: '已落实', value: this.overview.settlementCount || 0, hint: '已审核通过人数', color: t.green },
        { label: '待落实', value: this.overview.pendingCount || 0, hint: '需重点跟踪', color: t.orange },
        { label: '审核待办', value: this.overview.pendingAuditCount || 0, hint: '待审核去向记录', color: t.purple }
      ]
    },
    trendOption() {
      const t = this.colors
      const data = this.summary?.trend || { years: [], rates: [], studyRates: [] }
      return {
        color: [t.accent, t.cyan],
        tooltip: { trigger: 'axis', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        legend: { bottom: 0, textStyle: { color: t.text }, icon: 'roundRect', itemWidth: 12, itemHeight: 4 },
        grid: { left: 12, right: 18, top: 20, bottom: 42, containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: data.years, axisLine: { lineStyle: { color: t.axis } }, axisTick: { show: false }, axisLabel: { color: t.text } },
        yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%', color: t.text }, splitLine: { lineStyle: { color: t.split, type: 'dashed' } } },
        series: [
          { name: '落实率', type: 'line', smooth: true, symbolSize: 7, data: data.rates, lineStyle: { width: 3 }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: `rgba(${t.accentRgb},0.18)` }, { offset: 1, color: `rgba(${t.accentRgb},0.01)` }]) } },
          { name: '升学贡献', type: 'line', smooth: true, symbolSize: 5, data: data.studyRates, lineStyle: { width: 2, type: 'dashed' } }
        ]
      }
    },
    pieOption() {
      const t = this.colors
      const rows = this.summary?.destinations || []
      const total = rows.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
      return {
        color: t.palette,
        tooltip: { trigger: 'item', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        legend: { orient: 'vertical', right: 0, top: 'middle', itemWidth: 8, itemHeight: 8, icon: 'circle', textStyle: { color: t.text, fontSize: 10 } },
        series: [{
          type: 'pie', radius: ['50%', '75%'], center: ['33%', '50%'],
          itemStyle: { borderColor: t.surface, borderWidth: 3, borderRadius: 5 },
          label: { show: true, position: 'center', color: t.textStrong, fontSize: 13, formatter: `共 ${total} 条\n已审核`, lineHeight: 20 },
          data: rows
        }]
      }
    },
    collegeOption() {
      const t = this.colors
      const rows = [...this.matrixRows].sort((a, b) => a.rate - b.rate).slice(-8)
      return {
        tooltip: { trigger: 'axis', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        grid: { left: 8, right: 42, top: 12, bottom: 8, containLabel: true },
        xAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: t.split, type: 'dashed' } }, axisLabel: { formatter: '{value}%', color: t.text } },
        yAxis: { type: 'category', data: rows.map(item => item.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.text, fontSize: 10 } },
        series: [{
          type: 'bar', data: rows.map(item => item.rate), barWidth: 10,
          itemStyle: { borderRadius: [0, 6, 6, 0], color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: t.accent }, { offset: 1, color: t.cyan }]) },
          showBackground: true, backgroundStyle: { color: t.split, borderRadius: 6 },
          label: { show: true, position: 'right', formatter: '{c}%', color: t.textStrong, fontSize: 10 }
        }]
      }
    },
    industryOption() {
      const t = this.colors
      const rows = (this.summary?.industries || []).slice(0, 8).reverse()
      return {
        tooltip: { trigger: 'axis', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        grid: { left: 8, right: 28, top: 12, bottom: 8, containLabel: true },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: t.split, type: 'dashed' } }, axisLabel: { color: t.text } },
        yAxis: { type: 'category', data: rows.map(item => item.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.text, fontSize: 10 } },
        series: [{
          type: 'bar', barWidth: 10,
          data: rows.map((item, index) => ({ value: item.value, itemStyle: { color: t.palette[index % t.palette.length], borderRadius: [0, 6, 6, 0] } })),
          showBackground: true, backgroundStyle: { color: t.split, borderRadius: 6 },
          label: { show: true, position: 'right', color: t.textStrong, fontSize: 10 }
        }]
      }
    },
    monthlyOption() {
      const t = this.colors
      const monthly = this.summary?.monthly || { months: [], values: [], cumulative: [] }
      return {
        tooltip: { trigger: 'axis', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        legend: { bottom: 0, textStyle: { color: t.text }, icon: 'roundRect', itemWidth: 12, itemHeight: 4 },
        grid: { left: 8, right: 12, top: 18, bottom: 40, containLabel: true },
        xAxis: { type: 'category', data: monthly.months, axisTick: { show: false }, axisLine: { lineStyle: { color: t.axis } }, axisLabel: { color: t.text, fontSize: 10 } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: t.split, type: 'dashed' } }, axisLabel: { color: t.text, fontSize: 10 } },
        series: [
          { name: '当月新增', type: 'bar', data: monthly.values, barWidth: '42%', itemStyle: { borderRadius: [5, 5, 0, 0], color: t.cyan, opacity: 0.75 } },
          { name: '累计落实', type: 'line', smooth: true, data: monthly.cumulative, symbolSize: 5, lineStyle: { color: t.accent, width: 2.5 }, itemStyle: { color: t.accent } }
        ]
      }
    },
    radarOption() {
      const t = this.colors
      const radar = this.summary?.radar || { indicators: [], series: [] }
      return {
        color: t.palette,
        tooltip: { backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        legend: { bottom: 0, textStyle: { color: t.text, fontSize: 10 }, icon: 'circle', itemWidth: 8, itemHeight: 8 },
        radar: {
          radius: '58%', center: ['50%', '46%'],
          indicator: radar.indicators.map(name => ({ name, max: 100 })),
          axisName: { color: t.text, fontSize: 10 },
          splitLine: { lineStyle: { color: t.split } },
          splitArea: { areaStyle: { color: ['transparent', 'rgba(140,170,130,0.05)'] } },
          axisLine: { lineStyle: { color: t.axis } }
        },
        series: [{ type: 'radar', symbolSize: 3, data: radar.series }]
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const params = { year: this.year }
        if (this.college) params.college = this.college
        const { data } = await api.get('/statistics/summary', { params })
        this.summary = data || null
      } catch (error) {
        ElMessage.error('分析数据加载失败')
      } finally {
        this.loading = false
      }
    },
    exportAnalysis() {
      const rows = this.matrixRows.map(row => ({
        学院: row.name,
        毕业生: row.total,
        已落实: row.settled,
        签约就业: row.employed,
        升学: row.study,
        待落实: row.pending,
        落实率: `${row.rate}%`
      }))
      const headers = Object.keys(rows[0] || { 学院: '' }).map(key => ({ key, label: key }))
      downloadCsv(`就业质量分析_${this.year}届.csv`, headers, rows)
      ElMessage.success('分析数据已导出')
    }
  }
}
</script>

<style scoped>
.analysis { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.panel { position: relative; border: 1px solid var(--border); border-radius: var(--radius-lg); background: var(--panel); box-shadow: var(--shadow); padding: 20px; min-width: 0; backdrop-filter: blur(12px); transition: var(--transition); overflow: hidden; }
.panel:hover { border-color: rgba(var(--accent-rgb), 0.28); }
.filter-select { width: 112px; }
.filter-select.wide { width: 190px; }
.panel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
.panel-head h3 { margin: 0; font-size: 14px; color: var(--text-strong); font-weight: 700; }
.panel-head p { margin: 5px 0 0; font-size: 10px; color: var(--text-muted); }
.analysis-banner {
  display: flex; align-items: center; justify-content: space-between; gap: 20px;
  background: radial-gradient(circle at 12% 30%, var(--accent-soft), transparent 45%), var(--panel);
}
.banner-tag { display: inline-block; margin-left: 8px; padding: 3px 9px; border-radius: 20px; background: var(--accent-soft); color: var(--accent); font-size: 9px; font-weight: 700; letter-spacing: 1px; vertical-align: middle; }
.analysis-banner h2 { margin: 10px 0 7px; font-size: 22px; color: var(--text-strong); letter-spacing: -0.4px; font-weight: 800; }
.analysis-banner p { margin: 0; font-size: 11px; color: var(--text-muted); }
.banner-score { min-width: 130px; text-align: center; padding: 14px 18px; border-radius: 14px; border: 1px solid var(--border); background: var(--surface-2); }
.banner-score span, .banner-score small { display: block; font-size: 10px; color: var(--text-muted); }
.banner-score b { display: block; margin: 4px 0; font-size: 32px; line-height: 1; color: var(--accent); }
.kpi-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.kpi-panel { padding: 16px 18px; }
.kpi-label { font-size: 11px; color: var(--text-muted); }
.kpi-panel b { display: block; margin: 8px 0; font-size: 25px; color: var(--text-strong); }
.kpi-panel i { display: block; width: 38px; height: 3px; border-radius: 3px; }
.kpi-panel small { display: block; margin-top: 8px; font-size: 10px; color: var(--text-muted); }
.analysis-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 14px; }
.span-8 { grid-column: span 8; }
.span-7 { grid-column: span 7; }
.span-6 { grid-column: span 6; }
.span-5 { grid-column: span 5; }
.span-4 { grid-column: span 4; }
.rate-cell { display: flex; align-items: center; gap: 8px; }
.rate-bar { width: 60px; height: 5px; border-radius: 5px; background: var(--split); overflow: hidden; }
.rate-bar i { display: block; height: 100%; background: linear-gradient(90deg, var(--accent), var(--cyan)); border-radius: inherit; }
.rate-cell b { font-size: 11px; color: var(--text-strong); }
@media (max-width: 1200px) {
  .span-8, .span-7, .span-6, .span-5, .span-4 { grid-column: span 12; }
  .kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 680px) {
  .kpi-strip { grid-template-columns: 1fr 1fr; }
  .analysis-banner { flex-direction: column; align-items: flex-start; }
}
</style>

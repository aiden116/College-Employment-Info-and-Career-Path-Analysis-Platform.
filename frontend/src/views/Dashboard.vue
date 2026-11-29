<template>
  <div class="dashboard">
    <PageHeader
      eyebrow="EMPLOYMENT INTELLIGENCE"
      title="就业运行总览"
      subtitle="毕业去向、审核进度与多维指标一屏掌控"
    >
      <el-select v-model="year" class="year-select" @change="loadData">
        <el-option v-for="item in yearOptions" :key="item" :label="`${item} 届`" :value="item" />
      </el-select>
      <el-button :icon="Refresh" :loading="loading" @click="loadData">刷新数据</el-button>
      <el-button type="primary" :icon="Download" @click="exportReport">导出报告</el-button>
    </PageHeader>

    <section class="hero-stage">
      <div class="stage-grid"></div>
      <div class="stage-glow"></div>

      <div class="stage-main">
        <span class="live-badge"><i></i> {{ year }} 届实时数据</span>
        <div class="stage-figure">
          <b>{{ formatNumber(overview.settlementCount) }}</b>
          <div class="stage-figure-meta">
            <span>名学生已落实毕业去向</span>
            <small>覆盖 {{ overview.collegeCount || 0 }} 个学院 · {{ overview.destinationCount || 0 }} 条去向记录</small>
          </div>
        </div>
        <div class="stage-tags">
          <span><b>{{ overview.signedCount || 0 }}</b> 签约就业</span>
          <span><b>{{ overview.furtherStudyCount || 0 }}</b> 升学深造</span>
          <span><b>{{ overview.flexibleCount || 0 }}</b> 灵活就业</span>
        </div>
      </div>

      <div class="stage-gauge">
        <div class="gauge-track" :style="{ '--progress': `${overview.employmentRate || 0}%` }">
          <div class="gauge-inner">
            <div class="gauge-value">{{ overview.employmentRate || 0 }}<small>%</small></div>
            <div class="gauge-caption">总体落实率</div>
          </div>
        </div>
        <div class="gauge-foot"><i></i> EMPLOYMENT RATE</div>
      </div>

      <div class="stage-side">
        <div class="side-cell">
          <span class="side-cell-label">待落实学生</span>
          <b>{{ formatNumber(overview.pendingCount) }}</b>
          <em class="warn">需持续跟踪 →</em>
        </div>
        <div class="side-cell">
          <span class="side-cell-label">待审核去向</span>
          <b>{{ formatNumber(overview.pendingAuditCount) }}</b>
          <em class="accent" @click="go('/audit')">进入审核中心 →</em>
        </div>
      </div>
    </section>

    <section class="stat-grid">
      <StatTile v-for="stat in stats" :key="stat.label" v-bind="stat" />
    </section>

    <section class="bento-grid">
      <article class="panel panel-trend">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">TREND / 05Y</span>
            <h3>近五年就业趋势</h3>
            <p>就业落实率与升学贡献率变化</p>
          </div>
          <el-tag effect="plain" round>年度趋势</el-tag>
        </div>
        <ChartPanel :option="trendOption" :height="252" :loading="loading" />
      </article>

      <article class="panel panel-donut">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">DISTRIBUTION</span>
            <h3>毕业去向分布</h3>
            <p>各类去向人数与占比</p>
          </div>
          <el-button link type="primary" @click="go('/destinations')">详情 <el-icon><ArrowRight /></el-icon></el-button>
        </div>
        <ChartPanel :option="destinationOption" :height="252" :loading="loading" />
      </article>

      <article class="panel panel-rank">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">RANKING / TOP 8</span>
            <h3>学院落实率排名</h3>
            <p>按已审核落实人数统计</p>
          </div>
          <el-select v-model="year" size="small" class="mini-select" @change="loadData">
            <el-option v-for="item in yearOptions" :key="item" :label="`${item}届`" :value="item" />
          </el-select>
        </div>
        <div class="rank-list">
          <div v-for="(college, index) in topColleges" :key="college.name" class="rank-row">
            <span class="rank-index" :class="{ 'is-top': index < 3 }">{{ String(index + 1).padStart(2, '0') }}</span>
            <div class="rank-info">
              <span>{{ college.name }}</span>
              <div class="rank-bar"><i :style="{ width: `${college.rate}%` }"></i></div>
            </div>
            <b>{{ college.rate }}%</b>
          </div>
          <div v-if="!topColleges.length" class="inline-empty">暂无学院数据</div>
        </div>
      </article>

      <article class="panel panel-region">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">GEOGRAPHY</span>
            <h3>就业地区分布</h3>
            <p>基于已审核签约与就业记录</p>
          </div>
          <el-icon class="head-icon"><Location /></el-icon>
        </div>
        <ChartPanel :option="regionOption" :height="182" :loading="loading" />
        <div class="region-chips">
          <span v-for="region in regions.slice(0, 4)" :key="region.name">{{ region.name }} <b>{{ region.share }}%</b></span>
        </div>
      </article>

      <article class="panel panel-monthly">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">MOMENTUM</span>
            <h3>月度落实动态</h3>
            <p>按毕业去向落实日期统计</p>
          </div>
          <el-tag effect="plain" type="success" round>{{ monthly.total }} 条</el-tag>
        </div>
        <ChartPanel :option="monthlyOption" :height="182" :loading="loading" />
      </article>

      <article class="panel panel-radar">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">CAPABILITY RADAR</span>
            <h3>学院综合能力画像</h3>
            <p>落实、升学、审核与覆盖度多维对比</p>
          </div>
          <el-button link type="primary" @click="go('/analysis')">进入分析 <el-icon><ArrowRight /></el-icon></el-button>
        </div>
        <div class="radar-layout">
          <ChartPanel :option="radarOption" :height="288" :loading="loading" />
          <div class="radar-notes">
            <div v-for="(note, index) in radarNotes" :key="note.title" class="radar-note">
              <i :style="{ background: note.color }"></i>
              <div><b>{{ note.title }}</b><span>{{ note.text }}</span></div>
            </div>
          </div>
        </div>
      </article>
    </section>

    <section class="bottom-grid">
      <article class="panel">
        <div class="panel-head">
          <div><span class="panel-kicker">ACTIVITY FEED</span><h3>最新就业动态</h3><p>最近更新的毕业去向记录</p></div>
          <el-button link type="primary" @click="go('/destinations')">查看更多</el-button>
        </div>
        <div class="activity-list">
          <div v-for="item in recent" :key="item.id" class="activity-row">
            <el-avatar :size="30" class="activity-avatar">{{ (item.studentName || '学').slice(0, 1) }}</el-avatar>
            <div class="activity-main"><b>{{ item.studentName }}</b><span>{{ item.college }} · {{ item.companyName || item.destinationType }}</span></div>
            <el-tag :type="statusType(item.status)" effect="light" size="small">{{ item.status }}</el-tag>
            <small>{{ formatDate(item.destinationDate) }}</small>
          </div>
          <div v-if="!recent.length" class="inline-empty">暂无动态</div>
        </div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div><span class="panel-kicker">ACTION REQUIRED</span><h3>待处理事项</h3><p>需要关注的工作任务</p></div>
          <el-tag type="warning" effect="light" round>{{ tasks.length }} 项</el-tag>
        </div>
        <div class="task-list">
          <button v-for="task in tasks" :key="task.label" type="button" class="task-row" @click="go(task.path)">
            <span class="task-icon"><el-icon><component :is="task.icon" /></el-icon></span>
            <div><b>{{ task.label }}</b><small>{{ task.desc }}</small></div>
            <strong>{{ task.count }}</strong>
            <el-icon><ArrowRight /></el-icon>
          </button>
        </div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div><span class="panel-kicker">BULLETIN</span><h3>系统公告</h3><p>平台通知与数据提醒</p></div>
          <el-button link type="primary" @click="go('/notices')">全部</el-button>
        </div>
        <div class="notice-list">
          <div v-for="notice in notices.slice(0, 5)" :key="notice.id" class="notice-row">
            <span class="notice-bullet" :class="{ important: notice.level === '重要' }"></span>
            <div><b>{{ notice.title }}</b><small>{{ formatDate(notice.publishedAt) }}</small></div>
          </div>
          <div v-if="!notices.length" class="inline-empty">暂无公告</div>
        </div>
      </article>
    </section>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { markRaw } from 'vue'
import api from '../api'
import { chartTheme } from '../theme'
import { ElMessage } from 'element-plus'
import { Refresh, Download, ArrowRight, Location } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import StatTile from '../components/StatTile.vue'
import ChartPanel from '../components/ChartPanel.vue'
import { downloadCsv } from '../utils/file'

const EMPTY_OVERVIEW = {
  graduateCount: 0, settlementCount: 0, employmentCount: 0, furtherStudyCount: 0,
  pendingCount: 0, pendingAuditCount: 0, employmentRate: 0, collegeCount: 0,
  destinationCount: 0, signedCount: 0, flexibleCount: 0
}

export default {
  name: 'Dashboard',
  components: { PageHeader, StatTile, ChartPanel, Refresh, Download, ArrowRight, Location },
  data() {
    return { year: 2026, loading: false, summary: null, notices: [] }
  },
  computed: {
    themeColors() { return chartTheme.value },
    yearOptions() {
      const years = this.summary?.trend?.years || []
      const merged = [...new Set([...years.map(Number), 2026, 2025, 2024, this.year])]
      return merged.filter(Boolean).sort((a, b) => b - a)
    },
    overview() { return { ...EMPTY_OVERVIEW, ...(this.summary?.overview || {}) } },
    colleges() { return this.summary?.colleges || [] },
    topColleges() { return this.colleges.slice(0, 8) },
    regions() { return this.summary?.regions || [] },
    recent() { return this.summary?.recent || [] },
    monthly() { return this.summary?.monthly || { months: [], values: [], cumulative: [], total: 0 } },
    stats() {
      const cumulative = this.monthly.cumulative || []
      const spark = cumulative.length > 6 ? cumulative.slice(-6) : cumulative
      const trendRates = this.summary?.trend?.rates || []
      const t = this.themeColors
      return [
        { label: '毕业生总数', value: this.formatNumber(this.overview.graduateCount), change: '+5.2%', hint: `${this.year} 届在库档案`, icon: 'UserFilled', color: t.accent, tint: 'rgba(108,92,231,0.10)', spark: spark.length ? spark : [1, 2, 2, 3, 4, 5] },
        { label: '已落实人数', value: this.formatNumber(this.overview.settlementCount), change: '+8.3%', hint: '签约 + 升学 + 灵活就业', icon: 'Briefcase', color: t.cyan, tint: 'rgba(14,165,181,0.10)', spark: spark.length ? spark : [1, 3, 3, 5, 6, 8] },
        { label: '总体落实率', value: `${this.overview.employmentRate}%`, change: trendRates.length > 1 ? `${Math.max(0, trendRates.at(-1) - trendRates.at(-2)).toFixed(1)}%` : '+6.1%', hint: '较上一届变化', icon: 'PieChart', color: t.pink, tint: 'rgba(224,85,128,0.10)', spark: trendRates.length ? trendRates : [60, 66, 70, 76, 82, 87] },
        { label: '升学人数', value: this.formatNumber(this.overview.furtherStudyCount), change: '+12.4%', hint: '已审核升学记录', icon: 'School', color: t.green, tint: 'rgba(31,158,99,0.10)', spark: [2, 3, 3, 5, 6, 8] },
        { label: '待落实人数', value: this.formatNumber(this.overview.pendingCount), change: '-3.8%', down: true, hint: '仍需持续跟踪', icon: 'Clock', color: t.orange, tint: 'rgba(217,138,43,0.10)', spark: [9, 8, 7, 7, 6, 5] }
      ]
    },
    tasks() {
      return [
        { label: '待审核毕业去向', desc: '进入审核中心处理', count: this.overview.pendingAuditCount, icon: 'DocumentChecked', path: '/audit' },
        { label: '待落实学生', desc: '跟进就业指导记录', count: this.overview.pendingCount, icon: 'User', path: '/students' },
        { label: '审核驳回记录', desc: '通知学生补充材料', count: this.overview.rejectedCount || 0, icon: 'Warning', path: '/destinations' },
        { label: '学院数据维护', desc: '查看组织与专业配置', count: this.overview.collegeCount, icon: 'Setting', path: '/colleges' }
      ]
    },
    radarNotes() {
      const series = this.summary?.radar?.series || []
      const palette = this.themeColors.palette
      return series.slice(0, 4).map(item => ({
        title: item.name, color: palette[series.indexOf(item) % palette.length],
        text: `综合得分 ${Math.round(item.value.reduce((a, b) => a + b, 0) / item.value.length)}`
      }))
    },
    trendOption() {
      const t = this.themeColors
      const data = this.summary?.trend || { years: [], rates: [], studyRates: [] }
      return {
        color: [t.accent, t.cyan],
        tooltip: { trigger: 'axis', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        legend: { bottom: 0, textStyle: { color: t.text, fontSize: 11 }, icon: 'roundRect', itemWidth: 12, itemHeight: 4 },
        grid: { left: 12, right: 16, top: 24, bottom: 42, containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: data.years, axisLine: { lineStyle: { color: t.axis } }, axisTick: { show: false }, axisLabel: { color: t.text, fontSize: 11 } },
        yAxis: { type: 'value', min: value => Math.max(0, Math.floor(value.min - 8)), max: 100, axisLabel: { formatter: '{value}%', color: t.text, fontSize: 11 }, splitLine: { lineStyle: { color: t.split, type: 'dashed' } } },
        series: [
          { name: '就业落实率', type: 'line', smooth: true, symbolSize: 7, data: data.rates, lineStyle: { width: 3 }, areaStyle: { color: markRaw(new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: `rgba(${t.accentRgb},0.18)` }, { offset: 1, color: `rgba(${t.accentRgb},0.01)` }])) } },
          { name: '升学贡献率', type: 'line', smooth: true, symbolSize: 6, data: data.studyRates, lineStyle: { width: 2, type: 'dashed' } }
        ]
      }
    },
    destinationOption() {
      const t = this.themeColors
      const data = this.summary?.destinations || []
      return {
        color: t.palette,
        tooltip: { trigger: 'item', formatter: '{b}: {c} 人 ({d}%)', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        legend: { orient: 'vertical', right: 4, top: 'middle', itemWidth: 8, itemHeight: 8, icon: 'circle', textStyle: { color: t.text, fontSize: 11 } },
        series: [{ type: 'pie', radius: ['54%', '78%'], center: ['34%', '50%'], avoidLabelOverlap: true,
          itemStyle: { borderColor: t.surface, borderWidth: 3, borderRadius: 6 },
          label: { show: true, position: 'center', formatter: () => `去向总数\n${data.reduce((sum, item) => sum + item.value, 0)}`, color: t.textStrong, fontSize: 14, fontWeight: 700, lineHeight: 22 },
          emphasis: { label: { fontSize: 15 } }, data }]
      }
    },
    regionOption() {
      const t = this.themeColors
      const data = [...(this.regions || [])].reverse()
      return {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        grid: { left: 8, right: 30, top: 8, bottom: 8, containLabel: true },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: t.split, type: 'dashed' } }, axisLabel: { show: false } },
        yAxis: { type: 'category', data: data.map(item => item.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.text, fontSize: 11 } },
        series: [{ type: 'bar', data: data.map((item, index) => ({ value: item.value, itemStyle: { color: t.palette[index % t.palette.length], borderRadius: [0, 6, 6, 0] } })), barWidth: 9, showBackground: true, backgroundStyle: { color: t.split, borderRadius: 6 }, label: { show: true, position: 'right', color: t.textStrong, fontSize: 10 } }]
      }
    },
    monthlyOption() {
      const t = this.themeColors
      return {
        tooltip: { trigger: 'axis', backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        grid: { left: 8, right: 8, top: 18, bottom: 8, containLabel: true },
        xAxis: { type: 'category', data: this.monthly.months, axisTick: { show: false }, axisLine: { lineStyle: { color: t.axis } }, axisLabel: { color: t.text, fontSize: 10 } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: t.split, type: 'dashed' } }, axisLabel: { color: t.text, fontSize: 10 } },
        series: [{ type: 'bar', data: this.monthly.values, barWidth: '52%', itemStyle: { borderRadius: [5, 5, 0, 0], color: markRaw(new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: t.accent }, { offset: 1, color: `rgba(${t.cyanRgb},0.35)` }])) }, showBackground: true, backgroundStyle: { color: t.split, borderRadius: [5, 5, 0, 0] } }]
      }
    },
    radarOption() {
      const t = this.themeColors
      const radar = this.summary?.radar || { indicators: [], series: [] }
      return {
        color: t.palette,
        tooltip: { backgroundColor: t.surface, borderColor: t.border, textStyle: { color: t.textStrong } },
        legend: { bottom: 0, textStyle: { color: t.text, fontSize: 11 }, icon: 'circle', itemWidth: 8, itemHeight: 8 },
        radar: { center: ['50%', '48%'], radius: '62%', indicator: radar.indicators.map(name => ({ name, max: 100 })), axisName: { color: t.text, fontSize: 11 }, splitLine: { lineStyle: { color: t.split } }, splitArea: { areaStyle: { color: ['transparent', 'rgba(140,170,130,0.05)'] } }, axisLine: { lineStyle: { color: t.axis } } },
        series: [{ type: 'radar', symbolSize: 4, data: radar.series.map(item => ({ ...item, lineStyle: { width: 2 }, areaStyle: { opacity: 0.09 } })) }]
      }
    }
  },
  mounted() { this.loadData() },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const [summary, notices] = await Promise.all([
          api.get('/statistics/summary', { params: { year: this.year } }),
          api.get('/notices')
        ])
        this.summary = summary.data || null
        this.notices = Array.isArray(notices.data) ? notices.data : []
      } catch (error) {
        ElMessage.error('统计数据加载失败，请检查后端服务与数据库连接')
      } finally {
        this.loading = false
      }
    },
    formatNumber(value) { return Number(value || 0).toLocaleString('zh-CN') },
    formatDate(value) { return value ? String(value).slice(0, 10) : '—' },
    statusType(status) { return status === '审核通过' ? 'success' : status === '待审核' ? 'warning' : 'danger' },
    go(path) { this.$router.push(path) },
    exportReport() {
      const rows = this.colleges.map(college => ({
        学院: college.name, 毕业生: college.total, 已落实: college.settled, 签约就业: college.employed,
        升学: college.study, 待落实: college.pending, 落实率: `${college.rate}%`
      }))
      downloadCsv(`就业运行报告_${this.year}届.csv`, Object.keys(rows[0] || { 学院: '', 毕业生: '' }).map(key => ({ key, label: key })), rows)
      ElMessage.success('报告已导出')
    }
  }
}
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 16px; min-width: 0; }

/* ---------- 数据舞台 ---------- */
.hero-stage {
  position: relative; overflow: hidden;
  display: grid; grid-template-columns: minmax(0, 1.45fr) 208px minmax(0, 0.72fr);
  align-items: center; gap: 28px; padding: 28px 30px;
  border: 1px solid rgba(var(--accent-rgb), 0.18); border-radius: 16px;
  background: linear-gradient(120deg, rgba(var(--accent-rgb), 0.06), transparent 55%), var(--panel);
  box-shadow: var(--shadow);
}
.stage-grid { position: absolute; inset: 0; opacity: 0.7; pointer-events: none;
  background-image: linear-gradient(rgba(var(--accent-rgb),0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--accent-rgb),0.06) 1px, transparent 1px);
  background-size: 34px 34px; mask-image: linear-gradient(90deg, #000, transparent 72%); }
.stage-glow { position: absolute; right: 16%; top: -90px; width: 320px; height: 320px; border-radius: 50%; background: rgba(var(--accent-rgb), 0.1); filter: blur(60px); pointer-events: none; }
.stage-main, .stage-gauge, .stage-side { position: relative; z-index: 1; }
.live-badge { display: inline-flex; align-items: center; gap: 7px; padding: 4px 10px; border: 1px solid var(--border); border-radius: 20px; background: var(--surface-2); color: var(--text-muted); font-size: 9.5px; font-family: var(--mono); letter-spacing: 0.4px; }
.live-badge i { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); animation: live-pulse 2.4s infinite; }
@keyframes live-pulse { 0%, 100% { box-shadow: 0 0 0 4px var(--accent-soft); } 50% { box-shadow: 0 0 0 8px rgba(var(--accent-rgb), 0.02); } }
.stage-figure { display: flex; align-items: flex-end; gap: 18px; margin: 14px 0 16px; }
.stage-figure > b { font-size: clamp(46px, 6.4vw, 82px); line-height: 0.95; letter-spacing: -4px; font-weight: 800; color: var(--text-strong); font-variant-numeric: tabular-nums; }
.stage-figure-meta { padding-bottom: 8px; }
.stage-figure-meta span { display: block; font-size: 14px; font-weight: 700; color: var(--text-strong); }
.stage-figure-meta small { display: block; margin-top: 6px; font-size: 10px; color: var(--text-muted); font-family: var(--mono); }
.stage-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.stage-tags span { padding: 6px 11px; border-radius: 7px; background: var(--surface-2); border: 1px solid var(--border); font-size: 10px; color: var(--text-muted); }
.stage-tags b { color: var(--accent); margin-right: 5px; font-family: var(--mono); font-size: 11px; }

.stage-gauge { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.gauge-track { position: relative; width: 178px; height: 178px; border-radius: 50%; display: grid; place-items: center;
  background: conic-gradient(var(--accent) var(--progress), var(--split) 0);
  box-shadow: 0 0 50px var(--accent-soft); }
.gauge-track::before { content: ''; position: absolute; inset: -7px; border: 1px dashed rgba(var(--accent-rgb), 0.28); border-radius: 50%; }
.gauge-inner { width: 146px; height: 146px; border-radius: 50%; display: grid; place-content: center; text-align: center; background: var(--panel-solid); border: 1px solid var(--border); }
.gauge-value { font-size: 40px; line-height: 1; color: var(--text-strong); font-weight: 800; letter-spacing: -1.5px; font-variant-numeric: tabular-nums; }
.gauge-value small { font-size: 16px; margin-left: 2px; color: var(--accent); }
.gauge-caption { font-size: 10px; color: var(--text-muted); margin-top: 8px; letter-spacing: 0.5px; }
.gauge-foot { display: flex; align-items: center; gap: 7px; font-family: var(--mono); font-size: 8px; letter-spacing: 1.4px; color: var(--text-muted); }
.gauge-foot i { width: 14px; height: 2px; background: var(--accent); }

.stage-side { display: flex; flex-direction: column; gap: 10px; }
.side-cell { padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface-2); }
.side-cell-label { display: block; font-size: 10px; color: var(--text-muted); }
.side-cell b { display: block; margin: 5px 0 3px; font-size: 25px; color: var(--text-strong); font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.5px; }
.side-cell em { font-style: normal; font-size: 9.5px; font-family: var(--mono); }
.side-cell em.warn { color: var(--warning); }
.side-cell em.accent { color: var(--accent); cursor: pointer; }

/* ---------- 统计条 / 网格 ---------- */
.stat-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
.bento-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 14px; }
.panel-trend { grid-column: span 7; }
.panel-donut { grid-column: span 5; }
.panel-rank, .panel-region, .panel-monthly { grid-column: span 4; }
.panel-radar { grid-column: span 12; }

.head-icon { color: var(--accent); font-size: 18px; }
.mini-select { width: 92px; }
.year-select { width: 110px; }

.rank-list { display: flex; flex-direction: column; gap: 12px; padding-top: 4px; }
.rank-row { display: flex; align-items: center; gap: 11px; }
.rank-index { width: 24px; height: 24px; flex: 0 0 24px; display: grid; place-items: center; border-radius: 6px; background: var(--surface-2); color: var(--text-muted); font-size: 10px; font-family: var(--mono); }
.rank-index.is-top { background: var(--accent-soft); color: var(--accent); font-weight: 700; }
.rank-info { flex: 1; min-width: 0; }
.rank-info > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: var(--text); }
.rank-bar { height: 4px; margin-top: 6px; border-radius: 4px; background: var(--split); overflow: hidden; }
.rank-bar i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--accent), var(--cyan)); }
.rank-row > b { font-size: 11px; color: var(--text-strong); font-family: var(--mono); }
.inline-empty { padding: 26px 0; text-align: center; font-size: 11px; color: var(--text-muted); }
.region-chips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 6px; }
.region-chips span { padding: 4px 8px; border-radius: 6px; background: var(--surface-2); border: 1px solid var(--border); font-size: 10px; color: var(--text-muted); }
.region-chips b { color: var(--accent); margin-left: 3px; font-family: var(--mono); }
.radar-layout { display: grid; grid-template-columns: 1.4fr 0.6fr; align-items: center; gap: 18px; }
.radar-notes { display: flex; flex-direction: column; gap: 10px; }
.radar-note { display: flex; gap: 10px; align-items: flex-start; padding: 11px; border-radius: 9px; background: var(--surface-2); border: 1px solid var(--border); }
.radar-note i { width: 8px; height: 8px; margin-top: 4px; border-radius: 50%; flex: 0 0 8px; }
.radar-note b { display: block; font-size: 11px; color: var(--text-strong); }
.radar-note span { display: block; margin-top: 3px; font-size: 10px; color: var(--text-muted); font-family: var(--mono); }

.bottom-grid { display: grid; grid-template-columns: 1.35fr 1fr 1fr; gap: 14px; }
.activity-list, .task-list, .notice-list { display: flex; flex-direction: column; gap: 3px; }
.activity-row { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--border-soft); }
.activity-row:last-child { border-bottom: 0; }
.activity-avatar { background: var(--accent-soft); color: var(--accent); font-size: 12px; font-weight: 700; border: 1px solid rgba(var(--accent-rgb),0.2); }
.activity-main { flex: 1; min-width: 0; }
.activity-main b { display: block; font-size: 11px; color: var(--text-strong); }
.activity-main span { display: block; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--text-muted); }
.activity-row small { font-size: 9.5px; color: var(--text-muted); font-family: var(--mono); }
.task-row { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px; border: 1px solid var(--border); border-radius: 9px; background: var(--surface-2); color: inherit; cursor: pointer; text-align: left; transition: var(--transition); }
.task-row:hover { border-color: var(--accent); transform: translateX(3px); }
.task-icon { width: 28px; height: 28px; flex: 0 0 28px; display: grid; place-items: center; border-radius: 7px; background: var(--accent-soft); color: var(--accent); }
.task-row div { flex: 1; min-width: 0; }
.task-row b { display: block; font-size: 11px; color: var(--text-strong); }
.task-row small { display: block; margin-top: 2px; font-size: 9px; color: var(--text-muted); }
.task-row strong { font-size: 14px; color: var(--accent); font-family: var(--mono); }
.task-row > .el-icon { color: var(--text-muted); }
.notice-row { display: flex; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--border-soft); }
.notice-row:last-child { border-bottom: 0; }
.notice-bullet { width: 6px; height: 6px; margin-top: 6px; border-radius: 50%; background: var(--accent); flex: 0 0 6px; }
.notice-bullet.important { background: var(--danger); box-shadow: 0 0 0 4px rgba(224,95,132,0.12); }
.notice-row b { display: block; font-size: 11px; font-weight: 600; color: var(--text); }
.notice-row small { display: block; margin-top: 4px; font-size: 9px; color: var(--text-muted); font-family: var(--mono); }

@media (max-width: 1380px) {
  .stat-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .hero-stage { grid-template-columns: 1.4fr 180px; }
  .stage-side { grid-column: span 2; flex-direction: row; }
  .side-cell { flex: 1; }
  .panel-trend, .panel-donut { grid-column: span 12; }
  .panel-rank, .panel-region, .panel-monthly { grid-column: span 6; }
  .panel-rank { grid-column: span 12; }
}
@media (max-width: 960px) {
  .bottom-grid { grid-template-columns: 1fr; }
  .radar-layout { grid-template-columns: 1fr; }
  .hero-stage { grid-template-columns: 1fr; }
  .stage-side { grid-column: span 1; }
}
@media (max-width: 680px) {
  .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .panel-rank, .panel-region, .panel-monthly { grid-column: span 12; }
  .stage-side { flex-direction: column; }
  .stage-figure { flex-direction: column; align-items: flex-start; gap: 8px; }
  .stage-figure > b { letter-spacing: -2px; }
}
</style>

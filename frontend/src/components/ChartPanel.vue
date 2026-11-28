<template>
  <div class="chart-panel" :style="{ height: `${height}px` }">
    <!-- 图表容器独立：ECharts 独占此节点，Vue 不在其中挂载/卸载任何子节点 -->
    <div ref="el" class="chart-canvas"></div>
    <div v-if="loading" class="chart-loading">
      <span></span><span></span><span></span>
    </div>
    <div v-else-if="!hasData" class="chart-empty">
      <el-icon><DataAnalysis /></el-icon>
      <span>暂无可视化数据</span>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { toRaw } from 'vue'

// 将响应式 option 深度转换为普通对象，避免 Vue Proxy 污染 ECharts 内部对象
function plain(value) {
  const v = toRaw(value)
  if (v === null || typeof v !== 'object') return v
  if (Array.isArray(v)) return v.map(plain)
  // ECharts 的渐变/图形实例等类对象原样返回，不能递归拆解
  if (v.constructor && v.constructor !== Object && v.constructor !== Array) return v
  const out = {}
  Object.keys(v).forEach(key => { out[key] = plain(v[key]) })
  return out
}

export default {
  name: 'ChartPanel',
  props: {
    option: { type: Object, required: true },
    height: { type: Number, default: 240 },
    loading: { type: Boolean, default: false }
  },
  data() {
    return {
      instance: null,
      resizeHandler: null,
      observer: null,
      themeHandler: null
    }
  },
  computed: {
    hasData() {
      const series = this.option?.series
      if (!series) return true
      if (Array.isArray(series)) {
        return series.some(item => Array.isArray(item.data) ? item.data.length > 0 : Boolean(item.data))
      }
      return Boolean(series)
    }
  },
  mounted() {
    // 在下一个渲染周期初始化，确保容器已完成布局
    this.$nextTick(this.initChart)
    this.resizeHandler = () => {
      if (this.instance && this.$refs.el && this.$refs.el.clientWidth > 0) this.instance.resize()
    }
    window.addEventListener('resize', this.resizeHandler)
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(this.resizeHandler)
      if (this.$refs.el) this.observer.observe(this.$refs.el)
    }
    this.themeHandler = () => this.$nextTick(this.resizeHandler)
    window.addEventListener('theme-change', this.themeHandler)
  },
  watch: {
    option: {
      deep: true,
      handler(value) {
        if (!value) return
        if (!this.instance) {
          this.$nextTick(this.initChart)
          return
        }
        // 只替换 series，保留坐标轴等组件，避免 notMerge 造成的坐标系竞态
        this.instance.setOption(plain(value), { replaceMerge: ['series'] })
      }
    },
    height() {
      this.$nextTick(this.resizeHandler)
    }
  },
  methods: {
    initChart() {
      if (this.instance || !this.$refs.el) return
      this.instance = echarts.init(this.$refs.el, null, { renderer: 'canvas' })
      this.instance.setOption(plain(this.option || {}))
    }
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.resizeHandler)
    window.removeEventListener('theme-change', this.themeHandler)
    if (this.observer) this.observer.disconnect()
    if (this.instance) this.instance.dispose()
    this.instance = null
  }
}
</script>

<template>
  <div class="stat-tile" :style="{ '--tile-accent': color, '--tile-tint': tint }">
    <div class="stat-tile-top">
      <span class="stat-tile-label">{{ label }}</span>
      <span class="stat-tile-icon"><el-icon><component :is="icon" /></el-icon></span>
    </div>
    <div class="stat-tile-value">{{ value }}</div>
    <div v-if="spark.length" class="stat-spark">
      <svg viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.28" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        <polygon :points="areaPoints" :fill="`url(#${gradientId})`" />
        <polyline :points="linePoints" fill="none" stroke="currentColor" stroke-width="2.2"
                  stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      </svg>
    </div>
    <div class="stat-tile-foot">
      <span>{{ hint }}</span>
      <b v-if="change" :class="down ? 'is-down' : 'is-up'">{{ change }} <i>{{ down ? '↓' : '↑' }}</i></b>
    </div>
  </div>
</template>

<script>
let seed = 0

export default {
  name: 'StatTile',
  props: {
    label: { type: String, required: true },
    value: { type: [String, Number], required: true },
    change: { type: String, default: '' },
    hint: { type: String, default: '较上一周期' },
    icon: { type: String, default: 'DataAnalysis' },
    color: { type: String, default: '#5b9dff' },
    tint: { type: String, default: 'rgba(91,157,255,0.14)' },
    down: { type: Boolean, default: false },
    spark: { type: Array, default: () => [] }
  },
  data() {
    seed += 1
    return { gradientId: `spark-${seed}` }
  },
  computed: {
    linePoints() {
      const values = this.spark.map(Number)
      if (values.length < 2) return ''
      const min = Math.min(...values)
      const max = Math.max(...values)
      const range = max - min || 1
      return values.map((value, index) => {
        const x = (index / (values.length - 1)) * 120
        const y = 28 - ((value - min) / range) * 22
        return `${x.toFixed(1)},${y.toFixed(1)}`
      }).join(' ')
    },
    areaPoints() {
      if (!this.linePoints) return ''
      return `0,32 ${this.linePoints} 120,32`
    }
  }
}
</script>

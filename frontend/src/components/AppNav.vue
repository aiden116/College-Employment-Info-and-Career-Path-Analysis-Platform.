<template>
  <nav class="app-nav" :class="direction">
    <router-link
      v-for="item in items"
      :key="item.path"
      :to="item.path"
      class="nav-link"
      :class="{ 'is-active': isActive(item.path) }"
      :title="item.label"
    >
      <el-icon><component :is="item.icon" /></el-icon>
      <span class="nav-text">{{ item.label }}</span>
      <span v-if="item.badge && pendingCount" class="nav-badge">{{ pendingCount > 99 ? '99+' : pendingCount }}</span>
    </router-link>
  </nav>
</template>

<script>
export default {
  name: 'AppNav',
  props: {
    direction: { type: String, default: 'horizontal' },
    pendingCount: { type: Number, default: 0 }
  },
  data() {
    return {
      items: [
        { path: '/', label: '数据驾驶舱', icon: 'Odometer' },
        { path: '/students', label: '学生档案', icon: 'User' },
        { path: '/destinations', label: '就业去向', icon: 'Briefcase' },
        { path: '/analysis', label: '统计分析', icon: 'TrendCharts' },
        { path: '/colleges', label: '学院与专业', icon: 'School' },
        { path: '/audit', label: '审核中心', icon: 'Finished', badge: true },
        { path: '/users', label: '用户权限', icon: 'UserFilled' },
        { path: '/notices', label: '通知公告', icon: 'Bell' },
        { path: '/settings', label: '系统设置', icon: 'Setting' }
      ]
    }
  },
  methods: {
    isActive(path) {
      if (path === '/') return this.$route.path === '/'
      return this.$route.path.startsWith(path)
    }
  }
}
</script>

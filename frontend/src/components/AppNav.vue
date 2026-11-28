<template>
  <el-menu
    :default-active="$route.path"
    router
    class="side-menu"
    :collapse="collapsed"
    :collapse-transition="false"
  >
    <div class="nav-label" :class="{ 'is-hidden': collapsed }">工作空间</div>
    <el-menu-item index="/">
      <el-icon><Odometer /></el-icon>
      <template #title>数据驾驶舱</template>
    </el-menu-item>
    <el-menu-item index="/students">
      <el-icon><User /></el-icon>
      <template #title>学生档案</template>
    </el-menu-item>
    <el-menu-item index="/destinations">
      <el-icon><Briefcase /></el-icon>
      <template #title>就业去向</template>
    </el-menu-item>
    <el-menu-item index="/analysis">
      <el-icon><TrendCharts /></el-icon>
      <template #title>统计分析</template>
    </el-menu-item>

    <div class="nav-label secondary" :class="{ 'is-hidden': collapsed }">组织与治理</div>
    <el-menu-item index="/colleges">
      <el-icon><School /></el-icon>
      <template #title>学院与专业</template>
    </el-menu-item>
    <el-menu-item index="/audit">
      <el-icon><Finished /></el-icon>
      <template #title>
        <span class="nav-title">审核中心</span>
        <span v-if="pendingCount" class="nav-badge">{{ pendingCount }}</span>
      </template>
    </el-menu-item>
    <el-menu-item index="/users">
      <el-icon><UserFilled /></el-icon>
      <template #title>用户权限</template>
    </el-menu-item>
    <el-menu-item index="/notices">
      <el-icon><Bell /></el-icon>
      <template #title>通知公告</template>
    </el-menu-item>
    <el-menu-item index="/settings">
      <el-icon><Setting /></el-icon>
      <template #title>系统设置</template>
    </el-menu-item>
  </el-menu>
</template>

<script>
export default {
  name: 'AppNav',
  props: {
    collapsed: { type: Boolean, default: false },
    pendingCount: { type: Number, default: 0 }
  }
}
</script>

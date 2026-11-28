<template>
  <router-view v-if="$route.path === '/login'" />

  <div v-else class="app-shell">
    <aside class="sidebar" :class="{ collapsed }">
      <div class="brand">
        <div class="brand-mark"><el-icon><DataAnalysis /></el-icon></div>
        <div v-show="!collapsed" class="brand-text">
          <b>高校就业分析平台</b>
          <small>EMPLOYMENT ANALYTICS</small>
        </div>
      </div>

      <AppNav :collapsed="collapsed" :pending-count="pendingCount" />

      <div v-show="!collapsed" class="sidebar-bottom">
        <div class="network-art"><i></i><i></i><i></i><i></i><span></span></div>
        <p>数据驱动就业<br />让每一份努力都有方向</p>
        <small>UNIVERSITY · DATA · FUTURE</small>
      </div>

      <button class="collapse-btn" type="button" @click="collapsed = !collapsed">
        <el-icon><component :is="collapsed ? 'Right' : 'Left'" /></el-icon>
      </button>
    </aside>

    <main class="main-shell" :class="{ 'sidebar-collapsed': collapsed }">
      <header class="topbar">
        <div class="topbar-left">
          <button class="mobile-menu" type="button" @click="drawerVisible = true">
            <el-icon><Menu /></el-icon>
          </button>
          <div class="crumb">
            <span>高校就业信息与去向分析平台</span>
            <el-icon><ArrowRight /></el-icon>
            <b>{{ pageTitle }}</b>
          </div>
        </div>

        <div class="top-actions">
          <el-button
            v-if="demo"
            class="demo-chip"
            size="small"
            round
            @click="resetDemo"
          >
            演示模式 · 点击重置
          </el-button>

          <el-input
            v-model="searchText"
            class="global-search"
            placeholder="搜索学生、学院、专业…"
            :prefix-icon="Search"
            clearable
            @keyup.enter="goSearch"
          >
            <template #append>
              <el-button :icon="Search" @click="goSearch" />
            </template>
          </el-input>

          <el-button class="icon-action" text circle :title="theme.mode === 'dark' ? '切换浅色' : '切换深色'" @click="toggleTheme">
            <el-icon><component :is="theme.mode === 'dark' ? 'Sunny' : 'Moon'" /></el-icon>
          </el-button>

          <el-popover placement="bottom-end" :width="320" trigger="click">
            <template #reference>
              <el-button class="icon-action notification-btn" text circle>
                <el-icon><Bell /></el-icon>
                <i v-if="notices.length" class="notify-dot"></i>
              </el-button>
            </template>
            <div class="notice-popover">
              <div class="popover-head">
                <b>通知公告</b>
                <el-button link type="primary" @click="$router.push('/notices')">查看全部</el-button>
              </div>
              <div v-for="notice in notices.slice(0, 4)" :key="notice.id" class="popover-notice">
                <span class="notice-level" :class="notice.level === '重要' ? 'is-important' : ''">{{ notice.level }}</span>
                <div>
                  <b>{{ notice.title }}</b>
                  <small>{{ String(notice.publishedAt || '').slice(0, 16) }}</small>
                </div>
              </div>
              <div v-if="!notices.length" class="popover-empty">暂无公告</div>
            </div>
          </el-popover>

          <el-dropdown trigger="click" @command="handleUserCommand">
            <div class="user-chip">
              <el-avatar :size="34">{{ (user.name || '管').slice(0, 1) }}</el-avatar>
              <div>
                <b>{{ user.name || '系统管理员' }}</b>
                <small>{{ user.role || '超级管理员' }}</small>
              </div>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="settings">系统设置</el-dropdown-item>
                <el-dropdown-item command="notices">通知公告</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <section class="page-content"><router-view /></section>

      <footer class="footer">
        <span>© 2026 高校学生就业信息与去向分析平台</span>
        <span>数据 · 监测 · 分析 · 服务</span>
      </footer>
    </main>

    <el-drawer v-model="drawerVisible" direction="ltr" size="260px" :with-header="false" class="mobile-drawer">
      <div class="brand drawer-brand">
        <div class="brand-mark"><el-icon><DataAnalysis /></el-icon></div>
        <div class="brand-text">
          <b>高校就业分析平台</b>
          <small>EMPLOYMENT ANALYTICS</small>
        </div>
      </div>
      <AppNav :pending-count="pendingCount" @click="drawerVisible = false" />
    </el-drawer>
  </div>
</template>

<script>
import api, { isDemoMode, disableDemoMode } from './api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import AppNav from './components/AppNav.vue'
import { theme, toggleTheme } from './theme'

const TITLES = {
  '/': '就业运行总览',
  '/students': '学生档案管理',
  '/destinations': '就业去向管理',
  '/analysis': '多维统计分析',
  '/colleges': '学院与专业',
  '/audit': '审核中心',
  '/users': '用户与权限',
  '/notices': '通知公告',
  '/settings': '系统设置'
}

export default {
  name: 'App',
  components: { AppNav },
  data() {
    return {
      Search,
      theme,
      collapsed: false,
      drawerVisible: false,
      searchText: '',
      notices: [],
      pendingCount: 0,
      demo: isDemoMode(),
      user: JSON.parse(localStorage.getItem('employment-user') || '{}')
    }
  },
  computed: {
    pageTitle() {
      return TITLES[this.$route.path] || '工作台'
    }
  },
  watch: {
    '$route.path'() {
      this.drawerVisible = false
      this.loadMeta()
      this.user = JSON.parse(localStorage.getItem('employment-user') || '{}')
    }
  },
  mounted() {
    this.loadMeta()
  },
  methods: {
    toggleTheme,
    async loadMeta() {
      if (!localStorage.getItem('employment-token')) return
      try {
        const [overview, notices] = await Promise.all([
          api.get('/statistics/overview'),
          api.get('/notices')
        ])
        this.pendingCount = Number(overview.data?.pendingAuditCount || 0)
        this.notices = Array.isArray(notices.data) ? notices.data : []
      } catch (error) {
        this.pendingCount = 0
      }
    },
    goSearch() {
      const query = this.searchText.trim()
      this.$router.push({ path: '/students', query: query ? { q: query } : {} })
    },
    handleUserCommand(command) {
      if (command === 'logout') this.logout()
      else if (command === 'settings') this.$router.push('/settings')
      else if (command === 'notices') this.$router.push('/notices')
    },
    async logout() {
      try {
        await api.post('/auth/logout')
      } catch (error) {
        // 退出时即使接口失败也清理本地状态
      }
      localStorage.removeItem('employment-token')
      localStorage.removeItem('employment-user')
      this.$router.push('/login')
    },
    async resetDemo() {
      try {
        await ElMessageBox.confirm(
          '将清空本地演示数据并恢复到初始状态，确认继续吗？',
          '重置演示数据',
          { type: 'warning' }
        )
        await api.post('/mock/reset')
        disableDemoMode()
        ElMessage.success('演示数据已重置，正在重新连接服务…')
        window.location.reload()
      } catch (error) {
        if (error !== 'cancel' && error !== 'close') ElMessage.error('重置失败，请稍后重试')
      }
    }
  }
}
</script>

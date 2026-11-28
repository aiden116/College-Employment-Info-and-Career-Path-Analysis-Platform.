<template>
  <div class="login-page">
    <section class="login-visual">
      <div class="login-orbit orbit-a"></div>
      <div class="login-orbit orbit-b"></div>
      <div class="login-glow"></div>

      <div class="login-brand">
        <div class="brand-mark"><el-icon><DataAnalysis /></el-icon></div>
        <div>
          <b>高校就业分析平台</b>
          <small>UNIVERSITY EMPLOYMENT ANALYTICS</small>
        </div>
      </div>

      <div class="login-copy">
        <div class="eyebrow">DATA · INSIGHT · FUTURE</div>
        <h1>让数据看见<br />每一份成长与未来。</h1>
        <p>整合学生档案、毕业去向与就业趋势，<br />为高校就业服务提供清晰、可靠的数据支持。</p>
      </div>

      <div class="login-metrics">
        <div class="metric">
          <span class="metric-value">42</span>
          <span class="metric-label">毕业生档案</span>
          <i style="width: 78%"></i>
        </div>
        <div class="metric">
          <span class="metric-value">40</span>
          <span class="metric-label">去向记录</span>
          <i style="width: 92%"></i>
        </div>
        <div class="metric">
          <span class="metric-value">8</span>
          <span class="metric-label">覆盖学院</span>
          <i style="width: 62%"></i>
        </div>
      </div>

      <div class="login-visual-foot">高校学生就业信息与去向分析平台 · 统一管理入口</div>
    </section>

    <section class="login-form-wrap">
      <div class="login-form">
        <div class="login-kicker">
          <span class="pulse-dot"></span>
          SECURE ACCESS
          <el-tag v-if="demo" size="small" type="warning" effect="dark" round>演示数据模式</el-tag>
        </div>
        <h2>欢迎回来</h2>
        <p>登录平台，查看最新就业运行数据与分析结果</p>

        <el-alert
          v-if="error"
          :title="error"
          type="error"
          show-icon
          :closable="false"
          class="login-alert"
        />

        <el-form class="login-fields" @submit.prevent="login">
          <label class="login-label">管理员账号</label>
          <el-input
            v-model="form.username"
            placeholder="请输入登录账号"
            :prefix-icon="User"
            size="large"
            autocomplete="username"
          />
          <label class="login-label">登录密码</label>
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入登录密码"
            :prefix-icon="Lock"
            size="large"
            autocomplete="current-password"
            @keyup.enter="login"
          />

          <div class="login-options">
            <el-checkbox v-model="remember">记住账号</el-checkbox>
            <span>忘记密码请联系系统管理员</span>
          </div>

          <el-button
            class="login-submit"
            type="primary"
            size="large"
            :loading="loading"
            @click="login"
          >
            登录系统
            <el-icon class="el-icon--right"><Right /></el-icon>
          </el-button>
        </el-form>

        <div class="demo-accounts">
          <span>快速填入演示账号</span>
          <div>
            <button type="button" @click="fill('admin', 'admin123')">管理员</button>
            <button type="button" @click="fill('teacher', '123456')">指导教师</button>
            <button type="button" @click="fill('college', '123456')">学院管理员</button>
          </div>
        </div>
        <div class="login-note">默认管理员：admin / admin123 · 首次启动由后端自动初始化账号</div>
      </div>
    </section>
  </div>
</template>

<script>
import api, { isDemoMode } from '../api'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'

export default {
  name: 'Login',
  data() {
    const remembered = localStorage.getItem('employment-remember-user') || ''
    return {
      form: {
        username: remembered || 'admin',
        password: ''
      },
      remember: Boolean(remembered),
      loading: false,
      error: '',
      demo: isDemoMode(),
      User,
      Lock
    }
  },
  methods: {
    fill(username, password) {
      this.form.username = username
      this.form.password = password
      this.error = ''
    },
    async login() {
      if (!this.form.username || !this.form.password) {
        this.error = '请输入账号和密码'
        return
      }
      this.loading = true
      this.error = ''
      try {
        const { data } = await api.post('/auth/login', this.form)
        localStorage.setItem('employment-token', data.token)
        localStorage.setItem('employment-user', JSON.stringify(data.user || {}))
        if (this.remember) localStorage.setItem('employment-remember-user', this.form.username)
        else localStorage.removeItem('employment-remember-user')
        ElMessage.success(`欢迎回来，${data.user?.name || '管理员'}`)
        this.$router.push(this.$route.query.redirect || '/')
      } catch (error) {
        this.error = error.response?.data?.message || '登录失败，请确认后端服务已启动'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.login-alert {
  margin-bottom: 18px;
}
.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: -2px 0 20px;
  font-size: 11px;
  color: var(--text-muted);
}
.login-options span {
  opacity: 0.8;
}
</style>

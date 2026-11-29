<template>
  <div class="settings-page">
    <PageHeader
      eyebrow="SYSTEM CONFIGURATION"
      title="系统设置"
      subtitle="配置平台基础参数、审核策略与本地演示数据"
    >
      <el-button :icon="Refresh" :loading="loading" @click="load">刷新配置</el-button>
      <el-button type="primary" :icon="Check" :loading="saving" @click="save">保存设置</el-button>
    </PageHeader>

    <div class="settings-grid">
      <section class="panel main-settings">
        <div class="panel-head">
          <div><span class="panel-kicker">GENERAL</span><h3>基础配置</h3><p>平台名称、统计年份与毕业去向类别</p></div>
          <el-tag effect="plain" round>CONFIG</el-tag>
        </div>

        <div class="setting-row">
          <div><b>平台名称</b><small>显示在浏览器标题与登录页</small></div>
          <el-input v-model="form.siteName" placeholder="请输入平台名称" />
        </div>
        <div class="setting-row">
          <div><b>当前毕业年份</b><small>驾驶舱默认加载的统计届别</small></div>
          <el-select v-model="form.currentGraduationYear" style="width: 180px">
            <el-option v-for="year in [2026, 2025, 2024]" :key="year" :label="`${year} 届`" :value="String(year)" />
          </el-select>
        </div>
        <div class="setting-row align-top">
          <div><b>毕业去向类别</b><small>使用英文逗号分隔，用于表单选项与统计分组</small></div>
          <el-input v-model="form.destinationTypes" type="textarea" :rows="3" />
        </div>

        <div class="section-divider"></div>
        <div class="panel-head">
          <div><span class="panel-kicker">POLICY</span><h3>审核与数据策略</h3><p>控制就业信息审核流程与备份策略</p></div>
          <el-tag effect="plain" round>RULES</el-tag>
        </div>
        <div class="setting-row">
          <div><b>审核策略</b><small>就业信息审核流程说明</small></div>
          <el-input v-model="form.auditPolicy" />
        </div>
        <div class="setting-row">
          <div><b>自动审核</b><small>开启后简单信息可由系统自动通过</small></div>
          <el-switch v-model="autoApprove" active-text="开启" inactive-text="关闭" />
        </div>
        <div class="setting-row">
          <div><b>备份策略</b><small>数据备份说明，实际备份由数据库维护</small></div>
          <el-input v-model="form.backupNotice" />
        </div>
      </section>

      <aside class="settings-side">
        <section class="panel info-panel">
          <div class="panel-head"><div><span class="panel-kicker">STATUS</span><h3>平台状态</h3><p>当前运行模式概览</p></div></div>
          <div class="info-row"><span>运行模式</span><b :class="demo ? 'warn' : 'ok'">{{ demo ? '演示数据模式' : '后端服务模式' }}</b></div>
          <div class="info-row"><span>当前主题</span><b>{{ theme.mode === 'dark' ? '深色' : '浅色' }}</b></div>
          <div class="info-row"><span>数据版本</span><b>v1.0</b></div>
          <div class="info-row"><span>技术栈</span><b>Spring Boot · Vue 3</b></div>
          <el-button class="side-btn" :icon="Sunny" @click="toggleTheme">切换界面主题</el-button>
        </section>

        <section class="panel">
          <div class="panel-head"><div><span class="panel-kicker">BACKUP</span><h3>数据备份</h3><p>导出当前可访问的业务数据</p></div></div>
          <p class="side-desc">将学生、去向、学院、用户、公告与配置导出为 JSON 文件，便于本地留存。</p>
          <el-button class="side-btn" :icon="Download" :loading="exporting" @click="exportBackup">导出数据快照</el-button>
        </section>

        <section class="panel danger-panel">
          <div class="panel-head"><div><span class="panel-kicker">DEMO DATA</span><h3>演示数据管理</h3><p>仅影响当前浏览器本地数据</p></div></div>
          <p class="side-desc">重置后所有本地新增、编辑与审核记录将恢复为初始演示数据。</p>
          <el-button class="side-btn" type="danger" plain :icon="RefreshLeft" @click="resetDemo">重置演示数据</el-button>
        </section>
      </aside>
    </div>
  </div>
</template>

<script>
import api, { isDemoMode, disableDemoMode } from '../api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Check, Download, Sunny, RefreshLeft } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import { theme, toggleTheme } from '../theme'
import { downloadJson } from '../utils/file'

export default {
  name: 'SettingsView',
  components: { PageHeader, Refresh, Check, Download, Sunny, RefreshLeft },
  data() {
    return {
      theme,
      loading: false,
      saving: false,
      exporting: false,
      demo: isDemoMode(),
      settings: [],
      autoApprove: false,
      form: {
        siteName: '',
        currentGraduationYear: '2026',
        destinationTypes: '',
        auditPolicy: '',
        backupNotice: ''
      }
    }
  },
  mounted() {
    this.load()
  },
  methods: {
    toggleTheme,
    async load() {
      this.loading = true
      try {
        const { data } = await api.get('/settings')
        this.settings = data || []
        const map = Object.fromEntries(this.settings.map(item => [item.key, item.value]))
        this.form = {
          siteName: map.siteName || '',
          currentGraduationYear: String(map.currentGraduationYear || '2026'),
          destinationTypes: map.destinationTypes || '',
          auditPolicy: map.auditPolicy || '',
          backupNotice: map.backupNotice || ''
        }
        this.autoApprove = String(map.autoApprove).toLowerCase() === 'true'
      } catch (error) {
        ElMessage.error('配置加载失败')
      } finally {
        this.loading = false
      }
    },
    async save() {
      this.saving = true
      try {
        const payload = [
          { key: 'siteName', value: this.form.siteName, description: '平台名称' },
          { key: 'currentGraduationYear', value: this.form.currentGraduationYear, description: '当前统计毕业年份' },
          { key: 'destinationTypes', value: this.form.destinationTypes, description: '毕业去向类别配置' },
          { key: 'auditPolicy', value: this.form.auditPolicy, description: '就业信息审核策略' },
          { key: 'autoApprove', value: String(this.autoApprove), description: '是否开启简单信息自动审核' },
          { key: 'backupNotice', value: this.form.backupNotice, description: '数据备份策略说明' }
        ]
        await api.put('/settings', payload)
        ElMessage.success('设置已保存')
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '保存失败')
      } finally {
        this.saving = false
      }
    },
    async exportBackup() {
      this.exporting = true
      try {
        const endpoints = ['/students', '/destinations', '/colleges', '/users', '/notices', '/settings']
        const results = await Promise.all(endpoints.map(endpoint => api.get(endpoint)))
        const payload = {
          exportedAt: new Date().toISOString(),
          data: Object.fromEntries(endpoints.map((endpoint, index) => [endpoint.slice(1), results[index].data]))
        }
        downloadJson(`就业平台数据快照_${new Date().toISOString().slice(0, 10)}.json`, payload)
        ElMessage.success('数据快照已导出')
      } catch (error) {
        ElMessage.error('导出失败，请确认服务连接')
      } finally {
        this.exporting = false
      }
    },
    async resetDemo() {
      try {
        await ElMessageBox.confirm('将清空本地演示数据并恢复初始状态，确认继续？', '重置演示数据', { type: 'warning' })
        await api.post('/mock/reset')
        disableDemoMode()
        ElMessage.success('演示数据已重置，正在重新加载…')
        window.location.reload()
      } catch (error) {
        if (error !== 'cancel' && error !== 'close') ElMessage.error('重置失败')
      }
    }
  }
}
</script>

<style scoped>
.settings-page { display: flex; flex-direction: column; gap: 18px; }
.settings-grid { display: grid; grid-template-columns: 1.5fr 0.75fr; gap: 16px; align-items: start; }
.panel { position: relative; border: 1px solid var(--border); border-radius: var(--radius-lg); background: var(--panel); box-shadow: var(--shadow); padding: 20px; backdrop-filter: blur(12px); transition: var(--transition); }
.panel:hover { border-color: rgba(var(--accent-rgb), 0.28); }
.panel-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
.panel-head h3 { margin: 0; font-size: 15px; color: var(--text-strong); font-weight: 700; }
.panel-head p { margin: 5px 0 0; font-size: 10px; color: var(--text-muted); }
.setting-row { display: grid; grid-template-columns: 1fr 1.1fr; align-items: center; gap: 20px; padding: 14px 0; border-bottom: 1px solid var(--border-soft); }
.setting-row:last-child { border-bottom: 0; }
.setting-row.align-top { align-items: start; }
.setting-row b { display: block; font-size: 12px; color: var(--text-strong); }
.setting-row small { display: block; margin-top: 4px; font-size: 10px; color: var(--text-muted); }
.section-divider { height: 1px; background: var(--border); margin: 12px 0 22px; }
.settings-side { display: flex; flex-direction: column; gap: 16px; }
.info-row { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border-soft); font-size: 11px; }
.info-row span { color: var(--text-muted); }
.info-row b { color: var(--text-strong); font-weight: 600; }
.info-row b.warn { color: var(--warning); }
.info-row b.ok { color: var(--success); }
.side-desc { margin: 0 0 14px; font-size: 11px; line-height: 1.7; color: var(--text-muted); }
.side-btn { width: 100%; }
.danger-panel { border-color: color-mix(in srgb, var(--danger) 30%, var(--border)); }
@media (max-width: 1000px) { .settings-grid { grid-template-columns: 1fr; } }
@media (max-width: 680px) { .setting-row { grid-template-columns: 1fr; gap: 8px; } }
</style>

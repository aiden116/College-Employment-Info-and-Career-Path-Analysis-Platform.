<template>
  <div class="data-page">
    <PageHeader :title="title" :subtitle="description" :eyebrow="eyebrow">
      <el-button :icon="Refresh" :loading="loading" @click="load">刷新</el-button>
      <el-button v-if="canExport" :icon="Download" @click="exportRows">导出 CSV</el-button>
      <el-upload
        v-if="kind === 'students'"
        class="import-upload"
        :auto-upload="false"
        :show-file-list="false"
        accept=".csv"
        :on-change="handleImport"
      >
        <el-button :icon="Upload">导入 CSV</el-button>
      </el-upload>
      <el-button v-if="canCreate" type="primary" :icon="Plus" @click="openCreate">新增{{ createLabel }}</el-button>
    </PageHeader>

    <section v-if="kind === 'audit'" class="audit-summary">
      <div class="audit-card panel">
        <span>待审核去向</span>
        <b>{{ auditOverview.pendingAuditCount || rows.length }}</b>
        <i class="accent"></i>
      </div>
      <div class="audit-card panel">
        <span>审核驳回记录</span>
        <b>{{ auditOverview.rejectedCount || 0 }}</b>
        <i class="danger"></i>
      </div>
      <div class="audit-card panel">
        <span>已审核通过</span>
        <b>{{ auditOverview.approvedDestinationCount || 0 }}</b>
        <i class="success"></i>
      </div>
      <div class="audit-card panel">
        <span>待落实学生</span>
        <b>{{ auditOverview.pendingCount || 0 }}</b>
        <i class="warning"></i>
      </div>
    </section>

    <section class="panel table-panel">
      <div class="filter-bar">
        <div class="filter-left">
          <el-input
            v-model="keyword"
            class="search-input"
            :placeholder="searchPlaceholder"
            clearable
            :prefix-icon="Search"
            @keyup.enter="load"
            @clear="load"
          />
          <el-select v-if="kind === 'students' || kind === 'destinations' || kind === 'colleges'" v-model="yearFilter" class="filter-select" clearable placeholder="毕业年份" @change="load">
            <el-option v-for="item in yearOptions" :key="item" :label="`${item}届`" :value="item" />
          </el-select>
          <el-select v-if="kind === 'students' || kind === 'destinations'" v-model="collegeFilter" class="filter-select wide" clearable filterable placeholder="学院" @change="load">
            <el-option v-for="item in collegeOptions" :key="item" :label="item" :value="item" />
          </el-select>
          <el-select v-if="kind === 'destinations'" v-model="typeFilter" class="filter-select" clearable placeholder="去向类型" @change="load">
            <el-option v-for="item in typeOptions" :key="item" :label="item" :value="item" />
          </el-select>
          <el-select v-if="kind === 'destinations'" v-model="statusFilter" class="filter-select" clearable placeholder="审核状态" @change="load">
            <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
          </el-select>
          <el-select v-if="kind === 'audit'" v-model="auditStatus" class="filter-select" @change="load">
            <el-option label="待审核" value="待审核" />
            <el-option label="审核通过" value="审核通过" />
            <el-option label="审核驳回" value="审核驳回" />
          </el-select>
          <el-button :icon="Search" @click="load">查询</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </div>
        <el-tag effect="plain" round>{{ filteredRows.length }} 条记录</el-tag>
      </div>

      <el-table
        :data="pagedRows"
        v-loading="loading"
        stripe
        style="width: 100%"
        empty-text="暂无数据，调整筛选条件或新增记录"
        row-key="id"
        @selection-change="onSelectionChange"
      >
        <el-table-column v-if="kind === 'audit'" type="selection" width="46" reserve-selection />

        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          :min-width="col.width || 120"
          show-overflow-tooltip
          :sortable="col.sortable || false"
        >
          <template #default="scope" v-if="col.prop === 'status'">
            <el-tag :type="statusType(scope.row.status)" effect="light" size="small">{{ scope.row.status }}</el-tag>
          </template>
          <template #default="scope" v-else-if="col.prop === 'destinationType'">
            <span class="type-pill">{{ scope.row.destinationType }}</span>
          </template>
          <template #default="scope" v-else-if="col.prop === 'name' && kind === 'students'">
            <div class="name-cell">
              <el-avatar :size="26">{{ (scope.row.name || '学').slice(0, 1) }}</el-avatar>
              <div><b>{{ scope.row.name }}</b><small>{{ scope.row.studentNo }}</small></div>
            </div>
          </template>
          <template #default="scope" v-else-if="col.prop === 'studentName'">
            <div class="name-cell">
              <el-avatar :size="26">{{ (scope.row.studentName || '学').slice(0, 1) }}</el-avatar>
              <div><b>{{ scope.row.studentName }}</b><small>{{ scope.row.studentNo }}</small></div>
            </div>
          </template>
        </el-table-column>

        <el-table-column v-if="kind === 'audit'" label="审核备注" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            <span class="muted-cell">{{ scope.row.auditRemark || '—' }}</span>
          </template>
        </el-table-column>

        <el-table-column v-if="kind !== 'audit'" label="操作" :width="kind === 'users' ? 190 : 150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="openEdit(scope.row)">编辑</el-button>
            <el-button v-if="kind === 'destinations' && scope.row.status === '待审核'" link type="success" @click="openAudit(scope.row)">审核</el-button>
            <el-button link type="danger" @click="remove(scope.row)">删除</el-button>
          </template>
        </el-table-column>
        <el-table-column v-else label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="success" @click="approve(scope.row)">通过</el-button>
            <el-button link type="danger" @click="openAudit(scope.row, '审核驳回')">驳回</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div v-if="kind === 'audit' && selectedRows.length" class="batch-bar">
          <span>已选 <b>{{ selectedRows.length }}</b> 条</span>
          <el-button size="small" type="success" :loading="saving" @click="batchApprove">批量通过</el-button>
          <el-button size="small" type="danger" @click="openAudit(null, '审核驳回', true)">批量驳回</el-button>
        </div>
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredRows.length"
          background
        />
      </div>
    </section>

    <el-dialog v-model="dialogVisible" :title="editing ? `编辑${createLabel}` : `新增${createLabel}`" width="680px" destroy-on-close class="form-dialog">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
        <el-row :gutter="16">
          <el-col v-for="field in formFields" :key="field.prop" :span="field.span || 12">
            <el-form-item :label="field.label" :prop="field.prop">
              <el-select
                v-if="field.type === 'select'"
                v-model="form[field.prop]"
                :placeholder="field.placeholder || '请选择'"
                clearable
                style="width: 100%"
              >
                <el-option v-for="option in field.options || []" :key="option.value" :label="option.label" :value="option.value" />
              </el-select>
              <el-input
                v-else-if="field.type === 'textarea'"
                v-model="form[field.prop]"
                type="textarea"
                :rows="3"
                :placeholder="field.placeholder || '请输入'"
              />
              <el-input-number
                v-else-if="field.type === 'number'"
                v-model="form[field.prop]"
                :min="field.min || 0"
                :max="field.max || 2100"
                style="width: 100%"
              />
              <el-date-picker
                v-else-if="field.type === 'date'"
                v-model="form[field.prop]"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 100%"
              />
              <el-input
                v-else
                v-model="form[field.prop]"
                :type="field.type === 'password' ? 'password' : 'text'"
                :placeholder="field.placeholder || '请输入'"
                :show-password="field.type === 'password'"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="auditDialogVisible" :title="auditDialogTitle" width="480px" destroy-on-close>
      <div v-if="auditTarget" class="audit-target">
        <b>{{ auditTarget.studentName }}</b>
        <span>{{ auditTarget.college }} · {{ auditTarget.destinationType }}</span>
        <span>{{ auditTarget.companyName || '—' }}</span>
      </div>
      <p v-else class="audit-hint">将对已选中的 {{ selectedRows.length }} 条记录执行审核操作。</p>
      <el-form label-width="90px">
        <el-form-item label="审核结果">
          <el-tag :type="statusType(pendingAuditStatus)" effect="light">{{ pendingAuditStatus }}</el-tag>
        </el-form-item>
        <el-form-item label="审核备注" :required="pendingAuditStatus === '审核驳回'">
          <el-input v-model="auditRemark" type="textarea" :rows="3" placeholder="请填写审核说明，驳回时必须填写原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button :type="pendingAuditStatus === '审核通过' ? 'success' : 'danger'" :loading="saving" @click="submitAudit">确认{{ pendingAuditStatus }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import api from '../api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Plus, Search, Download, Upload } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import { downloadCsv, csvToObjects } from '../utils/file'

const TYPE_OPTIONS = ['签约就业', '升学', '灵活就业', '自主创业', '待就业', '其他']
const STATUS_OPTIONS = ['待审核', '审核通过', '审核驳回']

export default {
  name: 'DataPage',
  components: { PageHeader },
  props: {
    kind: { type: String, required: true }
  },
  data() {
    return {
      Refresh, Plus, Search, Download, Upload,
      keyword: '',
      yearFilter: null,
      collegeFilter: '',
      typeFilter: '',
      statusFilter: '',
      auditStatus: '待审核',
      rows: [],
      studentCache: [],
      collegeOptions: [],
      loading: false,
      saving: false,
      page: 1,
      pageSize: 10,
      dialogVisible: false,
      editing: false,
      form: {},
      auditOverview: {},
      selectedRows: [],
      auditDialogVisible: false,
      auditTarget: null,
      pendingAuditStatus: '审核通过',
      auditRemark: '',
      isBatchAudit: false,
      yearOptions: [2026, 2025, 2024],
      typeOptions: TYPE_OPTIONS,
      statusOptions: STATUS_OPTIONS
    }
  },
  computed: {
    title() {
      return ({
        students: '学生档案管理',
        destinations: '就业去向管理',
        colleges: '学院与专业',
        audit: '就业去向审核中心',
        users: '用户与权限管理',
        notices: '通知公告管理'
      })[this.kind] || '数据管理'
    },
    description() {
      return ({
        students: '维护毕业生基础信息，支持搜索、导入导出与档案管理。',
        destinations: '统一管理毕业生就业、升学及其他毕业去向信息。',
        colleges: '维护学院组织信息与专业配置，查看学院落实率。',
        audit: '审核毕业生就业去向，支持单条与批量处理。',
        users: '管理平台账号、角色与启用状态。',
        notices: '发布与维护平台公告，及时同步重要信息。'
      })[this.kind] || '数据管理'
    },
    eyebrow() {
      return this.kind === 'audit' ? 'AUDIT WORKFLOW' : 'DATA MANAGEMENT'
    },
    createLabel() {
      return ({ students: '学生', destinations: '去向', colleges: '学院', users: '用户', notices: '公告' })[this.kind] || '记录'
    },
    canCreate() {
      return ['students', 'destinations', 'colleges', 'users', 'notices'].includes(this.kind)
    },
    canExport() {
      return this.kind !== 'audit'
    },
    searchPlaceholder() {
      return ({
        students: '搜索姓名、学号、学院或专业…',
        destinations: '搜索学生、单位、地区或岗位…',
        colleges: '搜索学院名称或代码…',
        audit: '搜索学生或就业单位…',
        users: '搜索账号、姓名或角色…',
        notices: '搜索公告标题…'
      })[this.kind] || '搜索…'
    },
    endpoint() {
      return ({ students: '/students', destinations: '/destinations', colleges: '/colleges', users: '/users', notices: '/notices' })[this.kind]
    },
    columns() {
      if (this.kind === 'students') {
        return [
          { prop: 'name', label: '学生', width: 170 },
          { prop: 'gender', label: '性别', width: 70 },
          { prop: 'college', label: '所属学院', width: 180 },
          { prop: 'major', label: '专业', width: 170 },
          { prop: 'className', label: '班级', width: 110 },
          { prop: 'graduationYear', label: '毕业年份', width: 100, sortable: true },
          { prop: 'phone', label: '联系电话', width: 130 }
        ]
      }
      if (this.kind === 'destinations' || this.kind === 'audit') {
        const base = [
          { prop: 'studentName', label: '学生', width: 160 },
          { prop: 'destinationType', label: '毕业去向', width: 120 },
          { prop: 'companyName', label: '单位 / 学校', width: 180 },
          { prop: 'industry', label: '所属行业', width: 120 },
          { prop: 'workRegion', label: '工作地区', width: 110 },
          { prop: 'positionName', label: '岗位', width: 130 },
          { prop: 'status', label: '审核状态', width: 110 },
          { prop: 'destinationDate', label: '落实日期', width: 120, sortable: true }
        ]
        return this.kind === 'audit' ? base : [{ prop: 'college', label: '学院', width: 170 }, ...base]
      }
      if (this.kind === 'colleges') {
        return [
          { prop: 'name', label: '学院名称', width: 190 },
          { prop: 'code', label: '学院代码', width: 100 },
          { prop: 'total', label: '毕业生', width: 100, sortable: true },
          { prop: 'settled', label: '已落实', width: 100, sortable: true },
          { prop: 'pending', label: '待落实', width: 100, sortable: true },
          { prop: 'rate', label: '落实率', width: 110, sortable: true },
          { prop: 'status', label: '状态', width: 100 }
        ]
      }
      if (this.kind === 'users') {
        return [
          { prop: 'username', label: '登录账号', width: 140 },
          { prop: 'name', label: '姓名', width: 130 },
          { prop: 'role', label: '角色', width: 150 },
          { prop: 'college', label: '所属学院', width: 180 },
          { prop: 'status', label: '状态', width: 100 },
          { prop: 'lastLoginAt', label: '最近登录', width: 170 }
        ]
      }
      return [
        { prop: 'title', label: '公告标题', width: 280 },
        { prop: 'level', label: '级别', width: 100 },
        { prop: 'content', label: '内容摘要', width: 360 },
        { prop: 'status', label: '状态', width: 100 },
        { prop: 'publishedAt', label: '发布时间', width: 170 }
      ]
    },
    filteredRows() {
      let rows = this.rows
      const q = this.keyword.trim().toLowerCase()
      if (q && ['users', 'notices', 'colleges'].includes(this.kind)) {
        rows = rows.filter(row => Object.values(row).some(value => String(value ?? '').toLowerCase().includes(q)))
      }
      return rows
    },
    pagedRows() {
      const start = (this.page - 1) * this.pageSize
      return this.filteredRows.slice(start, start + this.pageSize)
    },
    studentOptions() {
      const source = this.kind === 'destinations' ? this.studentCache : this.rows
      return source.map(student => ({
        value: student.id,
        label: `${student.studentNo} · ${student.name} · ${student.college}`
      }))
    },
    formFields() {
      if (this.kind === 'students') {
        return [
          { prop: 'studentNo', label: '学号', required: true },
          { prop: 'name', label: '姓名', required: true },
          { prop: 'gender', label: '性别', type: 'select', options: ['男', '女', '未填写'].map(value => ({ label: value, value })) },
          { prop: 'college', label: '所属学院', required: true },
          { prop: 'major', label: '专业', required: true },
          { prop: 'className', label: '班级' },
          { prop: 'graduationYear', label: '毕业年份', type: 'number', min: 2000, max: 2100 },
          { prop: 'phone', label: '联系电话' },
          { prop: 'email', label: '电子邮箱' }
        ]
      }
      if (this.kind === 'destinations') {
        return [
          { prop: 'studentId', label: '关联学生', type: 'select', required: true, options: this.studentOptions, span: 24 },
          { prop: 'destinationType', label: '毕业去向', type: 'select', required: true, options: TYPE_OPTIONS.map(value => ({ label: value, value })) },
          { prop: 'status', label: '审核状态', type: 'select', options: STATUS_OPTIONS.map(value => ({ label: value, value })) },
          { prop: 'companyName', label: '单位 / 学校' },
          { prop: 'positionName', label: '岗位名称' },
          { prop: 'industry', label: '所属行业' },
          { prop: 'workRegion', label: '工作地区' },
          { prop: 'destinationDate', label: '落实日期', type: 'date' },
          { prop: 'auditRemark', label: '审核备注', type: 'textarea', span: 24 }
        ]
      }
      if (this.kind === 'colleges') {
        return [
          { prop: 'name', label: '学院名称', required: true },
          { prop: 'code', label: '学院代码' },
          { prop: 'description', label: '专业设置', type: 'textarea', span: 24 },
          { prop: 'status', label: '状态', type: 'select', options: ['正常', '停用'].map(value => ({ label: value, value })) }
        ]
      }
      if (this.kind === 'users') {
        return [
          { prop: 'username', label: '登录账号', required: true },
          { prop: 'name', label: '姓名', required: true },
          { prop: 'role', label: '角色', type: 'select', options: ['超级管理员', '就业指导教师', '学院管理员'].map(value => ({ label: value, value })) },
          { prop: 'college', label: '所属学院', type: 'select', options: this.collegeOptions.map(value => ({ label: value, value })) },
          { prop: 'password', label: this.editing ? '重置密码' : '初始密码', type: 'password', required: !this.editing },
          { prop: 'status', label: '状态', type: 'select', options: ['启用', '停用'].map(value => ({ label: value, value })) }
        ]
      }
      return [
        { prop: 'title', label: '公告标题', required: true, span: 24 },
        { prop: 'level', label: '公告级别', type: 'select', options: ['重要', '普通', '提醒'].map(value => ({ label: value, value })) },
        { prop: 'status', label: '发布状态', type: 'select', options: ['已发布', '草稿'].map(value => ({ label: value, value })) },
        { prop: 'content', label: '公告内容', type: 'textarea', span: 24 }
      ]
    },
    rules() {
      const rules = {}
      this.formFields.forEach(field => {
        if (field.required) rules[field.prop] = [{ required: true, message: `请填写${field.label}`, trigger: 'blur' }]
      })
      return rules
    },
    auditDialogTitle() {
      return this.isBatchAudit ? `批量${this.pendingAuditStatus}` : `审核去向 · ${this.pendingAuditStatus}`
    }
  },
  watch: {
    kind() {
      this.resetFilters()
      this.load()
    },
    '$route.query.q': {
      immediate: true,
      handler(value) {
        if (value && this.kind === 'students') this.keyword = String(value)
      }
    }
  },
  mounted() {
    this.load()
    this.loadOptions()
  },
  methods: {
    async load() {
      this.loading = true
      this.page = 1
      try {
        if (this.kind === 'students') {
          const { data } = await api.get('/students', { params: { q: this.keyword, college: this.collegeFilter, year: this.yearFilter || undefined } })
          this.rows = data
        } else if (this.kind === 'destinations') {
          const { data } = await api.get('/destinations', { params: { q: this.keyword, college: this.collegeFilter, year: this.yearFilter || undefined, type: this.typeFilter || undefined, status: this.statusFilter || undefined } })
          this.rows = data
        } else if (this.kind === 'audit') {
          const [audit, overview] = await Promise.all([
            api.get('/audit', { params: { status: this.auditStatus, q: this.keyword } }),
            api.get('/statistics/overview')
          ])
          this.rows = audit.data
          this.auditOverview = overview.data || {}
        } else if (this.endpoint) {
          const endpoint = this.kind === 'colleges' ? this.endpoint + '?year=' + (this.yearFilter || '') : this.endpoint
          const { data } = await api.get(endpoint)
          this.rows = data
        }
      } catch (error) {
        ElMessage.error('数据加载失败，请检查服务连接')
      } finally {
        this.loading = false
      }
    },
    async loadOptions() {
      try {
        const [colleges, students] = await Promise.all([
          api.get('/colleges'),
          api.get('/students')
        ])
        this.collegeOptions = (colleges.data || []).map(item => item.name)
        this.studentCache = students.data || []
      } catch (error) {
        // 选项加载失败不影响主流程
      }
    },
    resetFilters() {
      this.keyword = ''
      this.yearFilter = null
      this.collegeFilter = ''
      this.typeFilter = ''
      this.statusFilter = ''
      this.auditStatus = '待审核'
      this.page = 1
    },
    blankForm() {
      if (this.kind === 'students') {
        return { studentNo: '', name: '', gender: '未填写', college: '', major: '', className: '', graduationYear: 2026, phone: '', email: '' }
      }
      if (this.kind === 'destinations') {
        const firstStudent = this.rows[0]?.studentId || this.studentCache?.[0]?.id || 1
        return { studentId: firstStudent, destinationType: '签约就业', status: '待审核', companyName: '', industry: '', workRegion: '', positionName: '', destinationDate: '', auditRemark: '' }
      }
      if (this.kind === 'colleges') return { name: '', code: '', description: '', status: '正常' }
      if (this.kind === 'users') return { username: '', name: '', role: '学院管理员', college: '', password: '', status: '启用' }
      return { title: '', content: '', level: '普通', status: '已发布' }
    },
    openCreate() {
      this.editing = false
      this.form = this.blankForm()
      this.dialogVisible = true
    },
    openEdit(row) {
      this.editing = true
      this.form = { ...row }
      if (this.kind === 'users') this.form.password = ''
      this.dialogVisible = true
    },
    async save() {
      try {
        await this.$refs.formRef.validate()
        this.saving = true
        const payload = { ...this.form }
        if (this.kind === 'users' && this.editing && !payload.password) delete payload.password
        if (this.editing) await api.put(`${this.endpoint}/${payload.id}`, payload)
        else await api.post(this.endpoint, payload)
        ElMessage.success('保存成功')
        this.dialogVisible = false
        this.load()
      } catch (error) {
        if (error?.response) ElMessage.error(error.response.data?.message || '保存失败，请检查填写内容')
      } finally {
        this.saving = false
      }
    },
    async remove(row) {
      try {
        await ElMessageBox.confirm(`确定删除「${row.name || row.title || row.studentName || '该记录'}」吗？删除后无法恢复。`, '删除确认', { type: 'warning' })
        await api.delete(`${this.endpoint}/${row.id}`)
        ElMessage.success('删除成功')
        this.load()
      } catch (error) {
        if (error === 'cancel' || error === 'close') return
        ElMessage.error('删除失败')
      }
    },
    statusType(status) {
      if (['审核通过', '启用', '正常', '已发布'].includes(status)) return 'success'
      if (['待审核', '草稿'].includes(status)) return 'warning'
      return 'danger'
    },
    onSelectionChange(rows) {
      this.selectedRows = rows
    },
    approve(row) {
      this.auditTarget = row
      this.isBatchAudit = false
      this.pendingAuditStatus = '审核通过'
      this.auditRemark = '材料齐全，审核通过'
      this.auditDialogVisible = true
    },
    openAudit(row, status = '审核通过', batch = false) {
      this.auditTarget = row || null
      this.isBatchAudit = batch
      this.pendingAuditStatus = status
      this.auditRemark = ''
      this.auditDialogVisible = true
    },
    batchApprove() {
      this.openAudit(null, '审核通过', true)
    },
    async submitAudit() {
      if (this.pendingAuditStatus === '审核驳回' && !this.auditRemark.trim()) {
        ElMessage.warning('驳回时必须填写审核备注')
        return
      }
      this.saving = true
      try {
        if (this.isBatchAudit) {
          const { data } = await api.post('/audit/batch', {
            ids: this.selectedRows.map(row => row.id),
            status: this.pendingAuditStatus,
            auditRemark: this.auditRemark || '批量审核通过'
          })
          ElMessage.success(`已处理 ${data.count || 0} 条记录`)
        } else {
          await api.put(`/audit/${this.auditTarget.id}`, {
            status: this.pendingAuditStatus,
            auditRemark: this.auditRemark || '审核通过'
          })
          ElMessage.success('审核完成')
        }
        this.auditDialogVisible = false
        this.selectedRows = []
        this.load()
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '审核失败')
      } finally {
        this.saving = false
      }
    },
    exportRows() {
      const headers = this.columns.map(col => ({ key: col.prop, label: col.label }))
      downloadCsv(`${this.title}_${new Date().toISOString().slice(0, 10)}.csv`, headers, this.filteredRows)
      ElMessage.success(`已导出 ${this.filteredRows.length} 条记录`)
    },
    async handleImport(file) {
      if (this.kind !== 'students') return
      try {
        const text = await file.raw.text()
        const records = csvToObjects(text)
        const mapping = {
          '学号': 'studentNo', '姓名': 'name', '性别': 'gender', '学院': 'college', '所属学院': 'college',
          '专业': 'major', '班级': 'className', '毕业年份': 'graduationYear', '联系电话': 'phone', '邮箱': 'email'
        }
        let success = 0
        for (const record of records) {
          const payload = {}
          Object.entries(record).forEach(([key, value]) => {
            const field = mapping[key] || key
            payload[field] = field === 'graduationYear' ? Number(value) : value
          })
          if (!payload.studentNo || !payload.name) continue
          try {
            await api.post('/students', payload)
            success++
          } catch (error) {
            // 单行失败不中断整体导入
          }
        }
        ElMessage.success(`导入完成，成功 ${success} / ${records.length} 条`)
        this.load()
      } catch (error) {
        ElMessage.error('CSV 解析失败，请检查文件格式')
      }
    }
  }
}
</script>

<style scoped>
.data-page { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.panel { position: relative; border: 1px solid var(--border); border-radius: var(--radius-lg); background: var(--panel); box-shadow: var(--shadow); backdrop-filter: blur(12px); transition: var(--transition); }
.import-upload { display: inline-flex; }
.audit-summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.audit-card { padding: 16px 18px; overflow: hidden; position: relative; }
.audit-card span { font-size: 11px; color: var(--text-muted); }
.audit-card b { display: block; margin-top: 8px; font-size: 26px; color: var(--text-strong); }
.audit-card i { position: absolute; right: 16px; top: 18px; width: 8px; height: 8px; border-radius: 50%; }
.audit-card i.accent { background: var(--accent); }
.audit-card i.danger { background: var(--danger); }
.audit-card i.success { background: var(--success); }
.audit-card i.warning { background: var(--warning); }
.table-panel { padding: 18px; }
.filter-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
.filter-left { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.search-input { width: 250px; }
.filter-select { width: 120px; }
.filter-select.wide { width: 180px; }
.name-cell { display: flex; align-items: center; gap: 9px; }
.name-cell .el-avatar { background: var(--accent-soft); color: var(--accent); font-size: 11px; font-weight: 700; }
.name-cell b { display: block; font-size: 11px; color: var(--text-strong); }
.name-cell small { display: block; margin-top: 2px; font-size: 9px; color: var(--text-muted); }
.type-pill { display: inline-block; padding: 3px 8px; border-radius: 6px; background: var(--surface-2); border: 1px solid var(--border); font-size: 10px; color: var(--text); }
.muted-cell { color: var(--text-muted); font-size: 11px; }
.table-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; }
.batch-bar { display: flex; align-items: center; gap: 10px; font-size: 11px; color: var(--text-muted); }
.batch-bar b { color: var(--accent); }
.audit-target { display: flex; flex-direction: column; gap: 5px; padding: 14px; margin-bottom: 16px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border); }
.audit-target b { font-size: 13px; color: var(--text-strong); }
.audit-target span { font-size: 11px; color: var(--text-muted); }
.audit-hint { margin: 0 0 16px; font-size: 12px; color: var(--text-muted); }
:deep(.el-table) { --el-table-header-bg-color: var(--surface-2); --el-table-row-hover-bg-color: var(--surface-2); --el-table-border-color: var(--border-soft); background: transparent; }
:deep(.el-table th.el-table__cell) { color: var(--text-muted); font-size: 11px; height: 46px; }
:deep(.el-table td.el-table__cell) { height: 50px; }
@media (max-width: 1200px) {
  .audit-summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .search-input { width: 200px; }
}
@media (max-width: 680px) {
  .audit-summary { grid-template-columns: 1fr 1fr; }
  .filter-left { width: 100%; }
  .table-footer { flex-direction: column; align-items: stretch; }
}
</style>

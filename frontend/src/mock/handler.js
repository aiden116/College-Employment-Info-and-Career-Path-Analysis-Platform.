import { loadDatabase, saveDatabase, resetDatabase } from './database'

const APPROVED = '审核通过'
const EMPLOYED_TYPES = ['签约就业', '灵活就业', '自主创业']
const ALL_TYPES = ['签约就业', '升学', '灵活就业', '自主创业', '待就业', '其他']

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function parseBody(config) {
  if (!config.data) return {}
  if (typeof config.data === 'object') return config.data
  try {
    return JSON.parse(config.data)
  } catch (error) {
    return {}
  }
}

function text(value, fallback = '') {
  return value === undefined || value === null || String(value).trim() === '' ? fallback : String(value).trim()
}

function percent(part, total) {
  if (!total) return 0
  return Math.round((part * 1000) / total) / 10
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

function query(config) {
  return config.params || {}
}

function filteredStudents(db, params) {
  const q = text(params.q).toLowerCase()
  const college = text(params.college)
  const year = params.year === undefined || params.year === '' || params.year === null ? null : Number(params.year)
  return db.students
    .filter(student => !year || student.graduationYear === year)
    .filter(student => !college || student.college === college)
    .filter(student => {
      if (!q) return true
      return [student.studentNo, student.name, student.college, student.major, student.className, student.phone]
        .some(value => text(value).toLowerCase().includes(q))
    })
    .sort((a, b) => b.graduationYear - a.graduationYear || b.id - a.id)
}

function enrichedDestinations(db, params = {}) {
  const studentMap = new Map(db.students.map(student => [student.id, student]))
  const q = text(params.q).toLowerCase()
  const college = text(params.college)
  const status = text(params.status)
  const type = text(params.type)
  const year = params.year === undefined || params.year === '' || params.year === null ? null : Number(params.year)

  return db.destinations
    .map(destination => {
      const student = studentMap.get(destination.studentId)
      if (!student) return null
      return {
        ...clone(destination),
        studentName: student.name,
        studentNo: student.studentNo,
        college: student.college,
        major: student.major,
        graduationYear: student.graduationYear
      }
    })
    .filter(Boolean)
    .filter(row => !year || row.graduationYear === year)
    .filter(row => !college || row.college === college)
    .filter(row => !status || row.status === status)
    .filter(row => !type || row.destinationType === type)
    .filter(row => {
      if (!q) return true
      return [row.studentName, row.studentNo, row.college, row.destinationType, row.companyName,
        row.industry, row.workRegion, row.positionName]
        .some(value => text(value).toLowerCase().includes(q))
    })
    .sort((a, b) => String(b.destinationDate || '').localeCompare(String(a.destinationDate || '')))
}

function overview(db, year, college) {
  const params = {}
  if (year) params.year = year
  if (college) params.college = college
  const students = filteredStudents(db, params)
  const rows = enrichedDestinations(db, params)

  const employedIds = new Set()
  const studyIds = new Set()
  let signed = 0
  let flexible = 0
  let entrepreneur = 0
  let approvedRows = 0
  let pendingAudit = 0
  let rejected = 0

  rows.forEach(row => {
    if (row.status === APPROVED) {
      approvedRows++
      if (EMPLOYED_TYPES.includes(row.destinationType)) {
        employedIds.add(row.studentId)
        if (row.destinationType === '签约就业') signed++
        if (row.destinationType === '灵活就业') flexible++
        if (row.destinationType === '自主创业') entrepreneur++
      } else if (row.destinationType === '升学') {
        studyIds.add(row.studentId)
      }
    } else if (row.status === '待审核') {
      pendingAudit++
    } else if (row.status === '审核驳回') {
      rejected++
    }
  })

  const settled = new Set([...employedIds, ...studyIds])
  return {
    year: year || null,
    graduateCount: students.length,
    employmentCount: employedIds.size,
    settlementCount: settled.size,
    furtherStudyCount: studyIds.size,
    employmentRate: percent(settled.size, students.length),
    pendingCount: Math.max(0, students.length - settled.size),
    destinationCount: rows.length,
    approvedDestinationCount: approvedRows,
    pendingDestinationCount: pendingAudit,
    pendingAuditCount: pendingAudit,
    rejectedCount: rejected,
    signedCount: signed,
    flexibleCount: flexible,
    entrepreneurshipCount: entrepreneur,
    collegeCount: new Set(students.map(student => student.college)).size
  }
}

function trend(db, college) {
  const years = [...new Set(db.students.map(student => student.graduationYear))].sort()
  const rates = []
  const studyRates = []
  const graduates = []
  years.forEach(year => {
    const item = overview(db, year, college)
    rates.push(item.employmentRate)
    studyRates.push(percent(item.furtherStudyCount, item.graduateCount))
    graduates.push(item.graduateCount)
  })
  return { years: years.map(String), rates, studyRates, graduates }
}

function destinationStats(db, year, college) {
  const counts = Object.fromEntries(ALL_TYPES.map(type => [type, 0]))
  enrichedDestinations(db, { year, college }).forEach(row => {
    if (row.status === APPROVED) counts[row.destinationType] = (counts[row.destinationType] || 0) + 1
  })
  return ALL_TYPES.map(name => ({ name, value: counts[name] || 0 }))
}

function collegeStats(db, year) {
  const params = { year }
  const rows = enrichedDestinations(db, params)
  const students = filteredStudents(db, params)
  const names = [...new Set([
    ...db.colleges.map(college => college.name),
    ...students.map(student => student.college)
  ])]

  return names.map(name => {
    const meta = db.colleges.find(college => college.name === name)
    const item = overview(db, year, name)
    return {
      id: meta ? meta.id : null,
      name,
      code: meta ? meta.code : '',
      description: meta ? meta.description : '',
      status: meta ? meta.status : '正常',
      total: item.graduateCount,
      employed: item.employmentCount,
      study: item.furtherStudyCount,
      settled: item.settlementCount,
      pending: item.pendingCount,
      pendingAudit: item.pendingAuditCount,
      rate: item.employmentRate
    }
  }).sort((a, b) => b.rate - a.rate)
}

function groupEmployed(db, year, college, key) {
  const counts = {}
  let total = 0
  enrichedDestinations(db, { year, college }).forEach(row => {
    if (row.status !== APPROVED || !EMPLOYED_TYPES.includes(row.destinationType)) return
    const name = text(row[key], '未填写')
    counts[name] = (counts[name] || 0) + 1
    total++
  })
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value, share: percent(value, total) }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
}

function monthlyStats(db, year, college) {
  const values = Array(12).fill(0)
  enrichedDestinations(db, { year, college }).forEach(row => {
    if (row.status !== APPROVED || !row.destinationDate) return
    const month = Number(String(row.destinationDate).slice(5, 7))
    if (month >= 1 && month <= 12) values[month - 1]++
  })
  let sum = 0
  const cumulative = values.map(value => (sum += value))
  return {
    months: Array.from({ length: 12 }, (_, index) => `${index + 1}月`),
    values,
    cumulative,
    total: sum
  }
}

function radarStats(db, year, college) {
  const indicators = ['就业落实率', '升学贡献', '审核通过率', '地区覆盖', '行业多元']
  let names = []
  if (college) {
    names = [college]
  } else {
    const counts = {}
    filteredStudents(db, { year }).forEach(student => {
      counts[student.college] = (counts[student.college] || 0) + 1
    })
    names = Object.entries(counts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(entry => entry[0])
  }

  const series = names.map(name => {
    const params = { year, college: name }
    const students = filteredStudents(db, params)
    const rows = enrichedDestinations(db, params)
    const settled = new Set()
    const study = new Set()
    const regions = new Set()
    const industries = new Set()
    let approved = 0
    rows.forEach(row => {
      if (row.status !== APPROVED) return
      approved++
      if (EMPLOYED_TYPES.includes(row.destinationType) || row.destinationType === '升学') settled.add(row.studentId)
      if (row.destinationType === '升学') study.add(row.studentId)
      if (row.workRegion) regions.add(row.workRegion)
      if (row.industry) industries.add(row.industry)
    })
    return {
      name,
      value: [
        percent(settled.size, students.length),
        percent(study.size, students.length),
        percent(approved, rows.length),
        Math.min(100, Math.round(regions.size * 18 * 10) / 10),
        Math.min(100, Math.round(industries.size * 14 * 10) / 10)
      ]
    }
  }).filter(item => item.value.length)

  return { indicators, series }
}

function summary(db, year, college) {
  return {
    year: year || null,
    overview: overview(db, year, college),
    trend: trend(db, college),
    destinations: destinationStats(db, year, college),
    colleges: collegeStats(db, year),
    regions: groupEmployed(db, year, college, 'workRegion'),
    industries: groupEmployed(db, year, college, 'industry'),
    monthly: monthlyStats(db, year, college),
    radar: radarStats(db, year, college),
    recent: enrichedDestinations(db, { year, college }).slice(0, 8)
  }
}

function notFound() {
  const error = new Error('记录不存在或已被删除')
  error.status = 404
  return error
}

function bad(message) {
  const error = new Error(message)
  error.status = 400
  return error
}

function handleResource(db, config, url, method, params, body) {
  let match

  if (url === '/students') {
    if (method === 'get') return filteredStudents(db, params).map(clone)
    if (method === 'post') {
      if (!text(body.studentNo) || !text(body.name) || !text(body.college) || !text(body.major)) {
        throw bad('请填写学号、姓名、学院和专业')
      }
      if (db.students.some(student => student.studentNo === body.studentNo)) {
        throw bad('学号已存在，请检查后重试')
      }
      const student = { ...body, id: nextId(db.students) }
      db.students.unshift(student)
      saveDatabase(db)
      return clone(student)
    }
  }

  if ((match = url.match(/^\/students\/(\d+)$/))) {
    const id = Number(match[1])
    const index = db.students.findIndex(student => student.id === id)
    if (index < 0) throw notFound()
    if (method === 'put') {
      if (!text(body.studentNo) || !text(body.name) || !text(body.college) || !text(body.major)) {
        throw bad('请填写学号、姓名、学院和专业')
      }
      if (db.students.some(student => student.studentNo === body.studentNo && student.id !== id)) {
        throw bad('学号已存在，请检查后重试')
      }
      db.students[index] = { ...db.students[index], ...body, id }
      saveDatabase(db)
      return clone(db.students[index])
    }
    if (method === 'delete') {
      db.students.splice(index, 1)
      db.destinations = db.destinations.filter(destination => destination.studentId !== id)
      saveDatabase(db)
      return { success: true }
    }
  }

  if (url === '/destinations') {
    if (method === 'get') return enrichedDestinations(db, params)
    if (method === 'post') {
      if (!body.studentId) throw bad('请选择关联学生')
      if (!text(body.destinationType)) throw bad('请选择毕业去向')
      const destination = {
        ...body,
        id: nextId(db.destinations),
        status: text(body.status, '待审核')
      }
      db.destinations.unshift(destination)
      saveDatabase(db)
      return clone(destination)
    }
  }

  if ((match = url.match(/^\/destinations\/(\d+)$/))) {
    const id = Number(match[1])
    const index = db.destinations.findIndex(destination => destination.id === id)
    if (index < 0) throw notFound()
    if (method === 'put') {
      db.destinations[index] = { ...db.destinations[index], ...body, id }
      saveDatabase(db)
      return clone(db.destinations[index])
    }
    if (method === 'delete') {
      db.destinations.splice(index, 1)
      saveDatabase(db)
      return { success: true }
    }
  }

  if (url === '/audit' && method === 'get') {
    params.status = text(params.status, '待审核')
    return enrichedDestinations(db, params)
  }

  if ((match = url.match(/^\/audit\/(\d+)$/)) && method === 'put') {
    const id = Number(match[1])
    const destination = db.destinations.find(item => item.id === id)
    if (!destination) throw notFound()
    if (!['审核通过', '审核驳回'].includes(body.status)) throw bad('审核状态只能是审核通过或审核驳回')
    if (body.status === '审核驳回' && !text(body.auditRemark)) throw bad('驳回时请填写审核备注')
    destination.status = body.status
    destination.auditRemark = text(body.auditRemark, '审核通过')
    saveDatabase(db)
    return clone(destination)
  }

  if (url === '/audit/batch' && method === 'post') {
    if (!['审核通过', '审核驳回'].includes(body.status)) throw bad('审核状态只能是审核通过或审核驳回')
    if (body.status === '审核驳回' && !text(body.auditRemark)) throw bad('批量驳回时请填写审核备注')
    const ids = (body.ids || []).map(Number)
    let count = 0
    db.destinations.forEach(destination => {
      if (!ids.includes(destination.id)) return
      destination.status = body.status
      destination.auditRemark = text(body.auditRemark, '批量审核通过')
      count++
    })
    saveDatabase(db)
    return { success: true, count }
  }

  if (url === '/colleges') {
    if (method === 'get') return collegeStats(db, params.year ? Number(params.year) : null)
    if (method === 'post') {
      if (!text(body.name)) throw bad('请填写学院名称')
      if (db.colleges.some(college => college.name === body.name)) throw bad('学院名称已存在')
      const college = { ...body, id: nextId(db.colleges), status: text(body.status, '正常') }
      db.colleges.push(college)
      saveDatabase(db)
      return clone(college)
    }
  }

  if ((match = url.match(/^\/colleges\/(\d+)$/))) {
    const id = Number(match[1])
    const index = db.colleges.findIndex(college => college.id === id)
    if (index < 0) throw notFound()
    if (method === 'put') {
      if (!text(body.name)) throw bad('请填写学院名称')
      if (db.colleges.some(college => college.name === body.name && college.id !== id)) throw bad('学院名称已存在')
      const oldName = db.colleges[index].name
      db.colleges[index] = { ...db.colleges[index], ...body, id }
      if (oldName !== body.name) {
        db.students.forEach(student => {
          if (student.college === oldName) student.college = body.name
        })
        db.users.forEach(user => {
          if (user.college === oldName) user.college = body.name
        })
      }
      saveDatabase(db)
      return clone(db.colleges[index])
    }
    if (method === 'delete') {
      db.colleges.splice(index, 1)
      saveDatabase(db)
      return { success: true }
    }
  }

  if (url === '/users') {
    if (method === 'get') return db.users.map(({ password, ...rest }) => clone(rest))
    if (method === 'post') {
      if (!text(body.username)) throw bad('请填写登录账号')
      if (!text(body.password)) throw bad('请填写初始密码')
      if (db.users.some(user => user.username === body.username)) throw bad('登录账号已存在')
      const user = { ...body, id: nextId(db.users), status: text(body.status, '启用') }
      db.users.push(user)
      saveDatabase(db)
      const { password, ...safe } = user
      return clone(safe)
    }
  }

  if ((match = url.match(/^\/users\/(\d+)$/))) {
    const id = Number(match[1])
    const index = db.users.findIndex(user => user.id === id)
    if (index < 0) throw notFound()
    if (method === 'put') {
      if (!text(body.username)) throw bad('请填写登录账号')
      if (db.users.some(user => user.username === body.username && user.id !== id)) throw bad('登录账号已存在')
      db.users[index] = { ...db.users[index], ...body, id }
      saveDatabase(db)
      const { password, ...safe } = db.users[index]
      return clone(safe)
    }
    if (method === 'delete') {
      db.users.splice(index, 1)
      saveDatabase(db)
      return { success: true }
    }
  }

  if (url === '/settings') {
    if (method === 'get') return db.settings.map(clone)
    if (method === 'put') {
      body.forEach(item => {
        const index = db.settings.findIndex(setting => setting.key === item.key)
        if (index >= 0) db.settings[index] = { ...db.settings[index], ...item }
        else db.settings.push({ ...item })
      })
      saveDatabase(db)
      return db.settings.map(clone)
    }
  }

  if (url === '/notices') {
    if (method === 'get') return db.notices.map(clone)
    if (method === 'post') {
      if (!text(body.title)) throw bad('请填写公告标题')
      const notice = {
        ...body,
        id: nextId(db.notices),
        status: text(body.status, '已发布'),
        level: text(body.level, '普通'),
        publishedAt: text(body.publishedAt, new Date().toISOString().slice(0, 16).replace('T', ' '))
      }
      db.notices.unshift(notice)
      saveDatabase(db)
      return clone(notice)
    }
  }

  if ((match = url.match(/^\/notices\/(\d+)$/)) && method === 'delete') {
    const id = Number(match[1])
    db.notices = db.notices.filter(notice => notice.id !== id)
    saveDatabase(db)
    return { success: true }
  }

  return null
}

export function handleMock(config) {
  const db = loadDatabase()
  const url = (config.url || '').replace(/^\/api/, '')
  const method = (config.method || 'get').toLowerCase()
  const params = query(config)
  const body = parseBody(config)

  let result = null

  if (url === '/auth/login' && method === 'post') {
    const user = db.users.find(item => item.username === body.username && item.password === body.password)
    if (!user || user.status !== '启用') {
      const error = new Error('账号或密码错误')
      error.status = 401
      throw error
    }
    result = {
      token: `mock-token-${Date.now()}`,
      user: { id: user.id, username: user.username, name: user.name, role: user.role, college: user.college }
    }
  } else if (url === '/auth/me' && method === 'get') {
    result = { id: 1, username: 'admin', name: '系统管理员', role: '超级管理员', college: '' }
  } else if (url === '/auth/logout' && method === 'post') {
    result = { success: true }
  } else if (url === '/mock/reset' && method === 'post') {
    resetDatabase()
    result = { success: true }
  } else if (url.startsWith('/statistics/')) {
    const year = params.year ? Number(params.year) : null
    const college = text(params.college) || null
    if (url === '/statistics/overview') result = overview(db, year, college)
    else if (url === '/statistics/trend') result = trend(db, college)
    else if (url === '/statistics/destinations') result = destinationStats(db, year, college)
    else if (url === '/statistics/colleges') result = collegeStats(db, year)
    else if (url === '/statistics/regions') result = groupEmployed(db, year, college, 'workRegion')
    else if (url === '/statistics/industries') result = groupEmployed(db, year, college, 'industry')
    else if (url === '/statistics/monthly') result = monthlyStats(db, year, college)
    else if (url === '/statistics/radar') result = radarStats(db, year, college)
    else if (url === '/statistics/recent') result = enrichedDestinations(db, {}).slice(0, Number(params.limit) || 8)
    else if (url === '/statistics/summary') result = summary(db, year, college)
  } else {
    result = handleResource(db, config, url, method, params, body)
  }

  if (result === null) {
    const error = new Error('演示模式暂不支持该操作')
    error.status = 404
    throw error
  }

  return result
}

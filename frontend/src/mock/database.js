const STORAGE_KEY = 'employment-mock-db-v1'

const NAMES = [
  '张晨', '李雨桐', '王浩然', '赵欣怡', '陈子墨', '周可欣', '刘宇轩', '孙嘉宁',
  '吴思远', '郑思涵', '何佳琪', '高梓涵', '林子昂', '黄书瑶', '马若溪', '徐博文',
  '朱一鸣', '胡晓彤', '郭明哲', '林静怡', '罗嘉豪', '梁诗涵', '宋宇航', '唐婉清',
  '许景行', '邓雅文', '冯子轩', '韩雨晴', '曹致远', '彭思琪', '曾浩宇', '肖若彤',
  '田家宁', '董欣然', '袁子涵', '潘星辰', '于思齐', '蒋沐阳', '蔡雨萱', '余泽楷',
  '杜若涵', '叶承宇'
]

const COLLEGES = [
  { name: '计算机与信息工程学院', code: 'CS', majors: ['软件工程', '数据科学与大数据技术', '计算机科学与技术'], description: '软件工程、数据科学与大数据技术、计算机科学与技术' },
  { name: '电子与通信工程学院', code: 'EC', majors: ['电子信息工程', '通信工程'], description: '电子信息工程、通信工程、集成电路设计' },
  { name: '机械工程学院', code: 'ME', majors: ['机械设计制造及其自动化', '智能制造工程'], description: '机械设计制造及其自动化、智能制造工程' },
  { name: '经济管理学院', code: 'EM', majors: ['会计学', '金融学', '工商管理'], description: '会计学、工商管理、金融学' },
  { name: '外国语学院', code: 'FL', majors: ['英语', '日语', '翻译'], description: '英语、日语、翻译' },
  { name: '艺术设计学院', code: 'AD', majors: ['视觉传达设计', '数字媒体艺术', '环境设计'], description: '视觉传达设计、环境设计、数字媒体艺术' },
  { name: '材料科学与工程学院', code: 'MS', majors: ['材料科学与工程', '高分子材料与工程'], description: '材料科学与工程、高分子材料与工程' },
  { name: '土木工程学院', code: 'CE', majors: ['土木工程', '工程管理'], description: '土木工程、工程管理、建筑学' }
]

const COMPANIES = [
  ['云启科技有限公司', '信息技术', '上海', 'Java开发工程师'],
  ['华东智能制造有限公司', '制造业', '苏州', '机械工程师'],
  ['星河数字传媒', '文化传媒', '深圳', '新媒体运营'],
  ['欣禾咨询工作室', '商务服务', '杭州', '品牌顾问'],
  ['海纳金融服务中心', '金融业', '上海', '数据分析师'],
  ['中南建筑设计院', '建筑业', '武汉', '助理设计师'],
  ['北方材料研究院', '制造业', '天津', '材料研发员'],
  ['蓝海外国语学校', '教育', '南京', '英语教师'],
  ['量子信息科技', '信息技术', '北京', '算法工程师'],
  ['新材科技有限公司', '制造业', '苏州', '工艺工程师'],
  ['光影数字科技', '文化传媒', '上海', '视频剪辑师'],
  ['城建规划设计院', '建筑业', '郑州', '规划助理'],
  ['恒远物流集团', '交通运输', '宁波', '供应链管理'],
  ['青禾设计工作室', '商务服务', '杭州', '视觉设计师']
]

const SCHOOLS = ['北京大学', '复旦大学', '浙江大学', '南京大学', '武汉大学', '上海交通大学']

function makeSeed() {
  const students = []
  const destinations = []

  NAMES.forEach((name, index) => {
    const year = 2024 + Math.floor(index / 14)
    const college = COLLEGES[index % COLLEGES.length]
    const major = college.majors[index % college.majors.length]
    const seq = String(index + 1).padStart(4, '0')
    const student = {
      id: index + 1,
      studentNo: `${year}${seq}`,
      name,
      gender: index % 3 === 0 ? '男' : '女',
      college: college.name,
      major,
      className: `${major.slice(0, 2)}${String(year).slice(2)}0${(index % 3) + 1}`,
      graduationYear: year,
      phone: `138${String(10000000 + index).slice(-8)}`,
      email: `student${index + 1}@example.edu`,
      createdAt: `${year}-09-01 09:00:00`
    }
    students.push(student)

    if (index % 7 === 6 && year !== 2024) return

    let type
    let status
    let companyName = ''
    let industry = ''
    let workRegion = ''
    let positionName = ''

    if (index % 5 === 1) {
      type = '升学'
      status = index % 11 === 6 ? '待审核' : '审核通过'
      companyName = SCHOOLS[index % SCHOOLS.length]
      industry = '教育'
      workRegion = ['北京', '上海', '杭州', '南京', '武汉'][index % 5]
      positionName = '硕士研究生'
    } else if (index % 13 === 9) {
      type = '待就业'
      status = '审核通过'
    } else if (index % 17 === 12) {
      type = '自主创业'
      status = index % 2 === 0 ? '审核通过' : '待审核'
      const company = COMPANIES[3]
      companyName = company[0]
      industry = company[1]
      workRegion = company[2]
      positionName = '创始人'
    } else if (index % 6 === 4) {
      type = '灵活就业'
      status = index % 3 === 0 ? '待审核' : '审核通过'
      const company = COMPANIES[index % COMPANIES.length]
      companyName = company[0]
      industry = company[1]
      workRegion = company[2]
      positionName = company[3]
    } else {
      type = '签约就业'
      status = index % 4 === 0 ? '待审核' : '审核通过'
      const company = COMPANIES[index % COMPANIES.length]
      companyName = company[0]
      industry = company[1]
      workRegion = company[2]
      positionName = company[3]
    }

    if (index === 13) {
      type = '灵活就业'
      status = '审核驳回'
      companyName = '悦动科技'
      industry = '信息技术'
      workRegion = '成都'
      positionName = '前端开发工程师'
    }

    destinations.push({
      id: destinations.length + 1,
      studentId: student.id,
      destinationType: type,
      companyName,
      industry,
      workRegion,
      positionName,
      status,
      destinationDate: `${year}-06-${String(8 + (index % 20)).padStart(2, '0')}`,
      auditRemark: status === '审核驳回' ? '证明材料不完整' : status === '审核通过' ? '材料已核验' : '',
      createdAt: `${year}-06-${String(8 + (index % 20)).padStart(2, '0')} 10:00:00`
    })
  })

  return {
    students,
    destinations,
    colleges: COLLEGES.map((college, index) => ({
      id: index + 1,
      name: college.name,
      code: college.code,
      description: college.description,
      status: '正常'
    })),
    users: [
      { id: 1, username: 'admin', password: 'admin123', name: '系统管理员', role: '超级管理员', college: '', status: '启用' },
      { id: 2, username: 'teacher', password: '123456', name: '就业指导教师', role: '就业指导教师', college: '', status: '启用' },
      { id: 3, username: 'college', password: '123456', name: '学院管理员', role: '学院管理员', college: COLLEGES[0].name, status: '启用' }
    ],
    settings: [
      { key: 'siteName', value: '高校就业信息与去向分析平台', description: '平台名称' },
      { key: 'currentGraduationYear', value: '2026', description: '当前统计毕业年份' },
      { key: 'destinationTypes', value: '签约就业,升学,灵活就业,自主创业,待就业,其他', description: '毕业去向类别配置' },
      { key: 'auditPolicy', value: '学院初审 + 校级复核', description: '就业信息审核策略' },
      { key: 'autoApprove', value: 'false', description: '是否开启简单信息自动审核' },
      { key: 'backupNotice', value: '每周日 02:00 自动备份', description: '数据备份策略说明' }
    ],
    notices: [
      { id: 1, title: '关于2026届毕业生就业数据填报的通知', content: '请各学院于6月30日前完成毕业生就业去向填报与初审工作。', level: '重要', status: '已发布', publishedAt: '2026-06-01 09:00:00' },
      { id: 2, title: '就业信息审核流程更新说明', content: '新增审核驳回备注字段，所有驳回操作需填写原因，便于学生修改后重新提交。', level: '普通', status: '已发布', publishedAt: '2026-06-12 14:30:00' },
      { id: 3, title: '毕业生就业质量调查问卷发布', content: '2026届毕业生就业质量年度调查已开放，请及时组织学生参与。', level: '普通', status: '已发布', publishedAt: '2026-07-03 10:00:00' },
      { id: 4, title: '系统维护通知', content: '系统将于每周日 00:00-06:00 进行例行维护，期间可能影响数据同步。', level: '提醒', status: '已发布', publishedAt: '2026-08-18 16:00:00' }
    ]
  }
}

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.destinations)) {
        return parsed
      }
    }
  } catch (error) {
    console.warn('演示数据读取失败，将重新初始化。', error)
  }
  const seed = makeSeed()
  saveDatabase(seed)
  return seed
}

export function saveDatabase(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

export function resetDatabase() {
  localStorage.removeItem(STORAGE_KEY)
  return loadDatabase()
}

// 演示数据库种子：大规模仿真数据（2022-2026 五届毕业生）
const STORAGE_KEY = 'employment-mock-db-v2'

// ---------- 确定性随机（保证每次生成的数据一致） ----------
function mulberry32(seed) {
  let a = seed
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rng = mulberry32(20260530)
const pick = list => list[Math.floor(rng() * list.length)]
const randInt = (min, max) => min + Math.floor(rng() * (max - min + 1))
// 按权重取值
function pickWeighted(pairs) {
  const total = pairs.reduce((sum, [, weight]) => sum + weight, 0)
  let roll = rng() * total
  for (const [value, weight] of pairs) {
    roll -= weight
    if (roll < 0) return value
  }
  return pairs[pairs.length - 1][0]
}

// ---------- 姓名库 ----------
const SURNAMES = [
  '王', '李', '张', '刘', '陈', '杨', '黄', '赵', '周', '吴', '徐', '孙', '马', '朱', '胡',
  '郭', '何', '林', '罗', '郑', '梁', '谢', '宋', '唐', '许', '韩', '冯', '邓', '曹', '彭',
  '曾', '肖', '田', '董', '袁', '潘', '于', '蒋', '蔡', '余', '杜', '叶', '程', '苏', '魏',
  '吕', '丁', '任', '沈', '姚'
]
const GIVEN = [
  '晨曦', '雨桐', '浩然', '欣怡', '子墨', '可欣', '宇轩', '嘉宁', '思远', '思涵',
  '佳琪', '梓涵', '子昂', '书瑶', '若溪', '博文', '一鸣', '晓彤', '明哲', '静怡',
  '嘉豪', '诗涵', '宇航', '婉清', '景行', '雅文', '子轩', '雨晴', '致远', '思琪',
  '浩宇', '若彤', '家宁', '欣然', '沐阳', '星辰', '思齐', '雨萱', '泽楷', '若涵',
  '承宇', '晓峰', '文博', '怡然', '志强', '梦洁', '雪松', '立诚', '云舒', '锦程',
  '亦菲', '昊天', '以恒', '语嫣', '沛然', '朗宁', '芝兰', '书航', '倩如', '国栋',
  '欣悦', '岳霖', '紫萱', '修远', '千寻', '朗清', '景瑞', '采薇', '慕晴', '鸿飞',
  '望舒', '叙白', '清越', '知遥', '沁蕊', '之恒', '岩松', '知夏', '书云', '云舟'
]

// ---------- 学院 / 专业 ----------
const COLLEGES = [
  { name: '计算机与信息工程学院', code: 'CS', weight: 22, majors: ['软件工程', '数据科学与大数据技术', '计算机科学与技术', '人工智能', '网络工程'], description: '软件工程、数据科学、人工智能、网络工程' },
  { name: '电子与通信工程学院', code: 'EC', weight: 14, majors: ['电子信息工程', '通信工程', '集成电路设计', '光电信息工程'], description: '电子信息工程、通信工程、集成电路设计' },
  { name: '机械工程学院', code: 'ME', weight: 12, majors: ['机械设计制造及其自动化', '智能制造工程', '机器人工程'], description: '机械设计制造、智能制造、机器人工程' },
  { name: '经济管理学院', code: 'EM', weight: 16, majors: ['会计学', '金融学', '工商管理', '人力资源管理', '电子商务'], description: '会计学、金融学、工商管理、电子商务' },
  { name: '外国语学院', code: 'FL', weight: 10, majors: ['英语', '日语', '翻译', '商务英语'], description: '英语、日语、翻译、商务英语' },
  { name: '艺术设计学院', code: 'AD', weight: 10, majors: ['视觉传达设计', '数字媒体艺术', '环境设计', '产品设计'], description: '视觉传达、数字媒体艺术、环境设计' },
  { name: '材料科学与工程学院', code: 'MS', weight: 8, majors: ['材料科学与工程', '高分子材料与工程', '新能源材料与器件'], description: '材料科学、高分子材料、新能源材料' },
  { name: '土木工程学院', code: 'CE', weight: 8, majors: ['土木工程', '工程管理', '建筑环境与能源应用工程'], description: '土木工程、工程管理、建筑环境' }
]

// ---------- 就业单位库（按学院关联） ----------
const COMPANIES = [
  // 信息技术（CS/EC）
  ['云启科技有限公司', '信息技术', '上海', 'Java开发工程师', ['CS', 'EC']],
  ['量子信息科技', '信息技术', '北京', '算法工程师', ['CS', 'EC']],
  ['深蓝智能系统有限公司', '信息技术', '深圳', '后端开发工程师', ['CS']],
  ['数联网络科技', '信息技术', '杭州', '前端开发工程师', ['CS']],
  ['极目视觉科技', '信息技术', '杭州', '计算机视觉工程师', ['CS', 'EC']],
  ['星链数据服务', '信息技术', '成都', '大数据开发工程师', ['CS']],
  ['网盾信息安全', '信息技术', '北京', '安全工程师', ['CS', 'EC']],
  ['芯原微电子', '信息技术', '上海', '芯片验证工程师', ['EC', 'MS']],
  ['光子通信设备', '信息技术', '武汉', '通信工程师', ['EC']],
  ['睿创嵌入式科技', '信息技术', '苏州', '嵌入式开发工程师', ['EC', 'ME']],
  // 制造业（ME/MS）
  ['华东智能制造有限公司', '制造业', '苏州', '机械工程师', ['ME']],
  ['新材科技有限公司', '制造业', '苏州', '工艺工程师', ['ME', 'MS']],
  ['北方材料研究院', '制造业', '天津', '材料研发员', ['MS']],
  ['精工机器人有限公司', '制造业', '佛山', '机器人调试工程师', ['ME', 'EC']],
  ['中车轨道装备', '制造业', '株洲', '结构设计工程师', ['ME']],
  ['新能源电池研究院', '制造业', '宁德', '电芯研发工程师', ['MS', 'EC']],
  // 金融 / 商务（EM）
  ['海纳金融服务中心', '金融业', '上海', '数据分析师', ['EM', 'CS']],
  ['恒信会计师事务所', '商务服务', '上海', '审计助理', ['EM']],
  ['中泰证券营业部', '金融业', '南京', '投资顾问', ['EM']],
  ['欣禾咨询工作室', '商务服务', '杭州', '品牌顾问', ['EM', 'FL']],
  ['招商银行分行', '金融业', '深圳', '客户经理', ['EM']],
  ['天衡税务师事务所', '商务服务', '南京', '税务专员', ['EM']],
  ['跨境电商运营中心', '商务服务', '广州', '电商运营', ['EM', 'FL', 'AD']],
  // 外语 / 教育（FL）
  ['蓝海外国语学校', '教育', '南京', '英语教师', ['FL']],
  ['新程教育培训中心', '教育', '武汉', '课程讲师', ['FL', 'EM']],
  ['译林翻译服务社', '教育', '北京', '翻译专员', ['FL']],
  // 文创 / 设计（AD）
  ['星河数字传媒', '文化传媒', '深圳', '新媒体运营', ['AD', 'EM']],
  ['光影数字科技', '文化传媒', '上海', '视频剪辑师', ['AD']],
  ['青禾设计工作室', '商务服务', '杭州', '视觉设计师', ['AD']],
  ['山川品牌策划', '文化传媒', '成都', '平面设计师', ['AD']],
  ['界面交互设计中心', '信息技术', '北京', 'UI设计师', ['AD', 'CS']],
  // 建筑 / 土木（CE）
  ['中南建筑设计院', '建筑业', '武汉', '助理设计师', ['CE']],
  ['城建规划设计院', '建筑业', '郑州', '规划助理', ['CE']],
  ['恒基建设集团', '建筑业', '广州', '土建工程师', ['CE']],
  ['路桥工程有限公司', '建筑业', '长沙', '造价员', ['CE']],
  // 综合
  ['恒远物流集团', '交通运输', '宁波', '供应链管理', ['EM', 'ME']],
  ['省人民医院信息科', '医疗健康', '合肥', '信息系统专员', ['CS', 'EM']],
  ['国家电网市供电公司', '能源电力', '西安', '电气技术员', ['EC', 'ME']],
  ['市政工程检测中心', '建筑业', '青岛', '检测员', ['CE', 'MS']],
  ['启航人力资源公司', '商务服务', '天津', '招聘专员', ['EM', 'FL']]
]

// 升学去向院校
const SCHOOLS = [
  '北京大学', '清华大学', '复旦大学', '上海交通大学', '浙江大学', '南京大学',
  '中国科学技术大学', '武汉大学', '华中科技大学', '西安交通大学', '同济大学', '东南大学',
  '本校（推免）', '四川大学', '哈尔滨工业大学'
]

// 就业城市补充池
const REGIONS = ['北京', '上海', '广州', '深圳', '杭州', '南京', '武汉', '成都', '西安', '苏州', '天津', '郑州', '重庆', '长沙', '合肥', '青岛', '宁波', '株洲', '佛山', '宁德']

// 审核驳回原因
const REJECT_REASONS = ['证明材料不完整，请补充三方协议扫描件', '单位信息与合同不一致，请核实后重新提交', '盖章页缺失，请重新上传', '就业协议编号无法核验', '薪资信息与offer不符，请确认']

// 届别规模（人）
const YEAR_SIZES = { 2022: 185, 2023: 205, 2024: 235, 2025: 265, 2026: 330 }

// 月度落实分布权重（上届9月 → 当届6月）
const MONTH_WEIGHTS = [
  [9, 5], [10, 7], [11, 9], [12, 11],
  [1, 8], [2, 3], [3, 12], [4, 15], [5, 17], [6, 13]
]

function randomDate(year, rngLocal) {
  const total = MONTH_WEIGHTS.reduce((sum, [, w]) => sum + w, 0)
  let roll = rngLocal() * total
  let month = 6
  for (const [m, w] of MONTH_WEIGHTS) {
    roll -= w
    if (roll < 0) { month = m; break }
  }
  const actualYear = month >= 9 ? year - 1 : year
  const day = randInt(1, 28)
  const pad = n => String(n).padStart(2, '0')
  return `${actualYear}-${pad(month)}-${pad(day)}`
}

function makeSeed() {
  const students = []
  const destinations = []
  let studentId = 0
  let destId = 0

  // 全局姓名去重池
  const usedNames = new Set()

  for (const year of [2022, 2023, 2024, 2025, 2026]) {
    const isCurrent = year === 2026
    for (let i = 0; i < YEAR_SIZES[year]; i++) {
      studentId++
      const college = pickWeighted(COLLEGES.map(c => [c, c.weight]))
      const major = pick(college.majors)
      const seq = String(studentId).padStart(4, '0')

      // 生成不重复姓名
      let name = ''
      do {
        name = pick(SURNAMES) + pick(GIVEN)
      } while (usedNames.has(name))
      usedNames.add(name)

      const gender = rng() < 0.52 ? '女' : '男'
      const student = {
        id: studentId,
        studentNo: `${year}${college.code}${seq}`,
        name,
        gender,
        college: college.name,
        major,
        className: `${major.slice(0, 2)}${String(year).slice(2)}0${randInt(1, 3)}`,
        graduationYear: year,
        phone: `1${pick(['35', '36', '37', '38', '39', '50', '51', '52', '55', '57', '58', '86', '87', '88'])}${String(randInt(10000000, 99999999))}`,
        email: `stu${seq}@stu.univ.edu.cn`,
        createdAt: `${year - 4}-09-01 09:00:00`
      }
      students.push(student)

      // 约 4% 学生暂无去向记录（真实缺口）
      if (rng() < 0.04) continue

      // 去向类型分布（毕业年份越早，落实率越高）
      const type = pickWeighted(isCurrent ? [
        ['签约就业', 40], ['升学', 24], ['灵活就业', 11], ['自主创业', 4], ['待就业', 17], ['其他', 4]
      ] : [
        ['签约就业', 48], ['升学', 26], ['灵活就业', 12], ['自主创业', 5], ['待就业', 7], ['其他', 2]
      ])

      // 审核状态（当前届有更多在途记录）
      let status
      const roll = rng()
      if (isCurrent) {
        status = roll < 0.72 ? '审核通过' : roll < 0.90 ? '待审核' : '审核驳回'
      } else {
        status = roll < 0.965 ? '审核通过' : '审核驳回'
      }
      if (type === '待就业' || type === '其他') status = '审核通过'

      let companyName = ''
      let industry = ''
      let workRegion = ''
      let positionName = ''

      if (type === '升学') {
        const school = pick(SCHOOLS)
        companyName = school
        industry = '教育'
        workRegion = pick(['北京', '上海', '南京', '武汉', '杭州', '西安', '成都', '合肥', '哈尔滨', '广州'])
        positionName = rng() < 0.8 ? '硕士研究生' : '博士研究生'
      } else if (type === '签约就业' || type === '灵活就业' || type === '自主创业') {
        // 从学院匹配的单位池中选
        const pool = COMPANIES.filter(([, , , , codes]) => codes.includes(college.code))
        const company = rng() < 0.82 && pool.length
          ? pick(pool)
          : pick(COMPANIES)
        companyName = company[0]
        industry = company[1]
        if (type === '自主创业') {
          companyName = `${name}工作室`
          industry = pick(['商务服务', '文化传媒', '信息技术'])
          workRegion = pick(REGIONS)
          positionName = '创始人'
        } else {
          workRegion = rng() < 0.75 ? company[2] : pick(REGIONS)
          positionName = company[3]
        }
        if (type === '灵活就业' && rng() < 0.4) {
          companyName = ''
          industry = pick(['信息技术', '文化传媒', '商务服务'])
          positionName = pick(['自由撰稿人', '自媒体博主', '独立设计师', '自由翻译', '网约车司机'])
        }
      }

      const destDate = randomDate(year, rng)
      const auditRemark = status === '审核驳回'
        ? pick(REJECT_REASONS)
        : status === '审核通过'
          ? pick(['材料已核验', '三方协议核验无误', '信息核对一致', '证明材料齐全', ''])
          : ''

      destId++
      destinations.push({
        id: destId,
        studentId: student.id,
        destinationType: type,
        companyName,
        industry,
        workRegion,
        positionName,
        status,
        destinationDate: destDate,
        auditRemark,
        createdAt: `${destDate} 10:00:00`
      })
    }
  }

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
      { id: 3, username: 'teacher02', password: '123456', name: '林晚晴', role: '就业指导教师', college: '', status: '启用' },
      { id: 4, username: 'college', password: '123456', name: '计算机学院管理员', role: '学院管理员', college: COLLEGES[0].name, status: '启用' },
      { id: 5, username: 'college02', password: '123456', name: '电子学院管理员', role: '学院管理员', college: COLLEGES[1].name, status: '启用' },
      { id: 6, username: 'college03', password: '123456', name: '机械学院管理员', role: '学院管理员', college: COLLEGES[2].name, status: '启用' },
      { id: 7, username: 'college04', password: '123456', name: '经管学院管理员', role: '学院管理员', college: COLLEGES[3].name, status: '启用' },
      { id: 8, username: 'college05', password: '123456', name: '外国语学院管理员', role: '学院管理员', college: COLLEGES[4].name, status: '启用' },
      { id: 9, username: 'college06', password: '123456', name: '艺术学院管理员', role: '学院管理员', college: COLLEGES[5].name, status: '启用' },
      { id: 10, username: 'college07', password: '123456', name: '材料学院管理员', role: '学院管理员', college: COLLEGES[6].name, status: '启用' },
      { id: 11, username: 'college08', password: '123456', name: '土木学院管理员', role: '学院管理员', college: COLLEGES[7].name, status: '启用' },
      { id: 12, username: 'auditor', password: '123456', name: '校级审核员', role: '超级管理员', college: '', status: '停用' }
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
      { id: 1, title: '关于2026届毕业生就业数据填报的通知', content: '请各学院于6月30日前完成毕业生就业去向填报与初审工作，确保数据真实、完整、及时。', level: '重要', status: '已发布', publishedAt: '2026-06-01 09:00:00' },
      { id: 2, title: '就业信息审核流程更新说明', content: '新增审核驳回备注字段，所有驳回操作需填写原因，便于学生修改后重新提交。', level: '普通', status: '已发布', publishedAt: '2026-06-12 14:30:00' },
      { id: 3, title: '毕业生就业质量调查问卷发布', content: '2026届毕业生就业质量年度调查已开放，请各学院组织学生于7月15日前完成填写。', level: '普通', status: '已发布', publishedAt: '2026-07-03 10:00:00' },
      { id: 4, title: '系统维护通知', content: '系统将于每周日 00:00-06:00 进行例行维护，期间可能影响数据同步。', level: '提醒', status: '已发布', publishedAt: '2026-08-18 16:00:00' },
      { id: 5, title: '2026届秋招双选会参会企业名单公示', content: '本次双选会共有 186 家企业报名参会，涵盖信息技术、制造、金融、教育等 12 个行业，名单详见附件。', level: '重要', status: '已发布', publishedAt: '2025-10-15 09:00:00' },
      { id: 6, title: '关于开展困难群体毕业生就业帮扶专项行动的通知', content: '建立"一人一档一策"帮扶台账，优先推荐岗位、优先落实政策、优先提供服务。', level: '重要', status: '已发布', publishedAt: '2025-11-04 10:30:00' },
      { id: 7, title: '12月就业数据统计截止提醒', content: '各学院请于12月31日前完成当月就业数据录入，逾期数据将计入下一统计周期。', level: '提醒', status: '已发布', publishedAt: '2025-12-20 15:00:00' },
      { id: 8, title: '春季招聘季岗位推送服务上线', content: '平台已接入省级就业岗位库，可根据学生专业与意向地区自动推送匹配岗位。', level: '普通', status: '已发布', publishedAt: '2026-02-25 09:30:00' },
      { id: 9, title: '就业协议书电子签章功能启用', content: '即日起三方协议支持线上电子签章，线下纸质协议仍可在过渡期内正常提交。', level: '重要', status: '已发布', publishedAt: '2026-03-10 11:00:00' },
      { id: 10, title: '关于规范灵活就业证明材料的通知', content: '灵活就业去向需上传收入证明或平台接单记录，材料不全的将予以驳回。', level: '普通', status: '已发布', publishedAt: '2026-04-08 14:00:00' },
      { id: 11, title: '毕业去向登记操作指南（学生版）', content: '图解式操作手册已上传至帮助中心，学生可按步骤完成去向自主填报。', level: '提醒', status: '已发布', publishedAt: '2026-05-06 09:00:00' },
      { id: 12, title: '5月就业工作调度会会议纪要', content: '通报各学院落实进度排名，对进度靠后的三个学院进行工作约谈并明确整改时限。', level: '普通', status: '已发布', publishedAt: '2026-05-28 17:30:00' }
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

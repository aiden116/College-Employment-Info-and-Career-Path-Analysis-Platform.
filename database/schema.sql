CREATE DATABASE IF NOT EXISTS university_employment DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE university_employment;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS notice;
DROP TABLE IF EXISTS app_setting;
DROP TABLE IF EXISTS user_account;
DROP TABLE IF EXISTS college;
DROP TABLE IF EXISTS employment_destination;
DROP TABLE IF EXISTS student;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE student (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  student_no VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  gender VARCHAR(8) DEFAULT '未填写',
  college VARCHAR(100) NOT NULL,
  major VARCHAR(100) NOT NULL,
  class_name VARCHAR(100),
  graduation_year INT NOT NULL DEFAULT 2026,
  phone VARCHAR(32),
  email VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_student_year (graduation_year),
  INDEX idx_student_college (college)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE employment_destination (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  student_id BIGINT NOT NULL,
  destination_type VARCHAR(40) NOT NULL,
  company_name VARCHAR(160),
  industry VARCHAR(100),
  work_region VARCHAR(100),
  position_name VARCHAR(100),
  status VARCHAR(30) NOT NULL DEFAULT '待审核',
  destination_date DATE,
  audit_remark VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_dest_status (status),
  INDEX idx_dest_type (destination_type),
  INDEX idx_dest_date (destination_date),
  CONSTRAINT fk_destination_student FOREIGN KEY (student_id) REFERENCES student(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE college (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(32),
  description VARCHAR(300),
  status VARCHAR(20) DEFAULT '正常',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE user_account (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(120) NOT NULL,
  name VARCHAR(64),
  role VARCHAR(40),
  college VARCHAR(100),
  status VARCHAR(20) DEFAULT '启用',
  last_login_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE app_setting (
  key_name VARCHAR(80) NOT NULL PRIMARY KEY,
  value VARCHAR(500),
  description VARCHAR(200),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE notice (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  content VARCHAR(1000),
  level VARCHAR(20) DEFAULT '普通',
  status VARCHAR(20) DEFAULT '已发布',
  published_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO college(name, code, description) VALUES
('计算机与信息工程学院','CS','软件工程、数据科学与大数据技术、计算机科学与技术'),
('电子与通信工程学院','EC','电子信息工程、通信工程、集成电路设计'),
('机械工程学院','ME','机械设计制造及其自动化、智能制造工程'),
('经济管理学院','EM','会计学、工商管理、金融学'),
('外国语学院','FL','英语、日语、翻译'),
('艺术设计学院','AD','视觉传达设计、环境设计、数字媒体艺术'),
('材料科学与工程学院','MS','材料科学与工程、高分子材料与工程'),
('土木工程学院','CE','土木工程、工程管理、建筑学');

INSERT INTO student(student_no,name,gender,college,major,class_name,graduation_year,phone,email) VALUES
('2024001','张晨','男','计算机与信息工程学院','软件工程','软工2201',2024,'13800000001','zhangchen@example.edu'),
('2024002','李雨桐','女','电子与通信工程学院','电子信息工程','电子2201',2024,'13800000002','liyutong@example.edu'),
('2024003','王浩然','男','机械工程学院','机械设计制造及其自动化','机械2202',2024,'13800000003','wanghaoran@example.edu'),
('2024004','赵欣怡','女','经济管理学院','会计学','会计2201',2024,'13800000004','zhaoxinyi@example.edu'),
('2024005','陈子墨','男','外国语学院','英语','英语2201',2024,'13800000005','chenzimo@example.edu'),
('2024006','周可欣','女','计算机与信息工程学院','数据科学与大数据技术','数据2201',2024,'13800000006','zhoukexin@example.edu'),
('2024007','刘宇轩','男','艺术设计学院','视觉传达设计','视传2201',2024,'13800000007','liuyuxuan@example.edu'),
('2024008','孙嘉宁','女','材料科学与工程学院','材料科学与工程','材料2201',2024,'13800000008','sunjianing@example.edu'),
('2024009','吴思远','男','土木工程学院','土木工程','土木2201',2024,'13800000009','wusiyuan@example.edu'),
('2024010','郑思涵','女','电子与通信工程学院','通信工程','通信2202',2024,'13800000010','zhengsihan@example.edu'),
('2024011','何佳琪','女','经济管理学院','金融学','金融2201',2024,'13800000011','hejiaqi@example.edu'),
('2024012','高梓涵','男','外国语学院','日语','日语2201',2024,'13800000012','gaozihan@example.edu'),
('2024013','林子昂','男','计算机与信息工程学院','计算机科学与技术','计科2202',2024,'13800000013','linziang@example.edu'),
('2024014','黄书瑶','女','艺术设计学院','环境设计','环设2201',2024,'13800000014','huangshuyao@example.edu'),

('2025001','马若溪','女','经济管理学院','工商管理','工商2301',2025,'13800000015','maruoxi@example.edu'),
('2025002','徐博文','男','计算机与信息工程学院','软件工程','软工2301',2025,'13800000016','xubowen@example.edu'),
('2025003','朱一鸣','男','机械工程学院','智能制造工程','智造2301',2025,'13800000017','zhuyiming@example.edu'),
('2025004','胡晓彤','女','艺术设计学院','数字媒体艺术','数媒2301',2025,'13800000018','huxiaotong@example.edu'),
('2025005','郭明哲','男','电子与通信工程学院','通信工程','通信2301',2025,'13800000019','guomingzhe@example.edu'),
('2025006','林静怡','女','外国语学院','翻译','翻译2301',2025,'13800000020','linjingyi@example.edu'),
('2025007','罗嘉豪','男','材料科学与工程学院','高分子材料与工程','材料2302',2025,'13800000021','luojiahao@example.edu'),
('2025008','梁诗涵','女','土木工程学院','工程管理','工管2301',2025,'13800000022','liangshihan@example.edu'),
('2025009','宋宇航','男','计算机与信息工程学院','数据科学与大数据技术','数据2301',2025,'13800000023','songyuhang@example.edu'),
('2025010','唐婉清','女','经济管理学院','会计学','会计2302',2025,'13800000024','tangwanqing@example.edu'),
('2025011','许景行','男','电子与通信工程学院','电子信息工程','电子2302',2025,'13800000025','xujingxing@example.edu'),
('2025012','邓雅文','女','外国语学院','英语','英语2302',2025,'13800000026','dengyawen@example.edu'),
('2025013','冯子轩','男','机械工程学院','机械设计制造及其自动化','机械2301',2025,'13800000027','fengzixuan@example.edu'),
('2025014','韩雨晴','女','艺术设计学院','视觉传达设计','视传2302',2025,'13800000028','hanyuqing@example.edu'),

('2026001','曹致远','男','计算机与信息工程学院','软件工程','软工2401',2026,'13800000029','caozhiyuan@example.edu'),
('2026002','彭思琪','女','经济管理学院','金融学','金融2401',2026,'13800000030','pengsiqi@example.edu'),
('2026003','曾浩宇','男','机械工程学院','智能制造工程','智造2401',2026,'13800000031','zenghaoyu@example.edu'),
('2026004','肖若彤','女','电子与通信工程学院','通信工程','通信2401',2026,'13800000032','xiaoruotong@example.edu'),
('2026005','田家宁','男','材料科学与工程学院','材料科学与工程','材料2401',2026,'13800000033','tianjianing@example.edu'),
('2026006','董欣然','女','外国语学院','英语','英语2401',2026,'13800000034','dongxinran@example.edu'),
('2026007','袁子涵','男','土木工程学院','土木工程','土木2401',2026,'13800000035','yuanzihan@example.edu'),
('2026008','潘星辰','女','计算机与信息工程学院','计算机科学与技术','计科2401',2026,'13800000036','panxingchen@example.edu'),
('2026009','于思齐','男','经济管理学院','会计学','会计2401',2026,'13800000037','yusiqi@example.edu'),
('2026010','蒋沐阳','女','艺术设计学院','数字媒体艺术','数媒2401',2026,'13800000038','jiangmuyang@example.edu'),
('2026011','蔡雨萱','女','外国语学院','日语','日语2401',2026,'13800000039','caiyuxuan@example.edu'),
('2026012','余泽楷','男','电子与通信工程学院','电子信息工程','电子2401',2026,'13800000040','yuzechao@example.edu'),
('2026013','杜若涵','女','机械工程学院','机械设计制造及其自动化','机械2401',2026,'13800000041','duruohan@example.edu'),
('2026014','叶承宇','男','材料科学与工程学院','高分子材料与工程','材料2402',2026,'13800000042','yechengyu@example.edu');

INSERT INTO employment_destination(student_id,destination_type,company_name,industry,work_region,position_name,status,destination_date,audit_remark) VALUES
(1,'签约就业','云启科技有限公司','信息技术','上海','Java开发工程师','审核通过','2024-06-18','材料齐全'),
(2,'升学','北京大学','教育','北京','硕士研究生','审核通过','2024-06-12','录取通知已核验'),
(3,'签约就业','华东智能制造有限公司','制造业','苏州','机械工程师','审核通过','2024-07-02','协议已归档'),
(4,'自主创业','欣禾咨询工作室','商务服务','杭州','创始人','审核通过','2024-06-28','营业执照已核验'),
(5,'灵活就业','星河数字传媒','文化传媒','深圳','新媒体运营','审核通过','2024-06-21','灵活就业协议已提交'),
(6,'升学','复旦大学','教育','上海','硕士研究生','审核通过','2024-06-15','录取通知已核验'),
(7,'签约就业','中南建筑设计院','建筑业','武汉','助理设计师','审核通过','2024-07-05','协议已归档'),
(8,'签约就业','北方材料研究院','制造业','天津','材料研发员','审核通过','2024-06-30','协议已归档'),
(9,'待就业',NULL,NULL,NULL,NULL,'审核通过','2024-06-25','暂未落实去向'),
(10,'签约就业','海纳金融服务中心','金融业','上海','数据分析师','审核通过','2024-06-19','协议已归档'),
(11,'升学','浙江大学','教育','杭州','硕士研究生','审核通过','2024-06-16','录取通知已核验'),
(12,'签约就业','蓝海外国语学校','教育','南京','英语教师','审核通过','2024-06-22','协议已归档'),
(13,'灵活就业','悦动科技','信息技术','成都','前端开发工程师','审核驳回','2024-06-16','就业证明材料不完整'),

(15,'签约就业','量子信息科技','信息技术','北京','算法工程师','审核通过','2025-06-20','协议已归档'),
(16,'升学','上海交通大学','教育','上海','硕士研究生','审核通过','2025-06-18','录取通知已核验'),
(17,'签约就业','华中装备制造','制造业','武汉','机械设计工程师','审核通过','2025-06-27','协议已归档'),
(18,'自主创业','青禾设计工作室','商务服务','杭州','品牌设计师','审核通过','2025-06-24','营业执照已核验'),
(19,'签约就业','南方会计师事务所','商务服务','广州','审计助理','审核通过','2025-07-01','协议已归档'),
(20,'升学','南京大学','教育','南京','硕士研究生','审核通过','2025-06-17','录取通知已核验'),
(21,'灵活就业','光影数字科技','文化传媒','上海','视频剪辑师','审核通过','2025-06-29','灵活就业协议已提交'),
(22,'签约就业','新材科技有限公司','制造业','苏州','工艺工程师','审核通过','2025-07-03','协议已归档'),
(23,'待就业',NULL,NULL,NULL,NULL,'审核通过','2025-06-30','继续备考'),
(24,'签约就业','城建规划设计院','建筑业','郑州','规划助理','审核通过','2025-06-26','协议已归档'),
(25,'升学','武汉大学','教育','武汉','硕士研究生','审核通过','2025-06-19','录取通知已核验'),
(26,'签约就业','星辰教育集团','教育','北京','课程顾问','审核通过','2025-07-02','协议已归档'),
(27,'签约就业','恒远物流集团','交通运输','宁波','供应链管理','待审核','2025-07-08',NULL),
(28,'其他','大学生志愿服务西部计划','公共服务','西安','志愿者','审核通过','2025-07-01','服务证明已提交'),

(29,'签约就业','云启科技有限公司','信息技术','上海','Java开发工程师','审核通过','2026-06-11','协议已归档'),
(30,'升学','北京大学','教育','北京','硕士研究生','审核通过','2026-06-10','录取通知已核验'),
(31,'签约就业','华东智能制造有限公司','制造业','苏州','机械工程师','待审核','2026-06-09',NULL),
(32,'自主创业','欣禾咨询工作室','商务服务','杭州','创始人','待审核','2026-06-08',NULL),
(33,'升学','复旦大学','教育','上海','硕士研究生','审核通过','2026-06-07','录取通知已核验'),
(34,'签约就业','星河数字传媒','文化传媒','深圳','新媒体运营','审核通过','2026-06-14','协议已归档'),
(35,'灵活就业','悦动科技','信息技术','成都','前端开发工程师','待审核','2026-06-12',NULL),
(36,'签约就业','中南建筑设计院','建筑业','武汉','助理设计师','审核通过','2026-06-18','协议已归档'),
(37,'签约就业','北方材料研究院','制造业','天津','材料研发员','审核驳回','2026-06-16','需补充单位盖章证明'),
(38,'待就业',NULL,NULL,NULL,NULL,'审核通过','2026-06-20','正在求职中'),
(39,'签约就业','海纳金融服务中心','金融业','上海','数据分析师','待审核','2026-06-21',NULL),
(40,'升学','浙江大学','教育','杭州','硕士研究生','审核通过','2026-06-17','录取通知已核验'),
(41,'签约就业','蓝海外国语学校','教育','南京','英语教师','待审核','2026-06-19',NULL),
(42,'其他','海外交流项目','教育','伦敦','访问学者','审核通过','2026-06-22','项目证明已提交');

INSERT INTO app_setting(key_name,value,description) VALUES
('siteName','高校就业信息与去向分析平台','平台名称'),
('currentGraduationYear','2026','当前统计毕业年份'),
('destinationTypes','签约就业,升学,灵活就业,自主创业,待就业,其他','毕业去向类别配置'),
('auditPolicy','学院初审 + 校级复核','就业信息审核策略'),
('autoApprove','false','是否开启简单信息自动审核'),
('backupNotice','每周日 02:00 自动备份','数据备份策略说明');

INSERT INTO notice(title,content,level,status,published_at) VALUES
('关于2026届毕业生就业数据填报的通知','请各学院于6月30日前完成毕业生就业去向填报与初审工作。','重要','已发布','2026-06-01 09:00:00'),
('就业信息审核流程更新说明','新增审核驳回备注字段，所有驳回操作需填写原因，便于学生修改后重新提交。','普通','已发布','2026-06-12 14:30:00'),
('毕业生就业质量调查问卷发布','2026届毕业生就业质量年度调查已开放，请及时组织学生参与。','普通','已发布','2026-07-03 10:00:00'),
('系统维护通知','系统将于每周日 00:00-06:00 进行例行维护，期间可能影响数据同步。','提醒','已发布','2026-08-18 16:00:00');

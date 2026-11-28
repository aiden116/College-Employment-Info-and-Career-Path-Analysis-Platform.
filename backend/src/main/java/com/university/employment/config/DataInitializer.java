package com.university.employment.config;

import com.university.employment.entity.AppSetting;
import com.university.employment.entity.College;
import com.university.employment.entity.Notice;
import com.university.employment.entity.UserAccount;
import com.university.employment.repository.AppSettingRepository;
import com.university.employment.repository.CollegeRepository;
import com.university.employment.repository.NoticeRepository;
import com.university.employment.repository.UserAccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {
    private final UserAccountRepository users;
    private final CollegeRepository colleges;
    private final AppSettingRepository settings;
    private final NoticeRepository notices;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public DataInitializer(UserAccountRepository users,
                           CollegeRepository colleges,
                           AppSettingRepository settings,
                           NoticeRepository notices) {
        this.users = users;
        this.colleges = colleges;
        this.settings = settings;
        this.notices = notices;
    }

    @Override
    public void run(String... args) {
        if (users.count() == 0) {
            users.saveAll(List.of(
                    user("admin", "admin123", "系统管理员", "超级管理员", null),
                    user("teacher", "123456", "就业指导教师", "就业指导教师", null),
                    user("college", "123456", "学院管理员", "学院管理员", "计算机与信息工程学院")
            ));
        }

        if (colleges.count() == 0) {
            colleges.saveAll(List.of(
                    college("计算机与信息工程学院", "CS", "软件工程、数据科学与大数据技术、计算机科学与技术"),
                    college("电子与通信工程学院", "EC", "电子信息工程、通信工程、集成电路设计"),
                    college("机械工程学院", "ME", "机械设计制造及其自动化、智能制造工程"),
                    college("经济管理学院", "EM", "会计学、工商管理、金融学"),
                    college("外国语学院", "FL", "英语、日语、翻译"),
                    college("艺术设计学院", "AD", "视觉传达设计、环境设计、数字媒体艺术"),
                    college("材料科学与工程学院", "MS", "材料科学与工程、高分子材料与工程"),
                    college("土木工程学院", "CE", "土木工程、工程管理、建筑学")
            ));
        }

        if (settings.count() == 0) {
            settings.saveAll(List.of(
                    setting("siteName", "高校就业信息与去向分析平台", "平台名称"),
                    setting("currentGraduationYear", "2026", "当前统计毕业年份"),
                    setting("destinationTypes", "签约就业,升学,灵活就业,自主创业,待就业,其他", "毕业去向类别配置"),
                    setting("auditPolicy", "学院初审 + 校级复核", "就业信息审核策略"),
                    setting("autoApprove", "false", "是否开启简单信息自动审核"),
                    setting("backupNotice", "每周日 02:00 自动备份", "数据备份策略说明")
            ));
        }

        if (notices.count() == 0) {
            notices.saveAll(List.of(
                    notice("关于2026届毕业生就业数据填报的通知", "请各学院于6月30日前完成毕业生就业去向填报与初审工作。", "重要", 20),
                    notice("就业信息审核流程更新说明", "新增审核驳回备注字段，所有驳回操作需填写原因，便于学生修改后重新提交。", "普通", 12),
                    notice("毕业生就业质量调查问卷发布", "2026届毕业生就业质量年度调查已开放，请及时组织学生参与。", "普通", 7),
                    notice("系统维护通知", "系统将于每周日 00:00-06:00 进行例行维护，期间可能影响数据同步。", "提醒", 2)
            ));
        }
    }

    private UserAccount user(String username, String password, String name, String role, String college) {
        UserAccount user = new UserAccount();
        user.setUsername(username);
        user.setPasswordHash(encoder.encode(password));
        user.setName(name);
        user.setRole(role);
        user.setCollege(college);
        user.setStatus("启用");
        return user;
    }

    private College college(String name, String code, String description) {
        College college = new College();
        college.setName(name);
        college.setCode(code);
        college.setDescription(description);
        college.setStatus("正常");
        return college;
    }

    private AppSetting setting(String key, String value, String description) {
        AppSetting setting = new AppSetting();
        setting.setKey(key);
        setting.setValue(value);
        setting.setDescription(description);
        return setting;
    }

    private Notice notice(String title, String content, String level, long daysAgo) {
        Notice notice = new Notice();
        notice.setTitle(title);
        notice.setContent(content);
        notice.setLevel(level);
        notice.setStatus("已发布");
        notice.setPublishedAt(LocalDateTime.now().minusDays(daysAgo));
        return notice;
    }
}

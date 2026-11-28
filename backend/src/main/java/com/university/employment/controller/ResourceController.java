package com.university.employment.controller;

import com.university.employment.entity.*;
import com.university.employment.repository.*;
import com.university.employment.service.AuthService;
import com.university.employment.service.StatisticsService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ResourceController {
    private final StudentRepository students;
    private final EmploymentDestinationRepository destinations;
    private final CollegeRepository colleges;
    private final UserAccountRepository users;
    private final AppSettingRepository settings;
    private final NoticeRepository notices;
    private final StatisticsService statistics;
    private final AuthService auth;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public ResourceController(StudentRepository students,
                              EmploymentDestinationRepository destinations,
                              CollegeRepository colleges,
                              UserAccountRepository users,
                              AppSettingRepository settings,
                              NoticeRepository notices,
                              StatisticsService statistics,
                              AuthService auth) {
        this.students = students;
        this.destinations = destinations;
        this.colleges = colleges;
        this.users = users;
        this.settings = settings;
        this.notices = notices;
        this.statistics = statistics;
        this.auth = auth;
    }

    /* ---------------- 学生档案 ---------------- */

    @GetMapping("/students")
    public List<Student> listStudents(@RequestParam(required = false) String q,
                                      @RequestParam(required = false) String college,
                                      @RequestParam(required = false) Integer year) {
        return students.search(blankToNull(q), blankToNull(college), year);
    }

    @PostMapping("/students")
    public ResponseEntity<?> addStudent(@RequestBody(required = false) Map<String, Object> body) {
        Student student = new Student();
        applyStudent(student, body);
        String no = student.getStudentNo();
        if (no == null || student.getName() == null || student.getCollege() == null || student.getMajor() == null) {
            return bad("请填写学号、姓名、学院和专业");
        }
        if (students.existsByStudentNo(no)) {
            return bad("学号已存在，请检查后重试");
        }
        return ResponseEntity.ok(students.save(student));
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<?> updateStudent(@PathVariable Long id,
                                           @RequestBody(required = false) Map<String, Object> body) {
        Optional<Student> existing = students.findById(id);
        if (existing.isEmpty()) return notFound();
        Student student = existing.get();
        applyStudent(student, body);
        if (student.getStudentNo() == null || student.getName() == null
                || student.getCollege() == null || student.getMajor() == null) {
            return bad("请填写学号、姓名、学院和专业");
        }
        if (students.existsByStudentNoAndIdNot(student.getStudentNo(), id)) {
            return bad("学号已存在，请检查后重试");
        }
        return ResponseEntity.ok(students.save(student));
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable Long id) {
        if (!students.existsById(id)) return notFound();
        students.deleteById(id);
        return ok();
    }

    /* ---------------- 就业去向 ---------------- */

    @GetMapping("/destinations")
    public List<Map<String, Object>> listDestinations(@RequestParam(required = false) Integer year,
                                                      @RequestParam(required = false) String college,
                                                      @RequestParam(required = false) String status,
                                                      @RequestParam(required = false) String type,
                                                      @RequestParam(required = false) String q) {
        return statistics.destinationList(year, blankToNull(college), blankToNull(status),
                blankToNull(type), blankToNull(q));
    }

    @PostMapping("/destinations")
    public ResponseEntity<?> addDestination(@RequestBody(required = false) Map<String, Object> body) {
        EmploymentDestination destination = new EmploymentDestination();
        applyDestination(destination, body);
        ResponseEntity<?> validation = validateDestination(destination);
        if (validation != null) return validation;
        return ResponseEntity.ok(destinations.save(destination));
    }

    @PutMapping("/destinations/{id}")
    public ResponseEntity<?> updateDestination(@PathVariable Long id,
                                               @RequestBody(required = false) Map<String, Object> body) {
        Optional<EmploymentDestination> existing = destinations.findById(id);
        if (existing.isEmpty()) return notFound();
        EmploymentDestination destination = existing.get();
        String oldStatus = destination.getStatus();
        applyDestination(destination, body);
        ResponseEntity<?> validation = validateDestination(destination);
        if (validation != null) return validation;
        if (!Objects.equals(oldStatus, destination.getStatus()) && !hasText(destination.getAuditRemark())) {
            destination.setAuditRemark("管理员手动调整审核状态");
        }
        return ResponseEntity.ok(destinations.save(destination));
    }

    @DeleteMapping("/destinations/{id}")
    public ResponseEntity<?> deleteDestination(@PathVariable Long id) {
        if (!destinations.existsById(id)) return notFound();
        destinations.deleteById(id);
        return ok();
    }

    /* ---------------- 审核工作流 ---------------- */

    @GetMapping("/audit")
    public List<Map<String, Object>> listAudit(@RequestParam(required = false) String status,
                                               @RequestParam(required = false) String q) {
        String auditStatus = hasText(status) ? status : "待审核";
        return statistics.destinationList(null, null, auditStatus, null, blankToNull(q));
    }

    @PutMapping("/audit/{id}")
    public ResponseEntity<?> audit(@PathVariable Long id,
                                   @RequestBody(required = false) Map<String, Object> body) {
        Optional<EmploymentDestination> found = destinations.findById(id);
        if (found.isEmpty()) return notFound();
        EmploymentDestination destination = found.get();
        String status = str(body, "status");
        if (!"审核通过".equals(status) && !"审核驳回".equals(status)) {
            return bad("审核状态只能是审核通过或审核驳回");
        }
        String remark = str(body, "auditRemark");
        if ("审核驳回".equals(status) && !hasText(remark)) {
            return bad("驳回时请填写审核备注");
        }
        destination.setStatus(status);
        destination.setAuditRemark(hasText(remark) ? remark : "审核通过");
        return ResponseEntity.ok(destinations.save(destination));
    }

    @PostMapping("/audit/batch")
    public ResponseEntity<?> batchAudit(@RequestBody(required = false) Map<String, Object> body) {
        String status = str(body, "status");
        if (!"审核通过".equals(status) && !"审核驳回".equals(status)) {
            return bad("审核状态只能是审核通过或审核驳回");
        }
        String remark = str(body, "auditRemark");
        if ("审核驳回".equals(status) && !hasText(remark)) {
            return bad("批量驳回时请填写审核备注");
        }
        Object rawIds = body == null ? null : body.get("ids");
        if (!(rawIds instanceof Collection<?> collection) || collection.isEmpty()) {
            return bad("请先选择需要处理的记录");
        }
        int count = 0;
        for (Object rawId : collection) {
            Long id = toLong(rawId);
            if (id == null) continue;
            Optional<EmploymentDestination> found = destinations.findById(id);
            if (found.isEmpty()) continue;
            EmploymentDestination destination = found.get();
            destination.setStatus(status);
            destination.setAuditRemark(hasText(remark) ? remark : "批量审核通过");
            destinations.save(destination);
            count++;
        }
        return ResponseEntity.ok(obj("success", true, "count", count));
    }

    /* ---------------- 学院与专业 ---------------- */

    @GetMapping("/colleges")
    public List<Map<String, Object>> listColleges(@RequestParam(required = false) Integer year) {
        return statistics.collegeStats(year);
    }

    @PostMapping("/colleges")
    public ResponseEntity<?> addCollege(@RequestBody(required = false) Map<String, Object> body) {
        College college = new College();
        applyCollege(college, body);
        if (!hasText(college.getName())) return bad("请填写学院名称");
        if (colleges.existsByName(college.getName())) return bad("学院名称已存在");
        return ResponseEntity.ok(colleges.save(college));
    }

    @PutMapping("/colleges/{id}")
    public ResponseEntity<?> updateCollege(@PathVariable Long id,
                                           @RequestBody(required = false) Map<String, Object> body) {
        Optional<College> found = colleges.findById(id);
        if (found.isEmpty()) return notFound();
        College college = found.get();
        String oldName = college.getName();
        applyCollege(college, body);
        if (!hasText(college.getName())) return bad("请填写学院名称");
        if (colleges.existsByNameAndIdNot(college.getName(), id)) return bad("学院名称已存在");
        College saved = colleges.save(college);

        if (oldName != null && !oldName.equals(college.getName())) {
            for (Student student : students.findAll()) {
                if (oldName.equals(student.getCollege())) {
                    student.setCollege(college.getName());
                    students.save(student);
                }
            }
            for (UserAccount user : users.findAllByOrderByIdAsc()) {
                if (oldName.equals(user.getCollege())) {
                    user.setCollege(college.getName());
                    users.save(user);
                }
            }
        }
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/colleges/{id}")
    public ResponseEntity<?> deleteCollege(@PathVariable Long id) {
        if (!colleges.existsById(id)) return notFound();
        colleges.deleteById(id);
        return ok();
    }

    /* ---------------- 用户与权限 ---------------- */

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (UserAccount user : users.findAllByOrderByIdAsc()) {
            Map<String, Object> item = auth.toUserMap(user);
            item.put("status", user.getStatus());
            item.put("lastLoginAt", user.getLastLoginAt());
            item.put("createdAt", user.getCreatedAt());
            result.add(item);
        }
        return result;
    }

    @PostMapping("/users")
    public ResponseEntity<?> addUser(@RequestBody(required = false) Map<String, Object> body) {
        UserAccount user = new UserAccount();
        applyUser(user, body);
        if (!hasText(user.getUsername())) return bad("请填写登录账号");
        String password = str(body, "password");
        if (!hasText(password)) return bad("请填写初始密码");
        if (users.existsByUsername(user.getUsername())) return bad("登录账号已存在");
        user.setPasswordHash(encoder.encode(password));
        users.save(user);
        return ResponseEntity.ok(publicUser(user));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id,
                                        @RequestBody(required = false) Map<String, Object> body) {
        Optional<UserAccount> found = users.findById(id);
        if (found.isEmpty()) return notFound();
        UserAccount user = found.get();
        String oldUsername = user.getUsername();
        applyUser(user, body);
        if (!hasText(user.getUsername())) return bad("请填写登录账号");
        if (users.existsByUsernameAndIdNot(user.getUsername(), id)) return bad("登录账号已存在");
        String password = str(body, "password");
        if (hasText(password)) user.setPasswordHash(encoder.encode(password));
        users.save(user);
        if (!oldUsername.equals(user.getUsername()) || !"启用".equals(user.getStatus())) {
            auth.invalidateUser(oldUsername);
        }
        return ResponseEntity.ok(publicUser(user));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id, HttpServletRequest request) {
        Optional<UserAccount> found = users.findById(id);
        if (found.isEmpty()) return notFound();
        Object current = request.getAttribute("currentUser");
        if (current instanceof Map<?, ?> map && Objects.equals(map.get("id"), id)) {
            return bad("不能删除当前登录账号");
        }
        auth.invalidateUser(found.get().getUsername());
        users.deleteById(id);
        return ok();
    }

    /* ---------------- 系统设置与公告 ---------------- */

    @GetMapping("/settings")
    public List<AppSetting> listSettings() {
        return settings.findAllByOrderByKeyAsc();
    }

    @PutMapping("/settings")
    public ResponseEntity<?> saveSettings(@RequestBody(required = false) List<Map<String, Object>> body) {
        if (body == null) return bad("请求内容不能为空");
        for (Map<String, Object> item : body) {
            String key = str(item, "key");
            if (!hasText(key)) continue;
            AppSetting setting = settings.findById(key).orElse(new AppSetting());
            setting.setKey(key);
            setting.setValue(str(item, "value"));
            setting.setDescription(str(item, "description"));
            settings.save(setting);
        }
        return ResponseEntity.ok(settings.findAllByOrderByKeyAsc());
    }

    @GetMapping("/notices")
    public List<Notice> listNotices() {
        return notices.findAllByOrderByPublishedAtDesc();
    }

    @PostMapping("/notices")
    public ResponseEntity<?> addNotice(@RequestBody(required = false) Map<String, Object> body) {
        Notice notice = new Notice();
        applyNotice(notice, body);
        if (!hasText(notice.getTitle())) return bad("请填写公告标题");
        return ResponseEntity.ok(notices.save(notice));
    }

    @DeleteMapping("/notices/{id}")
    public ResponseEntity<?> deleteNotice(@PathVariable Long id) {
        if (!notices.existsById(id)) return notFound();
        notices.deleteById(id);
        return ok();
    }

    /* ---------------- 内部方法 ---------------- */

    private ResponseEntity<?> validateDestination(EmploymentDestination destination) {
        if (destination.getStudentId() == null) return bad("请选择关联学生");
        if (!students.existsById(destination.getStudentId())) return bad("关联学生不存在");
        if (!hasText(destination.getDestinationType())) return bad("请选择毕业去向");
        return null;
    }

    private void applyStudent(Student student, Map<String, Object> body) {
        if (body == null) return;
        student.setStudentNo(str(body, "studentNo"));
        student.setName(str(body, "name"));
        student.setGender(defaultString(str(body, "gender"), "未填写"));
        student.setCollege(str(body, "college"));
        student.setMajor(str(body, "major"));
        student.setClassName(str(body, "className"));
        Integer year = intVal(body, "graduationYear");
        student.setGraduationYear(year == null ? 2026 : year);
        student.setPhone(str(body, "phone"));
        student.setEmail(str(body, "email"));
    }

    private void applyDestination(EmploymentDestination destination, Map<String, Object> body) {
        if (body == null) return;
        destination.setStudentId(longVal(body, "studentId"));
        destination.setDestinationType(str(body, "destinationType"));
        destination.setCompanyName(str(body, "companyName"));
        destination.setIndustry(str(body, "industry"));
        destination.setWorkRegion(str(body, "workRegion"));
        destination.setPositionName(str(body, "positionName"));
        destination.setStatus(defaultString(str(body, "status"), "待审核"));
        destination.setDestinationDate(dateVal(body, "destinationDate"));
        destination.setAuditRemark(str(body, "auditRemark"));
    }

    private void applyCollege(College college, Map<String, Object> body) {
        if (body == null) return;
        college.setName(str(body, "name"));
        college.setCode(str(body, "code"));
        college.setDescription(str(body, "description"));
        college.setStatus(defaultString(str(body, "status"), "正常"));
    }

    private void applyUser(UserAccount user, Map<String, Object> body) {
        if (body == null) return;
        user.setUsername(str(body, "username"));
        user.setName(str(body, "name"));
        user.setRole(defaultString(str(body, "role"), "学院管理员"));
        user.setCollege(str(body, "college"));
        user.setStatus(defaultString(str(body, "status"), "启用"));
    }

    private void applyNotice(Notice notice, Map<String, Object> body) {
        if (body == null) return;
        notice.setTitle(str(body, "title"));
        notice.setContent(str(body, "content"));
        notice.setLevel(defaultString(str(body, "level"), "普通"));
        notice.setStatus(defaultString(str(body, "status"), "已发布"));
        LocalDate publishedAt = dateVal(body, "publishedAt");
        notice.setPublishedAt(publishedAt == null ? null : publishedAt.atStartOfDay());
    }

    private Map<String, Object> publicUser(UserAccount user) {
        Map<String, Object> map = auth.toUserMap(user);
        map.put("status", user.getStatus());
        map.put("lastLoginAt", user.getLastLoginAt());
        map.put("createdAt", user.getCreatedAt());
        return map;
    }

    private static String str(Map<String, Object> body, String key) {
        if (body == null || !body.containsKey(key) || body.get(key) == null) return null;
        String value = String.valueOf(body.get(key)).trim();
        return value.isEmpty() ? null : value;
    }

    private static Integer intVal(Map<String, Object> body, String key) {
        String value = str(body, key);
        if (value == null) return null;
        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private static Long longVal(Map<String, Object> body, String key) {
        String value = str(body, key);
        if (value == null) return null;
        try {
            return Long.valueOf(value);
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private static Long toLong(Object value) {
        if (value == null) return null;
        try {
            return Long.valueOf(String.valueOf(value));
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private static LocalDate dateVal(Map<String, Object> body, String key) {
        String value = str(body, key);
        if (value == null) return null;
        try {
            return LocalDate.parse(value.length() > 10 ? value.substring(0, 10) : value);
        } catch (Exception ignored) {
            return null;
        }
    }

    private static String defaultString(String value, String fallback) {
        return hasText(value) ? value : fallback;
    }

    private static String blankToNull(String value) {
        return hasText(value) ? value.trim() : null;
    }

    private static boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private static ResponseEntity<?> ok() {
        return ResponseEntity.ok(obj("success", true));
    }

    private static ResponseEntity<?> bad(String message) {
        return ResponseEntity.badRequest().body(obj("message", message));
    }

    private static ResponseEntity<?> notFound() {
        return ResponseEntity.status(404).body(obj("message", "记录不存在或已被删除"));
    }

    private static Map<String, Object> obj(Object... keyValues) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < keyValues.length; i += 2) {
            map.put(String.valueOf(keyValues[i]), keyValues[i + 1]);
        }
        return map;
    }
}

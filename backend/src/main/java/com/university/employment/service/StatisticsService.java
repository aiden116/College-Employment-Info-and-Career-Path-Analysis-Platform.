package com.university.employment.service;

import com.university.employment.entity.College;
import com.university.employment.entity.EmploymentDestination;
import com.university.employment.entity.Student;
import com.university.employment.repository.CollegeRepository;
import com.university.employment.repository.EmploymentDestinationRepository;
import com.university.employment.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class StatisticsService {
    private static final String APPROVED = "审核通过";
    private static final String PENDING = "待审核";
    private static final String STUDY = "升学";
    private static final Set<String> EMPLOYED_TYPES = Set.of("签约就业", "灵活就业", "自主创业");
    private static final List<String> ALL_TYPES = List.of("签约就业", "升学", "灵活就业", "自主创业", "待就业", "其他");

    private final StudentRepository students;
    private final EmploymentDestinationRepository destinations;
    private final CollegeRepository colleges;

    public StatisticsService(StudentRepository students,
                             EmploymentDestinationRepository destinations,
                             CollegeRepository colleges) {
        this.students = students;
        this.destinations = destinations;
        this.colleges = colleges;
    }

    public Map<String, Object> overview(Integer year, String college) {
        List<Student> studentList = students(year, college);
        List<DestRow> rows = rows(year, college);

        Set<Long> employedIds = new HashSet<>();
        Set<Long> studyIds = new HashSet<>();
        int signed = 0, flexible = 0, entrepreneur = 0, approvedRows = 0, pendingRows = 0, rejectedRows = 0;

        for (DestRow row : rows) {
            EmploymentDestination d = row.d;
            String status = d.getStatus();
            String type = d.getDestinationType();
            if (APPROVED.equals(status)) {
                approvedRows++;
                if (EMPLOYED_TYPES.contains(type)) {
                    employedIds.add(row.s.getId());
                    if ("签约就业".equals(type)) signed++;
                    else if ("灵活就业".equals(type)) flexible++;
                    else if ("自主创业".equals(type)) entrepreneur++;
                } else if (STUDY.equals(type)) {
                    studyIds.add(row.s.getId());
                }
            } else if (PENDING.equals(status)) {
                pendingRows++;
            } else if ("审核驳回".equals(status)) {
                rejectedRows++;
            }
        }

        Set<Long> settledIds = new HashSet<>(employedIds);
        settledIds.addAll(studyIds);
        int graduateCount = studentList.size();
        int pendingCount = Math.max(0, graduateCount - settledIds.size());
        long collegeCount = studentList.stream().map(Student::getCollege).filter(Objects::nonNull).distinct().count();

        return obj(
                "year", year,
                "graduateCount", graduateCount,
                "employmentCount", employedIds.size(),
                "settlementCount", settledIds.size(),
                "furtherStudyCount", studyIds.size(),
                "employmentRate", percent(settledIds.size(), graduateCount),
                "pendingCount", pendingCount,
                "destinationCount", rows.size(),
                "approvedDestinationCount", approvedRows,
                "pendingDestinationCount", pendingRows,
                "pendingAuditCount", pendingRows,
                "rejectedCount", rejectedRows,
                "signedCount", signed,
                "flexibleCount", flexible,
                "entrepreneurshipCount", entrepreneur,
                "collegeCount", collegeCount
        );
    }

    public Map<String, Object> trend(String college) {
        List<Integer> years = students(null, college).stream()
                .map(Student::getGraduationYear)
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .toList();

        List<String> yearLabels = new ArrayList<>();
        List<Double> rates = new ArrayList<>();
        List<Double> studyRates = new ArrayList<>();
        List<Integer> graduates = new ArrayList<>();

        for (Integer year : years) {
            Map<String, Object> item = overview(year, college);
            yearLabels.add(String.valueOf(year));
            rates.add((Double) item.get("employmentRate"));
            studyRates.add(percent(((Number) item.get("furtherStudyCount")).intValue(),
                    ((Number) item.get("graduateCount")).intValue()));
            graduates.add(((Number) item.get("graduateCount")).intValue());
        }

        return obj("years", yearLabels, "rates", rates, "studyRates", studyRates, "graduates", graduates);
    }

    public List<Map<String, Object>> destinationStats(Integer year, String college) {
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (String type : ALL_TYPES) {
            counts.put(type, 0);
        }
        for (DestRow row : rows(year, college)) {
            if (APPROVED.equals(row.d.getStatus())) {
                counts.merge(row.d.getDestinationType(), 1, Integer::sum);
            }
        }
        List<Map<String, Object>> result = new ArrayList<>();
        counts.forEach((name, value) -> result.add(obj("name", name, "value", value)));
        return result;
    }

    public List<Map<String, Object>> collegeStats(Integer year) {
        Map<String, College> collegeMap = new LinkedHashMap<>();
        for (College college : colleges.findAllByOrderByIdAsc()) {
            collegeMap.put(college.getName(), college);
        }
        for (Student student : students(year, null)) {
            if (student.getCollege() != null) {
                collegeMap.putIfAbsent(student.getCollege(), null);
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (String name : collegeMap.keySet()) {
            College college = collegeMap.get(name);
            Map<String, Object> overview = overview(year, name);
            result.add(obj(
                    "id", college == null ? null : college.getId(),
                    "name", name,
                    "code", college == null ? "" : college.getCode(),
                    "description", college == null ? "" : college.getDescription(),
                    "status", college == null ? "正常" : college.getStatus(),
                    "total", overview.get("graduateCount"),
                    "employed", overview.get("employmentCount"),
                    "study", overview.get("furtherStudyCount"),
                    "settled", overview.get("settlementCount"),
                    "pending", overview.get("pendingCount"),
                    "pendingAudit", overview.get("pendingAuditCount"),
                    "rate", overview.get("employmentRate")
            ));
        }
        result.sort(Comparator.comparingDouble(m -> -((Number) m.get("rate")).doubleValue()));
        return result;
    }

    public List<Map<String, Object>> regionStats(Integer year, String college) {
        return groupEmployed(year, college, row -> valueOr(row.d.getWorkRegion(), "未填写"));
    }

    public List<Map<String, Object>> industryStats(Integer year, String college) {
        return groupEmployed(year, college, row -> valueOr(row.d.getIndustry(), "未填写"));
    }

    public Map<String, Object> monthlyStats(Integer year, String college) {
        int[] values = new int[12];
        for (DestRow row : rows(year, college)) {
            if (!APPROVED.equals(row.d.getStatus()) || row.d.getDestinationDate() == null) {
                continue;
            }
            int month = row.d.getDestinationDate().getMonthValue();
            values[month - 1]++;
        }

        List<String> months = new ArrayList<>();
        List<Integer> counts = new ArrayList<>();
        List<Integer> cumulative = new ArrayList<>();
        int sum = 0;
        for (int i = 0; i < 12; i++) {
            months.add((i + 1) + "月");
            counts.add(values[i]);
            sum += values[i];
            cumulative.add(sum);
        }
        return obj("months", months, "values", counts, "cumulative", cumulative, "total", sum);
    }

    public Map<String, Object> radarStats(Integer year, String college) {
        List<String> indicators = List.of("就业落实率", "升学贡献", "审核通过率", "地区覆盖", "行业多元");

        List<String> names;
        if (hasText(college)) {
            names = List.of(college);
        } else {
            Map<String, Integer> counts = new HashMap<>();
            for (Student student : students(year, null)) {
                if (student.getCollege() != null) {
                    counts.merge(student.getCollege(), 1, Integer::sum);
                }
            }
            names = counts.entrySet().stream()
                    .sorted((a, b) -> {
                        int cmp = Integer.compare(b.getValue(), a.getValue());
                        return cmp != 0 ? cmp : a.getKey().compareTo(b.getKey());
                    })
                    .limit(5)
                    .map(Map.Entry::getKey)
                    .toList();
        }

        List<Map<String, Object>> series = new ArrayList<>();
        for (String name : names) {
            List<Student> studentList = students(year, name);
            if (studentList.isEmpty()) {
                continue;
            }
            List<DestRow> rowList = rows(year, name);
            Set<Long> settledIds = new HashSet<>();
            Set<Long> studyIds = new HashSet<>();
            Set<String> regions = new HashSet<>();
            Set<String> industries = new HashSet<>();
            int approved = 0;

            for (DestRow row : rowList) {
                if (!APPROVED.equals(row.d.getStatus())) {
                    continue;
                }
                approved++;
                String type = row.d.getDestinationType();
                if (EMPLOYED_TYPES.contains(type) || STUDY.equals(type)) {
                    settledIds.add(row.s.getId());
                }
                if (STUDY.equals(type)) {
                    studyIds.add(row.s.getId());
                }
                if (hasText(row.d.getWorkRegion())) regions.add(row.d.getWorkRegion().trim());
                if (hasText(row.d.getIndustry())) industries.add(row.d.getIndustry().trim());
            }

            List<Double> values = List.of(
                    percent(settledIds.size(), studentList.size()),
                    percent(studyIds.size(), studentList.size()),
                    percent(approved, rowList.size()),
                    Math.min(100.0, Math.round(regions.size() * 18.0 * 10.0) / 10.0),
                    Math.min(100.0, Math.round(industries.size() * 14.0 * 10.0) / 10.0)
            );

            series.add(obj("name", name, "value", values));
        }

        return obj("indicators", indicators, "series", series);
    }

    public List<Map<String, Object>> destinationList(Integer year, String college, String status,
                                                     String type, String q) {
        String keyword = q == null ? "" : q.trim().toLowerCase();
        List<DestRow> rows = rows(year, college);
        List<Map<String, Object>> result = new ArrayList<>();

        for (DestRow row : rows) {
            if (hasText(status) && !status.equals(row.d.getStatus())) continue;
            if (hasText(type) && !type.equals(row.d.getDestinationType())) continue;
            if (hasText(keyword)) {
                String haystack = String.join(" ",
                        valueOr(row.s.getName(), ""), valueOr(row.s.getStudentNo(), ""),
                        valueOr(row.s.getCollege(), ""), valueOr(row.d.getDestinationType(), ""),
                        valueOr(row.d.getCompanyName(), ""), valueOr(row.d.getIndustry(), ""),
                        valueOr(row.d.getWorkRegion(), ""), valueOr(row.d.getPositionName(), "")).toLowerCase();
                if (!haystack.contains(keyword)) continue;
            }
            result.add(destinationMap(row));
        }

        result.sort((a, b) -> {
            Object da = a.get("destinationDate");
            Object db = b.get("destinationDate");
            if (da == null && db == null) return 0;
            if (da == null) return 1;
            if (db == null) return -1;
            return String.valueOf(db).compareTo(String.valueOf(da));
        });
        return result;
    }

    public List<Map<String, Object>> recentDestinations(int limit) {
        List<DestRow> rows = rows(null, null);
        rows.sort((a, b) -> {
            LocalDate da = a.d.getDestinationDate();
            LocalDate db = b.d.getDestinationDate();
            if (da == null && db == null) return 0;
            if (da == null) return 1;
            if (db == null) return -1;
            int cmp = db.compareTo(da);
            if (cmp != 0) return cmp;
            LocalDateTime ca = a.d.getCreatedAt();
            LocalDateTime cb = b.d.getCreatedAt();
            if (ca == null && cb == null) return 0;
            if (ca == null) return 1;
            if (cb == null) return -1;
            return cb.compareTo(ca);
        });

        List<Map<String, Object>> result = new ArrayList<>();
        for (DestRow row : rows.subList(0, Math.min(limit, rows.size()))) {
            result.add(destinationMap(row));
        }
        return result;
    }

    private Map<String, Object> destinationMap(DestRow row) {
        return obj(
                "id", row.d.getId(),
                "studentId", row.s.getId(),
                "studentName", row.s.getName(),
                "studentNo", row.s.getStudentNo(),
                "college", row.s.getCollege(),
                "major", row.s.getMajor(),
                "graduationYear", row.s.getGraduationYear(),
                "destinationType", row.d.getDestinationType(),
                "companyName", row.d.getCompanyName(),
                "industry", row.d.getIndustry(),
                "workRegion", row.d.getWorkRegion(),
                "positionName", row.d.getPositionName(),
                "status", row.d.getStatus(),
                "destinationDate", row.d.getDestinationDate(),
                "auditRemark", row.d.getAuditRemark(),
                "createdAt", row.d.getCreatedAt()
        );
    }

    public Map<String, Object> summary(Integer year, String college) {
        return obj(
                "year", year,
                "overview", overview(year, college),
                "trend", trend(college),
                "destinations", destinationStats(year, college),
                "colleges", collegeStats(year),
                "regions", regionStats(year, college),
                "industries", industryStats(year, college),
                "monthly", monthlyStats(year, college),
                "radar", radarStats(year, college),
                "recent", recentDestinations(8)
        );
    }

    private List<Map<String, Object>> groupEmployed(Integer year, String college,
                                                    java.util.function.Function<DestRow, String> keyExtractor) {
        Map<String, Integer> counts = new LinkedHashMap<>();
        int total = 0;
        for (DestRow row : rows(year, college)) {
            if (!APPROVED.equals(row.d.getStatus()) || !EMPLOYED_TYPES.contains(row.d.getDestinationType())) {
                continue;
            }
            String key = keyExtractor.apply(row);
            counts.merge(key, 1, Integer::sum);
            total++;
        }

        List<Map.Entry<String, Integer>> entries = new ArrayList<>(counts.entrySet());
        entries.sort((a, b) -> {
            int cmp = Integer.compare(b.getValue(), a.getValue());
            return cmp != 0 ? cmp : a.getKey().compareTo(b.getKey());
        });

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : entries) {
            result.add(obj("name", entry.getKey(), "value", entry.getValue(),
                    "share", percent(entry.getValue(), total)));
        }
        return result;
    }

    private List<Student> students(Integer year, String college) {
        List<Student> result = new ArrayList<>();
        for (Student student : students.findAll()) {
            if (year != null && !year.equals(student.getGraduationYear())) continue;
            if (hasText(college) && !college.equals(student.getCollege())) continue;
            result.add(student);
        }
        return result;
    }

    private List<DestRow> rows(Integer year, String college) {
        Map<Long, Student> studentMap = new HashMap<>();
        for (Student student : students.findAll()) {
            studentMap.put(student.getId(), student);
        }

        List<DestRow> result = new ArrayList<>();
        for (EmploymentDestination destination : destinations.findAll()) {
            Student student = studentMap.get(destination.getStudentId());
            if (student == null) continue;
            if (year != null && !year.equals(student.getGraduationYear())) continue;
            if (hasText(college) && !college.equals(student.getCollege())) continue;
            result.add(new DestRow(destination, student));
        }
        return result;
    }

    private static double percent(int part, int total) {
        if (total == 0) return 0.0;
        return Math.round(part * 1000.0 / total) / 10.0;
    }

    private static boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private static String valueOr(String value, String fallback) {
        return hasText(value) ? value.trim() : fallback;
    }

    private static Map<String, Object> obj(Object... keyValues) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < keyValues.length; i += 2) {
            map.put(String.valueOf(keyValues[i]), keyValues[i + 1]);
        }
        return map;
    }

    private static class DestRow {
        private final EmploymentDestination d;
        private final Student s;

        private DestRow(EmploymentDestination d, Student s) {
            this.d = d;
            this.s = s;
        }
    }
}

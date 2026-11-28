package com.university.employment.controller;

import com.university.employment.service.StatisticsService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {
    private final StatisticsService statistics;

    public StatisticsController(StatisticsService statistics) {
        this.statistics = statistics;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview(@RequestParam(required = false) Integer year,
                                        @RequestParam(required = false) String college) {
        return statistics.overview(year, college);
    }

    @GetMapping("/trend")
    public Map<String, Object> trend(@RequestParam(required = false) String college) {
        return statistics.trend(college);
    }

    @GetMapping("/destinations")
    public java.util.List<Map<String, Object>> destinations(@RequestParam(required = false) Integer year,
                                                            @RequestParam(required = false) String college) {
        return statistics.destinationStats(year, college);
    }

    @GetMapping("/colleges")
    public java.util.List<Map<String, Object>> colleges(@RequestParam(required = false) Integer year) {
        return statistics.collegeStats(year);
    }

    @GetMapping("/regions")
    public java.util.List<Map<String, Object>> regions(@RequestParam(required = false) Integer year,
                                                       @RequestParam(required = false) String college) {
        return statistics.regionStats(year, college);
    }

    @GetMapping("/industries")
    public java.util.List<Map<String, Object>> industries(@RequestParam(required = false) Integer year,
                                                          @RequestParam(required = false) String college) {
        return statistics.industryStats(year, college);
    }

    @GetMapping("/monthly")
    public Map<String, Object> monthly(@RequestParam(required = false) Integer year,
                                       @RequestParam(required = false) String college) {
        return statistics.monthlyStats(year, college);
    }

    @GetMapping("/radar")
    public Map<String, Object> radar(@RequestParam(required = false) Integer year,
                                     @RequestParam(required = false) String college) {
        return statistics.radarStats(year, college);
    }

    @GetMapping("/recent")
    public java.util.List<Map<String, Object>> recent(@RequestParam(required = false, defaultValue = "8") int limit) {
        return statistics.recentDestinations(limit);
    }

    @GetMapping("/summary")
    public Map<String, Object> summary(@RequestParam(required = false) Integer year,
                                       @RequestParam(required = false) String college) {
        return statistics.summary(year, college);
    }
}

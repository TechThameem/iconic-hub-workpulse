package com.workpulse.controller;

import com.workpulse.dto.AdminDailyReportDtos.DailyReportResponse;
import com.workpulse.service.AdminDailyReportService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin/reports")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDailyReportController {

    private final AdminDailyReportService dailyReportService;

    public AdminDailyReportController(
            AdminDailyReportService dailyReportService) {
        this.dailyReportService = dailyReportService;
    }

    @GetMapping("/daily")
    public ResponseEntity<DailyReportResponse> getDailyReports(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(
                dailyReportService.getDailyReports(date));
    }
}
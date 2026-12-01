package com.workpulse.controller;

import com.workpulse.dto.DashboardDtos.*;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.DashboardService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard/user")
    public ResponseEntity<UserDashboardResponse> userDashboard() {
        return ResponseEntity.ok(dashboardService.getUserDashboard(SecurityUtils.currentUserId()));
    }

    @GetMapping("/admin/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardResponse> adminDashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        return ResponseEntity.ok(dashboardService.getAdminDashboard(date, startDate, endDate));
    }

    @GetMapping("/admin/employees/{userId}/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminEmployeeOverviewResponse> employeeOverview(@PathVariable Long userId) {
        return ResponseEntity.ok(dashboardService.getEmployeeOverview(userId));
    }

    @GetMapping("/admin/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AuditLogResponse>> auditLogs(@PageableDefault(size = 25) Pageable pageable) {
        return ResponseEntity.ok(dashboardService.getAuditLogs(pageable));
    }
}

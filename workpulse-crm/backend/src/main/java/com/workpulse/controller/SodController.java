package com.workpulse.controller;

import com.workpulse.dto.SodDtos.*;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.SodService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sod")
public class SodController {

    private final SodService sodService;

    public SodController(SodService sodService) {
        this.sodService = sodService;
    }

    @GetMapping("/today")
    public ResponseEntity<SodReportResponse> getToday() {
        return ResponseEntity.ok(sodService.getOrCreateTodaySod(SecurityUtils.currentUserId()));
    }

    @PostMapping("/tasks")
    public ResponseEntity<SodReportResponse> addTask(@Valid @RequestBody SodTaskRequest request) {
        return ResponseEntity.ok(sodService.addTask(SecurityUtils.currentUserId(), request));
    }

    @PutMapping("/tasks/{taskId}")
    public ResponseEntity<SodReportResponse> updateTask(
            @PathVariable Long taskId,
            @Valid @RequestBody SodTaskRequest request
    ) {
        return ResponseEntity.ok(sodService.updateTask(SecurityUtils.currentUserId(), taskId, request));
    }

    @DeleteMapping("/tasks/{taskId}")
    public ResponseEntity<SodReportResponse> deleteTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(sodService.deleteTask(SecurityUtils.currentUserId(), taskId));
    }

    @PutMapping("/tasks/reorder")
    public ResponseEntity<SodReportResponse> reorderTasks(@Valid @RequestBody ReorderTasksRequest request) {
        return ResponseEntity.ok(sodService.reorderTasks(SecurityUtils.currentUserId(), request));
    }

    @PostMapping("/submit")
    public ResponseEntity<SodReportResponse> submitToday() {
        return ResponseEntity.ok(sodService.submitTodaySod(SecurityUtils.currentUserId()));
    }

    @GetMapping("/history")
    public ResponseEntity<Page<SodReportResponse>> getMyHistory(@PageableDefault(size = 15) Pageable pageable) {
        return ResponseEntity.ok(sodService.getHistory(
                SecurityUtils.currentUserId(), SecurityUtils.currentUserId(), SecurityUtils.isAdmin(), pageable));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
    public ResponseEntity<Page<SodReportResponse>> getUserHistory(
            @PathVariable Long userId,
            @PageableDefault(size = 15) Pageable pageable
    ) {
        return ResponseEntity.ok(sodService.getHistory(
                userId, SecurityUtils.currentUserId(), SecurityUtils.isAdmin(), pageable));
    }

    @PutMapping("/admin/{reportId}/correct")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SodReportResponse> adminCorrect(
            @PathVariable Long reportId,
            @Valid @RequestBody AdminSodCorrectionRequest request
    ) {
        return ResponseEntity.ok(sodService.adminCorrectSod(reportId, request, SecurityUtils.currentUserId()));
    }
}

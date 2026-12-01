package com.workpulse.controller;

import com.workpulse.dto.EodDtos.EodReportResponse;
import com.workpulse.dto.EodDtos.SubmitEodRequest;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.EodService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/eod")
public class EodController {

    private final EodService eodService;

    public EodController(EodService eodService) {
        this.eodService = eodService;
    }

    @GetMapping("/today")
    public ResponseEntity<EodReportResponse> getToday() {
        return ResponseEntity.ok(eodService.getTodayEod(SecurityUtils.currentUserId()));
    }

    @PostMapping("/submit")
    public ResponseEntity<EodReportResponse> submitToday(@Valid @RequestBody SubmitEodRequest request) {
        return ResponseEntity.ok(eodService.submitTodayEod(SecurityUtils.currentUserId(), request));
    }

    @GetMapping("/history")
    public ResponseEntity<Page<EodReportResponse>> getMyHistory(@PageableDefault(size = 15) Pageable pageable) {
        return ResponseEntity.ok(eodService.getHistory(
                SecurityUtils.currentUserId(), SecurityUtils.currentUserId(), SecurityUtils.isAdmin(), pageable));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
    public ResponseEntity<Page<EodReportResponse>> getUserHistory(
            @PathVariable Long userId,
            @PageableDefault(size = 15) Pageable pageable
    ) {
        return ResponseEntity.ok(eodService.getHistory(
                userId, SecurityUtils.currentUserId(), SecurityUtils.isAdmin(), pageable));
    }
}

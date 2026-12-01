package com.workpulse.controller;

import com.workpulse.dto.SystemSettingsDtos.SystemSettingsResponse;
import com.workpulse.dto.SystemSettingsDtos.UpdateSystemSettingsRequest;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.SystemSettingsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class SystemSettingsController {

    private final SystemSettingsService settingsService;

    public SystemSettingsController(SystemSettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public ResponseEntity<SystemSettingsResponse> getSettings() {
        return ResponseEntity.ok(settingsService.getSettings());
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemSettingsResponse> updateSettings(@Valid @RequestBody UpdateSystemSettingsRequest request) {
        return ResponseEntity.ok(settingsService.updateSettings(request, SecurityUtils.currentUserId()));
    }
}

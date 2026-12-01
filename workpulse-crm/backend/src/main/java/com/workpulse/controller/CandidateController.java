package com.workpulse.controller;

import com.workpulse.dto.CandidateDtos.CandidateProfileResponse;
import com.workpulse.dto.CandidateDtos.UpdateCandidateProfileRequest;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.CandidateProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/candidates")
public class CandidateController {

    private final CandidateProfileService candidateProfileService;

    public CandidateController(CandidateProfileService candidateProfileService) {
        this.candidateProfileService = candidateProfileService;
    }

    @GetMapping("/me")
    public ResponseEntity<CandidateProfileResponse> getMyProfile() {
        return ResponseEntity.ok(candidateProfileService.getProfile(
                SecurityUtils.currentUserId(), SecurityUtils.currentUserId(), SecurityUtils.isAdmin()));
    }

    @PutMapping("/me")
    public ResponseEntity<CandidateProfileResponse> updateMyProfile(
            @Valid @RequestBody UpdateCandidateProfileRequest request
    ) {
        return ResponseEntity.ok(candidateProfileService.updateMyProfile(SecurityUtils.currentUserId(), request));
    }

    @GetMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
    public ResponseEntity<CandidateProfileResponse> getCandidateProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(candidateProfileService.getProfile(
                userId, SecurityUtils.currentUserId(), SecurityUtils.isAdmin()));
    }
}

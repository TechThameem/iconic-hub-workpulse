package com.workpulse.controller;

import com.workpulse.dto.CandidateDtos.ResumeMetadataResponse;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.CandidateProfileService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final CandidateProfileService candidateProfileService;

    public ResumeController(CandidateProfileService candidateProfileService) {
        this.candidateProfileService = candidateProfileService;
    }

    @PostMapping(value = "/me", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeMetadataResponse> uploadMyResume(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(candidateProfileService.uploadOrReplaceResume(SecurityUtils.currentUserId(), file));
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteMyResume() {
        candidateProfileService.deleteMyResume(SecurityUtils.currentUserId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me/download")
    public ResponseEntity<Resource> downloadMyResume() {
        return serveDownload(SecurityUtils.currentUserId());
    }

    @GetMapping("/{userId}/download")
    public ResponseEntity<Resource> downloadUserResume(@PathVariable Long userId) {
        return serveDownload(userId);
    }

    private ResponseEntity<Resource> serveDownload(Long targetUserId) {
        CandidateProfileService.ResumeDownload download = candidateProfileService.downloadResume(
                targetUserId, SecurityUtils.currentUserId(), SecurityUtils.isAdmin());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + download.filename() + "\"")
                .body(download.resource());
    }
}

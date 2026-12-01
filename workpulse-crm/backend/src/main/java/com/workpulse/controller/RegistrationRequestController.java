package com.workpulse.controller;

import com.workpulse.dto.RegistrationDtos.*;
import com.workpulse.entity.RegistrationStatus;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.RegistrationRequestService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/registration-requests")
public class RegistrationRequestController {

    private final RegistrationRequestService registrationRequestService;

    public RegistrationRequestController(RegistrationRequestService registrationRequestService) {
        this.registrationRequestService = registrationRequestService;
    }

    @PostMapping
    public ResponseEntity<RegistrationRequestResponse> submitRequest(@Valid @RequestBody CreateRegistrationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(registrationRequestService.submitRequest(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<RegistrationRequestResponse>> listRequests(
            @RequestParam(required = false) RegistrationStatus status,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        return ResponseEntity.ok(registrationRequestService.listRequests(status, pageable));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApproveRegistrationResponse> approve(@PathVariable Long id) {
        return ResponseEntity.ok(registrationRequestService.approveRequest(id, SecurityUtils.currentUserId()));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<RegistrationRequestResponse> reject(
            @PathVariable Long id,
            @RequestBody(required = false) RejectRegistrationRequest body
    ) {
        String reason = body != null ? body.reason() : null;
        return ResponseEntity.ok(registrationRequestService.rejectRequest(id, SecurityUtils.currentUserId(), reason));
    }
}

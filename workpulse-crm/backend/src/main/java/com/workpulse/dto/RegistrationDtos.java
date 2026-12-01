package com.workpulse.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class RegistrationDtos {

    public record CreateRegistrationRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(max = 100) String domain
    ) {}

    public record RegistrationRequestResponse(
            Long id,
            String fullName,
            String email,
            String domain,
            String status,
            String rejectionReason,
            Instant createdAt,
            Instant reviewedAt
    ) {}

    public record RejectRegistrationRequest(
            @Size(max = 500) String reason
    ) {}

    public record ApproveRegistrationResponse(
            RegistrationRequestResponse request,
            Long createdUserId,
            String temporaryPassword
    ) {}
}

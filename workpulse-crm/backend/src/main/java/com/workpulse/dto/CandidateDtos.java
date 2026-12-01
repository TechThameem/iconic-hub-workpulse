package com.workpulse.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;

public class CandidateDtos {

    public record UpdateCandidateProfileRequest(
            @NotBlank @Size(max = 120) String fullName,
            @Size(max = 30) String phone,
            @NotBlank @Email @Size(max = 180) String email,
            LocalDate dateOfBirth,
            @Size(max = 500) String linkedinUrl,
            @Size(max = 100) String technicalDomain
    ) {}

    public record ResumeMetadataResponse(
            Long id,
            String originalFilename,
            String contentType,
            long fileSize,
            Instant uploadedAt,
            Instant updatedAt
    ) {}

    public record CandidateProfileResponse(
            Long id,
            Long userId,
            String fullName,
            String phone,
            String email,
            LocalDate dateOfBirth,
            String linkedinUrl,
            String technicalDomain,
            ResumeMetadataResponse resume,
            Instant updatedAt
    ) {}
}

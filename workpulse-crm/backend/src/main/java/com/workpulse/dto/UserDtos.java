package com.workpulse.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class UserDtos {

        public record CreateUserRequest(
                        @NotBlank @Size(max = 120) String fullName,
                        @NotBlank @Email @Size(max = 180) String email,
                        @NotBlank @Size(max = 100) String domain,
                        String role) {
        }

        public record UpdateUserRequest(
                        @NotBlank @Size(max = 120) String fullName,
                        @NotBlank @Size(max = 100) String domain,
                        Boolean active) {
        }

        public record UserResponse(
                        Long id,
                        String fullName,
                        String email,
                        String role,
                        String domain,
                        boolean active,
                        boolean mustChangePassword,
                        Instant lastActiveAt,
                        Instant createdAt) {
        }

        public record UserCreatedResponse(
                        UserResponse user,
                        String temporaryPassword) {
        }

        public record TempPasswordResponse(
                        Long userId,
                        String email,
                        String temporaryPassword) {
        }

        public record SendTemporaryPasswordEmailRequest(
                        @NotBlank @Size(max = 128) String temporaryPassword) {
        }

}

package com.workpulse.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class NotificationDtos {

    public record NotificationResponse(
            Long id,
            String type,
            String title,
            String message,
            boolean read,
            String referenceType,
            Long referenceId,
            Instant createdAt
    ) {}

    public record UnreadCountResponse(long unreadCount) {}

    public record AnnouncementRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank @Size(max = 1000) String message
    ) {}
}

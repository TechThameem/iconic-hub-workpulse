package com.workpulse.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.time.LocalTime;

public class SystemSettingsDtos {

    public record SystemSettingsResponse(
            LocalTime sodDeadlineTime,
            LocalTime eodDeadlineTime,
            String timezone,
            String workingDays,
            int gracePeriodMinutes,
            Instant updatedAt
    ) {}

    public record UpdateSystemSettingsRequest(
            @NotNull LocalTime sodDeadlineTime,
            @NotNull LocalTime eodDeadlineTime,
            @NotBlank String timezone,
            @NotBlank String workingDays,
            @Min(0) @Max(240) int gracePeriodMinutes
    ) {}
}

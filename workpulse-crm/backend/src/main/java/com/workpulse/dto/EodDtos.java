package com.workpulse.dto;

import com.workpulse.entity.EodTaskStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class EodDtos {

    public record EodTaskUpdateItem(
            @NotNull Long sodTaskId,
            @NotNull EodTaskStatus status,
            String notes
    ) {}

    public record SubmitEodRequest(
            @Valid @NotNull List<EodTaskUpdateItem> taskUpdates,
            String workCompleted,
            String challengesFaced,
            String blockers,
            String additionalWork,
            String tomorrowsPlan,
            String remarks
    ) {}

    public record EodTaskUpdateResponse(
            Long id,
            Long sodTaskId,
            String taskTitle,
            String taskPriority,
            String status,
            String notes
    ) {}

    public record EodReportResponse(
            Long id,
            Long userId,
            String userFullName,
            Long sodReportId,
            LocalDate reportDate,
            String status,
            int completionPercentage,
            String workCompleted,
            String challengesFaced,
            String blockers,
            String additionalWork,
            String tomorrowsPlan,
            String remarks,
            Instant submittedAt,
            List<EodTaskUpdateResponse> taskUpdates,
            String feedbackMessage,
            int currentStreak,
            int longestStreak
    ) {}
}

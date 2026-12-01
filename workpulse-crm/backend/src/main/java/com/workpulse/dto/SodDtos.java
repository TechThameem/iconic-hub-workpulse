package com.workpulse.dto;

import com.workpulse.entity.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class SodDtos {

    public record SodTaskRequest(
            @NotBlank @Size(max = 200) String title,
            String description,
            @NotNull TaskPriority priority,
            @Size(max = 50) String expectedCompletionTime,
            @Size(max = 120) String projectDomain,
            @Size(max = 100) String category,
            Integer sortOrder
    ) {}

    public record ReorderTasksRequest(
            @NotNull List<Long> taskIds
    ) {}

    public record SodTaskResponse(
            Long id,
            String title,
            String description,
            String priority,
            String expectedCompletionTime,
            String projectDomain,
            String category,
            int sortOrder
    ) {}

    public record SodReportResponse(
            Long id,
            Long userId,
            String userFullName,
            LocalDate reportDate,
            String status,
            Instant submittedAt,
            boolean locked,
            List<SodTaskResponse> tasks
    ) {}

    public record AdminSodCorrectionRequest(
            String status,
            Boolean locked,
            @NotBlank @Size(max = 500) String reason
    ) {}
}

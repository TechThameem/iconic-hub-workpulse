package com.workpulse.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class DashboardDtos {

    public record RecentActivityItem(
            String type,
            String title,
            String status,
            LocalDate date,
            Instant timestamp
    ) {}

    public record UserDashboardResponse(
            String fullName,
            LocalDate currentDate,
            String todaySodStatus,
            String todayEodStatus,
            int plannedTaskCount,
            int completedTaskCount,
            int pendingTaskCount,
            int currentStreak,
            int longestStreak,
            int totalOnTimeCount,
            int totalLateCount,
            int totalMissedCount,
            int onTimePercentage,
            List<RecentActivityItem> recentActivity
    ) {}

    public record DailySubmissionMetric(
            LocalDate date,
            long sodSubmittedCount,
            long eodOnTimeCount,
            long eodLateCount,
            long eodMissedCount
    ) {}

    public record UserStreakSummary(
            Long userId,
            String fullName,
            String domain,
            int currentStreak,
            int longestStreak,
            int totalOnTimeCount
    ) {}

    public record AdminDashboardResponse(
            LocalDate date,
            long totalUsers,
            long activeUsers,
            long pendingRegistrationRequests,
            long todaySodSubmissions,
            long todayEodSubmissions,
            long onTimeEodSubmissions,
            long lateEodSubmissions,
            long missedEodSubmissions,
            List<DailySubmissionMetric> dailyAnalytics,
            List<UserStreakSummary> topStreaks
    ) {}

    public record AdminEmployeeOverviewResponse(
            UserDtos.UserResponse user,
            CandidateDtos.CandidateProfileResponse candidateProfile,
            int currentStreak,
            int longestStreak,
            int totalOnTimeCount,
            int totalLateCount,
            int totalMissedCount,
            List<SodDtos.SodReportResponse> recentSods,
            List<EodDtos.EodReportResponse> recentEods
    ) {}

    public record AuditLogResponse(
            Long id,
            String actorEmail,
            String action,
            String targetType,
            Long targetId,
            String details,
            Instant createdAt
    ) {}
}

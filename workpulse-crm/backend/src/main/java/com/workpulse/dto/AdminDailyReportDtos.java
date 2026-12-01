
package com.workpulse.dto;

import java.time.LocalDate;
import java.time.Instant;
import java.util.List;

public class AdminDailyReportDtos {

    public record DailyEmployeeReport(
            Long userId,
            String fullName,
            String email,
            String domain,
            Long sodReportId,
            String sodStatus,
            Instant sodSubmittedAt,
            Long eodReportId,
            String eodStatus,
            Instant eodSubmittedAt) {
    }

    public record DailyReportResponse(
            LocalDate date,
            int totalEmployees,
            long sodSubmitted,
            long sodPending,
            long sodMissed,
            long eodSubmitted,
            long eodPending,
            long eodMissed,
            List<DailyEmployeeReport> employees) {
    }
}


package com.workpulse.service;

import com.workpulse.dto.AdminDailyReportDtos.*;
import com.workpulse.entity.*;
import com.workpulse.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdminDailyReportService {

    private final UserRepository userRepository;
    private final SodReportRepository sodReportRepository;
    private final EodReportRepository eodReportRepository;

    public AdminDailyReportService(
            UserRepository userRepository,
            SodReportRepository sodReportRepository,
            EodReportRepository eodReportRepository) {
        this.userRepository = userRepository;
        this.sodReportRepository = sodReportRepository;
        this.eodReportRepository = eodReportRepository;
    }

    @Transactional(readOnly = true)
    public DailyReportResponse getDailyReports(LocalDate date) {

        List<User> employees = userRepository.findAllByActiveTrueAndRoleOrderByFullNameAsc(Role.USER);

        Map<Long, SodReport> sodReports = sodReportRepository.findAllByReportDate(date)
                .stream()
                .collect(Collectors.toMap(
                        report -> report.getUser().getId(),
                        Function.identity()));

        Map<Long, EodReport> eodReports = eodReportRepository.findAllByReportDate(date)
                .stream()
                .collect(Collectors.toMap(
                        report -> report.getUser().getId(),
                        Function.identity()));

        List<DailyEmployeeReport> results = employees.stream()
                .map(user -> {

                    SodReport sod = sodReports.get(user.getId());
                    EodReport eod = eodReports.get(user.getId());

                    String sodStatus = getSodStatus(sod);
                    String eodStatus = getEodStatus(eod);

                    return new DailyEmployeeReport(
                            user.getId(),
                            user.getFullName(),
                            user.getEmail(),
                            user.getDomain(),

                            sod != null ? sod.getId() : null,
                            sodStatus,
                            sod != null ? sod.getSubmittedAt() : null,

                            eod != null ? eod.getId() : null,
                            eodStatus,
                            eod != null ? eod.getSubmittedAt() : null);
                })
                .toList();

        // SOD statistics
        long sodSubmitted = results.stream()
                .filter(r -> r.sodStatus().equals("SUBMITTED")
                        || r.sodStatus().equals("LATE"))
                .count();

        long sodMissed = results.stream()
                .filter(r -> r.sodStatus().equals("MISSED"))
                .count();

        long sodPending = results.stream()
                .filter(r -> r.sodStatus().equals("PENDING"))
                .count();

        // EOD statistics
        long eodSubmitted = results.stream()
                .filter(r -> r.eodStatus().equals("SUBMITTED")
                        || r.eodStatus().equals("LATE"))
                .count();

        long eodMissed = results.stream()
                .filter(r -> r.eodStatus().equals("MISSED"))
                .count();

        long eodPending = results.stream()
                .filter(r -> r.eodStatus().equals("PENDING"))
                .count();

        return new DailyReportResponse(
                date,
                results.size(),
                sodSubmitted,
                sodPending,
                sodMissed,
                eodSubmitted,
                eodPending,
                eodMissed,
                results);
    }

    private String getSodStatus(SodReport report) {

        if (report == null) {
            return "PENDING";
        }

        return switch (report.getStatus()) {
            case SUBMITTED -> "SUBMITTED";
            case LATE -> "LATE";
            case MISSED -> "MISSED";
            case NOT_STARTED, DRAFT -> "PENDING";
        };
    }

    private String getEodStatus(EodReport report) {

        if (report == null) {
            return "PENDING";
        }

        return switch (report.getStatus()) {
            case ON_TIME -> "SUBMITTED";
            case LATE -> "LATE";
            case MISSED -> "MISSED";
            case PENDING -> "PENDING";
        };
    }
}

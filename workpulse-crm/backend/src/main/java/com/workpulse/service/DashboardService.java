package com.workpulse.service;

import com.workpulse.dto.DashboardDtos.*;
import com.workpulse.entity.*;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final RegistrationRequestRepository registrationRequestRepository;
    private final SodReportRepository sodReportRepository;
    private final EodReportRepository eodReportRepository;
    private final UserStreakRepository userStreakRepository;
    private final AuditLogRepository auditLogRepository;
    private final SystemSettingsService settingsService;
    private final StreakService streakService;
    private final CandidateProfileService candidateProfileService;

    public DashboardService(
            UserRepository userRepository,
            RegistrationRequestRepository registrationRequestRepository,
            SodReportRepository sodReportRepository,
            EodReportRepository eodReportRepository,
            UserStreakRepository userStreakRepository,
            AuditLogRepository auditLogRepository,
            SystemSettingsService settingsService,
            StreakService streakService,
            CandidateProfileService candidateProfileService
    ) {
        this.userRepository = userRepository;
        this.registrationRequestRepository = registrationRequestRepository;
        this.sodReportRepository = sodReportRepository;
        this.eodReportRepository = eodReportRepository;
        this.userStreakRepository = userStreakRepository;
        this.auditLogRepository = auditLogRepository;
        this.settingsService = settingsService;
        this.streakService = streakService;
        this.candidateProfileService = candidateProfileService;
    }

    @Transactional
    public UserDashboardResponse getUserDashboard(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        SystemSettings settings = settingsService.getEntity();
        LocalDate today = settingsService.currentLocalDate(settings);

        SodReport todaySod = sodReportRepository.findByUserIdAndReportDate(userId, today).orElse(null);
        EodReport todayEod = eodReportRepository.findByUserIdAndReportDate(userId, today).orElse(null);
        UserStreak streak = streakService.getOrCreateStreak(user);

        int planned = todaySod != null ? todaySod.getTasks().size() : 0;
        int completed = todayEod != null
                ? (int) todayEod.getTaskUpdates().stream().filter(u -> u.getStatus() == EodTaskStatus.COMPLETED).count()
                : 0;
        int pending = Math.max(0, planned - completed);

        int totalReports = streak.getTotalOnTimeCount() + streak.getTotalLateCount() + streak.getTotalMissedCount();
        int onTimePct = totalReports == 0 ? 100 : (int) Math.round((streak.getTotalOnTimeCount() * 100.0) / totalReports);

        List<RecentActivityItem> recent = new ArrayList<>();
        sodReportRepository.findAllByUserIdOrderByReportDateDesc(userId, PageRequest.of(0, 5))
                .forEach(s -> recent.add(new RecentActivityItem(
                        "SOD", "Start of Day (" + s.getTasks().size() + " tasks)",
                        s.getStatus().name(), s.getReportDate(), s.getUpdatedAt()
                )));
        eodReportRepository.findAllByUserIdOrderByReportDateDesc(userId, PageRequest.of(0, 5))
                .forEach(e -> recent.add(new RecentActivityItem(
                        "EOD", "End of Day (" + e.getCompletionPercentage() + "% complete)",
                        e.getStatus().name(), e.getReportDate(), e.getUpdatedAt()
                )));
        recent.sort(Comparator.comparing(RecentActivityItem::timestamp).reversed());
        List<RecentActivityItem> topRecent = recent.size() > 8 ? recent.subList(0, 8) : recent;

        return new UserDashboardResponse(
                user.getFullName(),
                today,
                todaySod != null ? todaySod.getStatus().name() : SodStatus.NOT_STARTED.name(),
                todayEod != null ? todayEod.getStatus().name() : EodStatus.PENDING.name(),
                planned,
                completed,
                pending,
                streak.getCurrentStreak(),
                streak.getLongestStreak(),
                streak.getTotalOnTimeCount(),
                streak.getTotalLateCount(),
                streak.getTotalMissedCount(),
                onTimePct,
                topRecent
        );
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard(LocalDate filterDate, LocalDate startDate, LocalDate endDate) {
        SystemSettings settings = settingsService.getEntity();
        LocalDate targetDate = filterDate != null ? filterDate : settingsService.currentLocalDate(settings);
        LocalDate rangeEnd = endDate != null ? endDate : targetDate;
        LocalDate rangeStart = startDate != null ? startDate : rangeEnd.minusDays(6);

        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByActiveTrue();
        long pendingRequests = registrationRequestRepository.countByStatus(RegistrationStatus.PENDING);

        long todaySod = sodReportRepository.countByReportDateAndStatusIn(
                targetDate, List.of(SodStatus.SUBMITTED, SodStatus.LATE));
        long todayEod = eodReportRepository.countByReportDateAndStatusIn(
                targetDate, List.of(EodStatus.ON_TIME, EodStatus.LATE));
        long onTimeEod = eodReportRepository.countByReportDateAndStatus(targetDate, EodStatus.ON_TIME);
        long lateEod = eodReportRepository.countByReportDateAndStatus(targetDate, EodStatus.LATE);
        long missedEod = eodReportRepository.countByReportDateAndStatus(targetDate, EodStatus.MISSED);

        List<SodReport> sodsInRange = sodReportRepository.findAllByReportDateBetween(rangeStart, rangeEnd);
        List<EodReport> eodsInRange = eodReportRepository.findAllByReportDateBetween(rangeStart, rangeEnd);

        List<DailySubmissionMetric> metrics = new ArrayList<>();
        for (LocalDate d = rangeStart; !d.isAfter(rangeEnd); d = d.plusDays(1)) {
            LocalDate day = d;
            long sodCount = sodsInRange.stream()
                    .filter(s -> s.getReportDate().equals(day)
                            && (s.getStatus() == SodStatus.SUBMITTED || s.getStatus() == SodStatus.LATE))
                    .count();
            long eodOnTime = eodsInRange.stream()
                    .filter(e -> e.getReportDate().equals(day) && e.getStatus() == EodStatus.ON_TIME)
                    .count();
            long eodLate = eodsInRange.stream()
                    .filter(e -> e.getReportDate().equals(day) && e.getStatus() == EodStatus.LATE)
                    .count();
            long eodMissed = eodsInRange.stream()
                    .filter(e -> e.getReportDate().equals(day) && e.getStatus() == EodStatus.MISSED)
                    .count();
            metrics.add(new DailySubmissionMetric(day, sodCount, eodOnTime, eodLate, eodMissed));
        }

        List<UserStreakSummary> topStreaks = userStreakRepository.findTop10ByOrderByCurrentStreakDescLongestStreakDesc()
                .stream()
                .map(s -> new UserStreakSummary(
                        s.getUser().getId(),
                        s.getUser().getFullName(),
                        s.getUser().getDomain(),
                        s.getCurrentStreak(),
                        s.getLongestStreak(),
                        s.getTotalOnTimeCount()
                ))
                .toList();

        return new AdminDashboardResponse(
                targetDate,
                totalUsers,
                activeUsers,
                pendingRequests,
                todaySod,
                todayEod,
                onTimeEod,
                lateEod,
                missedEod,
                metrics,
                topStreaks
        );
    }

    @Transactional
    public AdminEmployeeOverviewResponse getEmployeeOverview(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        UserStreak streak = streakService.getOrCreateStreak(user);
        var profile = candidateProfileService.getProfile(userId, userId, true);

        var recentSods = sodReportRepository.findAllByUserIdOrderByReportDateDesc(userId, PageRequest.of(0, 15))
                .map(SodService::toResponse)
                .getContent();
        var recentEods = eodReportRepository.findAllByUserIdOrderByReportDateDesc(userId, PageRequest.of(0, 15))
                .map(e -> EodService.toResponse(e, null, streak))
                .getContent();

        return new AdminEmployeeOverviewResponse(
                UserManagementService.toResponse(user),
                profile,
                streak.getCurrentStreak(),
                streak.getLongestStreak(),
                streak.getTotalOnTimeCount(),
                streak.getTotalLateCount(),
                streak.getTotalMissedCount(),
                recentSods,
                recentEods
        );
    }

    @Transactional(readOnly = true)
    public Page<AuditLogResponse> getAuditLogs(Pageable pageable) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(a -> new AuditLogResponse(
                        a.getId(),
                        a.getActorUser() != null ? a.getActorUser().getEmail() : "SYSTEM",
                        a.getAction(),
                        a.getTargetType(),
                        a.getTargetId(),
                        a.getDetails(),
                        a.getCreatedAt()
                ));
    }
}

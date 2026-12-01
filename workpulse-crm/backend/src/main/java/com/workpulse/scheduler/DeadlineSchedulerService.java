package com.workpulse.scheduler;

import com.workpulse.entity.*;
import com.workpulse.repository.EodReportRepository;
import com.workpulse.repository.SodReportRepository;
import com.workpulse.repository.UserRepository;
import com.workpulse.service.NotificationService;
import com.workpulse.service.StreakService;
import com.workpulse.service.SystemSettingsService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class DeadlineSchedulerService {

    private final SystemSettingsService settingsService;
    private final UserRepository userRepository;
    private final SodReportRepository sodReportRepository;
    private final EodReportRepository eodReportRepository;
    private final StreakService streakService;
    private final NotificationService notificationService;

    public DeadlineSchedulerService(
            SystemSettingsService settingsService,
            UserRepository userRepository,
            SodReportRepository sodReportRepository,
            EodReportRepository eodReportRepository,
            StreakService streakService,
            NotificationService notificationService
    ) {
        this.settingsService = settingsService;
        this.userRepository = userRepository;
        this.sodReportRepository = sodReportRepository;
        this.eodReportRepository = eodReportRepository;
        this.streakService = streakService;
        this.notificationService = notificationService;
    }

    @Scheduled(cron = "0 */5 * * * *")
    @Transactional
    public void scheduledDeadlineCheck() {
        SystemSettings settings = settingsService.getEntity();
        LocalDate today = settingsService.currentLocalDate(settings);
        processDeadlines(today, Instant.now());
    }

    @Transactional
    public void processDeadlines(LocalDate date, Instant now) {
        SystemSettings settings = settingsService.getEntity();
        if (!settingsService.isWorkingDay(settings, date)) {
            return;
        }

        boolean pastSod = settingsService.isPastSodDeadline(settings, date, now);
        boolean pastEod = settingsService.isPastEodDeadline(settings, date, now);
        if (!pastSod && !pastEod) {
            return;
        }

        List<User> activeUsers = userRepository.findAllByActiveTrue();
        for (User user : activeUsers) {
            if (user.getRole() != Role.USER) {
                continue;
            }

            if (pastSod) {
                sodReportRepository.findByUserIdAndReportDate(user.getId(), date).ifPresentOrElse(sod -> {
                    if ((sod.getStatus() == SodStatus.NOT_STARTED || sod.getStatus() == SodStatus.DRAFT) && !sod.isLocked()) {
                        sod.setStatus(SodStatus.MISSED);
                        sodReportRepository.save(sod);
                        notificationService.notifyAdmins(
                                NotificationType.MISSING_SOD,
                                "Missing SOD Submission",
                                user.getFullName() + " missed the SOD deadline for " + date + ".",
                                "SOD_REPORT",
                                sod.getId()
                        );
                    }
                }, () -> {
                    SodReport missedSod = new SodReport();
                    missedSod.setUser(user);
                    missedSod.setReportDate(date);
                    missedSod.setStatus(SodStatus.MISSED);
                    missedSod.setLocked(false);
                    missedSod = sodReportRepository.save(missedSod);
                    notificationService.notifyAdmins(
                            NotificationType.MISSING_SOD,
                            "Missing SOD Submission",
                            user.getFullName() + " missed the SOD deadline for " + date + ".",
                            "SOD_REPORT",
                            missedSod.getId()
                    );
                });
            }

            if (pastEod) {
                eodReportRepository.findByUserIdAndReportDate(user.getId(), date).ifPresentOrElse(eod -> {
                    if (eod.getStatus() == EodStatus.PENDING) {
                        markEodMissed(user, eod, date);
                    }
                }, () -> {
                    EodReport missedEod = new EodReport();
                    missedEod.setUser(user);
                    missedEod.setReportDate(date);
                    missedEod.setStatus(EodStatus.PENDING);
                    markEodMissed(user, missedEod, date);
                });
            }
        }
    }

    private void markEodMissed(User user, EodReport eod, LocalDate date) {
        eod.setStatus(EodStatus.MISSED);
        eod = eodReportRepository.save(eod);
        streakService.breakStreakForMissedDeadline(user);

        notificationService.notifyUser(
                user,
                NotificationType.EOD_MISSED,
                "EOD Deadline Missed",
                "EOD Failed – Your submission deadline has passed.",
                "EOD_REPORT",
                eod.getId()
        );
        notificationService.notifyAdmins(
                NotificationType.MISSING_EOD,
                "Missing EOD Submission",
                user.getFullName() + " missed the EOD deadline for " + date + ".",
                "EOD_REPORT",
                eod.getId()
        );
    }
}

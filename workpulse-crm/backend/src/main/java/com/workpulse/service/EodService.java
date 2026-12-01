package com.workpulse.service;

import com.workpulse.dto.EodDtos.*;
import com.workpulse.entity.*;
import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ForbiddenException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.EodReportRepository;
import com.workpulse.repository.SodReportRepository;
import com.workpulse.repository.SodTaskRepository;
import com.workpulse.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class EodService {

    public static final String MSG_ON_TIME = "Congratulations! You finished today's work report on time!";
    public static final String MSG_LATE = "EOD Failed – Your submission deadline has passed.";

    private final EodReportRepository eodReportRepository;
    private final SodReportRepository sodReportRepository;
    private final SodTaskRepository sodTaskRepository;
    private final UserRepository userRepository;
    private final SystemSettingsService settingsService;
    private final StreakService streakService;
    private final NotificationService notificationService;

    public EodService(
            EodReportRepository eodReportRepository,
            SodReportRepository sodReportRepository,
            SodTaskRepository sodTaskRepository,
            UserRepository userRepository,
            SystemSettingsService settingsService,
            StreakService streakService,
            NotificationService notificationService
    ) {
        this.eodReportRepository = eodReportRepository;
        this.sodReportRepository = sodReportRepository;
        this.sodTaskRepository = sodTaskRepository;
        this.userRepository = userRepository;
        this.settingsService = settingsService;
        this.streakService = streakService;
        this.notificationService = notificationService;
    }

    @Transactional
    public EodReportResponse getTodayEod(Long userId) {
        SystemSettings settings = settingsService.getEntity();
        LocalDate today = settingsService.currentLocalDate(settings);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        SodReport sod = sodReportRepository.findByUserIdAndReportDate(userId, today).orElse(null);
        EodReport eod = eodReportRepository.findByUserIdAndReportDate(userId, today).orElse(null);
        UserStreak streak = streakService.getOrCreateStreak(user);

        if (eod == null) {
            List<EodTaskUpdateResponse> previewTasks = sod != null
                    ? sod.getTasks().stream()
                        .map(t -> new EodTaskUpdateResponse(null, t.getId(), t.getTitle(), t.getPriority().name(),
                                EodTaskStatus.NOT_COMPLETED.name(), ""))
                        .toList()
                    : List.of();
            return new EodReportResponse(
                    null, user.getId(), user.getFullName(), sod != null ? sod.getId() : null,
                    today, EodStatus.PENDING.name(), 0,
                    null, null, null, null, null, null, null,
                    previewTasks, null, streak.getCurrentStreak(), streak.getLongestStreak()
            );
        }

        String feedback = switch (eod.getStatus()) {
            case ON_TIME -> MSG_ON_TIME;
            case LATE, MISSED -> MSG_LATE;
            default -> null;
        };
        return toResponse(eod, feedback, streak);
    }

    @Transactional
    public EodReportResponse submitTodayEod(Long userId, SubmitEodRequest req) {
        return submitEodForDate(userId, req, Instant.now());
    }

    @Transactional
    public EodReportResponse submitEodForDate(Long userId, SubmitEodRequest req, Instant submissionTime) {
        SystemSettings settings = settingsService.getEntity();
        LocalDate today = LocalDate.ofInstant(submissionTime, settingsService.getZoneId(settings));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        SodReport sod = sodReportRepository.findByUserIdAndReportDate(userId, today).orElse(null);
        EodReport existing = eodReportRepository.findByUserIdAndReportDate(userId, today).orElse(null);

        if (existing != null && (existing.getStatus() == EodStatus.ON_TIME || existing.getStatus() == EodStatus.LATE)) {
            throw new BusinessRuleException("Today's EOD report has already been submitted");
        }

        boolean wasAlreadyMissed = existing != null && existing.getStatus() == EodStatus.MISSED;
        boolean pastDeadline = settingsService.isPastEodDeadline(settings, today, submissionTime);

        EodReport eod = existing != null ? existing : new EodReport();
        eod.setUser(user);
        eod.setSodReport(sod);
        eod.setReportDate(today);
        eod.setWorkCompleted(req.workCompleted());
        eod.setChallengesFaced(req.challengesFaced());
        eod.setBlockers(req.blockers());
        eod.setAdditionalWork(req.additionalWork());
        eod.setTomorrowsPlan(req.tomorrowsPlan());
        eod.setRemarks(req.remarks());
        eod.setSubmittedAt(submissionTime);

        // Map task updates
        Map<Long, SodTask> sodTaskMap = sod != null
                ? sod.getTasks().stream().collect(Collectors.toMap(SodTask::getId, Function.identity()))
                : Map.of();

        eod.getTaskUpdates().clear();
        int completedCount = 0;
        for (EodTaskUpdateItem item : req.taskUpdates()) {
            SodTask sodTask = sodTaskMap.get(item.sodTaskId());
            if (sodTask == null) {
                sodTask = sodTaskRepository.findById(item.sodTaskId())
                        .orElseThrow(() -> new ResourceNotFoundException("SOD task not found: " + item.sodTaskId()));
                if (!sodTask.getSodReport().getUser().getId().equals(userId)) {
                    throw new ForbiddenException("Cannot update another user's SOD task");
                }
            }
            EodTaskUpdate upd = new EodTaskUpdate();
            upd.setEodReport(eod);
            upd.setSodTask(sodTask);
            upd.setStatus(item.status());
            upd.setNotes(item.notes());
            eod.getTaskUpdates().add(upd);
            if (item.status() == EodTaskStatus.COMPLETED) {
                completedCount++;
            }
        }

        int totalTasks = Math.max(req.taskUpdates().size(), sodTaskMap.size());
        int percentage = totalTasks == 0 ? 100 : (int) Math.round((completedCount * 100.0) / totalTasks);
        eod.setCompletionPercentage(percentage);

        UserStreak streak;
        String feedback;
        if (!pastDeadline && !wasAlreadyMissed) {
            eod.setStatus(EodStatus.ON_TIME);
            eod = eodReportRepository.save(eod);
            streak = streakService.recordOnTimeSubmission(user, today);
            feedback = MSG_ON_TIME;
            notificationService.notifyUser(
                    user,
                    NotificationType.EOD_ON_TIME,
                    "On-Time EOD Submitted",
                    MSG_ON_TIME,
                    "EOD_REPORT",
                    eod.getId()
            );
        } else {
            eod.setStatus(EodStatus.LATE);
            eod = eodReportRepository.save(eod);
            streak = streakService.recordLateSubmission(user);
            feedback = MSG_LATE;
            notificationService.notifyAdmins(
                    NotificationType.LATE_SUBMISSION,
                    "Late EOD Submission",
                    user.getFullName() + " submitted a late EOD report for " + today + ".",
                    "EOD_REPORT",
                    eod.getId()
            );
        }

        return toResponse(eod, feedback, streak);
    }

    @Transactional(readOnly = true)
    public Page<EodReportResponse> getHistory(Long targetUserId, Long requesterId, boolean isAdmin, Pageable pageable) {
        if (!isAdmin && !targetUserId.equals(requesterId)) {
            throw new ForbiddenException("You cannot view another user's EOD reports");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        UserStreak streak = streakService.getOrCreateStreak(user);
        return eodReportRepository.findAllByUserIdOrderByReportDateDesc(targetUserId, pageable)
                .map(r -> toResponse(r, null, streak));
    }

    public static EodReportResponse toResponse(EodReport r, String feedback, UserStreak streak) {
        List<EodTaskUpdateResponse> updates = r.getTaskUpdates().stream()
                .map(u -> new EodTaskUpdateResponse(
                        u.getId(),
                        u.getSodTask().getId(),
                        u.getSodTask().getTitle(),
                        u.getSodTask().getPriority().name(),
                        u.getStatus().name(),
                        u.getNotes()
                ))
                .toList();
        return new EodReportResponse(
                r.getId(),
                r.getUser().getId(),
                r.getUser().getFullName(),
                r.getSodReport() != null ? r.getSodReport().getId() : null,
                r.getReportDate(),
                r.getStatus().name(),
                r.getCompletionPercentage(),
                r.getWorkCompleted(),
                r.getChallengesFaced(),
                r.getBlockers(),
                r.getAdditionalWork(),
                r.getTomorrowsPlan(),
                r.getRemarks(),
                r.getSubmittedAt(),
                updates,
                feedback,
                streak != null ? streak.getCurrentStreak() : 0,
                streak != null ? streak.getLongestStreak() : 0
        );
    }
}

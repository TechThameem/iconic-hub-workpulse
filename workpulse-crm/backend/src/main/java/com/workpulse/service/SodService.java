package com.workpulse.service;

import com.workpulse.dto.SodDtos.*;
import com.workpulse.entity.*;
import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ForbiddenException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.SodReportRepository;
import com.workpulse.repository.SodTaskRepository;
import com.workpulse.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class SodService {

    private final SodReportRepository sodReportRepository;
    private final SodTaskRepository sodTaskRepository;
    private final UserRepository userRepository;
    private final SystemSettingsService settingsService;
    private final AuditLogService auditLogService;

    public SodService(
            SodReportRepository sodReportRepository,
            SodTaskRepository sodTaskRepository,
            UserRepository userRepository,
            SystemSettingsService settingsService,
            AuditLogService auditLogService) {
        this.sodReportRepository = sodReportRepository;
        this.sodTaskRepository = sodTaskRepository;
        this.userRepository = userRepository;
        this.settingsService = settingsService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public SodReportResponse getOrCreateTodaySod(Long userId) {
        SystemSettings settings = settingsService.getEntity();
        LocalDate today = settingsService.currentLocalDate(settings);
        SodReport report = sodReportRepository.findByUserIdAndReportDate(userId, today)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                    SodReport r = new SodReport();
                    r.setUser(user);
                    r.setReportDate(today);
                    r.setStatus(SodStatus.NOT_STARTED);
                    r.setLocked(false);
                    return sodReportRepository.save(r);
                });
        return toResponse(report);
    }

    @Transactional
    public SodReportResponse addTask(Long userId, SodTaskRequest req) {
        SodReport report = getEditableTodayReport(userId);
        int nextOrder = req.sortOrder() != null ? req.sortOrder() : report.getTasks().size();

        SodTask task = new SodTask();
        task.setSodReport(report);
        task.setTitle(req.title().trim());
        task.setDescription(req.description() != null ? req.description().trim() : null);
        task.setPriority(req.priority());
        task.setExpectedCompletionTime(req.expectedCompletionTime());
        task.setProjectDomain(req.projectDomain());
        task.setCategory(req.category());
        task.setSortOrder(nextOrder);
        report.getTasks().add(task);

        if (report.getStatus() == SodStatus.NOT_STARTED) {
            report.setStatus(SodStatus.DRAFT);
        }
        report = sodReportRepository.save(report);
        return toResponse(report);
    }

    @Transactional
    public SodReportResponse updateTask(Long userId, Long taskId, SodTaskRequest req) {
        SodReport report = getEditableTodayReport(userId);
        SodTask task = sodTaskRepository.findByIdAndSodReportId(taskId, report.getId())
                .orElseThrow(() -> new ResourceNotFoundException("SOD task not found"));

        task.setTitle(req.title().trim());
        task.setDescription(req.description() != null ? req.description().trim() : null);
        task.setPriority(req.priority());
        task.setExpectedCompletionTime(req.expectedCompletionTime());
        task.setProjectDomain(req.projectDomain());
        task.setCategory(req.category());
        if (req.sortOrder() != null) {
            task.setSortOrder(req.sortOrder());
        }
        sodTaskRepository.save(task);
        return toResponse(sodReportRepository.findById(report.getId()).orElseThrow());
    }

    @Transactional
    public SodReportResponse deleteTask(Long userId, Long taskId) {
        SodReport report = getEditableTodayReport(userId);
        SodTask task = sodTaskRepository.findByIdAndSodReportId(taskId, report.getId())
                .orElseThrow(() -> new ResourceNotFoundException("SOD task not found"));
        report.getTasks().remove(task);
        report = sodReportRepository.save(report);
        return toResponse(report);
    }

    @Transactional
    public SodReportResponse reorderTasks(Long userId, ReorderTasksRequest req) {
        SodReport report = getEditableTodayReport(userId);
        List<Long> ids = req.taskIds();
        for (int i = 0; i < ids.size(); i++) {
            Long id = ids.get(i);
            for (SodTask task : report.getTasks()) {
                if (task.getId().equals(id)) {
                    task.setSortOrder(i);
                }
            }
        }
        report = sodReportRepository.save(report);
        return toResponse(report);
    }

    @Transactional
    public SodReportResponse submitTodaySod(Long userId) {
        SystemSettings settings = settingsService.getEntity();
        LocalDate today = settingsService.currentLocalDate(settings);
        SodReport report = sodReportRepository.findByUserIdAndReportDate(userId, today)
                .orElseThrow(() -> new BusinessRuleException("Please add at least one task before submitting SOD"));

        if (report.isLocked()) {
            throw new BusinessRuleException("Today's SOD is already submitted and locked");
        }
        if (report.getTasks().isEmpty()) {
            throw new BusinessRuleException("Please add at least one task before submitting SOD");
        }

        Instant now = Instant.now();
        boolean pastDeadline = settingsService.isPastSodDeadline(settings, today, now);
        report.setStatus(pastDeadline ? SodStatus.LATE : SodStatus.SUBMITTED);
        report.setSubmittedAt(now);
        report.setLocked(true);
        report = sodReportRepository.save(report);
        return toResponse(report);
    }

    @Transactional(readOnly = true)
    public Page<SodReportResponse> getHistory(Long targetUserId, Long requesterId, boolean isAdmin, Pageable pageable) {
        if (!isAdmin && !targetUserId.equals(requesterId)) {
            throw new ForbiddenException("You cannot view another user's SOD reports");
        }
        return sodReportRepository.findAllByUserIdOrderByReportDateDesc(targetUserId, pageable)
                .map(SodService::toResponse);
    }

    @Transactional
    public SodReportResponse adminCorrectSod(Long reportId, AdminSodCorrectionRequest req, Long adminId) {
        SodReport report = sodReportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("SOD report not found"));
        if (req.status() != null && !req.status().isBlank()) {
            report.setStatus(SodStatus.valueOf(req.status().trim().toUpperCase()));
        }
        if (req.locked() != null) {
            report.setLocked(req.locked());
        }
        report = sodReportRepository.save(report);
        auditLogService.log(adminId, "ADMIN_SOD_CORRECTION", "SOD_REPORT", report.getId(),
                "Reason: " + req.reason() + " | status=" + report.getStatus() + ", locked=" + report.isLocked());
        return toResponse(report);
    }

    private SodReport getEditableTodayReport(Long userId) {
        SystemSettings settings = settingsService.getEntity();
        LocalDate today = settingsService.currentLocalDate(settings);
        SodReport report = sodReportRepository.findByUserIdAndReportDate(userId, today)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                    SodReport r = new SodReport();
                    r.setUser(user);
                    r.setReportDate(today);
                    r.setStatus(SodStatus.DRAFT);
                    r.setLocked(false);
                    return sodReportRepository.save(r);
                });
        if (report.isLocked()) {
            throw new BusinessRuleException("Submitted SOD is locked against edits. Contact Admin for corrections.");
        }
        return report;
    }

    public static SodReportResponse toResponse(SodReport r) {
        List<SodTaskResponse> taskResponses = r.getTasks().stream()
                .map(t -> new SodTaskResponse(
                        t.getId(),
                        t.getTitle(),
                        t.getDescription(),
                        t.getPriority().name(),
                        t.getExpectedCompletionTime(),
                        t.getProjectDomain(),
                        t.getCategory(),
                        t.getSortOrder()))
                .toList();
        return new SodReportResponse(
                r.getId(),
                r.getUser().getId(),
                r.getUser().getFullName(),
                r.getReportDate(),
                r.getStatus().name(),
                r.getSubmittedAt(),
                r.isLocked(),
                taskResponses);
    }
}

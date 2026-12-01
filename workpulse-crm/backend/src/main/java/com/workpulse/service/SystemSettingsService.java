package com.workpulse.service;

import com.workpulse.dto.SystemSettingsDtos.*;
import com.workpulse.entity.SystemSettings;
import com.workpulse.entity.User;
import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.SystemSettingsRepository;
import com.workpulse.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class SystemSettingsService {

    private final SystemSettingsRepository settingsRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public SystemSettingsService(
            SystemSettingsRepository settingsRepository,
            UserRepository userRepository,
            AuditLogService auditLogService
    ) {
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public SystemSettings getEntity() {
        return settingsRepository.findById(1L)
                .orElseThrow(() -> new ResourceNotFoundException("System settings not initialized"));
    }

    @Transactional(readOnly = true)
    public SystemSettingsResponse getSettings() {
        return toResponse(getEntity());
    }

    @Transactional
    public SystemSettingsResponse updateSettings(UpdateSystemSettingsRequest req, Long adminId) {
        try {
            ZoneId.of(req.timezone().trim());
        } catch (Exception e) {
            throw new BusinessRuleException("Invalid timezone: " + req.timezone());
        }

        SystemSettings settings = getEntity();
        User admin = userRepository.findById(adminId).orElse(null);

        settings.setSodDeadlineTime(req.sodDeadlineTime());
        settings.setEodDeadlineTime(req.eodDeadlineTime());
        settings.setTimezone(req.timezone().trim());
        settings.setWorkingDays(req.workingDays().trim().toUpperCase());
        settings.setGracePeriodMinutes(req.gracePeriodMinutes());
        settings.setUpdatedBy(admin);
        settings = settingsRepository.save(settings);

        auditLogService.log(adminId, "UPDATE_SYSTEM_SETTINGS", "SYSTEM_SETTINGS", 1L,
                "Updated deadlines: SOD=" + req.sodDeadlineTime() + ", EOD=" + req.eodDeadlineTime()
                        + ", TZ=" + req.timezone() + ", Grace=" + req.gracePeriodMinutes() + "m");

        return toResponse(settings);
    }

    public ZoneId getZoneId(SystemSettings settings) {
        return ZoneId.of(settings.getTimezone());
    }

    public LocalDate currentLocalDate(SystemSettings settings) {
        return LocalDate.now(getZoneId(settings));
    }

    public boolean isWorkingDay(SystemSettings settings, LocalDate date) {
        Set<DayOfWeek> days = Arrays.stream(settings.getWorkingDays().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(DayOfWeek::valueOf)
                .collect(Collectors.toSet());
        return days.contains(date.getDayOfWeek());
    }

    public boolean isPastSodDeadline(SystemSettings settings, LocalDate date, Instant now) {
        ZonedDateTime deadline = ZonedDateTime.of(date, settings.getSodDeadlineTime(), getZoneId(settings));
        return now.isAfter(deadline.toInstant());
    }

    public boolean isPastEodDeadline(SystemSettings settings, LocalDate date, Instant now) {
        ZonedDateTime deadline = ZonedDateTime.of(date, settings.getEodDeadlineTime(), getZoneId(settings))
                .plusMinutes(settings.getGracePeriodMinutes());
        return now.isAfter(deadline.toInstant());
    }

    private SystemSettingsResponse toResponse(SystemSettings s) {
        return new SystemSettingsResponse(
                s.getSodDeadlineTime(),
                s.getEodDeadlineTime(),
                s.getTimezone(),
                s.getWorkingDays(),
                s.getGracePeriodMinutes(),
                s.getUpdatedAt()
        );
    }
}

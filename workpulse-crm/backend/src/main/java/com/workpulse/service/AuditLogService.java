package com.workpulse.service;

import com.workpulse.entity.AuditLog;
import com.workpulse.entity.User;
import com.workpulse.repository.AuditLogRepository;
import com.workpulse.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public AuditLogService(AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void log(Long actorUserId, String action, String targetType, Long targetId, String details) {
        AuditLog log = new AuditLog();
        if (actorUserId != null) {
            User actor = userRepository.findById(actorUserId).orElse(null);
            log.setActorUser(actor);
        }
        log.setAction(action);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setDetails(details);
        auditLogRepository.save(log);
    }
}

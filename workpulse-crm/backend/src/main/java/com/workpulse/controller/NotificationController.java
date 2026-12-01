package com.workpulse.controller;

import com.workpulse.dto.AuthDtos.MessageResponse;
import com.workpulse.dto.NotificationDtos.*;
import com.workpulse.entity.NotificationType;
import com.workpulse.entity.User;
import com.workpulse.repository.UserRepository;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.AuditLogService;
import com.workpulse.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository,
            AuditLogService auditLogService
    ) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    @GetMapping("/notifications")
    public ResponseEntity<Page<NotificationResponse>> list(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(notificationService.getUserNotifications(SecurityUtils.currentUserId(), pageable)
                .map(n -> new NotificationResponse(
                        n.getId(), n.getType().name(), n.getTitle(), n.getMessage(),
                        n.isRead(), n.getReferenceType(), n.getReferenceId(), n.getCreatedAt()
                )));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<UnreadCountResponse> unreadCount() {
        return ResponseEntity.ok(new UnreadCountResponse(
                notificationService.getUnreadCount(SecurityUtils.currentUserId())));
    }

    @PostMapping("/notifications/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id) {
        notificationService.markRead(id, SecurityUtils.currentUserId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/notifications/read-all")
    public ResponseEntity<Void> markAllRead() {
        notificationService.markAllRead(SecurityUtils.currentUserId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/admin/announcements")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> broadcastAnnouncement(@Valid @RequestBody AnnouncementRequest req) {
        for (User u : userRepository.findAllByActiveTrue()) {
            notificationService.notifyUser(
                    u, NotificationType.ADMIN_ANNOUNCEMENT, req.title().trim(), req.message().trim(), null, null);
        }
        auditLogService.log(SecurityUtils.currentUserId(), "BROADCAST_ANNOUNCEMENT", "NOTIFICATION", null,
                req.title().trim());
        return ResponseEntity.ok(new MessageResponse("Announcement sent to all active users"));
    }
}

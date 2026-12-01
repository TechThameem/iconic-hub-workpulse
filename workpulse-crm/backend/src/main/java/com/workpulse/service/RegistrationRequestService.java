package com.workpulse.service;

import com.workpulse.dto.RegistrationDtos.*;
import com.workpulse.entity.*;
import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.RegistrationRequestRepository;
import com.workpulse.repository.UserRepository;
import com.workpulse.util.PasswordGeneratorUtil;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class RegistrationRequestService {

    private final RegistrationRequestRepository registrationRequestRepository;
    private final UserRepository userRepository;
    private final UserManagementService userManagementService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public RegistrationRequestService(
            RegistrationRequestRepository registrationRequestRepository,
            UserRepository userRepository,
            UserManagementService userManagementService,
            NotificationService notificationService,
            AuditLogService auditLogService
    ) {
        this.registrationRequestRepository = registrationRequestRepository;
        this.userRepository = userRepository;
        this.userManagementService = userManagementService;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public RegistrationRequestResponse submitRequest(CreateRegistrationRequest dto) {
        String email = dto.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("An account with this email already exists");
        }
        if (registrationRequestRepository.existsByEmailIgnoreCaseAndStatus(email, RegistrationStatus.PENDING)) {
            throw new BusinessRuleException("A pending registration request for this email already exists");
        }

        RegistrationRequest req = new RegistrationRequest();
        req.setFullName(dto.fullName().trim());
        req.setEmail(email);
        req.setDomain(dto.domain().trim());
        req.setStatus(RegistrationStatus.PENDING);
        req = registrationRequestRepository.save(req);

        notificationService.notifyAdmins(
                NotificationType.NEW_REGISTRATION_REQUEST,
                "New Registration Request",
                req.getFullName() + " (" + req.getDomain() + ") requested account access.",
                "REGISTRATION_REQUEST",
                req.getId()
        );

        return toResponse(req);
    }

    @Transactional(readOnly = true)
    public Page<RegistrationRequestResponse> listRequests(RegistrationStatus status, Pageable pageable) {
        Page<RegistrationRequest> page = (status != null)
                ? registrationRequestRepository.findAllByStatusOrderByCreatedAtDesc(status, pageable)
                : registrationRequestRepository.findAllByOrderByCreatedAtDesc(pageable);
        return page.map(RegistrationRequestService::toResponse);
    }

    @Transactional
    public ApproveRegistrationResponse approveRequest(Long requestId, Long adminId) {
        RegistrationRequest req = registrationRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration request not found"));

        if (req.getStatus() != RegistrationStatus.PENDING) {
            throw new BusinessRuleException("Only pending requests can be approved");
        }
        if (userRepository.existsByEmailIgnoreCase(req.getEmail())) {
            throw new BusinessRuleException("A user with this email already exists");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        String tempPassword = PasswordGeneratorUtil.generateTemporaryPassword(12);
        User createdUser = userManagementService.createAccountInternal(
                req.getFullName(), req.getEmail(), req.getDomain(), Role.USER, tempPassword);

        req.setStatus(RegistrationStatus.APPROVED);
        req.setReviewedBy(admin);
        req.setReviewedAt(Instant.now());
        req = registrationRequestRepository.save(req);

        auditLogService.log(adminId, "APPROVE_REGISTRATION", "REGISTRATION_REQUEST", req.getId(),
                "Approved registration for " + req.getEmail() + " -> created user #" + createdUser.getId());

        return new ApproveRegistrationResponse(toResponse(req), createdUser.getId(), tempPassword);
    }

    @Transactional
    public RegistrationRequestResponse rejectRequest(Long requestId, Long adminId, String reason) {
        RegistrationRequest req = registrationRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration request not found"));

        if (req.getStatus() != RegistrationStatus.PENDING) {
            throw new BusinessRuleException("Only pending requests can be rejected");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        req.setStatus(RegistrationStatus.REJECTED);
        req.setReviewedBy(admin);
        req.setReviewedAt(Instant.now());
        req.setRejectionReason(reason != null ? reason.trim() : null);
        req = registrationRequestRepository.save(req);

        auditLogService.log(adminId, "REJECT_REGISTRATION", "REGISTRATION_REQUEST", req.getId(),
                "Rejected registration for " + req.getEmail());

        return toResponse(req);
    }

    public static RegistrationRequestResponse toResponse(RegistrationRequest req) {
        return new RegistrationRequestResponse(
                req.getId(),
                req.getFullName(),
                req.getEmail(),
                req.getDomain(),
                req.getStatus().name(),
                req.getRejectionReason(),
                req.getCreatedAt(),
                req.getReviewedAt()
        );
    }
}

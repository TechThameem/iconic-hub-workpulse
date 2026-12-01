package com.workpulse.service;

import com.workpulse.dto.UserDtos.*;
import com.workpulse.entity.*;
import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.*;
import com.workpulse.util.PasswordGeneratorUtil;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserManagementService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final UserStreakRepository userStreakRepository;
    private final ChatGroupRepository chatGroupRepository;
    private final ChatGroupMemberRepository chatGroupMemberRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public UserManagementService(
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            UserStreakRepository userStreakRepository,
            ChatGroupRepository chatGroupRepository,
            ChatGroupMemberRepository chatGroupMemberRepository,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService,
            NotificationService notificationService,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.userStreakRepository = userStreakRepository;
        this.chatGroupRepository = chatGroupRepository;
        this.chatGroupMemberRepository = chatGroupMemberRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> listUsers(String search, Pageable pageable) {
        Page<User> page;
        if (search != null && !search.isBlank()) {
            String q = search.trim();
            page = userRepository
                    .findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrDomainContainingIgnoreCase(
                            q, q, q, pageable);
        } else {
            page = userRepository.findAll(pageable);
        }
        return page.map(UserManagementService::toResponse);
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toResponse(user);
    }

    @Transactional
    public UserCreatedResponse createUser(CreateUserRequest request, Long actorAdminId) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("A user with this email already exists");
        }

        Role role = Role.USER;
        if (request.role() != null && request.role().equalsIgnoreCase("ADMIN")) {
            role = Role.ADMIN;
        }

        String tempPassword = PasswordGeneratorUtil.generateTemporaryPassword(12);
        User user = createAccountInternal(request.fullName().trim(), email, request.domain().trim(), role,
                tempPassword);

        auditLogService.log(actorAdminId, "CREATE_USER", "USER", user.getId(),
                "Created " + role.name() + " account for " + email);
        notificationService.notifyAdmins(NotificationType.NEW_USER_CREATED,
                "New User Created",
                "Account created for " + user.getFullName() + " (" + user.getEmail() + ").",
                "USER", user.getId());

        return new UserCreatedResponse(toResponse(user), tempPassword);
    }

    @Transactional
    public User createAccountInternal(String fullName, String email, String domain, Role role, String rawTempPassword) {
        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email.toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(rawTempPassword));
        user.setRole(role);
        user.setDomain(domain);
        user.setActive(true);
        user.setMustChangePassword(true);
        user = userRepository.save(user);

        CandidateProfile profile = new CandidateProfile();
        profile.setUser(user);
        profile.setFullName(user.getFullName());
        profile.setEmail(user.getEmail());
        profile.setTechnicalDomain(user.getDomain());
        candidateProfileRepository.save(profile);

        UserStreak streak = new UserStreak();
        streak.setUser(user);
        userStreakRepository.save(streak);

        User savedUser = user;
        chatGroupRepository.findByIsDefaultTrue().ifPresent(group -> {
            if (!chatGroupMemberRepository.existsByGroupIdAndUserId(group.getId(), savedUser.getId())) {
                ChatGroupMember member = new ChatGroupMember();
                member.setGroup(group);
                member.setUser(savedUser);
                member.setRole(role == Role.ADMIN ? ChatMemberRole.ADMIN : ChatMemberRole.MEMBER);
                chatGroupMemberRepository.save(member);
            }
        });

        return user;
    }

    @Transactional
    public UserResponse updateUser(Long userId, UpdateUserRequest request, Long actorAdminId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setFullName(request.fullName().trim());
        user.setDomain(request.domain().trim());
        if (request.active() != null) {
            if (user.getId().equals(actorAdminId) && !request.active()) {
                throw new BusinessRuleException("Admin cannot deactivate their own account");
            }
            user.setActive(request.active());
        }
        user = userRepository.save(user);

        auditLogService.log(actorAdminId, "UPDATE_USER", "USER", user.getId(),
                "Updated user " + user.getEmail() + " (active=" + user.isActive() + ")");
        return toResponse(user);
    }

    @Transactional
    public TempPasswordResponse generateTemporaryPassword(Long userId, Long actorAdminId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String tempPassword = PasswordGeneratorUtil.generateTemporaryPassword(12);
        user.setPasswordHash(passwordEncoder.encode(tempPassword));
        user.setMustChangePassword(true);
        userRepository.save(user);

        auditLogService.log(actorAdminId, "GENERATE_TEMP_PASSWORD", "USER", user.getId(),
                "Generated temporary password for " + user.getEmail());

        return new TempPasswordResponse(user.getId(), user.getEmail(), tempPassword);
    }

    @Transactional
    public void sendTemporaryPasswordEmail(
            Long userId,
            String temporaryPassword,
            Long actorAdminId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isActive()) {
            throw new BusinessRuleException("Cannot send a password to an inactive user");
        }

        if (!user.isMustChangePassword()
                || !passwordEncoder.matches(temporaryPassword, user.getPasswordHash())) {
            throw new BusinessRuleException(
                    "This temporary password is no longer valid. Generate a new one.");
        }

        emailService.sendTemporaryPassword(
                user.getEmail(),
                user.getFullName(),
                temporaryPassword);

        auditLogService.log(
                actorAdminId,
                "SEND_TEMP_PASSWORD_EMAIL",
                "USER",
                user.getId(),
                "Sent temporary password email to " + user.getEmail());
    }

    @Transactional
    public void deleteUser(Long userId, Long actorAdminId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getId().equals(actorAdminId)) {
            throw new BusinessRuleException("Admin cannot delete their own account");
        }
        String email = user.getEmail();
        userRepository.delete(user);
        auditLogService.log(actorAdminId, "DELETE_USER", "USER", userId, "Deleted user " + email);
    }

    public static UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getDomain(),
                user.isActive(),
                user.isMustChangePassword(),
                user.getLastActiveAt(),
                user.getCreatedAt());
    }
}

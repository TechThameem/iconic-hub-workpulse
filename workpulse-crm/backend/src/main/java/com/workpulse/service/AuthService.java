package com.workpulse.service;

import com.workpulse.dto.AuthDtos.*;
import com.workpulse.entity.NotificationType;
import com.workpulse.entity.User;
import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.UserRepository;
import com.workpulse.security.CustomUserDetails;
import com.workpulse.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;

    public AuthService(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            NotificationService notificationService
    ) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificationService = notificationService;
    }

    @Transactional
    public LoginResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password()));
        CustomUserDetails details = (CustomUserDetails) auth.getPrincipal();

        User user = userRepository.findById(details.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setLastActiveAt(Instant.now());
        userRepository.save(user);

        String token = jwtService.generateToken(details);
        return new LoginResponse(token, toSummary(user));
    }

    @Transactional(readOnly = true)
    public UserSummary getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toSummary(user);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BusinessRuleException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BusinessRuleException("New password must be different from current password");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);
    }

    @Transactional
    public void requestPasswordReset(ForgotPasswordRequest request) {
        userRepository.findByEmailIgnoreCase(request.email().trim()).ifPresent(user -> {
            notificationService.notifyAdmins(
                    NotificationType.PASSWORD_RESET_REQUEST,
                    "Password Reset Requested",
                    user.getFullName() + " (" + user.getEmail() + ") requested a password reset. Generate a temporary password in User Management.",
                    "USER",
                    user.getId()
            );
        });
    }

    public static UserSummary toSummary(User user) {
        return new UserSummary(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getDomain(),
                user.isActive(),
                user.isMustChangePassword()
        );
    }
}

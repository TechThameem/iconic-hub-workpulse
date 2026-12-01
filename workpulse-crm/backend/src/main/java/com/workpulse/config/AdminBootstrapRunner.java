package com.workpulse.config;

import com.workpulse.entity.*;
import com.workpulse.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final UserStreakRepository userStreakRepository;
    private final ChatGroupRepository chatGroupRepository;
    private final ChatGroupMemberRepository chatGroupMemberRepository;
    private final PasswordEncoder passwordEncoder;

    private final String adminFullName;
    private final String adminEmail;
    private final String adminPassword;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            UserStreakRepository userStreakRepository,
            ChatGroupRepository chatGroupRepository,
            ChatGroupMemberRepository chatGroupMemberRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.full-name:ICONIC HUB Admin}") String adminFullName,
            @Value("${app.admin.email:admin@iconichub.local}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.userStreakRepository = userStreakRepository;
        this.chatGroupRepository = chatGroupRepository;
        this.chatGroupMemberRepository = chatGroupMemberRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminFullName = adminFullName;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.existsByRole(Role.ADMIN)) {
            return;
        }
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("No ADMIN user exists and ADMIN_PASSWORD is not set. Set ADMIN_EMAIL and ADMIN_PASSWORD to bootstrap initial Admin.");
            return;
        }

        User admin = new User();
        admin.setFullName(adminFullName);
        admin.setEmail(adminEmail.trim().toLowerCase());
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setDomain("Administration");
        admin.setActive(true);
        admin.setMustChangePassword(false);
        admin = userRepository.save(admin);

        CandidateProfile profile = new CandidateProfile();
        profile.setUser(admin);
        profile.setFullName(admin.getFullName());
        profile.setEmail(admin.getEmail());
        profile.setTechnicalDomain(admin.getDomain());
        candidateProfileRepository.save(profile);

        UserStreak streak = new UserStreak();
        streak.setUser(admin);
        userStreakRepository.save(streak);

        User finalAdmin = admin;
        chatGroupRepository.findByIsDefaultTrue().ifPresent(group -> {
            if (!chatGroupMemberRepository.existsByGroupIdAndUserId(group.getId(), finalAdmin.getId())) {
                ChatGroupMember member = new ChatGroupMember();
                member.setGroup(group);
                member.setUser(finalAdmin);
                member.setRole(ChatMemberRole.ADMIN);
                chatGroupMemberRepository.save(member);
            }
        });

        log.info("Bootstrapped initial ADMIN account: {}", admin.getEmail());
    }
}

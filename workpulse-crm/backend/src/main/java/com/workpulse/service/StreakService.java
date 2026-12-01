package com.workpulse.service;

import com.workpulse.entity.NotificationType;
import com.workpulse.entity.User;
import com.workpulse.entity.UserStreak;
import com.workpulse.repository.UserStreakRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class StreakService {

    private final UserStreakRepository userStreakRepository;
    private final NotificationService notificationService;

    public StreakService(UserStreakRepository userStreakRepository, NotificationService notificationService) {
        this.userStreakRepository = userStreakRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public UserStreak getOrCreateStreak(User user) {
        return userStreakRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    UserStreak s = new UserStreak();
                    s.setUser(user);
                    return userStreakRepository.save(s);
                });
    }

    @Transactional
    public UserStreak recordOnTimeSubmission(User user, LocalDate reportDate) {
        UserStreak streak = getOrCreateStreak(user);
        if (streak.getLastOnTimeDate() != null && streak.getLastOnTimeDate().equals(reportDate)) {
            return streak; // Prevent double counting
        }

        streak.setCurrentStreak(streak.getCurrentStreak() + 1);
        if (streak.getCurrentStreak() > streak.getLongestStreak()) {
            streak.setLongestStreak(streak.getCurrentStreak());
        }
        streak.setLastOnTimeDate(reportDate);
        streak.setTotalOnTimeCount(streak.getTotalOnTimeCount() + 1);
        streak = userStreakRepository.save(streak);

        notificationService.notifyUser(
                user,
                NotificationType.STREAK_UPDATE,
                "Streak Updated!",
                "Your on-time EOD streak is now " + streak.getCurrentStreak() + " day(s)!",
                "USER_STREAK",
                streak.getId()
        );
        return streak;
    }

    @Transactional
    public UserStreak recordLateSubmission(User user) {
        UserStreak streak = getOrCreateStreak(user);
        streak.setTotalLateCount(streak.getTotalLateCount() + 1);
        return userStreakRepository.save(streak);
    }

    @Transactional
    public UserStreak breakStreakForMissedDeadline(User user) {
        UserStreak streak = getOrCreateStreak(user);
        streak.setCurrentStreak(0);
        streak.setTotalMissedCount(streak.getTotalMissedCount() + 1);
        return userStreakRepository.save(streak);
    }
}

package com.workpulse.repository;

import com.workpulse.entity.UserStreak;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserStreakRepository extends JpaRepository<UserStreak, Long> {
    Optional<UserStreak> findByUserId(Long userId);
    List<UserStreak> findTop10ByOrderByCurrentStreakDescLongestStreakDesc();
}

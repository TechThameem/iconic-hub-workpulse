package com.workpulse.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "user_streaks")
public class UserStreak {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "current_streak", nullable = false)
    private int currentStreak = 0;

    @Column(name = "longest_streak", nullable = false)
    private int longestStreak = 0;

    @Column(name = "last_on_time_date")
    private LocalDate lastOnTimeDate;

    @Column(name = "total_on_time_count", nullable = false)
    private int totalOnTimeCount = 0;

    @Column(name = "total_late_count", nullable = false)
    private int totalLateCount = 0;

    @Column(name = "total_missed_count", nullable = false)
    private int totalMissedCount = 0;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
    public int getLongestStreak() { return longestStreak; }
    public void setLongestStreak(int longestStreak) { this.longestStreak = longestStreak; }
    public LocalDate getLastOnTimeDate() { return lastOnTimeDate; }
    public void setLastOnTimeDate(LocalDate lastOnTimeDate) { this.lastOnTimeDate = lastOnTimeDate; }
    public int getTotalOnTimeCount() { return totalOnTimeCount; }
    public void setTotalOnTimeCount(int totalOnTimeCount) { this.totalOnTimeCount = totalOnTimeCount; }
    public int getTotalLateCount() { return totalLateCount; }
    public void setTotalLateCount(int totalLateCount) { this.totalLateCount = totalLateCount; }
    public int getTotalMissedCount() { return totalMissedCount; }
    public void setTotalMissedCount(int totalMissedCount) { this.totalMissedCount = totalMissedCount; }
    public Instant getUpdatedAt() { return updatedAt; }
}

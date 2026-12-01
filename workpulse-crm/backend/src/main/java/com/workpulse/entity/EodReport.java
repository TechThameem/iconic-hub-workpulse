package com.workpulse.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "eod_reports",
    uniqueConstraints = @UniqueConstraint(name = "uk_eod_user_date", columnNames = {"user_id", "report_date"})
)
public class EodReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sod_report_id")
    private SodReport sodReport;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EodStatus status = EodStatus.PENDING;

    @Column(name = "completion_percentage", nullable = false)
    private int completionPercentage = 0;

    @Column(name = "work_completed", columnDefinition = "TEXT")
    private String workCompleted;

    @Column(name = "challenges_faced", columnDefinition = "TEXT")
    private String challengesFaced;

    @Column(columnDefinition = "TEXT")
    private String blockers;

    @Column(name = "additional_work", columnDefinition = "TEXT")
    private String additionalWork;

    @Column(name = "tomorrows_plan", columnDefinition = "TEXT")
    private String tomorrowsPlan;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @OneToMany(mappedBy = "eodReport", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EodTaskUpdate> taskUpdates = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public SodReport getSodReport() { return sodReport; }
    public void setSodReport(SodReport sodReport) { this.sodReport = sodReport; }
    public LocalDate getReportDate() { return reportDate; }
    public void setReportDate(LocalDate reportDate) { this.reportDate = reportDate; }
    public EodStatus getStatus() { return status; }
    public void setStatus(EodStatus status) { this.status = status; }
    public int getCompletionPercentage() { return completionPercentage; }
    public void setCompletionPercentage(int completionPercentage) { this.completionPercentage = completionPercentage; }
    public String getWorkCompleted() { return workCompleted; }
    public void setWorkCompleted(String workCompleted) { this.workCompleted = workCompleted; }
    public String getChallengesFaced() { return challengesFaced; }
    public void setChallengesFaced(String challengesFaced) { this.challengesFaced = challengesFaced; }
    public String getBlockers() { return blockers; }
    public void setBlockers(String blockers) { this.blockers = blockers; }
    public String getAdditionalWork() { return additionalWork; }
    public void setAdditionalWork(String additionalWork) { this.additionalWork = additionalWork; }
    public String getTomorrowsPlan() { return tomorrowsPlan; }
    public void setTomorrowsPlan(String tomorrowsPlan) { this.tomorrowsPlan = tomorrowsPlan; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    public List<EodTaskUpdate> getTaskUpdates() { return taskUpdates; }
    public void setTaskUpdates(List<EodTaskUpdate> taskUpdates) { this.taskUpdates = taskUpdates; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}

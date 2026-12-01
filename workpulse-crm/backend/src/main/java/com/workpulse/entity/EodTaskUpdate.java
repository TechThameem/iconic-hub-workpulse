package com.workpulse.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "eod_task_updates",
    uniqueConstraints = @UniqueConstraint(name = "uk_eod_task_pair", columnNames = {"eod_report_id", "sod_task_id"})
)
public class EodTaskUpdate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "eod_report_id", nullable = false)
    private EodReport eodReport;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sod_task_id", nullable = false)
    private SodTask sodTask;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 25)
    private EodTaskStatus status = EodTaskStatus.NOT_COMPLETED;

    @Column(columnDefinition = "TEXT")
    private String notes;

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
    public EodReport getEodReport() { return eodReport; }
    public void setEodReport(EodReport eodReport) { this.eodReport = eodReport; }
    public SodTask getSodTask() { return sodTask; }
    public void setSodTask(SodTask sodTask) { this.sodTask = sodTask; }
    public EodTaskStatus getStatus() { return status; }
    public void setStatus(EodTaskStatus status) { this.status = status; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}

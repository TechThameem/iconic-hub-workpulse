package com.workpulse.repository;

import com.workpulse.entity.SodTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SodTaskRepository extends JpaRepository<SodTask, Long> {
    Optional<SodTask> findByIdAndSodReportId(Long id, Long sodReportId);
}

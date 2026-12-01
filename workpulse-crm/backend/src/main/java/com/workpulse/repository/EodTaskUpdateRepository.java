package com.workpulse.repository;

import com.workpulse.entity.EodTaskUpdate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EodTaskUpdateRepository extends JpaRepository<EodTaskUpdate, Long> {
    Optional<EodTaskUpdate> findByEodReportIdAndSodTaskId(Long eodReportId, Long sodTaskId);
}

package com.workpulse.repository;

import com.workpulse.entity.EodReport;
import com.workpulse.entity.EodStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EodReportRepository extends JpaRepository<EodReport, Long> {
    Optional<EodReport> findByUserIdAndReportDate(Long userId, LocalDate reportDate);

    Page<EodReport> findAllByUserIdOrderByReportDateDesc(Long userId, Pageable pageable);

    Page<EodReport> findAllByReportDateOrderByUpdatedAtDesc(LocalDate reportDate, Pageable pageable);

    Page<EodReport> findAllByOrderByReportDateDescUpdatedAtDesc(Pageable pageable);

    List<EodReport> findAllByReportDateBetween(LocalDate startDate, LocalDate endDate);

    List<EodReport> findAllByReportDate(LocalDate reportDate);

    long countByReportDateAndStatus(LocalDate reportDate, EodStatus status);

    long countByReportDateAndStatusIn(LocalDate reportDate, List<EodStatus> statuses);
}

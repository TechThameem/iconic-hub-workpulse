package com.workpulse.repository;

import com.workpulse.entity.SodReport;
import com.workpulse.entity.SodStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SodReportRepository extends JpaRepository<SodReport, Long> {
    Optional<SodReport> findByUserIdAndReportDate(Long userId, LocalDate reportDate);

    Page<SodReport> findAllByUserIdOrderByReportDateDesc(Long userId, Pageable pageable);

    Page<SodReport> findAllByReportDateOrderByUpdatedAtDesc(LocalDate reportDate, Pageable pageable);

    Page<SodReport> findAllByOrderByReportDateDescUpdatedAtDesc(Pageable pageable);

    List<SodReport> findAllByReportDateBetween(LocalDate startDate, LocalDate endDate);

    List<SodReport> findAllByReportDate(LocalDate reportDate);

    long countByReportDateAndStatusIn(LocalDate reportDate, List<SodStatus> statuses);
}

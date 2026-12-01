package com.workpulse.repository;

import com.workpulse.entity.RegistrationRequest;
import com.workpulse.entity.RegistrationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RegistrationRequestRepository extends JpaRepository<RegistrationRequest, Long> {
    boolean existsByEmailIgnoreCaseAndStatus(String email, RegistrationStatus status);
    Page<RegistrationRequest> findAllByStatusOrderByCreatedAtDesc(RegistrationStatus status, Pageable pageable);
    Page<RegistrationRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(RegistrationStatus status);
}

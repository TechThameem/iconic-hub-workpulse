package com.workpulse.repository;

import com.workpulse.entity.Role;
import com.workpulse.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByRole(Role role);

    List<User> findAllByRole(Role role);

    List<User> findAllByActiveTrueAndRoleOrderByFullNameAsc(Role role);

    List<User> findAllByActiveTrue();

    long countByActiveTrue();

    Page<User> findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrDomainContainingIgnoreCase(
            String fullName, String email, String domain, Pageable pageable);
}

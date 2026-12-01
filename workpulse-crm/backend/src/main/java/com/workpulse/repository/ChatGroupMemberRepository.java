package com.workpulse.repository;

import com.workpulse.entity.ChatGroupMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatGroupMemberRepository extends JpaRepository<ChatGroupMember, Long> {
    Optional<ChatGroupMember> findByGroupIdAndUserId(Long groupId, Long userId);
    boolean existsByGroupIdAndUserId(Long groupId, Long userId);
    List<ChatGroupMember> findAllByUserId(Long userId);
    List<ChatGroupMember> findAllByGroupId(Long groupId);
}

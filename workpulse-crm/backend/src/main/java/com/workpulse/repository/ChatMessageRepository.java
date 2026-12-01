package com.workpulse.repository;

import com.workpulse.entity.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    Page<ChatMessage> findAllByGroupIdOrderByCreatedAtDesc(
            Long groupId, Pageable pageable);

    List<ChatMessage> findAllByGroupId(Long groupId);

    Optional<ChatMessage> findTopByGroupIdOrderByCreatedAtDesc(Long groupId);

    long countByGroupIdAndCreatedAtAfterAndSenderIdNot(
            Long groupId, Instant after, Long senderId);

    long countByGroupIdAndSenderIdNot(Long groupId, Long senderId);
}
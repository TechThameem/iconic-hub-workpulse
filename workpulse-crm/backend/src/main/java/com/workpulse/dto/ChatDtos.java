
package com.workpulse.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public class ChatDtos {

        public record CreateChatGroupRequest(
                        @NotBlank @Size(max = 120) String name,

                        @Size(max = 500) String description,

                        List<Long> memberUserIds) {
        }

        public record UpdateGroupMembersRequest(
                        List<Long> addUserIds,
                        List<Long> removeUserIds) {
        }

        public record ChatGroupResponse(
                        Long id,
                        String name,
                        String description,
                        boolean isDefault,
                        String lastMessage,
                        Instant lastMessageAt,
                        long unreadCount,
                        int memberCount) {
        }

        /**
         * Strict privacy DTO:
         * Exposes only name and LinkedIn URL.
         */
        public record ChatMemberPublicProfile(
                        Long userId,
                        String fullName,
                        String linkedinUrl,
                        String groupRole,
                        boolean online) {
        }

        public record ChatAttachmentResponse(
                        Long id,
                        String originalFilename,
                        String contentType,
                        long fileSize) {
        }

        public record ChatMessageResponse(
                        Long id,
                        Long groupId,
                        Long senderId,
                        String senderName,
                        String content,
                        String messageType,
                        List<ChatAttachmentResponse> attachments,
                        Instant createdAt,
                        boolean deleted,
                        Instant deletedAt) {
        }

        public record SendTextMessageRequest(
                        @NotBlank @Size(max = 4000) String content) {
        }
}

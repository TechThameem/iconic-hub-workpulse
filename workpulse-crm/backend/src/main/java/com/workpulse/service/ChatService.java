
package com.workpulse.service;

import com.workpulse.dto.ChatDtos.*;
import com.workpulse.entity.*;
import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ForbiddenException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.*;
import com.workpulse.storage.LocalFileStorageService;
import com.workpulse.websocket.WebSocketPresenceService;

import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    private final ChatGroupRepository groupRepository;
    private final ChatGroupMemberRepository memberRepository;
    private final ChatMessageRepository messageRepository;
    private final ChatAttachmentRepository attachmentRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final LocalFileStorageService storageService;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final WebSocketPresenceService presenceService;

    public ChatService(
            ChatGroupRepository groupRepository,
            ChatGroupMemberRepository memberRepository,
            ChatMessageRepository messageRepository,
            ChatAttachmentRepository attachmentRepository,
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            LocalFileStorageService storageService,
            SimpMessagingTemplate messagingTemplate,
            NotificationService notificationService,
            AuditLogService auditLogService,
            WebSocketPresenceService presenceService) {

        this.groupRepository = groupRepository;
        this.memberRepository = memberRepository;
        this.messageRepository = messageRepository;
        this.attachmentRepository = attachmentRepository;
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.storageService = storageService;
        this.messagingTemplate = messagingTemplate;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
        this.presenceService = presenceService;
    }

    // =========================================================
    // GET USER GROUPS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ChatGroupResponse> getUserGroups(Long userId) {

        return memberRepository.findAllByUserId(userId)
                .stream()
                .map(m -> toGroupResponse(m, userId))
                .toList();
    }

    // =========================================================
    // CREATE GROUP
    // =========================================================

    @Transactional
    public ChatGroupResponse createGroup(
            CreateChatGroupRequest req,
            Long adminId) {

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        ChatGroup group = new ChatGroup();

        group.setName(req.name().trim());

        group.setDescription(
                req.description() != null
                        ? req.description().trim()
                        : null);

        group.setDefault(false);
        group.setCreatedBy(admin);

        group = groupRepository.save(group);

        ChatGroupMember adminMember = new ChatGroupMember();

        adminMember.setGroup(group);
        adminMember.setUser(admin);
        adminMember.setRole(ChatMemberRole.ADMIN);

        memberRepository.save(adminMember);

        if (req.memberUserIds() != null) {

            for (Long memberId : req.memberUserIds()) {

                if (!memberId.equals(adminId)
                        && !memberRepository.existsByGroupIdAndUserId(
                                group.getId(), memberId)) {

                    User memberUser = userRepository.findById(memberId)
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    "User not found: " + memberId));

                    ChatGroupMember member = new ChatGroupMember();

                    member.setGroup(group);
                    member.setUser(memberUser);
                    member.setRole(ChatMemberRole.MEMBER);

                    memberRepository.save(member);
                }
            }
        }

        auditLogService.log(
                adminId,
                "CREATE_CHAT_GROUP",
                "CHAT_GROUP",
                group.getId(),
                group.getName());

        return toGroupResponse(adminMember, adminId);
    }

    // =========================================================
    // UPDATE GROUP MEMBERS - ADMIN ONLY
    // =========================================================

    @Transactional
    public void updateGroupMembers(
            Long groupId,
            UpdateGroupMembersRequest req,
            Long adminId) {

        ChatGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Chat group not found"));

        // Protect ICONIC HUB common group
        if (group.isDefault()) {
            throw new BusinessRuleException(
                    "Members of the ICONIC HUB common group cannot be modified");
        }

        if (req.addUserIds() != null) {

            for (Long uid : req.addUserIds()) {

                if (!memberRepository.existsByGroupIdAndUserId(groupId, uid)) {

                    User user = userRepository.findById(uid)
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    "User not found: " + uid));

                    ChatGroupMember member = new ChatGroupMember();

                    member.setGroup(group);
                    member.setUser(user);

                    member.setRole(
                            user.getRole() == Role.ADMIN
                                    ? ChatMemberRole.ADMIN
                                    : ChatMemberRole.MEMBER);

                    memberRepository.save(member);
                }
            }
        }

        if (req.removeUserIds() != null) {

            for (Long uid : req.removeUserIds()) {

                // Admin cannot remove themselves
                if (!uid.equals(adminId)) {

                    memberRepository.findByGroupIdAndUserId(groupId, uid)
                            .ifPresent(memberRepository::delete);
                }
            }
        }

        auditLogService.log(
                adminId,
                "UPDATE_CHAT_MEMBERS",
                "CHAT_GROUP",
                groupId,
                "Updated group members");
    }

    // =========================================================
    // DELETE GROUP - ADMIN ONLY
    // =========================================================

    @Transactional
    public void deleteGroup(Long groupId, Long adminId) {

        ChatGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Chat group not found"));

        // Never delete ICONIC HUB common group
        if (group.isDefault()) {
            throw new BusinessRuleException(
                    "The ICONIC HUB common group cannot be deleted");
        }

        String groupName = group.getName();

        // Get all messages belonging to this group
        List<ChatMessage> messages = messageRepository.findAllByGroupId(groupId);

        // Delete physical image files first
        for (ChatMessage message : messages) {

            for (ChatAttachment attachment : message.getAttachments()) {

                storageService.deleteQuietly(
                        attachment.getStoragePath());
            }
        }

        // Delete attachment database records explicitly
        for (ChatMessage message : messages) {

            attachmentRepository.deleteAll(
                    message.getAttachments());
        }

        attachmentRepository.flush();

        // Delete all messages
        messageRepository.deleteAll(messages);
        messageRepository.flush();

        // Delete all group memberships
        List<ChatGroupMember> members = memberRepository.findAllByGroupId(groupId);

        memberRepository.deleteAll(members);
        memberRepository.flush();

        // Delete the group
        groupRepository.delete(group);
        groupRepository.flush();

        // Audit log
        auditLogService.log(
                adminId,
                "DELETE_CHAT_GROUP",
                "CHAT_GROUP",
                groupId,
                "Deleted group: " + groupName);

        // Notify connected clients
        messagingTemplate.convertAndSend(
                "/topic/groups/" + groupId,
                Map.of(
                        "type", "GROUP_DELETED",
                        "groupId", groupId));
    }

    // =========================================================
    // GET GROUP MEMBERS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ChatMemberPublicProfile> getGroupMembers(
            Long groupId,
            Long requesterId) {

        ensureMembership(groupId, requesterId);

        return memberRepository.findAllByGroupId(groupId)
                .stream()
                .map(member -> {

                    User user = member.getUser();

                    String linkedin = candidateProfileRepository
                            .findByUserId(user.getId())
                            .map(CandidateProfile::getLinkedinUrl)
                            .orElse(null);

                    return new ChatMemberPublicProfile(
                            user.getId(),
                            user.getFullName(),
                            linkedin,
                            member.getRole().name(),
                            presenceService.isOnline(user.getEmail()));
                })
                .toList();
    }

    // =========================================================
    // GET MESSAGES
    // =========================================================

    @Transactional(readOnly = true)
    public Page<ChatMessageResponse> getMessages(
            Long groupId,
            Long requesterId,
            Pageable pageable) {

        ensureMembership(groupId, requesterId);

        return messageRepository
                .findAllByGroupIdOrderByCreatedAtDesc(
                        groupId, pageable)
                .map(ChatService::toMessageResponse);
    }

    // =========================================================
    // SEND MESSAGE
    // =========================================================

    @Transactional
    public ChatMessageResponse sendMessage(
            Long groupId,
            Long senderId,
            String content,
            MultipartFile image) {

        ChatGroupMember senderMembership = ensureMembership(groupId, senderId);

        boolean hasText = content != null && !content.isBlank();

        boolean hasImage = image != null && !image.isEmpty();

        if (!hasText && !hasImage) {
            throw new BusinessRuleException(
                    "Message must contain text or an image attachment");
        }

        ChatMessage message = new ChatMessage();

        message.setGroup(senderMembership.getGroup());
        message.setSender(senderMembership.getUser());
        message.setContent(hasText ? content.trim() : null);

        if (hasText && hasImage) {
            message.setMessageType(ChatMessageType.TEXT_IMAGE);
        } else if (hasImage) {
            message.setMessageType(ChatMessageType.IMAGE);
        } else {
            message.setMessageType(ChatMessageType.TEXT);
        }

        if (hasImage) {

            LocalFileStorageService.StoredFile stored = storageService.storeChatImage(image);

            ChatAttachment attachment = new ChatAttachment();

            attachment.setMessage(message);
            attachment.setOriginalFilename(stored.originalFilename());
            attachment.setStoredFilename(stored.storedFilename());
            attachment.setContentType(stored.contentType());
            attachment.setFileSize(stored.fileSize());
            attachment.setStoragePath(stored.storagePath());

            message.getAttachments().add(attachment);
        }

        message = messageRepository.save(message);

        senderMembership.setLastReadAt(Instant.now());

        memberRepository.save(senderMembership);

        ChatMessageResponse response = toMessageResponse(message);

        messagingTemplate.convertAndSend(
                "/topic/groups/" + groupId,
                response);

        for (ChatGroupMember member : memberRepository.findAllByGroupId(groupId)) {

            if (!member.getUser().getId().equals(senderId)
                    && member.getUser().isActive()) {

                notificationService.notifyUser(
                        member.getUser(),
                        NotificationType.NEW_CHAT_MESSAGE,
                        "New message in "
                                + senderMembership.getGroup().getName(),
                        senderMembership.getUser().getFullName()
                                + ": "
                                + (hasText ? content.trim() : "[Photo]"),
                        "CHAT_GROUP",
                        groupId);
            }
        }

        return response;
    }

    // =========================================================
    // DELETE OWN MESSAGE - ADMIN AND USER
    // =========================================================

    @Transactional
    public ChatMessageResponse deleteMessage(
            Long groupId,
            Long messageId,
            Long requesterId) {

        ensureMembership(groupId, requesterId);

        ChatMessage message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));

        if (!message.getGroup().getId().equals(groupId)) {
            throw new ResourceNotFoundException(
                    "Message not found in this group");
        }

        // OWN MESSAGES ONLY
        if (!message.getSender().getId().equals(requesterId)) {
            throw new ForbiddenException(
                    "You can delete only your own messages");
        }

        if (message.isDeleted()) {
            return toMessageResponse(message);
        }

        message.setDeleted(true);
        message.setDeletedAt(Instant.now());

        message = messageRepository.save(message);

        ChatMessageResponse response = toMessageResponse(message);

        messagingTemplate.convertAndSend(
                "/topic/groups/" + groupId,
                response);

        auditLogService.log(
                requesterId,
                "DELETE_CHAT_MESSAGE",
                "CHAT_MESSAGE",
                messageId,
                "Message deleted by sender");

        return response;
    }

    // =========================================================
    // MARK GROUP AS READ
    // =========================================================

    @Transactional
    public void markGroupRead(Long groupId, Long userId) {

        ChatGroupMember membership = ensureMembership(groupId, userId);

        membership.setLastReadAt(Instant.now());

        memberRepository.save(membership);
    }

    // =========================================================
    // DOWNLOAD ATTACHMENT
    // =========================================================

    @Transactional(readOnly = true)
    public AttachmentDownload downloadAttachment(
            Long attachmentId,
            Long requesterId) {

        ChatAttachment attachment = attachmentRepository
                .findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));

        ensureMembership(
                attachment.getMessage().getGroup().getId(),
                requesterId);

        if (attachment.getMessage().isDeleted()) {
            throw new ResourceNotFoundException(
                    "This attachment is no longer available");
        }

        Resource resource = storageService.loadAsResource(
                attachment.getStoragePath());

        return new AttachmentDownload(
                resource,
                attachment.getOriginalFilename(),
                attachment.getContentType());
    }

    // =========================================================
    // CHECK GROUP MEMBERSHIP
    // =========================================================

    private ChatGroupMember ensureMembership(
            Long groupId,
            Long userId) {

        return memberRepository
                .findByGroupIdAndUserId(groupId, userId)
                .orElseThrow(() -> new ForbiddenException(
                        "You are not a member of this chat group"));
    }

    // =========================================================
    // GROUP RESPONSE MAPPING
    // =========================================================

    private ChatGroupResponse toGroupResponse(
            ChatGroupMember membership,
            Long userId) {

        ChatGroup group = membership.getGroup();

        var lastMessage = messageRepository
                .findTopByGroupIdOrderByCreatedAtDesc(group.getId())
                .orElse(null);

        long unread = membership.getLastReadAt() != null
                ? messageRepository.countByGroupIdAndCreatedAtAfterAndSenderIdNot(
                        group.getId(),
                        membership.getLastReadAt(),
                        userId)
                : messageRepository.countByGroupIdAndSenderIdNot(
                        group.getId(),
                        userId);

        int memberCount = memberRepository.findAllByGroupId(group.getId()).size();

        String preview = null;

        if (lastMessage != null) {

            if (lastMessage.isDeleted()) {
                preview = "This message was deleted";
            } else {
                preview = lastMessage.getContent() != null
                        && !lastMessage.getContent().isBlank()
                                ? lastMessage.getContent()
                                : "[Photo]";
            }
        }

        return new ChatGroupResponse(
                group.getId(),
                group.getName(),
                group.getDescription(),
                group.isDefault(),
                preview,
                lastMessage != null
                        ? lastMessage.getCreatedAt()
                        : null,
                unread,
                memberCount);
    }

    // =========================================================
    // MESSAGE RESPONSE MAPPING
    // =========================================================

    public static ChatMessageResponse toMessageResponse(
            ChatMessage message) {

        boolean deleted = message.isDeleted();

        List<ChatAttachmentResponse> attachments = deleted
                ? List.of()
                : message.getAttachments()
                        .stream()
                        .map(attachment -> new ChatAttachmentResponse(
                                attachment.getId(),
                                attachment.getOriginalFilename(),
                                attachment.getContentType(),
                                attachment.getFileSize()))
                        .toList();

        return new ChatMessageResponse(
                message.getId(),
                message.getGroup().getId(),
                message.getSender().getId(),
                message.getSender().getFullName(),
                deleted ? null : message.getContent(),
                message.getMessageType().name(),
                attachments,
                message.getCreatedAt(),
                deleted,
                message.getDeletedAt());
    }

    // =========================================================
    // ATTACHMENT DOWNLOAD RESPONSE
    // =========================================================

    public record AttachmentDownload(
            Resource resource,
            String filename,
            String contentType) {
    }
}

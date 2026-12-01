
package com.workpulse.controller;

import com.workpulse.dto.ChatDtos.*;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.ChatService;

import jakarta.validation.Valid;

import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    // =====================================================
    // GET MY GROUPS
    // =====================================================

    @GetMapping("/chat/groups")
    public ResponseEntity<List<ChatGroupResponse>> myGroups() {

        return ResponseEntity.ok(
                chatService.getUserGroups(SecurityUtils.currentUserId()));
    }

    // =====================================================
    // CREATE GROUP (ADMIN ONLY)
    // =====================================================

    @PostMapping("/admin/chat/groups")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ChatGroupResponse> createGroup(
            @Valid @RequestBody CreateChatGroupRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        chatService.createGroup(
                                request,
                                SecurityUtils.currentUserId()));
    }

    // =====================================================
    // UPDATE GROUP MEMBERS (ADMIN ONLY)
    // =====================================================

    @PutMapping("/admin/chat/groups/{groupId}/members")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> updateMembers(
            @PathVariable Long groupId,
            @RequestBody UpdateGroupMembersRequest request) {

        chatService.updateGroupMembers(
                groupId,
                request,
                SecurityUtils.currentUserId());

        return ResponseEntity.noContent().build();
    }
    // =====================================================
    // DELETE GROUP (ADMIN ONLY)
    // =====================================================

    @DeleteMapping("/admin/chat/groups/{groupId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteGroup(
            @PathVariable Long groupId) {

        chatService.deleteGroup(
                groupId,
                SecurityUtils.currentUserId());

        return ResponseEntity.noContent().build();
    }

    // =====================================================
    // GET GROUP MEMBERS
    // =====================================================

    @GetMapping("/chat/groups/{groupId}/members")
    public ResponseEntity<List<ChatMemberPublicProfile>> groupMembers(
            @PathVariable Long groupId) {

        return ResponseEntity.ok(
                chatService.getGroupMembers(
                        groupId,
                        SecurityUtils.currentUserId()));
    }

    // =====================================================
    // GET GROUP MESSAGES
    // =====================================================

    @GetMapping("/chat/groups/{groupId}/messages")
    public ResponseEntity<Page<ChatMessageResponse>> messages(
            @PathVariable Long groupId,
            @PageableDefault(size = 40) Pageable pageable) {

        return ResponseEntity.ok(
                chatService.getMessages(
                        groupId,
                        SecurityUtils.currentUserId(),
                        pageable));
    }

    // =====================================================
    // SEND MESSAGE WITH IMAGE
    // =====================================================

    @PostMapping(value = "/chat/groups/{groupId}/messages", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ChatMessageResponse> sendMultipart(
            @PathVariable Long groupId,
            @RequestParam(value = "content", required = false) String content,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        chatService.sendMessage(
                                groupId,
                                SecurityUtils.currentUserId(),
                                content,
                                image));
    }

    // =====================================================
    // SEND TEXT MESSAGE
    // =====================================================

    @PostMapping(value = "/chat/groups/{groupId}/messages", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ChatMessageResponse> sendJson(
            @PathVariable Long groupId,
            @Valid @RequestBody SendTextMessageRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        chatService.sendMessage(
                                groupId,
                                SecurityUtils.currentUserId(),
                                request.content(),
                                null));
    }

    // =====================================================
    // DELETE OWN MESSAGE (ADMIN AND USER)
    // =====================================================

    @DeleteMapping("/chat/groups/{groupId}/messages/{messageId}")
    public ResponseEntity<ChatMessageResponse> deleteMessage(
            @PathVariable Long groupId,
            @PathVariable Long messageId) {

        return ResponseEntity.ok(
                chatService.deleteMessage(
                        groupId,
                        messageId,
                        SecurityUtils.currentUserId()));
    }

    // =====================================================
    // MARK GROUP AS READ
    // =====================================================

    @PostMapping("/chat/groups/{groupId}/read")
    public ResponseEntity<Void> markRead(
            @PathVariable Long groupId) {

        chatService.markGroupRead(
                groupId,
                SecurityUtils.currentUserId());

        return ResponseEntity.noContent().build();
    }

    // =====================================================
    // DOWNLOAD CHAT ATTACHMENT
    // =====================================================

    @GetMapping("/chat/attachments/{attachmentId}")
    public ResponseEntity<Resource> getAttachment(
            @PathVariable Long attachmentId) {

        ChatService.AttachmentDownload download = chatService.downloadAttachment(
                attachmentId,
                SecurityUtils.currentUserId());

        return ResponseEntity.ok()
                .contentType(
                        MediaType.parseMediaType(download.contentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + download.filename() + "\"")
                .body(download.resource());
    }
}

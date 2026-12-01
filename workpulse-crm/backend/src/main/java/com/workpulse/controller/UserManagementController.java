package com.workpulse.controller;

import com.workpulse.dto.UserDtos.*;
import com.workpulse.security.SecurityUtils;
import com.workpulse.service.UserManagementService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserManagementController {

    private final UserManagementService userManagementService;

    public UserManagementController(UserManagementService userManagementService) {
        this.userManagementService = userManagementService;
    }

    @GetMapping
    public ResponseEntity<Page<UserResponse>> listUsers(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(userManagementService.listUsers(search, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(userManagementService.getUser(id));
    }

    @PostMapping
    public ResponseEntity<UserCreatedResponse> createUser(@Valid @RequestBody CreateUserRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userManagementService.createUser(request, SecurityUtils.currentUserId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(userManagementService.updateUser(id, request, SecurityUtils.currentUserId()));
    }

    @PostMapping("/{id}/temporary-password")
    public ResponseEntity<TempPasswordResponse> generateTempPassword(@PathVariable Long id) {
        return ResponseEntity.ok(userManagementService.generateTemporaryPassword(id, SecurityUtils.currentUserId()));
    }

    @PostMapping("/{id}/temporary-password/send-email")
    public ResponseEntity<Void> sendTemporaryPasswordEmail(
            @PathVariable Long id,
            @Valid @RequestBody SendTemporaryPasswordEmailRequest request) {
        userManagementService.sendTemporaryPasswordEmail(
                id,
                request.temporaryPassword(),
                SecurityUtils.currentUserId());

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userManagementService.deleteUser(id, SecurityUtils.currentUserId());
        return ResponseEntity.noContent().build();
    }
}

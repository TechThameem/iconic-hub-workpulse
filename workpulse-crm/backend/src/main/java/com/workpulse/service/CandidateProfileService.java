package com.workpulse.service;

import com.workpulse.dto.CandidateDtos.*;
import com.workpulse.entity.CandidateProfile;
import com.workpulse.entity.ResumeFile;
import com.workpulse.entity.User;
import com.workpulse.exception.ForbiddenException;
import com.workpulse.exception.ResourceNotFoundException;
import com.workpulse.repository.CandidateProfileRepository;
import com.workpulse.repository.ResumeFileRepository;
import com.workpulse.repository.UserRepository;
import com.workpulse.storage.LocalFileStorageService;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CandidateProfileService {

    private final CandidateProfileRepository candidateProfileRepository;
    private final ResumeFileRepository resumeFileRepository;
    private final UserRepository userRepository;
    private final LocalFileStorageService storageService;

    public CandidateProfileService(
            CandidateProfileRepository candidateProfileRepository,
            ResumeFileRepository resumeFileRepository,
            UserRepository userRepository,
            LocalFileStorageService storageService
    ) {
        this.candidateProfileRepository = candidateProfileRepository;
        this.resumeFileRepository = resumeFileRepository;
        this.userRepository = userRepository;
        this.storageService = storageService;
    }

    @Transactional(readOnly = true)
    public CandidateProfileResponse getProfile(Long targetUserId, Long requesterId, boolean isAdmin) {
        if (!isAdmin && !targetUserId.equals(requesterId)) {
            throw new ForbiddenException("You can only access your own candidate profile");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CandidateProfile profile = candidateProfileRepository.findByUserId(targetUserId)
                .orElseGet(() -> {
                    CandidateProfile p = new CandidateProfile();
                    p.setUser(user);
                    p.setFullName(user.getFullName());
                    p.setEmail(user.getEmail());
                    p.setTechnicalDomain(user.getDomain());
                    return p;
                });

        ResumeFile resume = resumeFileRepository.findByUserId(targetUserId).orElse(null);
        return toResponse(profile, resume);
    }

    @Transactional
    public CandidateProfileResponse updateMyProfile(Long userId, UpdateCandidateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CandidateProfile profile = candidateProfileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    CandidateProfile p = new CandidateProfile();
                    p.setUser(user);
                    return p;
                });

        profile.setFullName(req.fullName().trim());
        profile.setPhone(req.phone() != null ? req.phone().trim() : null);
        profile.setEmail(req.email().trim().toLowerCase());
        profile.setDateOfBirth(req.dateOfBirth());
        profile.setLinkedinUrl(req.linkedinUrl() != null ? req.linkedinUrl().trim() : null);
        profile.setTechnicalDomain(req.technicalDomain() != null ? req.technicalDomain().trim() : null);
        profile = candidateProfileRepository.save(profile);

        user.setFullName(profile.getFullName());
        if (profile.getTechnicalDomain() != null && !profile.getTechnicalDomain().isBlank()) {
            user.setDomain(profile.getTechnicalDomain());
        }
        userRepository.save(user);

        ResumeFile resume = resumeFileRepository.findByUserId(userId).orElse(null);
        return toResponse(profile, resume);
    }

    @Transactional
    public ResumeMetadataResponse uploadOrReplaceResume(Long userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        LocalFileStorageService.StoredFile stored = storageService.storeResume(file);

        ResumeFile resume = resumeFileRepository.findByUserId(userId).orElse(null);
        String oldPath = resume != null ? resume.getStoragePath() : null;

        if (resume == null) {
            resume = new ResumeFile();
            resume.setUser(user);
        }
        resume.setOriginalFilename(stored.originalFilename());
        resume.setStoredFilename(stored.storedFilename());
        resume.setContentType(stored.contentType());
        resume.setFileSize(stored.fileSize());
        resume.setStoragePath(stored.storagePath());
        resume = resumeFileRepository.save(resume);

        if (oldPath != null && !oldPath.equals(stored.storagePath())) {
            storageService.deleteQuietly(oldPath);
        }

        return toResumeMeta(resume);
    }

    @Transactional
    public void deleteMyResume(Long userId) {
        ResumeFile resume = resumeFileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("No resume uploaded"));
        String path = resume.getStoragePath();
        resumeFileRepository.delete(resume);
        storageService.deleteQuietly(path);
    }

    @Transactional(readOnly = true)
    public ResumeDownload downloadResume(Long targetUserId, Long requesterId, boolean isAdmin) {
        if (!isAdmin && !targetUserId.equals(requesterId)) {
            throw new ForbiddenException("You are not authorized to download this resume");
        }
        ResumeFile resume = resumeFileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        Resource resource = storageService.loadAsResource(resume.getStoragePath());
        return new ResumeDownload(resource, resume.getOriginalFilename(), resume.getContentType());
    }

    public record ResumeDownload(Resource resource, String filename, String contentType) {}

    private CandidateProfileResponse toResponse(CandidateProfile p, ResumeFile r) {
        return new CandidateProfileResponse(
                p.getId(),
                p.getUser().getId(),
                p.getFullName(),
                p.getPhone(),
                p.getEmail(),
                p.getDateOfBirth(),
                p.getLinkedinUrl(),
                p.getTechnicalDomain(),
                r != null ? toResumeMeta(r) : null,
                p.getUpdatedAt()
        );
    }

    private ResumeMetadataResponse toResumeMeta(ResumeFile r) {
        return new ResumeMetadataResponse(
                r.getId(),
                r.getOriginalFilename(),
                r.getContentType(),
                r.getFileSize(),
                r.getUploadedAt(),
                r.getUpdatedAt()
        );
    }
}

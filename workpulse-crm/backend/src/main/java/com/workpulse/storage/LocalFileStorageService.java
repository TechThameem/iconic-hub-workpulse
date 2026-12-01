package com.workpulse.storage;

import com.workpulse.exception.BusinessRuleException;
import com.workpulse.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class LocalFileStorageService {

    private static final Set<String> RESUME_EXTENSIONS = Set.of("pdf", "docx");
    private static final Set<String> RESUME_CONTENT_TYPES = Set.of(
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private static final Set<String> IMAGE_EXTENSIONS = Set.of("png", "jpg", "jpeg", "webp");
    private static final Set<String> IMAGE_CONTENT_TYPES = Set.of(
            "image/png", "image/jpeg", "image/webp"
    );

    private final Path resumesDir;
    private final Path chatImagesDir;
    private final long maxResumeBytes;
    private final long maxChatImageBytes;

    public LocalFileStorageService(
            @Value("${app.storage.base-dir:./storage}") String baseDir,
            @Value("${app.storage.max-resume-bytes:5242880}") long maxResumeBytes,
            @Value("${app.storage.max-chat-image-bytes:5242880}") long maxChatImageBytes
    ) throws IOException {
        Path root = Paths.get(baseDir).toAbsolutePath().normalize();
        this.resumesDir = root.resolve("resumes");
        this.chatImagesDir = root.resolve("chat-attachments");
        Files.createDirectories(this.resumesDir);
        Files.createDirectories(this.chatImagesDir);
        this.maxResumeBytes = maxResumeBytes;
        this.maxChatImageBytes = maxChatImageBytes;
    }

    public StoredFile storeResume(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessRuleException("Resume file is required");
        }
        if (file.getSize() > maxResumeBytes) {
            throw new BusinessRuleException("Resume file exceeds maximum size of " + (maxResumeBytes / (1024 * 1024)) + " MB");
        }

        String originalName = sanitizeFilename(file.getOriginalFilename());
        String ext = getExtension(originalName);
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";

        if (!RESUME_EXTENSIONS.contains(ext) || !RESUME_CONTENT_TYPES.contains(contentType)) {
            throw new BusinessRuleException("Only PDF and DOCX resume files are allowed");
        }
        validateResumeMagicBytes(file, ext);

        return saveFile(file, resumesDir, originalName, ext, contentType);
    }

    public StoredFile storeChatImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessRuleException("Image file is required");
        }
        if (file.getSize() > maxChatImageBytes) {
            throw new BusinessRuleException("Image exceeds maximum size of " + (maxChatImageBytes / (1024 * 1024)) + " MB");
        }

        String originalName = sanitizeFilename(file.getOriginalFilename());
        String ext = getExtension(originalName);
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";

        if (!IMAGE_EXTENSIONS.contains(ext) || !IMAGE_CONTENT_TYPES.contains(contentType)) {
            throw new BusinessRuleException("Only PNG, JPG, JPEG, and WEBP images are allowed");
        }

        return saveFile(file, chatImagesDir, originalName, ext, contentType);
    }

    public Resource loadAsResource(String storagePath) {
        try {
            Path path = Paths.get(storagePath).toAbsolutePath().normalize();
            if (!path.startsWith(resumesDir) && !path.startsWith(chatImagesDir)) {
                throw new BusinessRuleException("Invalid storage path");
            }
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Stored file not found");
            }
            return resource;
        } catch (IOException e) {
            throw new ResourceNotFoundException("Stored file could not be read");
        }
    }

    public void deleteQuietly(String storagePath) {
        if (storagePath == null || storagePath.isBlank()) return;
        try {
            Path path = Paths.get(storagePath).toAbsolutePath().normalize();
            if (path.startsWith(resumesDir) || path.startsWith(chatImagesDir)) {
                Files.deleteIfExists(path);
            }
        } catch (IOException ignored) {
        }
    }

    private StoredFile saveFile(MultipartFile file, Path dir, String originalName, String ext, String contentType) {
        String storedFilename = UUID.randomUUID() + "." + ext;
        Path target = dir.resolve(storedFilename).normalize();
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new BusinessRuleException("Failed to store uploaded file");
        }
        return new StoredFile(originalName, storedFilename, contentType, file.getSize(), target.toString());
    }

    private void validateResumeMagicBytes(MultipartFile file, String ext) {
        try (InputStream in = file.getInputStream()) {
            byte[] header = in.readNBytes(4);
            if ("pdf".equals(ext)) {
                if (header.length < 4 || header[0] != '%' || header[1] != 'P' || header[2] != 'D' || header[3] != 'F') {
                    throw new BusinessRuleException("Invalid PDF file signature");
                }
            } else if ("docx".equals(ext)) {
                if (header.length < 4 || header[0] != 'P' || header[1] != 'K') {
                    throw new BusinessRuleException("Invalid DOCX file signature");
                }
            }
        } catch (IOException e) {
            throw new BusinessRuleException("Could not validate uploaded file");
        }
    }

    private String sanitizeFilename(String name) {
        if (name == null || name.isBlank()) return "file";
        return Paths.get(name).getFileName().toString().replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private String getExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) return "";
        return filename.substring(idx + 1).toLowerCase();
    }

    public record StoredFile(
            String originalFilename,
            String storedFilename,
            String contentType,
            long fileSize,
            String storagePath
    ) {}
}

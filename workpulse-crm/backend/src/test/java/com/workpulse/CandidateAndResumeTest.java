package com.workpulse;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CandidateAndResumeTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String login(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(java.util.Map.of("email", email, "password", password));
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void candidateProfilePrivacyAndResumeUploadFlow() throws Exception {
        String adminToken = login("admin@test.local", "TestAdminPassword123!");

        // Create two users
        MvcResult u1Res = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"User One","email":"u1.cand@example.com","domain":"React","role":"USER"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long u1Id = objectMapper.readTree(u1Res.getResponse().getContentAsString()).get("user").get("id").asLong();
        String u1Pass = objectMapper.readTree(u1Res.getResponse().getContentAsString()).get("temporaryPassword").asText();

        MvcResult u2Res = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"User Two","email":"u2.cand@example.com","domain":"Python","role":"USER"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String u2Pass = objectMapper.readTree(u2Res.getResponse().getContentAsString()).get("temporaryPassword").asText();

        String u1Token = login("u1.cand@example.com", u1Pass);
        String u2Token = login("u2.cand@example.com", u2Pass);

        // User 1 updates their candidate profile
        mockMvc.perform(put("/api/candidates/me")
                        .header("Authorization", "Bearer " + u1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"User One","phone":"9998887776","email":"u1.cand@example.com","linkedinUrl":"https://linkedin.com/in/u1","technicalDomain":"React"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phone").value("9998887776"));

        // User 1 uploads a valid PDF resume
        MockMultipartFile pdfFile = new MockMultipartFile(
                "file", "resume.pdf", "application/pdf", "%PDF-1.4\nSample Resume Content".getBytes());
        mockMvc.perform(multipart("/api/resumes/me")
                        .file(pdfFile)
                        .header("Authorization", "Bearer " + u1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.originalFilename").value("resume.pdf"));

        // Reject invalid file type (.txt)
        MockMultipartFile txtFile = new MockMultipartFile(
                "file", "bad.txt", "text/plain", "hello".getBytes());
        mockMvc.perform(multipart("/api/resumes/me")
                        .file(txtFile)
                        .header("Authorization", "Bearer " + u1Token))
                .andExpect(status().isBadRequest());

        // User 2 is blocked from User 1's candidate profile and resume
        mockMvc.perform(get("/api/candidates/" + u1Id)
                        .header("Authorization", "Bearer " + u2Token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/resumes/" + u1Id + "/download")
                        .header("Authorization", "Bearer " + u2Token))
                .andExpect(status().isForbidden());

        // Admin CAN view User 1's profile and download User 1's resume
        mockMvc.perform(get("/api/candidates/" + u1Id)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resume.originalFilename").value("resume.pdf"));

        mockMvc.perform(get("/api/resumes/" + u1Id + "/download")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}

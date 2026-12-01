package com.workpulse;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndRegistrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullRegistrationApprovalLoginAndRbacFlow() throws Exception {
        // 1. Candidate submits registration request (public)
        String reqBody = """
                {"fullName":"Aarav Sharma","email":"aarav.sharma@example.com","domain":"Java"}
                """;
        MvcResult createResult = mockMvc.perform(post("/api/registration-requests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(reqBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        long requestId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();

        // 2. Admin logs in
        String adminLogin = """
                {"email":"admin@test.local","password":"TestAdminPassword123!"}
                """;
        MvcResult adminLoginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLogin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();

        String adminToken = objectMapper.readTree(adminLoginResult.getResponse().getContentAsString())
                .get("accessToken").asText();

        // 3. Admin approves registration request -> gets temp password
        MvcResult approveResult = mockMvc.perform(post("/api/registration-requests/" + requestId + "/approve")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.request.status").value("APPROVED"))
                .andReturn();

        JsonNode approveJson = objectMapper.readTree(approveResult.getResponse().getContentAsString());
        String tempPassword = approveJson.get("temporaryPassword").asText();
        assertThat(tempPassword).isNotBlank();

        // 4. New user logs in with temp password -> mustChangePassword = true
        String userLogin = objectMapper.writeValueAsString(
                new java.util.LinkedHashMap<String, String>() {{
                    put("email", "aarav.sharma@example.com");
                    put("password", tempPassword);
                }}
        );
        MvcResult userLoginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(userLogin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("USER"))
                .andExpect(jsonPath("$.user.mustChangePassword").value(true))
                .andReturn();

        String userToken = objectMapper.readTree(userLoginResult.getResponse().getContentAsString())
                .get("accessToken").asText();

        // 5. User changes temporary password
        String changePwd = objectMapper.writeValueAsString(
                new java.util.LinkedHashMap<String, String>() {{
                    put("currentPassword", tempPassword);
                    put("newPassword", "StrongPass2026!");
                }}
        );
        mockMvc.perform(post("/api/auth/change-password")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(changePwd))
                .andExpect(status().isOk());

        // 6. User is blocked from Admin endpoints (RBAC)
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());
    }
}

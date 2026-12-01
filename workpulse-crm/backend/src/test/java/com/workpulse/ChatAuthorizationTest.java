package com.workpulse;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ChatAuthorizationTest {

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
    void groupChatAuthorizationAndPrivacyRules() throws Exception {
        String adminToken = login("admin@test.local", "TestAdminPassword123!");

        MvcResult u1Res = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Chat Member One","email":"chat1@example.com","domain":"React","role":"USER"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long u1Id = objectMapper.readTree(u1Res.getResponse().getContentAsString()).get("user").get("id").asLong();
        String u1Pass = objectMapper.readTree(u1Res.getResponse().getContentAsString()).get("temporaryPassword").asText();

        MvcResult u2Res = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Chat Outsider Two","email":"chat2@example.com","domain":"DevOps","role":"USER"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String u2Pass = objectMapper.readTree(u2Res.getResponse().getContentAsString()).get("temporaryPassword").asText();

        String u1Token = login("chat1@example.com", u1Pass);
        String u2Token = login("chat2@example.com", u2Pass);

        // Admin creates a private group with only User 1
        MvcResult groupRes = mockMvc.perform(post("/api/admin/chat/groups")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Core Java Team\",\"description\":\"Private\",\"memberUserIds\":[" + u1Id + "]}"))
                .andExpect(status().isCreated())
                .andReturn();
        long privateGroupId = objectMapper.readTree(groupRes.getResponse().getContentAsString()).get("id").asLong();

        // User 1 sends message in private group
        mockMvc.perform(post("/api/chat/groups/" + privateGroupId + "/messages")
                        .header("Authorization", "Bearer " + u1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"content":"Hello team!"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.content").value("Hello team!"));

        // Member list exposes only public fields (no email/phone)
        mockMvc.perform(get("/api/chat/groups/" + privateGroupId + "/members")
                        .header("Authorization", "Bearer " + u1Token))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Chat Member One")))
                .andExpect(content().string(not(containsString("chat1@example.com"))));

        // User 2 is blocked from private group messages and members
        mockMvc.perform(get("/api/chat/groups/" + privateGroupId + "/messages")
                        .header("Authorization", "Bearer " + u2Token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/chat/groups/" + privateGroupId + "/members")
                        .header("Authorization", "Bearer " + u2Token))
                .andExpect(status().isForbidden());

        // Dashboards work for both User and Admin
        mockMvc.perform(get("/api/dashboard/user")
                        .header("Authorization", "Bearer " + u1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Chat Member One"));

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").isNumber());
    }
}

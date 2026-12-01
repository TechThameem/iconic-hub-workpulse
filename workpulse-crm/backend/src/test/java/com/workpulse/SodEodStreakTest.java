package com.workpulse;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.workpulse.dto.EodDtos;
import com.workpulse.entity.EodTaskStatus;
import com.workpulse.entity.User;
import com.workpulse.repository.UserRepository;
import com.workpulse.repository.UserStreakRepository;
import com.workpulse.scheduler.DeadlineSchedulerService;
import com.workpulse.service.EodService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SodEodStreakTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EodService eodService;

    @Autowired
    private DeadlineSchedulerService deadlineSchedulerService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserStreakRepository userStreakRepository;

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
    void sodLockingEodOnTimeStreakAndMissedDeadlineFlow() throws Exception {
        String adminToken = login("admin@test.local", "TestAdminPassword123!");

        MvcResult u1Res = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Streak Tester","email":"streak.user@example.com","domain":"Java","role":"USER"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long u1Id = objectMapper.readTree(u1Res.getResponse().getContentAsString()).get("user").get("id").asLong();
        String u1Pass = objectMapper.readTree(u1Res.getResponse().getContentAsString()).get("temporaryPassword").asText();

        MvcResult u2Res = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Other User","email":"other.user@example.com","domain":"Python","role":"USER"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String u2Pass = objectMapper.readTree(u2Res.getResponse().getContentAsString()).get("temporaryPassword").asText();

        String u1Token = login("streak.user@example.com", u1Pass);
        String u2Token = login("other.user@example.com", u2Pass);

        // 1. Add task to today's SOD & submit
        MvcResult taskRes = mockMvc.perform(post("/api/sod/tasks")
                        .header("Authorization", "Bearer " + u1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Implement JWT filter","description":"Security layer","priority":"HIGH","expectedCompletionTime":"2h","projectDomain":"WorkPulse","category":"Backend"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        long taskId = objectMapper.readTree(taskRes.getResponse().getContentAsString()).get("tasks").get(0).get("id").asLong();

        mockMvc.perform(post("/api/sod/submit")
                        .header("Authorization", "Bearer " + u1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.locked").value(true));

        // 2. Editing locked SOD is blocked
        mockMvc.perform(post("/api/sod/tasks")
                        .header("Authorization", "Bearer " + u1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Extra task","priority":"LOW"}
                                """))
                .andExpect(status().isBadRequest());

        // 3. Other user cannot view u1's SOD or EOD history
        mockMvc.perform(get("/api/sod/user/" + u1Id)
                        .header("Authorization", "Bearer " + u2Token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/eod/user/" + u1Id)
                        .header("Authorization", "Bearer " + u2Token))
                .andExpect(status().isForbidden());

        // 4. Test deterministic on-time EOD submission on a past Monday at 17:00 Asia/Kolkata
        LocalDate monday = LocalDate.of(2026, 11, 16);
        Instant onTimeInstant = ZonedDateTime.of(monday, LocalTime.of(17, 0), ZoneId.of("Asia/Kolkata")).toInstant();
        EodDtos.EodReportResponse onTimeResp = eodService.submitEodForDate(
                u1Id,
                new EodDtos.SubmitEodRequest(
                        List.of(new EodDtos.EodTaskUpdateItem(taskId, EodTaskStatus.IN_PROGRESS, "90% done")),
                        "Built JWT filter", "None", "None", "", "Finish tests", "On track"
                ),
                onTimeInstant
        );
        assertThat(onTimeResp.status()).isEqualTo("ON_TIME");
        assertThat(onTimeResp.currentStreak()).isEqualTo(1);
        assertThat(onTimeResp.feedbackMessage()).isEqualTo(EodService.MSG_ON_TIME);

        // 5. Simulate missed deadline on Tuesday at 20:00 Asia/Kolkata -> streak breaks to 0
        LocalDate tuesday = LocalDate.of(2026, 11, 17);
        Instant pastDeadlineInstant = ZonedDateTime.of(tuesday, LocalTime.of(20, 0), ZoneId.of("Asia/Kolkata")).toInstant();
        deadlineSchedulerService.processDeadlines(tuesday, pastDeadlineInstant);

        User u1 = userRepository.findById(u1Id).orElseThrow();
        var streakAfterMiss = userStreakRepository.findByUserId(u1.getId()).orElseThrow();
        assertThat(streakAfterMiss.getCurrentStreak()).isEqualTo(0);
        assertThat(streakAfterMiss.getLongestStreak()).isEqualTo(1);

        // 6. Late submission on Tuesday stays LATE (never ON_TIME)
        EodDtos.EodReportResponse lateResp = eodService.submitEodForDate(
                u1Id,
                new EodDtos.SubmitEodRequest(List.of(), "Late update", "", "", "", "", ""),
                pastDeadlineInstant.plusSeconds(300)
        );
        assertThat(lateResp.status()).isEqualTo("LATE");
        assertThat(lateResp.feedbackMessage()).isEqualTo(EodService.MSG_LATE);
    }
}

package com.bananagoal;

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

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class BananaGoalApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldProtectGoalsEndpointWhenUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/goals"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldRegisterCreateGoalToggleChecklistAndFetchSummary() throws Exception {
        String registerPayload = """
                {
                  "name": "Gabriel Teste",
                  "email": "gabriel.teste@bananagoal.app",
                  "password": "password123"
                }
                """;

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regResult.getResponse().getContentAsString());
        String token = regJson.get("token").asText();

        String today = LocalDate.now().toString();
        String due = LocalDate.now().plusDays(4).toString();

        String goalPayload = """
                {
                  "title": "Concluir curso Spring Boot",
                  "description": "Aprender segurança JWT e PostgreSQL",
                  "category": "Estudos",
                  "icon": "📚",
                  "priority": "HIGH",
                  "startDate": "%s",
                  "dueDate": "%s",
                  "checklists": [
                    {"title": "Assistir aulas de Security", "completed": true},
                    {"title": "Criar testes de integração", "completed": false}
                  ]
                }
                """.formatted(today, due);

        MvcResult goalResult = mockMvc.perform(post("/api/goals")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(goalPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.progress").value(50))
                .andExpect(jsonPath("$.priority").value("HIGH"))
                .andReturn();

        JsonNode goalJson = objectMapper.readTree(goalResult.getResponse().getContentAsString());
        long goalId = goalJson.get("id").asLong();
        long secondItemId = goalJson.get("checklists").get(1).get("id").asLong();

        mockMvc.perform(patch("/api/goals/" + goalId + "/checklists/" + secondItemId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"completed\": true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.progress").value(100))
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(get("/api/goals/summary?period=week")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overallProgress").value(100))
                .andExpect(jsonPath("$.completedGoals").value(1))
                .andExpect(jsonPath("$.dailyBuckets.length()").value(7));

        mockMvc.perform(get("/api/goals/summary?period=month")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.period").value("month"));
    }
}

package com.bananagoal.dto;

import com.bananagoal.model.GoalStatus;
import com.bananagoal.model.Priority;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class GoalDtos {

    public record ChecklistItemInput(
            Long id,
            @NotBlank(message = "O item da checklist não pode ficar vazio.")
            @Size(max = 200, message = "O item deve ter no máximo 200 caracteres.")
            String title,
            Boolean completed
    ) {}

    public record ChecklistItemResponse(
            Long id,
            String title,
            boolean completed,
            int position
    ) {}

    public record GoalRequest(
            @NotBlank(message = "Informe o título da meta.")
            @Size(max = 160, message = "O título deve ter no máximo 160 caracteres.")
            String title,

            @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
            String description,

            @Size(max = 60, message = "A categoria deve ter no máximo 60 caracteres.")
            String category,

            @Size(max = 16)
            String icon,

            @NotNull(message = "Selecione uma prioridade.")
            Priority priority,

            GoalStatus status,

            @NotNull(message = "Informe a data de início.")
            LocalDate startDate,

            @NotNull(message = "Informe o prazo final.")
            LocalDate dueDate,

            @Min(0) @Max(100)
            Integer manualProgress,

            @Valid
            List<ChecklistItemInput> checklists
    ) {}

    public record ChecklistPatchRequest(
            @Size(max = 200, message = "O item deve ter no máximo 200 caracteres.")
            String title,
            Boolean completed
    ) {}

    public record GoalResponse(
            Long id,
            String title,
            String description,
            String category,
            String icon,
            Priority priority,
            GoalStatus status,
            LocalDate startDate,
            LocalDate dueDate,
            int manualProgress,
            int progress,
            long daysUntilDue,
            boolean overdue,
            boolean dueSoon,
            int totalChecklists,
            int completedChecklists,
            List<ChecklistItemResponse> checklists,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record DailyBucket(
            LocalDate date,
            String label,
            int dueCount,
            int completedDueCount,
            List<Long> goalIds
    ) {}

    public record DashboardSummaryResponse(
            int overallProgress,
            int periodProgress,
            int totalGoals,
            int activeGoals,
            int completedGoals,
            int overdueGoals,
            int dueSoonGoals,
            int highPriorityCount,
            int mediumPriorityCount,
            int lowPriorityCount,
            int totalChecklistItems,
            int completedChecklistItems,
            String period,
            LocalDate periodStart,
            LocalDate periodEnd,
            String periodLabel,
            List<GoalResponse> periodGoals,
            List<DailyBucket> dailyBuckets
    ) {}
}

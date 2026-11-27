package com.bananagoal.service;

import com.bananagoal.dto.GoalDtos.*;
import com.bananagoal.exception.ApiException;
import com.bananagoal.model.*;
import com.bananagoal.repository.ChecklistItemRepository;
import com.bananagoal.repository.GoalRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Service
public class GoalService {

    private static final Locale PT_BR = Locale.forLanguageTag("pt-BR");

    private final GoalRepository goalRepository;
    private final ChecklistItemRepository checklistItemRepository;

    public GoalService(GoalRepository goalRepository, ChecklistItemRepository checklistItemRepository) {
        this.goalRepository = goalRepository;
        this.checklistItemRepository = checklistItemRepository;
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> listGoals(
            User user,
            Priority priority,
            GoalStatus status,
            String search,
            LocalDate startDate,
            LocalDate endDate,
            String sortBy
    ) {
        List<Goal> goals = goalRepository.findByUserIdOrderByDueDateAscIdDesc(user.getId());

        String normalizedSearch = search != null ? search.trim().toLowerCase() : null;

        List<Goal> filtered = goals.stream()
                .filter(g -> priority == null || g.getPriority() == priority)
                .filter(g -> status == null || g.getStatus() == status)
                .filter(g -> {
                    if (normalizedSearch == null || normalizedSearch.isEmpty()) return true;
                    boolean inTitle = g.getTitle().toLowerCase().contains(normalizedSearch);
                    boolean inDesc = g.getDescription() != null && g.getDescription().toLowerCase().contains(normalizedSearch);
                    boolean inCat = g.getCategory() != null && g.getCategory().toLowerCase().contains(normalizedSearch);
                    return inTitle || inDesc || inCat;
                })
                .filter(g -> {
                    if (startDate == null && endDate == null) return true;
                    LocalDate from = startDate != null ? startDate : LocalDate.MIN;
                    LocalDate to = endDate != null ? endDate : LocalDate.MAX;
                    return !g.getDueDate().isBefore(from) && !g.getStartDate().isAfter(to);
                })
                .sorted(buildComparator(sortBy))
                .toList();

        return filtered.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public GoalResponse getGoal(User user, Long goalId) {
        Goal goal = findOwnedGoal(user, goalId);
        return toResponse(goal);
    }

    @Transactional
    public GoalResponse createGoal(User user, GoalRequest request) {
        validateDates(request.startDate(), request.dueDate());

        Goal goal = new Goal();
        goal.setUser(user);
        applyRequestFields(goal, request);

        if (request.checklists() != null) {
            int pos = 0;
            for (ChecklistItemInput itemInput : request.checklists()) {
                if (itemInput.title() != null && !itemInput.title().trim().isEmpty()) {
                    ChecklistItem item = new ChecklistItem(
                            itemInput.title().trim(),
                            Boolean.TRUE.equals(itemInput.completed()),
                            pos++
                    );
                    goal.addChecklistItem(item);
                }
            }
        }

        goal.recalculateProgress();
        goal = goalRepository.save(goal);
        return toResponse(goal);
    }

    @Transactional
    public GoalResponse updateGoal(User user, Long goalId, GoalRequest request) {
        validateDates(request.startDate(), request.dueDate());

        Goal goal = findOwnedGoal(user, goalId);
        applyRequestFields(goal, request);

        if (request.checklists() != null) {
            goal.getChecklists().clear();
            int pos = 0;
            for (ChecklistItemInput itemInput : request.checklists()) {
                if (itemInput.title() != null && !itemInput.title().trim().isEmpty()) {
                    ChecklistItem item = new ChecklistItem(
                            itemInput.title().trim(),
                            Boolean.TRUE.equals(itemInput.completed()),
                            pos++
                    );
                    goal.addChecklistItem(item);
                }
            }
        }

        goal.recalculateProgress();
        goal = goalRepository.save(goal);
        return toResponse(goal);
    }

    @Transactional
    public void deleteGoal(User user, Long goalId) {
        Goal goal = findOwnedGoal(user, goalId);
        goalRepository.delete(goal);
    }

    @Transactional
    public GoalResponse addChecklistItem(User user, Long goalId, ChecklistItemInput input) {
        Goal goal = findOwnedGoal(user, goalId);
        int nextPos = goal.getChecklists().size();
        ChecklistItem item = new ChecklistItem(
                input.title().trim(),
                Boolean.TRUE.equals(input.completed()),
                nextPos
        );
        goal.addChecklistItem(item);
        goal.recalculateProgress();
        goal = goalRepository.save(goal);
        return toResponse(goal);
    }

    @Transactional
    public GoalResponse updateChecklistItem(User user, Long goalId, Long itemId, ChecklistPatchRequest patch) {
        Goal goal = findOwnedGoal(user, goalId);
        ChecklistItem item = checklistItemRepository.findByIdAndGoalId(itemId, goal.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item da checklist não encontrado."));

        if (patch.title() != null && !patch.title().trim().isEmpty()) {
            item.setTitle(patch.title().trim());
        }
        if (patch.completed() != null) {
            item.setCompleted(patch.completed());
        }

        goal.recalculateProgress();
        goal = goalRepository.save(goal);
        return toResponse(goal);
    }

    @Transactional
    public GoalResponse deleteChecklistItem(User user, Long goalId, Long itemId) {
        Goal goal = findOwnedGoal(user, goalId);
        boolean removed = goal.getChecklists().removeIf(c -> Objects.equals(c.getId(), itemId));
        if (!removed) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Item da checklist não encontrado.");
        }
        goal.recalculateProgress();
        goal = goalRepository.save(goal);
        return toResponse(goal);
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(User user, String periodParam, LocalDate referenceDate) {
        LocalDate ref = referenceDate != null ? referenceDate : LocalDate.now();
        String period = periodParam != null ? periodParam.trim().toLowerCase() : "week";

        LocalDate periodStart;
        LocalDate periodEnd;
        String periodLabel;

        switch (period) {
            case "month" -> {
                periodStart = ref.withDayOfMonth(1);
                periodEnd = ref.with(TemporalAdjusters.lastDayOfMonth());
                String monthName = ref.format(DateTimeFormatter.ofPattern("MMMM 'de' yyyy", PT_BR));
                periodLabel = capitalize(monthName);
            }
            case "year" -> {
                periodStart = ref.withDayOfYear(1);
                periodEnd = ref.with(TemporalAdjusters.lastDayOfYear());
                periodLabel = "Ano de " + ref.getYear();
            }
            default -> {
                period = "week";
                periodStart = ref.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                periodEnd = periodStart.plusDays(6);
                DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM", PT_BR);
                periodLabel = periodStart.format(fmt) + " – " + periodEnd.format(fmt);
            }
        }

        List<Goal> allGoals = goalRepository.findByUserIdOrderByDueDateAscIdDesc(user.getId());
        List<Goal> nonArchived = allGoals.stream()
                .filter(g -> g.getStatus() != GoalStatus.ARCHIVED)
                .toList();

        LocalDate today = LocalDate.now();

        int overallProgress = nonArchived.isEmpty() ? 0 :
                (int) Math.round(nonArchived.stream().mapToInt(Goal::getProgress).average().orElse(0));

        int completedGoals = (int) nonArchived.stream().filter(g -> g.getStatus() == GoalStatus.COMPLETED).count();
        int activeGoals = (int) nonArchived.stream().filter(g -> g.getStatus() == GoalStatus.ACTIVE).count();
        int overdueGoals = (int) nonArchived.stream()
                .filter(g -> g.getStatus() == GoalStatus.ACTIVE && g.getDueDate().isBefore(today))
                .count();
        int dueSoonGoals = (int) nonArchived.stream()
                .filter(g -> g.getStatus() == GoalStatus.ACTIVE
                        && !g.getDueDate().isBefore(today)
                        && !g.getDueDate().isAfter(today.plusDays(3)))
                .count();

        int highCount = (int) nonArchived.stream().filter(g -> g.getPriority() == Priority.HIGH && g.getStatus() == GoalStatus.ACTIVE).count();
        int mediumCount = (int) nonArchived.stream().filter(g -> g.getPriority() == Priority.MEDIUM && g.getStatus() == GoalStatus.ACTIVE).count();
        int lowCount = (int) nonArchived.stream().filter(g -> g.getPriority() == Priority.LOW && g.getStatus() == GoalStatus.ACTIVE).count();

        int totalChecklistItems = nonArchived.stream().mapToInt(g -> g.getChecklists().size()).sum();
        int completedChecklistItems = nonArchived.stream()
                .mapToInt(g -> (int) g.getChecklists().stream().filter(ChecklistItem::isCompleted).count())
                .sum();

        List<Goal> periodGoalEntities = nonArchived.stream()
                .filter(g -> !g.getDueDate().isBefore(periodStart) && !g.getStartDate().isAfter(periodEnd))
                .toList();

        int periodProgress = periodGoalEntities.isEmpty() ? overallProgress :
                (int) Math.round(periodGoalEntities.stream().mapToInt(Goal::getProgress).average().orElse(0));

        List<DailyBucket> buckets = buildBuckets(period, periodStart, periodEnd, nonArchived);

        return new DashboardSummaryResponse(
                overallProgress,
                periodProgress,
                nonArchived.size(),
                activeGoals,
                completedGoals,
                overdueGoals,
                dueSoonGoals,
                highCount,
                mediumCount,
                lowCount,
                totalChecklistItems,
                completedChecklistItems,
                period,
                periodStart,
                periodEnd,
                periodLabel,
                periodGoalEntities.stream().map(this::toResponse).toList(),
                buckets
        );
    }

    private List<DailyBucket> buildBuckets(String period, LocalDate start, LocalDate end, List<Goal> goals) {
        List<DailyBucket> buckets = new ArrayList<>();
        if ("year".equals(period)) {
            for (int m = 1; m <= 12; m++) {
                LocalDate monthStart = LocalDate.of(start.getYear(), m, 1);
                LocalDate monthEnd = monthStart.with(TemporalAdjusters.lastDayOfMonth());
                List<Goal> dueInMonth = goals.stream()
                        .filter(g -> !g.getDueDate().isBefore(monthStart) && !g.getDueDate().isAfter(monthEnd))
                        .toList();
                int done = (int) dueInMonth.stream().filter(g -> g.getStatus() == GoalStatus.COMPLETED).count();
                String label = capitalize(monthStart.format(DateTimeFormatter.ofPattern("MMM", PT_BR)).replace(".", ""));
                buckets.add(new DailyBucket(
                        monthStart,
                        label,
                        dueInMonth.size(),
                        done,
                        dueInMonth.stream().map(Goal::getId).toList()
                ));
            }
            return buckets;
        }

        LocalDate cursor = start;
        DateTimeFormatter dayFmt = "week".equals(period)
                ? DateTimeFormatter.ofPattern("EEE", PT_BR)
                : DateTimeFormatter.ofPattern("dd", PT_BR);

        while (!cursor.isAfter(end)) {
            final LocalDate day = cursor;
            List<Goal> dueToday = goals.stream()
                    .filter(g -> g.getDueDate().equals(day))
                    .toList();
            int done = (int) dueToday.stream().filter(g -> g.getStatus() == GoalStatus.COMPLETED).count();
            String label = capitalize(day.format(dayFmt).replace(".", ""));
            buckets.add(new DailyBucket(
                    day,
                    label,
                    dueToday.size(),
                    done,
                    dueToday.stream().map(Goal::getId).toList()
            ));
            cursor = cursor.plusDays(1);
        }
        return buckets;
    }

    private void applyRequestFields(Goal goal, GoalRequest request) {
        goal.setTitle(request.title().trim());
        goal.setDescription(request.description() != null ? request.description().trim() : "");
        goal.setCategory(request.category() != null && !request.category().isBlank() ? request.category().trim() : "Pessoal");
        goal.setIcon(request.icon() != null && !request.icon().isBlank() ? request.icon().trim() : "🎯");
        goal.setPriority(request.priority());
        if (request.status() != null) {
            goal.setStatus(request.status());
        }
        goal.setStartDate(request.startDate());
        goal.setDueDate(request.dueDate());
        if (request.manualProgress() != null) {
            goal.setManualProgress(request.manualProgress());
        }
    }

    private void validateDates(LocalDate startDate, LocalDate dueDate) {
        if (startDate != null && dueDate != null && dueDate.isBefore(startDate)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "O prazo final não pode ser anterior à data de início.");
        }
    }

    private Comparator<Goal> buildComparator(String sortBy) {
        if (sortBy == null) {
            return Comparator.comparing(Goal::getDueDate).thenComparing(g -> -g.getPriority().getWeight());
        }
        return switch (sortBy.toLowerCase()) {
            case "priority" -> Comparator.comparingInt((Goal g) -> -g.getPriority().getWeight())
                    .thenComparing(Goal::getDueDate);
            case "progress" -> Comparator.comparingInt(Goal::getProgress).reversed()
                    .thenComparing(Goal::getDueDate);
            case "recent" -> Comparator.comparing(Goal::getCreatedAt).reversed();
            default -> Comparator.comparing(Goal::getDueDate)
                    .thenComparingInt(g -> -g.getPriority().getWeight());
        };
    }

    private Goal findOwnedGoal(User user, Long goalId) {
        return goalRepository.findByIdAndUserId(goalId, user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Meta não encontrada."));
    }

    private GoalResponse toResponse(Goal goal) {
        LocalDate today = LocalDate.now();
        long daysUntilDue = ChronoUnit.DAYS.between(today, goal.getDueDate());
        boolean overdue = goal.getStatus() == GoalStatus.ACTIVE && daysUntilDue < 0;
        boolean dueSoon = goal.getStatus() == GoalStatus.ACTIVE && daysUntilDue >= 0 && daysUntilDue <= 3;

        List<ChecklistItemResponse> items = goal.getChecklists().stream()
                .map(c -> new ChecklistItemResponse(c.getId(), c.getTitle(), c.isCompleted(), c.getPosition()))
                .toList();

        int completedCount = (int) items.stream().filter(ChecklistItemResponse::completed).count();

        return new GoalResponse(
                goal.getId(),
                goal.getTitle(),
                goal.getDescription(),
                goal.getCategory(),
                goal.getIcon(),
                goal.getPriority(),
                goal.getStatus(),
                goal.getStartDate(),
                goal.getDueDate(),
                goal.getManualProgress(),
                goal.getProgress(),
                daysUntilDue,
                overdue,
                dueSoon,
                items.size(),
                completedCount,
                items,
                goal.getCreatedAt(),
                goal.getUpdatedAt()
        );
    }

    private String capitalize(String text) {
        if (text == null || text.isEmpty()) return "";
        return text.substring(0, 1).toUpperCase(PT_BR) + text.substring(1);
    }
}

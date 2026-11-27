package com.bananagoal.controller;

import com.bananagoal.dto.GoalDtos.*;
import com.bananagoal.model.GoalStatus;
import com.bananagoal.model.Priority;
import com.bananagoal.model.User;
import com.bananagoal.service.AuthService;
import com.bananagoal.service.GoalService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    private final GoalService goalService;
    private final AuthService authService;

    public GoalController(GoalService goalService, AuthService authService) {
        this.goalService = goalService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<GoalResponse>> listGoals(
            Authentication auth,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) GoalStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "dueDate") String sortBy
    ) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(goalService.listGoals(user, priority, status, search, startDate, endDate, sortBy));
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> getSummary(
            Authentication auth,
            @RequestParam(required = false, defaultValue = "week") String period,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(goalService.getSummary(user, period, date));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GoalResponse> getGoal(Authentication auth, @PathVariable Long id) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(goalService.getGoal(user, id));
    }

    @PostMapping
    public ResponseEntity<GoalResponse> createGoal(Authentication auth, @Valid @RequestBody GoalRequest request) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(goalService.createGoal(user, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GoalResponse> updateGoal(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody GoalRequest request
    ) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(goalService.updateGoal(user, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(Authentication auth, @PathVariable Long id) {
        User user = authService.getAuthenticatedUser(auth.getName());
        goalService.deleteGoal(user, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/checklists")
    public ResponseEntity<GoalResponse> addChecklist(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody ChecklistItemInput input
    ) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(goalService.addChecklistItem(user, id, input));
    }

    @PatchMapping("/{id}/checklists/{itemId}")
    public ResponseEntity<GoalResponse> patchChecklist(
            Authentication auth,
            @PathVariable Long id,
            @PathVariable Long itemId,
            @Valid @RequestBody ChecklistPatchRequest patch
    ) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(goalService.updateChecklistItem(user, id, itemId, patch));
    }

    @DeleteMapping("/{id}/checklists/{itemId}")
    public ResponseEntity<GoalResponse> deleteChecklist(
            Authentication auth,
            @PathVariable Long id,
            @PathVariable Long itemId
    ) {
        User user = authService.getAuthenticatedUser(auth.getName());
        return ResponseEntity.ok(goalService.deleteChecklistItem(user, id, itemId));
    }
}

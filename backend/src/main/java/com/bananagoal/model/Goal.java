package com.bananagoal.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "goals")
public class Goal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 60)
    private String category = "Pessoal";

    @Column(nullable = false, length = 16)
    private String icon = "🎯";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private GoalStatus status = GoalStatus.ACTIVE;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate = LocalDate.now();

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate = LocalDate.now().plusDays(14);

    @Column(name = "manual_progress", nullable = false)
    private int manualProgress = 0;

    @Column(nullable = false)
    private int progress = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @OneToMany(mappedBy = "goal", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("position ASC, id ASC")
    private List<ChecklistItem> checklists = new ArrayList<>();

    public Goal() {}

    public void recalculateProgress() {
        if (checklists != null && !checklists.isEmpty()) {
            long done = checklists.stream().filter(ChecklistItem::isCompleted).count();
            this.progress = (int) Math.round((done * 100.0) / checklists.size());
        } else {
            this.progress = Math.max(0, Math.min(100, this.manualProgress));
        }

        if (this.status != GoalStatus.ARCHIVED) {
            if (this.progress >= 100) {
                this.status = GoalStatus.COMPLETED;
            } else if (this.status == GoalStatus.COMPLETED) {
                this.status = GoalStatus.ACTIVE;
            }
        }
        this.updatedAt = Instant.now();
    }

    public void addChecklistItem(ChecklistItem item) {
        item.setGoal(this);
        this.checklists.add(item);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }

    public GoalStatus getStatus() { return status; }
    public void setStatus(GoalStatus status) { this.status = status; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public int getManualProgress() { return manualProgress; }
    public void setManualProgress(int manualProgress) { this.manualProgress = manualProgress; }

    public int getProgress() { return progress; }
    public void setProgress(int progress) { this.progress = progress; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public List<ChecklistItem> getChecklists() { return checklists; }
    public void setChecklists(List<ChecklistItem> checklists) { this.checklists = checklists; }
}

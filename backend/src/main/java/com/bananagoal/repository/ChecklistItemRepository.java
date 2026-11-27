package com.bananagoal.repository;

import com.bananagoal.model.ChecklistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ChecklistItemRepository extends JpaRepository<ChecklistItem, Long> {
    Optional<ChecklistItem> findByIdAndGoalId(Long id, Long goalId);
}

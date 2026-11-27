package com.bananagoal.repository;

import com.bananagoal.model.Goal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUserIdOrderByDueDateAscIdDesc(Long userId);
    Optional<Goal> findByIdAndUserId(Long id, Long userId);
}

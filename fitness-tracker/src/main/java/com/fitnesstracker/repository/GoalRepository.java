package com.fitnesstracker.repository;

import com.fitnesstracker.model.Goal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUserIdOrderByStartDateDesc(Long userId);
}

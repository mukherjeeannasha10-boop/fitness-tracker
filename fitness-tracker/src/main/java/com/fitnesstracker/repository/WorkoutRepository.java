package com.fitnesstracker.repository;

import com.fitnesstracker.model.Workout;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface WorkoutRepository extends JpaRepository<Workout, Long> {
    List<Workout> findByUserIdOrderByDateDesc(Long userId);
    List<Workout> findByUserIdAndDate(Long userId, LocalDate date);
    List<Workout> findByUserIdAndDateBetween(Long userId, LocalDate start, LocalDate end);
}

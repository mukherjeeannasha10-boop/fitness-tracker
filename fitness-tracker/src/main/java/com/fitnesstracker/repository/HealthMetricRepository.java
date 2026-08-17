package com.fitnesstracker.repository;

import com.fitnesstracker.model.HealthMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HealthMetricRepository extends JpaRepository<HealthMetric, Long> {
    List<HealthMetric> findByUserIdOrderByDateDesc(Long userId);
}

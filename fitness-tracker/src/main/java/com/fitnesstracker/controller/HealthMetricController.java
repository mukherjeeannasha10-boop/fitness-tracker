package com.fitnesstracker.controller;

import com.fitnesstracker.model.HealthMetric;
import com.fitnesstracker.repository.HealthMetricRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/metrics")
public class HealthMetricController {

    @Autowired
    private HealthMetricRepository healthMetricRepository;

    @GetMapping("/user/{userId}")
    public List<HealthMetric> getUserMetrics(@PathVariable Long userId) {
        return healthMetricRepository.findByUserIdOrderByDateDesc(userId);
    }

    @PostMapping
    public ResponseEntity<?> addMetric(@RequestBody HealthMetric metric) {
        if (metric.getDate() == null) metric.setDate(LocalDate.now());

        if (metric.getWeight() != null && metric.getHeight() != null && metric.getHeight() > 0) {
            double heightM = metric.getHeight() / 100.0;
            double bmi = metric.getWeight() / (heightM * heightM);
            metric.setBmi(Math.round(bmi * 100.0) / 100.0);
            metric.setBmiCategory(categorize(bmi));
        }

        HealthMetric saved = healthMetricRepository.save(metric);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMetric(@PathVariable Long id) {
        if (!healthMetricRepository.existsById(id)) return ResponseEntity.notFound().build();
        healthMetricRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    // Standalone BMI calculator endpoint (doesn't require saving a record)
    @GetMapping("/bmi")
    public Map<String, Object> calculateBmi(@RequestParam Double weight, @RequestParam Double height) {
        double heightM = height / 100.0;
        double bmi = weight / (heightM * heightM);
        bmi = Math.round(bmi * 100.0) / 100.0;

        Map<String, Object> result = new HashMap<>();
        result.put("bmi", bmi);
        result.put("category", categorize(bmi));
        return result;
    }

    private String categorize(double bmi) {
        if (bmi < 18.5) return "Underweight";
        if (bmi < 25) return "Normal weight";
        if (bmi < 30) return "Overweight";
        return "Obese";
    }
}

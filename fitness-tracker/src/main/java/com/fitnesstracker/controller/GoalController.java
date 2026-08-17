package com.fitnesstracker.controller;

import com.fitnesstracker.model.Goal;
import com.fitnesstracker.repository.GoalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    @Autowired
    private GoalRepository goalRepository;

    @GetMapping("/user/{userId}")
    public List<Goal> getUserGoals(@PathVariable Long userId) {
        return goalRepository.findByUserIdOrderByStartDateDesc(userId);
    }

    @PostMapping
    public ResponseEntity<?> addGoal(@RequestBody Goal goal) {
        Goal saved = goalRepository.save(goal);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/progress")
    public ResponseEntity<?> updateProgress(@PathVariable Long id, @RequestBody Map<String, Double> body) {
        return goalRepository.findById(id).map(g -> {
            g.setCurrentValue(body.get("currentValue"));
            if (g.getCurrentValue() >= g.getTargetValue()) {
                g.setStatus("COMPLETED");
            }
            return ResponseEntity.ok(goalRepository.save(g));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateGoal(@PathVariable Long id, @RequestBody Goal updated) {
        return goalRepository.findById(id).map(g -> {
            g.setGoalType(updated.getGoalType());
            g.setTargetValue(updated.getTargetValue());
            g.setDeadline(updated.getDeadline());
            g.setStatus(updated.getStatus());
            return ResponseEntity.ok(goalRepository.save(g));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGoal(@PathVariable Long id) {
        if (!goalRepository.existsById(id)) return ResponseEntity.notFound().build();
        goalRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}

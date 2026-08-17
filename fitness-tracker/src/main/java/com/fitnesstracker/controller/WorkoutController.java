package com.fitnesstracker.controller;

import com.fitnesstracker.model.Workout;
import com.fitnesstracker.repository.WorkoutRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workouts")
public class WorkoutController {

    @Autowired
    private WorkoutRepository workoutRepository;

    // Approximate MET (Metabolic Equivalent of Task) values for calorie calculation
    private static final Map<String, Double> MET_VALUES = new HashMap<>();
    static {
        MET_VALUES.put("Running", 9.8);
        MET_VALUES.put("Walking", 3.8);
        MET_VALUES.put("Cycling", 7.5);
        MET_VALUES.put("Swimming", 8.0);
        MET_VALUES.put("Weightlifting", 6.0);
        MET_VALUES.put("Yoga", 2.5);
        MET_VALUES.put("HIIT", 8.5);
        MET_VALUES.put("Cardio", 7.0);
        MET_VALUES.put("Pilates", 3.0);
        MET_VALUES.put("Boxing", 9.0);
    }

    @GetMapping("/user/{userId}")
    public List<Workout> getUserWorkouts(@PathVariable Long userId) {
        return workoutRepository.findByUserIdOrderByDateDesc(userId);
    }

    @PostMapping
    public ResponseEntity<?> addWorkout(@RequestBody Workout workout, @RequestParam(required = false) Double weightKg) {
        if (workout.getDate() == null) workout.setDate(LocalDate.now());

        // Auto-calculate calories burned if not explicitly provided
        if (workout.getCaloriesBurned() == null) {
            double met = MET_VALUES.getOrDefault(workout.getExerciseType(), 5.0);
            double weight = (weightKg != null) ? weightKg : 70.0; // default average weight
            double hours = workout.getDurationMinutes() / 60.0;
            double calories = met * weight * hours;
            workout.setCaloriesBurned(Math.round(calories * 100.0) / 100.0);
        }

        Workout saved = workoutRepository.save(workout);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateWorkout(@PathVariable Long id, @RequestBody Workout updated) {
        return workoutRepository.findById(id).map(w -> {
            w.setExerciseType(updated.getExerciseType());
            w.setDurationMinutes(updated.getDurationMinutes());
            w.setCaloriesBurned(updated.getCaloriesBurned());
            w.setDate(updated.getDate());
            w.setNotes(updated.getNotes());
            return ResponseEntity.ok(workoutRepository.save(w));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteWorkout(@PathVariable Long id) {
        if (!workoutRepository.existsById(id)) return ResponseEntity.notFound().build();
        workoutRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/types")
    public List<String> getExerciseTypes() {
        return List.copyOf(MET_VALUES.keySet());
    }
}

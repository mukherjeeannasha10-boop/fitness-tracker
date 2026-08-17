package com.fitnesstracker.controller;

import com.fitnesstracker.model.Goal;
import com.fitnesstracker.model.HealthMetric;
import com.fitnesstracker.model.Workout;
import com.fitnesstracker.repository.GoalRepository;
import com.fitnesstracker.repository.HealthMetricRepository;
import com.fitnesstracker.repository.WorkoutRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private WorkoutRepository workoutRepository;

    @Autowired
    private HealthMetricRepository healthMetricRepository;

    @Autowired
    private GoalRepository goalRepository;

    @GetMapping("/{userId}")
    public Map<String, Object> getDashboard(@PathVariable Long userId) {
        Map<String, Object> data = new LinkedHashMap<>();

        List<Workout> workouts = workoutRepository.findByUserIdOrderByDateDesc(userId);
        List<HealthMetric> metrics = healthMetricRepository.findByUserIdOrderByDateDesc(userId);
        List<Goal> goals = goalRepository.findByUserIdOrderByStartDateDesc(userId);

        LocalDate today = LocalDate.now();
        LocalDate weekAgo = today.minusDays(6);

        // Today's calories burned
        double todayCalories = workouts.stream()
                .filter(w -> w.getDate().isEqual(today))
                .mapToDouble(w -> w.getCaloriesBurned() != null ? w.getCaloriesBurned() : 0)
                .sum();

        // Latest BMI
        Double latestBmi = metrics.isEmpty() ? null : metrics.get(0).getBmi();
        String bmiCategory = metrics.isEmpty() ? null : metrics.get(0).getBmiCategory();

        // Weekly workout count (last 7 days)
        long weeklyWorkoutCount = workouts.stream()
                .filter(w -> !w.getDate().isBefore(weekAgo))
                .count();

        // Weekly calories chart data (last 7 days, oldest first)
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM d");
        List<Map<String, Object>> weeklyCalories = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            double cal = workouts.stream()
                    .filter(w -> w.getDate().isEqual(d))
                    .mapToDouble(w -> w.getCaloriesBurned() != null ? w.getCaloriesBurned() : 0)
                    .sum();
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", d.format(fmt));
            point.put("calories", Math.round(cal * 100.0) / 100.0);
            weeklyCalories.add(point);
        }

        // Weight trend (from health metrics, oldest first, last 10 entries)
        List<HealthMetric> weightTrendSource = new ArrayList<>(metrics);
        Collections.reverse(weightTrendSource);
        List<Map<String, Object>> weightTrend = weightTrendSource.stream()
                .filter(m -> m.getWeight() != null)
                .skip(Math.max(0, weightTrendSource.size() - 10))
                .map(m -> {
                    Map<String, Object> point = new LinkedHashMap<>();
                    point.put("date", m.getDate().format(fmt));
                    point.put("weight", m.getWeight());
                    return point;
                })
                .collect(Collectors.toList());

        // Exercise type breakdown (all time)
        Map<String, Double> exerciseBreakdown = new LinkedHashMap<>();
        for (Workout w : workouts) {
            exerciseBreakdown.merge(w.getExerciseType(), w.getCaloriesBurned() != null ? w.getCaloriesBurned() : 0, Double::sum);
        }

        // Active goals with progress percentage
        List<Map<String, Object>> activeGoals = goals.stream()
                .filter(g -> "IN_PROGRESS".equals(g.getStatus()))
                .map(g -> {
                    Map<String, Object> gm = new LinkedHashMap<>();
                    gm.put("id", g.getId());
                    gm.put("goalType", g.getGoalType());
                    gm.put("targetValue", g.getTargetValue());
                    gm.put("currentValue", g.getCurrentValue());
                    double pct = g.getTargetValue() != 0 ? Math.min(100.0, (g.getCurrentValue() / g.getTargetValue()) * 100.0) : 0;
                    gm.put("progressPercent", Math.round(pct * 100.0) / 100.0);
                    gm.put("deadline", g.getDeadline());
                    return gm;
                })
                .collect(Collectors.toList());

        data.put("todayCaloriesBurned", Math.round(todayCalories * 100.0) / 100.0);
        data.put("latestBmi", latestBmi);
        data.put("bmiCategory", bmiCategory);
        data.put("weeklyWorkoutCount", weeklyWorkoutCount);
        data.put("totalWorkoutsLogged", workouts.size());
        data.put("weeklyCalories", weeklyCalories);
        data.put("weightTrend", weightTrend);
        data.put("exerciseBreakdown", exerciseBreakdown);
        data.put("activeGoals", activeGoals);

        return data;
    }
}

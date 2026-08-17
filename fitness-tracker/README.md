# FitTrack — Full Stack Fitness Tracker

A full-stack fitness tracking web application built with **HTML, CSS, JavaScript** (frontend) and **Java Spring Boot** (backend), backed by an embedded H2 database.

## Features

- **User accounts** — register / log in (passwords hashed with BCrypt)
- **Workout tracking** — log exercises with auto-calculated calories burned (MET-based formula)
- **BMI calculator** — standalone calculator + BMI saved alongside health metric entries
- **Health metrics log** — weight, height, blood pressure, resting heart rate over time
- **Goals** — set weight loss/gain, calorie burn, or workout frequency goals with progress tracking
- **Dashboard & analytics** — charts for weekly calories burned, exercise type breakdown, and weight trend (Chart.js)
- **Training & videos** — sample gym training programs + curated fitness video topics

## Tech Stack

| Layer      | Technology                              |
|------------|------------------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript, Chart.js |
| Backend    | Java 17, Spring Boot 3, Spring Data JPA   |
| Database   | H2 (file-based, persists in `./data`)     |
| Build tool | Maven                                     |

## Project Structure

```
fitness-tracker/
├── pom.xml
├── src/main/java/com/fitnesstracker/
│   ├── FitnessTrackerApplication.java
│   ├── config/CorsConfig.java
│   ├── model/            (User, Workout, HealthMetric, Goal)
│   ├── repository/       (Spring Data JPA repositories)
│   └── controller/       (REST controllers: Auth, Workout, HealthMetric, Goal, Dashboard)
└── src/main/resources/
    ├── application.properties
    └── static/            (all frontend files served directly by Spring Boot)
        ├── index.html      (login)
        ├── register.html
        ├── dashboard.html
        ├── workouts.html
        ├── metrics.html
        ├── goals.html
        ├── training.html
        ├── css/style.css
        └── js/ (api.js, dashboard.js, workouts.js, metrics.js, goals.js, training.js)
```

## How to Run

**Requirements:** JDK 17+ and Maven installed.

```bash
cd fitness-tracker
mvn spring-boot:run
```

Then open **http://localhost:8080** in your browser.

To build a runnable jar instead:

```bash
mvn clean package
java -jar target/fitness-tracker.jar
```

The H2 console (for inspecting the database directly) is available at
**http://localhost:8080/h2-console** — JDBC URL: `jdbc:h2:file:./data/fitnessdb`, user `sa`, empty password.

## REST API Overview

| Method | Endpoint                          | Description                     |
|--------|------------------------------------|----------------------------------|
| POST   | /api/auth/register                 | Create a new user                |
| POST   | /api/auth/login                    | Log in                           |
| GET    | /api/auth/{id}                     | Get user profile                 |
| PUT    | /api/auth/{id}                     | Update user profile              |
| GET    | /api/workouts/user/{userId}        | List a user's workouts           |
| POST   | /api/workouts                      | Log a workout (auto calorie calc)|
| DELETE | /api/workouts/{id}                 | Delete a workout                 |
| GET    | /api/workouts/types                | List supported exercise types    |
| GET    | /api/metrics/bmi?weight=&height=   | Calculate BMI                    |
| GET    | /api/metrics/user/{userId}         | List a user's health metrics     |
| POST   | /api/metrics                       | Log a health metric              |
| DELETE | /api/metrics/{id}                  | Delete a metric entry            |
| GET    | /api/goals/user/{userId}           | List a user's goals              |
| POST   | /api/goals                         | Create a goal                    |
| PUT    | /api/goals/{id}/progress           | Update goal progress             |
| DELETE | /api/goals/{id}                    | Delete a goal                    |
| GET    | /api/dashboard/{userId}            | Aggregated dashboard/analytics data |

## Notes on This Project as a Learning/Demo App

This project is built to be a clear, resume-worthy full-stack demo. A few simplifications worth knowing (and worth mentioning if asked about them in an interview):

- **Session handling** is simplified: after login, the user object is stored in the browser's `localStorage` and sent as needed rather than using a full session/JWT token system. For production you'd add Spring Security with JWT-based auth.
- **Passwords** are hashed with BCrypt (`spring-security-crypto`), which is good practice, but there's no login rate-limiting, email verification, or password-reset flow yet.
- **Calorie calculations** use standard MET (Metabolic Equivalent of Task) values — a widely used estimation formula, not a substitute for medical-grade tracking.
- The **video library** links out to YouTube search results for curated topics rather than embedding specific videos, so it always stays up to date.

## Possible Extensions

- Spring Security + JWT authentication
- Role-based admin dashboard
- Export reports to PDF/CSV
- Push/email reminders for goals
- Integration with wearables (Google Fit / Apple Health APIs)

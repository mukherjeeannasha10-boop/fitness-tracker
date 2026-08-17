package com.fitnesstracker.controller;

import com.fitnesstracker.model.User;
import com.fitnesstracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        String username = (String) body.get("username");
        String email = (String) body.get("email");
        String password = (String) body.get("password");
        String name = (String) body.get("name");

        if (username == null || email == null || password == null || name == null) {
            return ResponseEntity.badRequest().body(errorMsg("name, username, email and password are required"));
        }
        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.badRequest().body(errorMsg("Username already taken"));
        }
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(errorMsg("Email already registered"));
        }

        User user = new User();
        user.setName(name);
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(encoder.encode(password));

        if (body.get("height") != null) user.setHeight(Double.valueOf(body.get("height").toString()));
        if (body.get("weight") != null) user.setWeight(Double.valueOf(body.get("weight").toString()));
        if (body.get("age") != null) user.setAge(Integer.valueOf(body.get("age").toString()));
        if (body.get("gender") != null) user.setGender(body.get("gender").toString());

        User saved = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(toPublicUser(saved));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");

        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorMsg("Invalid username or password"));
        }
        User user = userOpt.get();
        if (!encoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorMsg("Invalid username or password"));
        }
        return ResponseEntity.ok(toPublicUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(u -> ResponseEntity.ok(toPublicUser(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) return ResponseEntity.notFound().build();
        User user = userOpt.get();

        if (body.get("name") != null) user.setName(body.get("name").toString());
        if (body.get("height") != null) user.setHeight(Double.valueOf(body.get("height").toString()));
        if (body.get("weight") != null) user.setWeight(Double.valueOf(body.get("weight").toString()));
        if (body.get("age") != null) user.setAge(Integer.valueOf(body.get("age").toString()));
        if (body.get("gender") != null) user.setGender(body.get("gender").toString());

        return ResponseEntity.ok(toPublicUser(userRepository.save(user)));
    }

    private Map<String, Object> toPublicUser(User u) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", u.getId());
        map.put("name", u.getName());
        map.put("username", u.getUsername());
        map.put("email", u.getEmail());
        map.put("height", u.getHeight());
        map.put("weight", u.getWeight());
        map.put("age", u.getAge());
        map.put("gender", u.getGender());
        return map;
    }

    private Map<String, String> errorMsg(String msg) {
        Map<String, String> m = new HashMap<>();
        m.put("error", msg);
        return m;
    }
}

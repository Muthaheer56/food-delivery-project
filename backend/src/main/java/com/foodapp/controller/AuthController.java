package com.foodapp.controller;

import com.foodapp.model.User;
import com.foodapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already exists");
        }
        return ResponseEntity.ok(userRepository.save(user));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        System.out.println("Login attempt for: " + loginRequest.getEmail());
        
        Optional<User> user = userRepository.findByEmail(loginRequest.getEmail());
        if (user.isEmpty()) {
            user = userRepository.findByPhoneNumber(loginRequest.getEmail());
        }
        
        if (user.isPresent()) {
            System.out.println("User found: " + user.get().getEmail());
            if (user.get().getPassword().equals(loginRequest.getPassword())) {
                System.out.println("Login success!");
                return ResponseEntity.ok(user.get());
            } else {
                System.out.println("Password mismatch!");
            }
        } else {
            System.out.println("User not found!");
        }
        
        return ResponseEntity.status(401).body("Invalid Email/Mobile or Password");
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}

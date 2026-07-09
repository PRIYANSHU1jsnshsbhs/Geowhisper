package com.example.Geowhisper.controller;

import com.example.Geowhisper.entity.User;
import com.example.Geowhisper.respository.UserRepository;
import com.example.Geowhisper.security.services.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/search")
    public ResponseEntity<?> searchUsers(@RequestParam String q,
                                          @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<User> users = userRepository.findByUsernameContainingIgnoreCase(q);

        // Return only id and username (never passwords), exclude current user
        List<Map<String, Object>> results = users.stream()
                .filter(u -> !u.getId().equals(currentUser.getId()))
                .map(u -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", u.getId());
                    map.put("username", u.getUsername());
                    return map;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(results);
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", currentUser.getId());
        map.put("username", currentUser.getUsername());
        return ResponseEntity.ok(map);
    }
}

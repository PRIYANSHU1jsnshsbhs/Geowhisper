package com.example.Geowhisper.controller;

import com.example.Geowhisper.security.services.UserDetailsImpl;
import com.example.Geowhisper.service.FriendService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
public class FriendController {

    private final FriendService friendService;

    @PostMapping("/request/{receiverId}")
    public ResponseEntity<?> sendRequest(@PathVariable UUID receiverId, 
                                         @AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(friendService.sendRequest(currentUser.getId(), receiverId));
    }

    @PutMapping("/accept/{friendshipId}")
    public ResponseEntity<?> acceptRequest(@PathVariable UUID friendshipId, 
                                           @AuthenticationPrincipal UserDetailsImpl currentUser) {
        try {
            return ResponseEntity.ok(friendService.acceptRequest(currentUser.getId(), friendshipId));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        }
    }

    @GetMapping("/list")
    public ResponseEntity<?> getFriends(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(friendService.getAcceptedFriends(currentUser.getId()));
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingRequests(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(friendService.getPendingRequests(currentUser.getId()));
    }
}
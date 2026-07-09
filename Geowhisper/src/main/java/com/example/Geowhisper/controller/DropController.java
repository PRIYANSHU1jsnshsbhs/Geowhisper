package com.example.Geowhisper.controller;

import com.example.Geowhisper.dto.request.CreateDropRequest;
import com.example.Geowhisper.dto.request.UnlockDropRequest;
import com.example.Geowhisper.security.services.UserDetailsImpl;
import com.example.Geowhisper.service.DropService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/drops")
@RequiredArgsConstructor
public class DropController {

    private final DropService dropService;

    @PostMapping
    public ResponseEntity<?> createDrop(@RequestBody CreateDropRequest request,
                                        @AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(dropService.createDrop(currentUser.getId(), request));
    }

    @GetMapping("/area")
    public ResponseEntity<?> getDropsInArea(
            @RequestParam double minLat,
            @RequestParam double minLng,
            @RequestParam double maxLat,
            @RequestParam double maxLng,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(dropService.getDropsInArea(minLng, minLat, maxLng, maxLat, currentUser.getId()));
    }

    @PostMapping("/{dropId}/unlock")
    public ResponseEntity<?> unlockDrop(
            @PathVariable UUID dropId,
            @RequestBody UnlockDropRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        try {
            return ResponseEntity.ok(dropService.unlockDrop(dropId, currentUser.getId(), request));
        } catch (SecurityException e) {
            // Returns 403 Forbidden for both "too far away" and "not friends" scenarios
            return ResponseEntity.status(403).body(e.getMessage());
        }
    }
}
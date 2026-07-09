package com.example.Geowhisper.service;

import com.example.Geowhisper.dto.request.CreateDropRequest;
import com.example.Geowhisper.dto.request.UnlockDropRequest;
import com.example.Geowhisper.dto.response.DropResponse;
import com.example.Geowhisper.dto.response.LockedDropResponse;
import com.example.Geowhisper.entity.Drop;
import com.example.Geowhisper.respository.DropRepository;

import lombok.RequiredArgsConstructor;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DropService {

    private final DropRepository dropRepository;
    private final FriendService friendService;
    
    // SRID 4326 is standard for GPS coordinates (WGS 84)
    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public DropResponse createDrop(UUID authorId, CreateDropRequest req) {
        Drop drop = new Drop();
        drop.setAuthorId(authorId);
        drop.setContent(req.getContent());
        drop.setVisibility(req.getVisibility());
        drop.setCategory(req.getCategory());
        
        // JTS requires Coordinate(x, y) which translates to Coordinate(longitude, latitude)
        Point location = geometryFactory.createPoint(new Coordinate(req.getLng(), req.getLat()));
        drop.setLocation(location);
        
        Drop savedDrop = dropRepository.save(drop);
        
        return new DropResponse(
                savedDrop.getId(), savedDrop.getAuthorId(), savedDrop.getContent(),
                savedDrop.getVisibility(), savedDrop.getCategory(), 
                savedDrop.getLocation().getY(), savedDrop.getLocation().getX()
        );
    }

    public List<LockedDropResponse> getDropsInArea(double minLng, double minLat, double maxLng, double maxLat, UUID currentUserId) {
        List<Drop> drops = dropRepository.findVisibleDropsInArea(minLng, minLat, maxLng, maxLat, currentUserId);
        
        return drops.stream().map(drop -> new LockedDropResponse(
                drop.getId(),
                drop.getCategory(),
                drop.getLocation().getY(), // Latitude
                drop.getLocation().getX()  // Longitude
        )).collect(Collectors.toList());
    }

    public DropResponse unlockDrop(UUID dropId, UUID currentUserId, UnlockDropRequest req) {
        // 1. Proximity Check (via native query)
        Drop drop = dropRepository.findDropIfWithin30Meters(dropId, req.getUserLng(), req.getUserLat())
                .orElseThrow(() -> new SecurityException("Drop is too far away to unlock."));

        // 2. Authorization Check
        boolean isPublic = "PUBLIC".equalsIgnoreCase(drop.getVisibility());
        boolean isAuthor = drop.getAuthorId().equals(currentUserId);
        boolean isFriend = friendService.areFriends(currentUserId, drop.getAuthorId());

        if (!isPublic && !isAuthor && !isFriend) {
            throw new SecurityException("You do not have permission to unlock this drop.");
        }

        return new DropResponse(
                drop.getId(), drop.getAuthorId(), drop.getContent(),
                drop.getVisibility(), drop.getCategory(),
                drop.getLocation().getY(), drop.getLocation().getX()
        );
    }
}
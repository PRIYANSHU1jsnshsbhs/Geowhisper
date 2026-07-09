package com.example.Geowhisper.respository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.Geowhisper.entity.Drop;

public interface DropRepository extends JpaRepository<Drop, UUID> {
    
    @Query(value = "SELECT d.* FROM drops d WHERE " +
            "ST_Intersects(d.location, ST_MakeEnvelope(:minLng, :minLat, :maxLng, :maxLat, 4326)) " +
            "AND (d.visibility = 'PUBLIC' " +
            "     OR d.author_id = :currentUserId " +
            "     OR (d.visibility = 'FRIENDS_ONLY' AND EXISTS (" +
            "           SELECT 1 FROM friendships f WHERE f.status = 'ACCEPTED' AND " +
            "           ((f.requester_id = d.author_id AND f.receiver_id = :currentUserId) OR " +
            "            (f.receiver_id = d.author_id AND f.requester_id = :currentUserId))" +
            "     )))", nativeQuery = true)
    List<Drop> findVisibleDropsInArea(
            @Param("minLng") double minLng, @Param("minLat") double minLat,
            @Param("maxLng") double maxLng, @Param("maxLat") double maxLat,
            @Param("currentUserId") UUID currentUserId);

    @Query(value = "SELECT * FROM drops d WHERE d.id = :dropId AND ST_DWithin(" +
           "d.location::geography, ST_SetSRID(ST_MakePoint(:userLng, :userLat), 4326)::geography, 30)",
           nativeQuery = true)
    Optional<Drop> findDropIfWithin30Meters(@Param("dropId") UUID dropId, @Param("userLng") double userLng, @Param("userLat") double userLat);
}
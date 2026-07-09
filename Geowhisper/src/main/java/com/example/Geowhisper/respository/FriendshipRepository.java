package com.example.Geowhisper.respository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.Geowhisper.entity.Friendship;

public interface FriendshipRepository extends JpaRepository<Friendship, UUID> {
    
    Optional<Friendship> findByRequesterIdAndReceiverId(UUID requesterId, UUID receiverId);

    @Query("SELECT CASE WHEN COUNT(f) > 0 THEN true ELSE false END FROM Friendship f WHERE " +
           "((f.requesterId = :user1 AND f.receiverId = :user2) OR " +
           "(f.requesterId = :user2 AND f.receiverId = :user1)) AND f.status = 'ACCEPTED'")
    boolean areFriends(@Param("user1") UUID user1, @Param("user2") UUID user2);

    @Query("SELECT f FROM Friendship f WHERE (f.requesterId = :userId OR f.receiverId = :userId) AND f.status = 'ACCEPTED'")
    List<Friendship> findAllAcceptedFriends(@Param("userId") UUID userId);

    @Query("SELECT f FROM Friendship f WHERE f.receiverId = :userId AND f.status = 'PENDING'")
    List<Friendship> findPendingRequestsForUser(@Param("userId") UUID userId);
}

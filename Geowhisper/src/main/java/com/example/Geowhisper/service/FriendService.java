package com.example.Geowhisper.service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.Geowhisper.entity.Friendship;
import com.example.Geowhisper.entity.User;
import com.example.Geowhisper.respository.FriendshipRepository;
import com.example.Geowhisper.respository.UserRepository;
import com.example.Geowhisper.dto.response.FriendshipResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FriendService {

    private final FriendshipRepository friendshipRepository;
    private final UserRepository userRepository;

    public Friendship sendRequest(UUID requesterId, UUID receiverId) {
        if (requesterId.equals(receiverId)) {
            throw new IllegalArgumentException("Cannot send friend request to oneself.");
        }
        Optional<Friendship> existingFriendship = friendshipRepository.findByRequesterIdAndReceiverId(requesterId, receiverId);
        if (existingFriendship.isPresent()) {
            return existingFriendship.get();
        }
        Friendship friendship = new Friendship();
        friendship.setRequesterId(requesterId);
        friendship.setReceiverId(receiverId);
        friendship.setStatus("PENDING");
        return friendshipRepository.save(friendship);
    }

    public Friendship acceptRequest(UUID receiverId, UUID friendshipId) {
        Friendship friendship = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> new RuntimeException("Friendship request not found."));

        if (!friendship.getReceiverId().equals(receiverId)) {
            throw new SecurityException("You are not the receiver of this request.");
        }

        friendship.setStatus("ACCEPTED");
        return friendshipRepository.save(friendship);
    }

    public List<FriendshipResponse> getAcceptedFriends(UUID userId) {
        return friendshipRepository.findAllAcceptedFriends(userId).stream()
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    public List<FriendshipResponse> getPendingRequests(UUID userId) {
        return friendshipRepository.findPendingRequestsForUser(userId).stream()
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    public boolean areFriends(UUID user1, UUID user2) {
        return friendshipRepository.areFriends(user1, user2);
    }

    private FriendshipResponse mapToResponse(Friendship friendship) {
        String requesterUsername = userRepository.findById(friendship.getRequesterId())
                .map(User::getUsername)
                .orElse("Unknown");
        String receiverUsername = userRepository.findById(friendship.getReceiverId())
                .map(User::getUsername)
                .orElse("Unknown");
        return new FriendshipResponse(
                friendship.getId(),
                friendship.getRequesterId(),
                requesterUsername,
                friendship.getReceiverId(),
                receiverUsername,
                friendship.getStatus()
        );
    }
}

package com.example.Geowhisper.dto.response;

import java.util.UUID;

public class FriendshipResponse {
    private UUID id;
    private UUID requesterId;
    private String requesterUsername;
    private UUID receiverId;
    private String receiverUsername;
    private String status;

    public FriendshipResponse(UUID id, UUID requesterId, String requesterUsername, UUID receiverId, String receiverUsername, String status) {
        this.id = id;
        this.requesterId = requesterId;
        this.requesterUsername = requesterUsername;
        this.receiverId = receiverId;
        this.receiverUsername = receiverUsername;
        this.status = status;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getRequesterId() { return requesterId; }
    public void setRequesterId(UUID requesterId) { this.requesterId = requesterId; }
    public String getRequesterUsername() { return requesterUsername; }
    public void setRequesterUsername(String requesterUsername) { this.requesterUsername = requesterUsername; }
    public UUID getReceiverId() { return receiverId; }
    public void setReceiverId(UUID receiverId) { this.receiverId = receiverId; }
    public String getReceiverUsername() { return receiverUsername; }
    public void setReceiverUsername(String receiverUsername) { this.receiverUsername = receiverUsername; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

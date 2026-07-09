package com.example.Geowhisper.dto.response;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;

public class LoginResponse {
    private UUID id;
    private String username;
    private String jwtToken;

    public LoginResponse(UUID id, String username, String jwtToken) {
        this.id = id;
        this.username = username;
        this.jwtToken = jwtToken;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getJwtToken() { return jwtToken; }
    public void setJwtToken(String jwtToken) { this.jwtToken = jwtToken; }
}

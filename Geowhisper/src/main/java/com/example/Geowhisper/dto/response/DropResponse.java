package com.example.Geowhisper.dto.response;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;

public class DropResponse {
    private UUID id;
    private UUID authorId;
    private String content;
    private String visibility;
    private String category;
    private double lat;
    private double lng;

    public DropResponse(UUID id, UUID authorId, String content, String visibility, String category, double lat, double lng) {
        this.id = id;
        this.authorId = authorId;
        this.content = content;
        this.visibility = visibility;
        this.category = category;
        this.lat = lat;
        this.lng = lng;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getAuthorId() { return authorId; }
    public void setAuthorId(UUID authorId) { this.authorId = authorId; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public double getLat() { return lat; }
    public void setLat(double lat) { this.lat = lat; }
    public double getLng() { return lng; }
    public void setLng(double lng) { this.lng = lng; }
}

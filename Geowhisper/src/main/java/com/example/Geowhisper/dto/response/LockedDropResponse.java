package com.example.Geowhisper.dto.response;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;

public class LockedDropResponse {
    private UUID id;
    private String category;
    private double lat;
    private double lng;

    public LockedDropResponse(UUID id, String category, double lat, double lng) {
        this.id = id;
        this.category = category;
        this.lat = lat;
        this.lng = lng;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public double getLat() { return lat; }
    public void setLat(double lat) { this.lat = lat; }
    public double getLng() { return lng; }
    public void setLng(double lng) { this.lng = lng; }
}

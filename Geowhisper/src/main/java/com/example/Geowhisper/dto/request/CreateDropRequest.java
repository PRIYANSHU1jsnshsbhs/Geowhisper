package com.example.Geowhisper.dto.request;

import lombok.Data;

public class CreateDropRequest {
    private String content;
    private String visibility; // PUBLIC | FRIENDS_ONLY
    private String category;   // SOCIAL | CLUB | GAMING
    private double lat;
    private double lng;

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

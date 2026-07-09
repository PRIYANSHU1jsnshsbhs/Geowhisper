package com.example.Geowhisper.dto.request;

import lombok.Data;

public class UnlockDropRequest {
    private double userLat;
    private double userLng;

    public double getUserLat() { return userLat; }
    public void setUserLat(double userLat) { this.userLat = userLat; }
    public double getUserLng() { return userLng; }
    public void setUserLng(double userLng) { this.userLng = userLng; }
}

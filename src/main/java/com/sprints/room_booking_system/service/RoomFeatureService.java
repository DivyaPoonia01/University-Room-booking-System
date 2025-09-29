package com.sprints.room_booking_system.service;

import com.sprints.room_booking_system.dto.RoomFeatureDto;
import java.util.List;
import java.util.Optional;

public interface RoomFeatureService {
    RoomFeatureDto createFeature(RoomFeatureDto featureDto);   // Admin
    RoomFeatureDto updateFeature(Long id, RoomFeatureDto featureDto); // Admin
    void deleteFeature(Long id);   // Admin
    List<RoomFeatureDto> getAllFeatures();  // All users
    Optional<RoomFeatureDto> getFeatureById(Long id);  // All users
}

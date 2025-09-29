package com.sprints.room_booking_system.controller;

import com.sprints.room_booking_system.dto.RoomFeatureDto;
import com.sprints.room_booking_system.service.RoomFeatureService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;

@RestController
@RequestMapping("/api/v1/room-features")
@RequiredArgsConstructor
public class RoomFeatureController {

    private final RoomFeatureService featureService;

    // Admin: create
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<RoomFeatureDto> create(@RequestBody RoomFeatureDto dto) {
        return ResponseEntity.ok(featureService.createFeature(dto));
    }

    // Admin: update
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<RoomFeatureDto> update(@PathVariable Long id, @RequestBody RoomFeatureDto dto) {
        return ResponseEntity.ok(featureService.updateFeature(id, dto));
    }

    // Admin: delete
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        featureService.deleteFeature(id);
        return ResponseEntity.noContent().build();
    }

    // All users: view all
    @GetMapping
    public ResponseEntity<List<RoomFeatureDto>> getAll() {
        return ResponseEntity.ok(featureService.getAllFeatures());
    }

    // All users: view by id
    @GetMapping("/{id}")
    public ResponseEntity<RoomFeatureDto> getById(@PathVariable Long id) {
        return featureService.getFeatureById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}

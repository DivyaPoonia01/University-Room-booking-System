package com.sprints.room_booking_system.service.impl;

import com.sprints.room_booking_system.dto.RoomFeatureDto;
import com.sprints.room_booking_system.model.RoomFeature;
import com.sprints.room_booking_system.repository.RoomFeatureRepository;
import com.sprints.room_booking_system.service.RoomFeatureService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class RoomFeatureServiceImpl implements RoomFeatureService {

    private final RoomFeatureRepository featureRepository;

    @Override
    public RoomFeatureDto createFeature(RoomFeatureDto featureDto) {
        RoomFeature feature = RoomFeature.builder()
                .name(featureDto.getName())
                .build();
        return toDto(featureRepository.save(feature));
    }

    @Override
    public RoomFeatureDto updateFeature(Long id, RoomFeatureDto featureDto) {
        RoomFeature feature = featureRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Feature not found"));
        feature.setName(featureDto.getName());
        return toDto(featureRepository.save(feature));
    }

    @Override
    public void deleteFeature(Long id) {
        featureRepository.deleteById(id);
    }

    @Override
    public List<RoomFeatureDto> getAllFeatures() {
        return featureRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public Optional<RoomFeatureDto> getFeatureById(Long id) {
        return featureRepository.findById(id).map(this::toDto);
    }

    private RoomFeatureDto toDto(RoomFeature feature) {
        return RoomFeatureDto.builder()
                .id(feature.getId())
                .name(feature.getName())
                .build();
    }
}

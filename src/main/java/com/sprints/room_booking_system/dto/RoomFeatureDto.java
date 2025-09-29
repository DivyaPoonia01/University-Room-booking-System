package com.sprints.room_booking_system.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomFeatureDto {
    private Long id;
    private String name;
}

package com.sprints.room_booking_system.dto;

import com.sprints.room_booking_system.model.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long id;
    @NotBlank(message = "Name is required")
    private String name;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    private String email;
    
    @NotBlank(message = "Password is required")
    private String password; // required on create; allow service to ignore blank on update


    @NotNull(message = "Role is required")
    private UserRole role;
    
    private Long departmentId;
    @Builder.Default
    private Boolean isActive = true;
}

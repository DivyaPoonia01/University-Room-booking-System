package com.sprints.room_booking_system.controller;

import com.sprints.room_booking_system.dto.HolidayDto;
import com.sprints.room_booking_system.service.HolidayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/holidays")
@RequiredArgsConstructor
public class HolidayController {

    private final HolidayService holidayService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<HolidayDto> create(@RequestBody HolidayDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(holidayService.createHoliday(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<HolidayDto> update(@PathVariable Long id, @RequestBody HolidayDto dto) {
        return ResponseEntity.ok(holidayService.updateHoliday(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        holidayService.deleteHoliday(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<HolidayDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(holidayService.getHolidayById(id));
    }

    @GetMapping
    public ResponseEntity<List<HolidayDto>> getAll() {
        return ResponseEntity.ok(holidayService.getAllHolidays());
    }

    @GetMapping("/year/{year}")
    public ResponseEntity<List<HolidayDto>> getByYear(@PathVariable int year) {
        return ResponseEntity.ok(holidayService.getHolidaysByYear(year));
    }

    @GetMapping("/month/{year}/{month}")
    public ResponseEntity<List<HolidayDto>> getByMonthAndYear(@PathVariable int month, @PathVariable int year) {
        return ResponseEntity.ok(holidayService.getHolidaysByMonth(month, year));
    }

    @GetMapping("/is-holiday")
    public ResponseEntity<Boolean> isHoliday(@RequestParam LocalDate date) {
        return ResponseEntity.ok(holidayService.isHoliday(date));
    }
}

package com.sprints.room_booking_system.service.impl;

import com.sprints.room_booking_system.dto.HolidayDto;
import com.sprints.room_booking_system.model.Holiday;
import com.sprints.room_booking_system.repository.HolidayRepository;
import com.sprints.room_booking_system.service.HolidayService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class HolidayServiceImpl implements HolidayService {

    private final HolidayRepository holidayRepository;

    private HolidayDto toDto(Holiday holiday) {
        return HolidayDto.builder()
                .id(holiday.getId())
                .name(holiday.getName())
                .date(holiday.getDate())
                .description(holiday.getDescription())
                .build();
    }

    private Holiday toEntity(HolidayDto dto) {
        return Holiday.builder()
                .id(dto.getId())
                .name(dto.getName())
                .date(dto.getDate())
                .description(dto.getDescription())
                .build();
    }

    @Override
    public HolidayDto createHoliday(HolidayDto dto) {
        Holiday holiday = holidayRepository.save(toEntity(dto));
        return toDto(holiday);
    }

    @Override
    public HolidayDto updateHoliday(Long id, HolidayDto dto) {
        Holiday existing = holidayRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Holiday not found with ID: " + id));
        existing.setName(dto.getName());
        existing.setDate(dto.getDate());
        existing.setDescription(dto.getDescription());
        return toDto(holidayRepository.save(existing));
    }

    @Override
    public void deleteHoliday(Long id) {
        holidayRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public HolidayDto getHolidayById(Long id) {
        return holidayRepository.findById(id).map(this::toDto)
                .orElseThrow(() -> new IllegalArgumentException("Holiday not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<HolidayDto> getAllHolidays() {
        return holidayRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<HolidayDto> getHolidaysByYear(int year) {
        return holidayRepository.findByYear(year).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<HolidayDto> getHolidaysByMonth(int month, int year) {
        return holidayRepository.findByMonthAndYear(month, year).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isHoliday(LocalDate date) {
        return holidayRepository.existsByDate(date);
    }
}

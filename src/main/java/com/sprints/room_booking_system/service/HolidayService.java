package com.sprints.room_booking_system.service;

import com.sprints.room_booking_system.dto.HolidayDto;

import java.time.LocalDate;
import java.util.List;

public interface HolidayService {
    HolidayDto createHoliday(HolidayDto dto);
    HolidayDto updateHoliday(Long id, HolidayDto dto);
    void deleteHoliday(Long id);
    HolidayDto getHolidayById(Long id);
    List<HolidayDto> getAllHolidays();
    List<HolidayDto> getHolidaysByYear(int year);
    List<HolidayDto> getHolidaysByMonth(int month, int year);
    boolean isHoliday(LocalDate date);
}

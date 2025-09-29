package com.sprints.room_booking_system.controller;

import com.sprints.room_booking_system.dto.BookingDto;
import com.sprints.room_booking_system.security.UserPrincipal;
import com.sprints.room_booking_system.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingService bookingService;

    // List all bookings (ADMIN)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingDto>> listAll() {
        return ResponseEntity.ok(bookingService.findAllBookings());
    }

    // List current user's bookings
    @GetMapping("/mine")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN')")
    public ResponseEntity<List<BookingDto>> myBookings(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.findBookingsByUser(principal.getId()));
    }

    // Request a booking (user inferred from principal)
    @PostMapping
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    public ResponseEntity<BookingDto> requestBooking(@Valid @RequestBody BookingDto bookingDto,
                                                     @AuthenticationPrincipal UserPrincipal principal) {
        // Ignore any userId coming from client; enforce security by always using authenticated principal
        bookingDto.setUserId(null);
        BookingDto created = bookingService.createBooking(bookingDto, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Approve booking (admin) - admin id inferred from principal
    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingDto> approve(@PathVariable("id") Long bookingId,
                                              @AuthenticationPrincipal UserPrincipal principal) {
        BookingDto approved = bookingService.approveBooking(bookingId, principal.getId());
        return ResponseEntity.ok(approved);
    }

    // Reject booking (admin) - admin id inferred from principal
    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingDto> reject(@PathVariable("id") Long bookingId,
                                             @RequestParam String reason,
                                             @AuthenticationPrincipal UserPrincipal principal) {
        BookingDto rejected = bookingService.rejectBooking(bookingId, principal.getId(), reason);
        return ResponseEntity.ok(rejected);
    }

    // Cancel booking (requester or admin) - derive isAdmin from authorities
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    public ResponseEntity<BookingDto> cancel(@PathVariable("id") Long bookingId,
                                             @AuthenticationPrincipal UserPrincipal principal) {
        BookingDto canceled = bookingService.cancelBookingSecure(bookingId, principal.getId());
        return ResponseEntity.ok(canceled);
    }

    // Booking history for specific booking (any role)
    @GetMapping("/history/{id}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    public ResponseEntity<List<Object>> history(@PathVariable("id") Long bookingId) {
        List<Object> history = bookingService.getBookingHistory(bookingId);
        return ResponseEntity.ok(history);
    }

    // All booking histories (admin)
    @GetMapping("/history")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Object>> getAllBookingHistories() {
        List<Object> history = bookingService.getAllBookingHistories();
        return ResponseEntity.ok(history);
    }
}

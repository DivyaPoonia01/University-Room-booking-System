# 🎓 University Room Booking System

The **University Room Booking System (Back-End)** is a secure, modular, and testable RESTful API built with **Spring Boot** to manage classroom and lab reservations.  
It supports browsing room availability, booking date/time slots, admin approval workflows, cancellations, history views, and robust role-based access control with JWT.

---

📌 **About the Project**  
This project was developed as part of the **Banque Misr Summer Training (Back-End Track)**.  
It was a **team project** aimed at practicing and strengthening hands-on skills in **Spring Boot** and related technologies.  
Throughout the project, we applied many core concepts such as:
- RESTful API design  
- Authentication & Authorization with JWT  
- Role-based access control (Student, Faculty, Admin)  
- DTO validation & exception handling  
- JPA/Hibernate for database persistence  
- Unit & Integration testing  
- Logging & error handling  

The goal was to simulate a real-world backend system while consolidating the knowledge gained during training.

---

## 👥 Users & Roles

- **Student** → Authenticated user allowed to search availability, request bookings (for student activities), view/cancel own bookings.
- **Faculty Member** → Authenticated user allowed to request bookings (for lectures or departmental events), view/cancel own bookings.
- **Admin** → Manages rooms, schedules, booking policies; approves/rejects bookings.

---

## 📌 Requirements & Features

### 1. Project Setup
- Spring Boot project initialized with:  
  `Spring Web`, `Validation`, `Spring Data JPA`, `Security`, `JWT`, `Lombok`, `MySQL`.

### 2. Configuration & Profiles
- `application.yml` for base config.  
- Environment-specific profiles: `application-dev.yml`, `application-prod.yml`.

### 3. Domain Model (Entities & Relationships)
- Entities: `User`, `Role`, `Building`, `Room`, `RoomFeature`, `Booking`, `BookingHistory`, `Holiday`, `Department`, etc.
- JPA annotations: `@Entity`, `@Table`, `@Id`, `@GeneratedValue`, `@OneToMany`, `@ManyToOne`, `@ManyToMany`, `@JoinTable`.

### 4. Repositories & Queries
- Repositories: `RoomRepository`, `BookingRepository`, `UserRepository`, `FeatureRepository`, `BuildingRepository`, `RoleRepository`, `BookingHistoryRepository`.
- Custom queries with `@Query` (JPQL & native SQL) for availability checks.
- Admin operations with `@Modifying` for soft deletes/cancellations.

### 5. Validation
- DTO validation: `@NotNull`, `@NotBlank`, `@Email`, `@Future`, `@FutureOrPresent`, `@Min`, `@Max`.
- Custom validator: `@NoOverlap` → prevents booking slot collisions.

### 6. Service Layer
- Implemented as **interfaces + implementations**.
- Use `@Primary`/`@Qualifier` for strategy injection.

### 7. Web Layer (REST Endpoints)
- Controllers such as `AuthController`, `RoomController`, `BookingController`, `BuildingController`, etc.
- REST mappings: `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping`, `@DeleteMapping`.
- Returns `ResponseEntity<?>` with proper HTTP status codes.

### 8. Security & JWT
- Authentication endpoints under: `/api/v1/auth/**`
- Roles: `STUDENT`, `FACULTY`, `ADMIN`
- Stateless authentication with JWT.
- JWT filter parses tokens and attaches authentication to context.
- Handles expired/invalid tokens with `401/403`.

### 9. Business Rules
- Booking constraints:
  - No past bookings.
  - Max horizon: 90 days.
  - No bookings on holidays.
  - No double-booking for the same room/time.
- Workflow:
  - Booking starts as `PENDING`.
  - Admin approves → `APPROVED`  
  - Admin rejects → `REJECTED`
- Cancellation policy:
  - User can cancel own `PENDING/APPROVED` before start time.
  - Admin can cancel any booking.
- History tracking: all changes stored in `BookingHistory`.

### 10. Logging
- Uses `SLF4J + Logback`.
- Levels configured via `application.yml`.
- Request logging for debugging.

### 11. Exception Handling
- Global exception handler with `@ControllerAdvice`.
- Custom exceptions: `ResourceNotFoundException`, `UnauthorizedActionException`, etc.
- Returns structured JSON errors.

### 12. Testing
- **Unit Tests**: (JUnit 5 + Mockito) → services, validators, booking overlap logic.
- **Integration Tests**: `@SpringBootTest`, `@WebMvcTest`, MockMvc, H2 in-memory DB.

---

## ✅ Example User Stories

### Student – View Room Availability
- **Given** a room and date range → API returns free slots.
- **Invalid request** (end before start, past date) → 400 Bad Request.

### Faculty – Request Booking
- **POST** `/bookings` with roomId, startTime, endTime, purpose.
- Validations → no overlaps, start in future.
- Returns `201 Created`.

### Admin – Approve/Reject Booking
- **PATCH** `/bookings/{id}/approve` → status set to `APPROVED`.
- **PATCH** `/bookings/{id}/reject` → status set to `REJECTED`.
- Writes entry in `BookingHistory`.

### Student/Faculty – Cancel Booking
- Allowed if current time < startTime AND status = `PENDING`/`APPROVED`.
- Returns `200 OK` and logs in `BookingHistory`.

### Admin – Manage Rooms
- Full CRUD on rooms and features.
- Reject delete if room has future `APPROVED` bookings → `409 Conflict`.

---

## 🧪 Testing Plan

- **Unit Tests**:  
  - Services → overlap logic, approval/cancel rules.  
  - Validators → `@NoOverlap`.  

- **Integration Tests**:  
  - Controllers with `@WebMvcTest + MockMvc`.  
  - Repositories with `@SpringBootTest + H2 + TestEntityManager`.

---

## 📝 Logging & Error Handling

- **Logging**:
  - `INFO` for transitions.
  - `WARN` for policy violations.
  - `ERROR` for unexpected exceptions.  

- **Error Responses**:
  - JSON schema → `{ timestamp, path, status, error, message, traceId }`.

---

## 🚧 Next Steps

- Add more controllers (`HolidayController`, `RoomFeatureController`, `DepartmentController`, etc.)  
- Extend DTOs with request/response validation.  
- Improve documentation with API examples (using Swagger/OpenAPI).  

---

## 💻 Lightweight Frontend (Static SPA)

A minimal multi-role single-page interface has been added under `src/main/resources/static` to allow basic interaction without a separate frontend framework.

### Files
- `index.html` – Login page (email/password) calls `/api/v1/auth/login`.
- `app.html` – Main dashboard (dynamic sections via tabs & role-based visibility).
- `styles.css` – Modern dark UI styling.
- `auth.js`, `api.js`, `views.js` – Modular helpers (auth state, API wrapper, view utilities).
- `app.js` – Core logic: navigation, data loading, booking workflow, admin management.

### Sections / Tabs
| Tab | Roles | Purpose |
|-----|-------|---------|
| Overview | ALL | User info + quick booking form once a room selected |
| Rooms | ALL | List rooms, select one to prefill booking form |
| My Bookings | STUDENT/FACULTY/ADMIN | Shows personal bookings (ADMIN initially also sees all in same view) |
| All Bookings | ADMIN | Dedicated full bookings table |
| Buildings | ADMIN | CRUD for buildings |
| Features | ADMIN | CRUD for room features |
| Users | ADMIN | List, activate/deactivate users (non-admin accounts) |
| Admin Tools | ADMIN | Approve/Reject/Cancel bookings + create room |

### Implemented API Usage
- `GET /api/v1/users/me` – Populate current user + role badge.
- `POST /api/v1/auth/login` – Acquire JWT + role.
- `GET /api/v1/rooms` – Populate rooms table.
- `POST /api/v1/bookings` – Create booking (pending).
- `GET /api/v1/bookings/mine` – Non-admin personal bookings.
- `GET /api/v1/bookings` – Admin all bookings / reused for overview.
- `PATCH /api/v1/bookings/{id}/approve|reject` – Moderation.
- `DELETE /api/v1/bookings/{id}` – Cancel booking.
- `GET /api/v1/buildings` / `POST` / `PUT` / `DELETE` – Building CRUD.
- `GET /api/v1/room-features` / `POST` / `PUT` / `DELETE` – Feature CRUD.
- `GET /api/v1/users` – Admin user list.
- `PATCH /api/v1/users/{id}/activate|deactivate` – Toggle active state.

### How to Use
1. Run the Spring Boot application (`mvn spring-boot:run`).
2. Open `http://localhost:8080/index.html` in the browser.
3. Login with an existing user (ensure an ADMIN exists to access management tabs).
4. Navigate tabs; admin-only tabs auto-hide for non-admin roles.

### Architecture Notes
- This static SPA avoids build tooling – pure HTML/CSS/JS.
- Progressive enhancement: if JS disabled, pages will not function (API-driven).
- All requests carry `Authorization: Bearer <JWT>` header managed by `auth.js`.
- Simple optimistic refresh after writes (re-pulls lists instead of diff patching).

### Future Frontend Improvements
- Add room availability calendar / timeline visualization.
- Add filtering + pagination for large booking sets.
- Inline editing for buildings/features without form resubmit.
- Dedicated faculty/student dashboards (metrics, upcoming bookings grouped by week).
- Global loading spinner + skeleton states.
- Error boundary & retry logic for transient network failures.
- Form validation (client-side) for date ordering and required fields.
- Extract constants (endpoints, status colors) into a config module.
- Add build tooling (Vite/React or Vue) if richer UX required.

---

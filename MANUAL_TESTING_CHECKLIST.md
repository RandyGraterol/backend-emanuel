# Manual Testing Checklist - Admin Reports & Settings

## Prerequisites
- [ ] Backend server running on http://localhost:3000
- [ ] Database seeded with test data
- [ ] Admin user created (email: admin@example.com, password: admin123)
- [ ] At least one student user with activity
- [ ] At least one course with enrollments
- [ ] At least one exercise with attempts

## 1. Reports - Overview Dashboard

### Test Cases:
- [ ] **GET /api/v1/reports/overview**
  - [ ] Returns 200 status code
  - [ ] Returns all required metrics:
    - [ ] activeUsersLast7Days (number)
    - [ ] exercisesCompletedLastMonth (number)
    - [ ] averageCourseCompletionRate (number, 0-100)
    - [ ] newRegistrationsPerWeek (array of 12 weeks)
  - [ ] All values are non-negative numbers
  - [ ] newRegistrationsPerWeek has exactly 12 entries

### Expected Behavior:
- Response time < 1 second (first request)
- Response time < 100ms (cached request)

## 2. Reports - Students

### Test Cases:
- [ ] **GET /api/v1/reports/students**
  - [ ] Returns 200 status code
  - [ ] Returns array of student reports
  - [ ] Each report contains:
    - [ ] id, name, email
    - [ ] progress (0-100)
    - [ ] averageGrade (0-100)
    - [ ] exercisesCompleted (number)
    - [ ] studyTime (number, in minutes)

- [ ] **GET /api/v1/reports/students?courseId=1**
  - [ ] Returns only students enrolled in course 1
  - [ ] All students have enrollments in the specified course

- [ ] **GET /api/v1/reports/students?sortBy=progress&sortOrder=desc**
  - [ ] Students are sorted by progress descending
  - [ ] First student has highest progress
  - [ ] Last student has lowest progress

- [ ] **GET /api/v1/reports/students?sortBy=name&sortOrder=asc**
  - [ ] Students are sorted alphabetically by name

## 3. Reports - Courses

### Test Cases:
- [ ] **GET /api/v1/reports/courses**
  - [ ] Returns 200 status code
  - [ ] Returns array of course reports
  - [ ] Each report contains:
    - [ ] id, titulo, nivel
    - [ ] enrollmentCount (number)
    - [ ] completionRate (0-100)
    - [ ] averageGrade (0-100)
    - [ ] activeStudents (number)
    - [ ] progressDistribution (object with ranges)

## 4. Reports - Exercises

### Test Cases:
- [ ] **GET /api/v1/reports/exercises**
  - [ ] Returns 200 status code
  - [ ] Returns array of exercise reports
  - [ ] Each report contains:
    - [ ] id, titulo, dificultad
    - [ ] attemptCount (number)
    - [ ] successRate (0-100)
    - [ ] averageTime (number, in minutes)

## 5. Reports - Export

### Test Cases:
- [ ] **GET /api/v1/reports/export?type=students&format=csv**
  - [ ] Returns 200 status code
  - [ ] Content-Type: text/csv
  - [ ] Response contains CSV headers
  - [ ] Response contains student data rows
  - [ ] CSV is properly formatted (commas, quotes)
  - [ ] Metadata section included (date, filters)

- [ ] **GET /api/v1/reports/export?type=students&format=json**
  - [ ] Returns 200 status code
  - [ ] Content-Type: application/json
  - [ ] Response is valid JSON
  - [ ] Contains metadata object
  - [ ] Contains data array

- [ ] **GET /api/v1/reports/export?type=courses&format=csv**
  - [ ] Returns course data in CSV format

- [ ] **GET /api/v1/reports/export?type=exercises&format=json**
  - [ ] Returns exercise data in JSON format

## 6. Settings - Read

### Test Cases:
- [ ] **GET /api/v1/settings**
  - [ ] Returns 200 status code
  - [ ] Returns array of all settings
  - [ ] Each setting contains: id, key, value, type, description, category
  - [ ] At least 9 default settings present

- [ ] **GET /api/v1/settings/platform_name**
  - [ ] Returns 200 status code
  - [ ] Returns single setting object
  - [ ] key === 'platform_name'

- [ ] **GET /api/v1/settings/nonexistent_key**
  - [ ] Returns 404 status code
  - [ ] Returns error message

## 7. Settings - Update

### Test Cases:
- [ ] **PUT /api/v1/settings** (Multiple settings)
  - [ ] Returns 200 status code
  - [ ] Updates multiple settings at once
  - [ ] Returns updated settings
  - [ ] Values are persisted in database

- [ ] **PUT /api/v1/settings/platform_name** (Single setting)
  - [ ] Returns 200 status code
  - [ ] Updates single setting
  - [ ] Returns updated setting
  - [ ] Value is persisted in database

- [ ] **PUT /api/v1/settings/max_attempts_per_exercise** (Number validation)
  - [ ] Accepts positive numbers
  - [ ] Rejects negative numbers (400 error)
  - [ ] Rejects zero (400 error)
  - [ ] Rejects non-numeric values (400 error)

- [ ] **PUT /api/v1/settings/contact_email** (Email validation)
  - [ ] Accepts valid email format
  - [ ] Rejects invalid email format (400 error)

## 8. Authorization

### Test Cases:
- [ ] **Reports endpoints without token**
  - [ ] Returns 401 Unauthorized

- [ ] **Reports endpoints with student token**
  - [ ] Returns 403 Forbidden (admin only)

- [ ] **Settings endpoints without token**
  - [ ] Returns 401 Unauthorized

- [ ] **Settings endpoints with student token**
  - [ ] Returns 403 Forbidden (admin only)

- [ ] **Reports endpoints with admin token**
  - [ ] Returns 200 OK

- [ ] **Settings endpoints with admin token**
  - [ ] Returns 200 OK

## 9. Cache Performance

### Test Cases:
- [ ] **First request to /api/v1/reports/overview**
  - [ ] Record response time (should be slower)
  - [ ] Data is fetched from database

- [ ] **Second request to /api/v1/reports/overview** (within 5 minutes)
  - [ ] Record response time (should be faster)
  - [ ] Data is served from cache
  - [ ] Response time < 100ms

- [ ] **Request after 5 minutes**
  - [ ] Cache expired
  - [ ] Data is fetched from database again

## 10. Error Handling

### Test Cases:
- [ ] **Invalid query parameters**
  - [ ] Returns 400 Bad Request
  - [ ] Returns descriptive error message

- [ ] **Invalid setting value**
  - [ ] Returns 400 Bad Request
  - [ ] Returns validation error message

- [ ] **Database connection error** (simulate)
  - [ ] Returns 500 Internal Server Error
  - [ ] Error is logged

## Summary

### Total Test Cases: ~50
- [ ] All test cases passed
- [ ] No critical bugs found
- [ ] Performance is acceptable
- [ ] Authorization works correctly
- [ ] Cache improves performance
- [ ] Validation prevents invalid data

### Notes:
- Document any issues found
- Record response times for performance tests
- Verify data accuracy by comparing with database

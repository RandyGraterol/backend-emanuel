# API Documentation - Reports & Settings

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication
All endpoints require authentication with a valid JWT token and admin role.

```
Authorization: Bearer <token>
```

---

## Reports Endpoints

### 1. Get Overview Statistics

Get high-level statistics for the admin dashboard.

**Endpoint:** `GET /reports/overview`

**Authorization:** Admin only

**Response:** `200 OK`

```json
{
  "activeUsersLast7Days": 45,
  "exercisesCompletedLastMonth": 1250,
  "averageCourseCompletionRate": 67.5,
  "newRegistrationsPerWeek": [
    { "week": "2024-01-01", "count": 12 },
    { "week": "2024-01-08", "count": 15 },
    ...
  ]
}
```

**Fields:**
- `activeUsersLast7Days` (number): Count of users with activity in last 7 days
- `exercisesCompletedLastMonth` (number): Count of successfully completed exercises in last 30 days
- `averageCourseCompletionRate` (number): Average completion rate across all courses (0-100)
- `newRegistrationsPerWeek` (array): Registration counts for last 12 weeks

**Cache:** 5 minutes

---

### 2. Get Students Report

Get detailed reports for all students with progress metrics.

**Endpoint:** `GET /reports/students`

**Authorization:** Admin only

**Query Parameters:**
- `courseId` (optional): Filter students by course enrollment
- `sortBy` (optional): Sort field (name, progress, averageGrade, exercisesCompleted, studyTime)
- `sortOrder` (optional): Sort direction (asc, desc)
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Items per page (default: 50)

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": 1,
      "name": "Juan Pérez",
      "email": "juan@example.com",
      "progress": 75.5,
      "averageGrade": 85.2,
      "exercisesCompleted": 45,
      "studyTime": 320
    },
    ...
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "totalPages": 3
  }
}
```

**Fields:**
- `id` (number): Student user ID
- `name` (string): Student full name
- `email` (string): Student email
- `progress` (number): Average progress across all enrollments (0-100)
- `averageGrade` (number): Average grade based on exercise attempts (0-100)
- `exercisesCompleted` (number): Count of successfully completed exercises
- `studyTime` (number): Estimated study time in minutes

**Cache:** 5 minutes

---

### 3. Get Courses Report

Get detailed reports for all courses with enrollment and performance metrics.

**Endpoint:** `GET /reports/courses`

**Authorization:** Admin only

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "titulo": "Álgebra Básica",
    "nivel": "basico",
    "enrollmentCount": 120,
    "completionRate": 68.5,
    "averageGrade": 78.3,
    "activeStudents": 85,
    "progressDistribution": {
      "0-25": 15,
      "26-50": 30,
      "51-75": 45,
      "76-100": 30
    }
  },
  ...
]
```

**Fields:**
- `id` (number): Course ID
- `titulo` (string): Course title
- `nivel` (string): Course level
- `enrollmentCount` (number): Total number of enrollments
- `completionRate` (number): Percentage of completed enrollments (0-100)
- `averageGrade` (number): Average grade across all students (0-100)
- `activeStudents` (number): Students with activity in last 30 days
- `progressDistribution` (object): Distribution of student progress by range

**Cache:** 5 minutes

---

### 4. Get Exercises Report

Get detailed reports for all exercises with attempt and success metrics.

**Endpoint:** `GET /reports/exercises`

**Authorization:** Admin only

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "titulo": "Suma de Fracciones",
    "dificultad": "medio",
    "attemptCount": 450,
    "successRate": 72.5,
    "averageTime": 8.5
  },
  ...
]
```

**Fields:**
- `id` (number): Exercise ID
- `titulo` (string): Exercise title
- `dificultad` (string): Exercise difficulty level
- `attemptCount` (number): Total number of attempts
- `successRate` (number): Percentage of successful attempts (0-100)
- `averageTime` (number): Estimated average time in minutes

**Cache:** 5 minutes

---

### 5. Export Report

Export report data in CSV or JSON format.

**Endpoint:** `GET /reports/export`

**Authorization:** Admin only

**Query Parameters:**
- `type` (required): Report type (students, courses, exercises, overview)
- `format` (required): Export format (csv, json)
- `courseId` (optional): Filter by course (for students report)
- `sortBy` (optional): Sort field
- `sortOrder` (optional): Sort direction

**Response (CSV):** `200 OK`

```
Content-Type: text/csv
Content-Disposition: attachment; filename="students-report-2024-01-15.csv"

# Metadata
# Generated: 2024-01-15T10:30:00Z
# Type: students
# Filters: none

id,name,email,progress,averageGrade,exercisesCompleted,studyTime
1,Juan Pérez,juan@example.com,75.5,85.2,45,320
...
```

**Response (JSON):** `200 OK`

```json
{
  "metadata": {
    "generatedAt": "2024-01-15T10:30:00Z",
    "type": "students",
    "format": "json",
    "filters": {}
  },
  "data": [
    {
      "id": 1,
      "name": "Juan Pérez",
      "email": "juan@example.com",
      "progress": 75.5,
      "averageGrade": 85.2,
      "exercisesCompleted": 45,
      "studyTime": 320
    },
    ...
  ]
}
```

**No Cache:** Always fresh data for exports

---

## Settings Endpoints

### 6. Get All Settings

Get all platform settings.

**Endpoint:** `GET /settings`

**Authorization:** Admin only

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "key": "platform_name",
    "value": "MathLearn",
    "type": "string",
    "description": "Platform display name",
    "category": "general"
  },
  {
    "id": 2,
    "key": "max_attempts_per_exercise",
    "value": "3",
    "type": "number",
    "description": "Maximum attempts allowed per exercise",
    "category": "limits"
  },
  ...
]
```

**Fields:**
- `id` (number): Setting ID
- `key` (string): Unique setting key
- `value` (string): Setting value (stored as string, type indicates how to parse)
- `type` (string): Value type (string, number, boolean, json)
- `description` (string): Human-readable description
- `category` (string): Setting category (general, limits, notifications)

**Cache:** 5 minutes

---

### 7. Get Setting by Key

Get a specific setting by its key.

**Endpoint:** `GET /settings/:key`

**Authorization:** Admin only

**URL Parameters:**
- `key` (required): Setting key

**Response:** `200 OK`

```json
{
  "id": 1,
  "key": "platform_name",
  "value": "MathLearn",
  "type": "string",
  "description": "Platform display name",
  "category": "general"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "Setting not found"
}
```

**Cache:** 5 minutes

---

### 8. Update Multiple Settings

Update multiple settings at once.

**Endpoint:** `PUT /settings`

**Authorization:** Admin only

**Request Body:**

```json
{
  "platform_name": "MathLearn Pro",
  "platform_description": "Advanced Math Learning Platform",
  "contact_email": "support@mathlearn.com",
  "max_attempts_per_exercise": "5"
}
```

**Response:** `200 OK`

```json
{
  "message": "Settings updated successfully",
  "updated": [
    {
      "key": "platform_name",
      "value": "MathLearn Pro"
    },
    {
      "key": "platform_description",
      "value": "Advanced Math Learning Platform"
    },
    {
      "key": "contact_email",
      "value": "support@mathlearn.com"
    },
    {
      "key": "max_attempts_per_exercise",
      "value": "5"
    }
  ]
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "Validation failed",
  "details": [
    {
      "key": "max_attempts_per_exercise",
      "message": "Value must be a positive number"
    }
  ]
}
```

**Cache:** Invalidates all settings cache

---

### 9. Update Single Setting

Update a single setting by key.

**Endpoint:** `PUT /settings/:key`

**Authorization:** Admin only

**URL Parameters:**
- `key` (required): Setting key

**Request Body:**

```json
{
  "value": "MathLearn Academy"
}
```

**Response:** `200 OK`

```json
{
  "message": "Setting updated successfully",
  "setting": {
    "id": 1,
    "key": "platform_name",
    "value": "MathLearn Academy",
    "type": "string",
    "description": "Platform display name",
    "category": "general"
  }
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "Setting not found"
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "Validation failed",
  "message": "Value must be a positive number"
}
```

**Cache:** Invalidates setting cache

---

## Error Responses

### 401 Unauthorized

```json
{
  "error": "Unauthorized",
  "message": "No token provided"
}
```

### 403 Forbidden

```json
{
  "error": "Forbidden",
  "message": "Admin access required"
}
```

### 500 Internal Server Error

```json
{
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Validation Rules

### Settings Validation

#### General Settings
- `platform_name`: String, 1-100 characters
- `platform_description`: String, 1-500 characters
- `contact_email`: Valid email format

#### Limits Settings
- `max_attempts_per_exercise`: Positive integer
- `max_courses_per_student`: Positive integer
- `max_exercises_per_lesson`: Positive integer

#### Notifications Settings
- `enable_email_notifications`: Boolean (true/false)
- `enable_achievement_notifications`: Boolean (true/false)
- `enable_progress_notifications`: Boolean (true/false)

---

## Rate Limiting

All endpoints are subject to rate limiting:
- 100 requests per minute per IP
- 1000 requests per hour per user

---

## Examples

### Example 1: Get Overview Stats with cURL

```bash
curl -X GET \
  http://localhost:3000/api/v1/reports/overview \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

### Example 2: Export Students Report as CSV

```bash
curl -X GET \
  'http://localhost:3000/api/v1/reports/export?type=students&format=csv' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE' \
  -o students-report.csv
```

### Example 3: Update Platform Settings

```bash
curl -X PUT \
  http://localhost:3000/api/v1/settings \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE' \
  -H 'Content-Type: application/json' \
  -d '{
    "platform_name": "MathLearn Pro",
    "contact_email": "support@mathlearn.com"
  }'
```

---

## Performance Notes

- All GET endpoints are cached for 5 minutes
- Cache is automatically invalidated when settings are updated
- Export endpoints always return fresh data
- Pagination is recommended for large datasets (students report)
- Response times:
  - Cached requests: < 100ms
  - Database queries: < 1s
  - Export operations: < 5s

---

## Security Notes

- All endpoints require admin authentication
- JWT tokens expire after 24 hours
- Passwords are hashed with bcrypt
- SQL injection protection via Sequelize ORM
- XSS protection via input sanitization
- CORS enabled for frontend domain only

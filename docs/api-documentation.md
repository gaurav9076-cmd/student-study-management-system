# API Documentation

This document describes the RESTful API endpoints for the Revision Reminder App.

## Authentication

All API endpoints (except auth endpoints) require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <token>
```

### POST /api/auth/signup

Register a new user.

**Request Body:**
```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "timezone": "string" (optional, defaults to UTC)
}
```

**Response:**
```json
{
  "token": "string",
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "timezone": "string",
    "preferences": {
      "notifyByPush": "boolean",
      "notifyByEmail": "boolean",
      "defaultReminderTime": "string",
      "language": "string"
    }
  }
}
```

### POST /api/auth/login

Authenticate a user.

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "token": "string",
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "timezone": "string",
    "preferences": {
      "notifyByPush": "boolean",
      "notifyByEmail": "boolean",
      "defaultReminderTime": "string",
      "language": "string"
    }
  }
}
```

### POST /api/auth/logout

Logout the current user.

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

## User

### GET /api/user

Get the current user's profile.

**Response:**
```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "timezone": "string",
  "preferences": {
    "notifyByPush": "boolean",
    "notifyByEmail": "boolean",
    "defaultReminderTime": "string",
    "language": "string"
  },
  "createdAt": "date",
  "updatedAt": "date"
}
```

### PUT /api/user

Update the current user's profile and preferences.

**Request Body:**
```json
{
  "timezone": "string" (optional),
  "notifyByPush": "boolean" (optional),
  "notifyByEmail": "boolean" (optional),
  "defaultReminderTime": "string" (optional)
}
```

**Response:**
```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "timezone": "string",
  "preferences": {
    "notifyByPush": "boolean",
    "notifyByEmail": "boolean",
    "defaultReminderTime": "string",
    "language": "string"
  },
  "createdAt": "date",
  "updatedAt": "date"
}
```

## Reminders

### POST /api/reminders

Create a new reminder.

**Request Body:**
```json
{
  "topic": "string",
  "subject": "string" (optional),
  "reminderAt": "ISO 8601 date string",
  "notes": "string" (optional),
  "youtubeLinks": ["string"] (optional),
  "recurrence": "object" (optional)
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topic": "string",
  "subject": "string",
  "reminderAt": "ISO 8601 date string",
  "notes": "string",
  "youtubeLinks": ["string"],
  "recurrence": "object",
  "status": "pending|notified|done|cancelled",
  "snoozeUntil": "ISO 8601 date string" (optional),
  "notifiedAt": "ISO 8601 date string" (optional),
  "createdAt": "date",
  "updatedAt": "date"
}
```

### GET /api/reminders

Get reminders with optional date range filtering.

**Query Parameters:**
- `from`: ISO 8601 date string (optional)
- `to`: ISO 8601 date string (optional)

**Response:**
```json
[
  {
    "id": "string",
    "userId": "string",
    "topic": "string",
    "subject": "string",
    "reminderAt": "ISO 8601 date string",
    "notes": "string",
    "youtubeLinks": ["string"],
    "recurrence": "object",
    "status": "pending|notified|done|cancelled",
    "snoozeUntil": "ISO 8601 date string" (optional),
    "notifiedAt": "ISO 8601 date string" (optional),
    "createdAt": "date",
    "updatedAt": "date"
  }
]
```

### GET /api/reminders/:id

Get a specific reminder by ID.

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topic": "string",
  "subject": "string",
  "reminderAt": "ISO 8601 date string",
  "notes": "string",
  "youtubeLinks": ["string"],
  "recurrence": "object",
  "status": "pending|notified|done|cancelled",
  "snoozeUntil": "ISO 8601 date string" (optional),
  "notifiedAt": "ISO 8601 date string" (optional),
  "createdAt": "date",
  "updatedAt": "date"
}
```

### PUT /api/reminders/:id

Update a specific reminder by ID.

**Request Body:**
```json
{
  "topic": "string" (optional),
  "subject": "string" (optional),
  "reminderAt": "ISO 8601 date string" (optional),
  "notes": "string" (optional),
  "youtubeLinks": ["string"] (optional),
  "recurrence": "object" (optional)
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topic": "string",
  "subject": "string",
  "reminderAt": "ISO 8601 date string",
  "notes": "string",
  "youtubeLinks": ["string"],
  "recurrence": "object",
  "status": "pending|notified|done|cancelled",
  "snoozeUntil": "ISO 8601 date string" (optional),
  "notifiedAt": "ISO 8601 date string" (optional),
  "createdAt": "date",
  "updatedAt": "date"
}
```

### DELETE /api/reminders/:id

Delete (cancel) a specific reminder by ID.

**Response:**
```json
{
  "message": "Reminder cancelled successfully"
}
```

### POST /api/reminders/:id/mark-done

Mark a reminder as done.

**Request Body:**
```json
{
  "doneAt": "ISO 8601 date string" (optional)
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topic": "string",
  "subject": "string",
  "reminderAt": "ISO 8601 date string",
  "notes": "string",
  "youtubeLinks": ["string"],
  "recurrence": "object",
  "status": "done",
  "snoozeUntil": "ISO 8601 date string" (optional),
  "notifiedAt": "ISO 8601 date string" (optional),
  "createdAt": "date",
  "updatedAt": "date"
}
```

### POST /api/reminders/:id/snooze

Snooze a reminder.

**Request Body:**
```json
{
  "snoozeUntil": "ISO 8601 date string"
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topic": "string",
  "subject": "string",
  "reminderAt": "ISO 8601 date string",
  "notes": "string",
  "youtubeLinks": ["string"],
  "recurrence": "object",
  "status": "pending",
  "snoozeUntil": "ISO 8601 date string",
  "notifiedAt": "ISO 8601 date string" (optional),
  "createdAt": "date",
  "updatedAt": "date"
}
```

## Devices

### POST /api/devices

Register a device token for push notifications.

**Request Body:**
```json
{
  "token": "string",
  "platform": "web|android|ios"
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "token": "string",
  "platform": "web|android|ios",
  "isActive": "boolean",
  "lastSeenAt": "date",
  "createdAt": "date",
  "updatedAt": "date"
}
```

### DELETE /api/devices/:id

Unregister a device token.

**Response:**
```json
{
  "message": "Device unregistered successfully"
}
```

## Notifications

### GET /api/notifications

Get notification logs.

**Query Parameters:**
- `userId`: string (optional, admin only)
- `from`: ISO 8601 date string (optional)
- `to`: ISO 8601 date string (optional)

**Response:**
```json
[
  {
    "id": "string",
    "reminderId": "string",
    "userId": "string",
    "channel": "push|email",
    "sentAt": "date",
    "status": "sent|failed",
    "payload": "object",
    "error": "string" (optional),
    "createdAt": "date",
    "updatedAt": "date"
  }
]
```
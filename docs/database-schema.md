# Database Schema

This document describes the MongoDB collections and their schemas used in the Revision Reminder App.

## Collections Overview

1. **users** - Stores user account information
2. **reminders** - Stores revision reminders
3. **device_tokens** - Stores push notification device tokens
4. **notification_logs** - Stores notification delivery logs
5. **subjects** - Stores subject information (optional)

## Users Collection

### Schema

```javascript
{
  _id: ObjectId,
  email: String,           // Unique, required
  passwordHash: String,    // Required if not using third-party auth
  name: String,            // Required
  timezone: String,        // Default: "UTC"
  preferences: {
    notifyByPush: Boolean,     // Default: true
    notifyByEmail: Boolean,    // Default: true
    defaultReminderTime: String, // Default: "09:00"
    language: String           // Default: "en"
  },
  createdAt: Date,         // Auto-generated
  updatedAt: Date          // Auto-generated
}
```

### Indexes

```javascript
db.users.createIndex({ email: 1 }, { unique: true })
```

## Reminders Collection

### Schema

```javascript
{
  _id: ObjectId,
  userId: ObjectId,        // Reference to users._id, required
  topic: String,           // Required
  subject: String,         // Optional
  reminderAt: Date,        // Required, UTC timestamp
  notes: String,           // Optional
  youtubeLinks: [String],  // Optional, array of URLs
  recurrence: Object,      // Optional, recurrence rules
  status: String,          // Enum: "pending", "notified", "done", "cancelled"
  snoozeUntil: Date,       // Optional, UTC timestamp
  notifiedAt: Date,        // Optional, UTC timestamp
  createdAt: Date,         // Auto-generated
  updatedAt: Date          // Auto-generated
}
```

### Indexes

```javascript
db.reminders.createIndex({ userId: 1 })
db.reminders.createIndex({ reminderAt: 1, status: 1 })
db.reminders.createIndex({ userId: 1, reminderAt: 1 })
```

## Device Tokens Collection

### Schema

```javascript
{
  _id: ObjectId,
  userId: ObjectId,        // Reference to users._id, required
  token: String,           // Required, unique
  platform: String,        // Enum: "web", "android", "ios"
  isActive: Boolean,       // Default: true
  lastSeenAt: Date,        // Default: current date
  createdAt: Date,         // Auto-generated
  updatedAt: Date          // Auto-generated
}
```

### Indexes

```javascript
db.device_tokens.createIndex({ userId: 1 })
db.device_tokens.createIndex({ token: 1 }, { unique: true })
```

## Notification Logs Collection

### Schema

```javascript
{
  _id: ObjectId,
  reminderId: ObjectId,    // Reference to reminders._id, required
  userId: ObjectId,        // Reference to users._id, required
  channel: String,         // Enum: "push", "email"
  sentAt: Date,            // Default: current date
  status: String,          // Enum: "sent", "failed"
  payload: Mixed,          // Notification content
  error: String,           // Optional, error message if failed
  createdAt: Date,         // Auto-generated
  updatedAt: Date          // Auto-generated
}
```

### Indexes

```javascript
db.notification_logs.createIndex({ reminderId: 1 })
db.notification_logs.createIndex({ userId: 1 })
db.notification_logs.createIndex({ sentAt: 1 })
```

## Subjects Collection (Optional)

### Schema

```javascript
{
  _id: ObjectId,
  userId: ObjectId,        // Optional, reference to users._id
  name: String,            // Required
  color: String,           // UI color, default: "#007bff"
  createdAt: Date,         // Auto-generated
  updatedAt: Date          // Auto-generated
}
```

### Indexes

```javascript
// No specific indexes required for this collection
```

## Relationships

```mermaid
erDiagram
    USERS ||--o{ REMINDERS : creates
    USERS ||--o{ DEVICE_TOKENS : registers
    USERS ||--o{ NOTIFICATION_LOGS : receives
    REMINDERS ||--o{ NOTIFICATION_LOGS : triggers
    USERS ||--o{ SUBJECTS : owns
    
    USERS {
        ObjectId _id
        String email
        String passwordHash
        String name
        String timezone
        Object preferences
        Date createdAt
        Date updatedAt
    }
    
    REMINDERS {
        ObjectId _id
        ObjectId userId
        String topic
        String subject
        Date reminderAt
        String notes
        Array youtubeLinks
        Object recurrence
        String status
        Date snoozeUntil
        Date notifiedAt
        Date createdAt
        Date updatedAt
    }
    
    DEVICE_TOKENS {
        ObjectId _id
        ObjectId userId
        String token
        String platform
        Boolean isActive
        Date lastSeenAt
        Date createdAt
        Date updatedAt
    }
    
    NOTIFICATION_LOGS {
        ObjectId _id
        ObjectId reminderId
        ObjectId userId
        String channel
        Date sentAt
        String status
        Object payload
        String error
        Date createdAt
        Date updatedAt
    }
    
    SUBJECTS {
        ObjectId _id
        ObjectId userId
        String name
        String color
        Date createdAt
        Date updatedAt
    }
```
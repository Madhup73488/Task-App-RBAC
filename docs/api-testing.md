# API Testing Reference

**Base URL:** `http://localhost:5000/api`

**Token Variables (save after login):**
| Variable | Description |
|----------|-------------|
| `{{super_admin}}` | Token from super_admin login |
| `{{manager}}` | Token from manager login |
| `{{employee}}` | Token from employee login |

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Projects](#2-projects)
3. [Members](#3-members)
4. [Tickets](#4-tickets)
5. [Comments](#5-comments)
6. [Activity Logs](#6-activity-logs)
7. [Invitations](#7-invitations)
8. [Common Errors](#8-common-error-responses)
9. [Quick Test Flow](#9-quick-test-flow)

---

## 1. Authentication

---

### 1.1 Register — Super Admin

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Madhu P",
    "email": "madhu@example.com",
    "password": "password123",
    "role": "super_admin"
  }'
```

**201 Created**
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "Madhu P",
    "email": "madhu@example.com",
    "role": "super_admin",
    "created_at": "2026-05-31T10:00:00.000Z"
  }
}
```

**400 Validation Error**
```json
{
  "success": false,
  "message": "Validation error",
  "error": {
    "fieldErrors": {
      "email": ["Invalid email address"],
      "password": ["Password must be at least 8 characters"]
    }
  }
}
```

---

### 1.2 Register — Manager

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rahul Singh",
    "email": "rahul@example.com",
    "password": "password123",
    "role": "manager"
  }'
```

**201 Created**
```json
{
  "success": true,
  "data": {
    "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "name": "Rahul Singh",
    "email": "rahul@example.com",
    "role": "manager",
    "created_at": "2026-05-31T10:01:00.000Z"
  }
}
```

---

### 1.3 Register — Employee

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Priya M",
    "email": "priya@example.com",
    "password": "password123"
  }'
```

> `role` defaults to `"employee"` when omitted.

**201 Created**
```json
{
  "success": true,
  "data": {
    "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
    "name": "Priya M",
    "email": "priya@example.com",
    "role": "employee",
    "created_at": "2026-05-31T10:02:00.000Z"
  }
}
```

---

### 1.4 Login — Super Admin

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "madhu@example.com",
    "password": "password123"
  }'
```

> Copy the `token` from the response and save it as `{{super_admin}}`.

**200 OK**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "name": "Madhu P",
      "email": "madhu@example.com",
      "role": "super_admin",
      "created_at": "2026-05-31T10:00:00.000Z"
    }
  }
}
```

---

### 1.5 Login — Manager

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rahul@example.com",
    "password": "password123"
  }'
```

> Copy the `token` and save as `{{manager}}`.

---

### 1.6 Login — Employee

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "priya@example.com",
    "password": "password123"
  }'
```

> Copy the `token` and save as `{{employee}}`.

---

### 1.7 Get Current User

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "Madhu P",
    "email": "madhu@example.com",
    "role": "super_admin",
    "created_at": "2026-05-31T10:00:00.000Z"
  }
}
```

**401 Unauthorised**
```json
{
  "success": false,
  "message": "Unauthorised: No token provided"
}
```

---

## 2. Projects

> Roles allowed to create/update/delete: `super_admin`, `manager`

---

### 2.1 Create Project

```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{
    "name": "Website Redesign",
    "description": "Full redesign of the company website"
  }'
```

> Save the returned `id` as `{{project_id}}` for later requests.

**201 Created**
```json
{
  "success": true,
  "data": {
    "id": "proj-uuid-1",
    "name": "Website Redesign",
    "description": "Full redesign of the company website",
    "manager_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "created_by": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "created_at": "2026-05-31T10:05:00.000Z"
  }
}
```

**403 Forbidden** *(employee trying to create)*
```json
{
  "success": false,
  "message": "Forbidden: Insufficient permissions"
}
```

---

### 2.2 List All Projects

```bash
curl -X GET http://localhost:5000/api/projects \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": "proj-uuid-1",
      "name": "Website Redesign",
      "description": "Full redesign of the company website",
      "manager_id": "user-uuid-1",
      "created_by": "user-uuid-1",
      "created_at": "2026-05-31T09:00:00.000Z"
    }
  ]
}
```

---

### 2.3 Get Project by ID

```bash
curl -X GET http://localhost:5000/api/projects/\{\{project_id\}\} \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": {
    "id": "proj-uuid-1",
    "name": "Website Redesign",
    "description": "Full redesign of the company website",
    "manager_id": "user-uuid-1",
    "created_by": "user-uuid-1",
    "created_at": "2026-05-31T09:00:00.000Z"
  }
}
```

---

### 2.4 Update Project

```bash
curl -X PUT http://localhost:5000/api/projects/\{\{project_id\}\} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{
    "name": "Website Redesign v2",
    "description": "Updated scope and timeline"
  }'
```

**200 OK**
```json
{
  "success": true,
  "data": {
    "id": "proj-uuid-1",
    "name": "Website Redesign v2",
    "description": "Updated scope and timeline",
    "manager_id": "user-uuid-1",
    "created_by": "user-uuid-1",
    "created_at": "2026-05-31T09:00:00.000Z"
  }
}
```

---

### 2.5 Delete Project

```bash
curl -X DELETE http://localhost:5000/api/projects/\{\{project_id\}\} \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "message": "Project deleted successfully"
}
```

---

## 3. Members

---

### 3.1 List Members of a Project

```bash
curl -X GET http://localhost:5000/api/projects/\{\{project_id\}\}/members \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": "member-uuid-1",
      "joined_at": "2026-05-31T10:10:00.000Z",
      "user_id": "user-uuid-2",
      "name": "Rahul Singh",
      "email": "rahul@example.com",
      "role": "manager"
    },
    {
      "id": "member-uuid-2",
      "joined_at": "2026-05-31T10:11:00.000Z",
      "user_id": "user-uuid-3",
      "name": "Priya M",
      "email": "priya@example.com",
      "role": "employee"
    }
  ]
}
```

---

### 3.2 Add Member to Project

```bash
curl -X POST http://localhost:5000/api/projects/\{\{project_id\}\}/members \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{
    "user_id": "{{employee_user_id}}"
  }'
```

> Replace `{{employee_user_id}}` with the actual UUID from the register response.

**201 Created**
```json
{
  "success": true,
  "message": "Member added successfully"
}
```

**400 Already a Member**
```json
{
  "success": false,
  "message": "User is already a member"
}
```

---

### 3.3 Remove Member from Project

```bash
curl -X DELETE http://localhost:5000/api/projects/\{\{project_id\}\}/members/\{\{employee_user_id\}\} \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "message": "Member removed successfully"
}
```

---

## 4. Tickets

> `ticket_type_id`: `1` = BUG · `2` = TASK · `3` = FEATURE
> `status`: `todo` | `in_progress` | `in_review` | `done`
> `priority`: `low` | `medium` | `high` | `critical`

---

### 4.1 Create Ticket

```bash
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{
    "project_id": "{{project_id}}",
    "title": "Fix login bug",
    "description": "Users are unable to login with correct credentials",
    "ticket_type_id": 1,
    "status": "todo",
    "priority": "high",
    "assigned_to": "{{employee_user_id}}"
  }'
```

> Save the returned `id` as `{{ticket_id}}`.

**201 Created**
```json
{
  "success": true,
  "data": {
    "id": "ticket-uuid-1",
    "project_id": "proj-uuid-1",
    "title": "Fix login bug",
    "description": "Users are unable to login with correct credentials",
    "ticket_type_id": 1,
    "status": "todo",
    "priority": "high",
    "assigned_to": "user-uuid-3",
    "created_by": "user-uuid-1",
    "created_at": "2026-05-31T10:15:00.000Z",
    "updated_at": "2026-05-31T10:15:00.000Z"
  }
}
```

---

### 4.2 List Tickets (all assigned to me)

```bash
curl -X GET http://localhost:5000/api/tickets \
  -H "Authorization: Bearer {{employee}}"
```

---

### 4.3 List Tickets by Project

```bash
curl -X GET "http://localhost:5000/api/tickets?project_id={{project_id}}" \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": "ticket-uuid-1",
      "project_id": "proj-uuid-1",
      "title": "Fix login bug",
      "ticket_type_id": 1,
      "ticket_type_name": "BUG",
      "status": "todo",
      "priority": "high",
      "assigned_to": "user-uuid-3",
      "created_by": "user-uuid-1",
      "created_at": "2026-05-31T10:15:00.000Z",
      "updated_at": "2026-05-31T10:15:00.000Z"
    }
  ]
}
```

---

### 4.4 Get Ticket by ID

```bash
curl -X GET http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": {
    "id": "ticket-uuid-1",
    "project_id": "proj-uuid-1",
    "title": "Fix login bug",
    "description": "Users are unable to login with correct credentials",
    "ticket_type_id": 1,
    "ticket_type_name": "BUG",
    "status": "todo",
    "priority": "high",
    "assigned_to": "user-uuid-3",
    "created_by": "user-uuid-1",
    "created_at": "2026-05-31T10:15:00.000Z",
    "updated_at": "2026-05-31T10:15:00.000Z"
  }
}
```

---

### 4.5 Update Ticket Status

```bash
curl -X PUT http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{employee}}" \
  -d '{
    "status": "in_progress"
  }'
```

**200 OK**
```json
{
  "success": true,
  "data": {
    "id": "ticket-uuid-1",
    "status": "in_progress",
    "updated_at": "2026-05-31T11:00:00.000Z"
  }
}
```

---

### 4.6 Change Priority

```bash
curl -X PUT http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{manager}}" \
  -d '{
    "priority": "critical"
  }'
```

---

### 4.7 Reassign Ticket

```bash
curl -X PUT http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{manager}}" \
  -d '{
    "assigned_to": "{{employee_user_id}}"
  }'
```

---

### 4.8 Full Ticket Update

```bash
curl -X PUT http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{
    "title": "Fix login bug (critical)",
    "description": "Updated after root cause analysis",
    "status": "in_review",
    "priority": "critical",
    "assigned_to": "{{employee_user_id}}"
  }'
```

---

### 4.9 Delete Ticket

```bash
curl -X DELETE http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "message": "Ticket deleted successfully"
}
```

---

## 5. Comments

---

### 5.1 Create Comment

```bash
curl -X POST http://localhost:5000/api/tickets/\{\{ticket_id\}\}/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{employee}}" \
  -d '{
    "comment": "I can reproduce this. Working on a fix."
  }'
```

> Save the returned `id` as `{{comment_id}}`.

**201 Created**
```json
{
  "success": true,
  "data": {
    "id": "comment-uuid-1",
    "ticket_id": "ticket-uuid-1",
    "user_id": "user-uuid-3",
    "comment": "I can reproduce this. Working on a fix.",
    "created_at": "2026-05-31T11:05:00.000Z"
  }
}
```

---

### 5.2 List Comments on a Ticket

```bash
curl -X GET http://localhost:5000/api/tickets/\{\{ticket_id\}\}/comments \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": "comment-uuid-1",
      "ticket_id": "ticket-uuid-1",
      "user_id": "user-uuid-3",
      "user_name": "Priya M",
      "user_email": "priya@example.com",
      "comment": "I can reproduce this. Working on a fix.",
      "created_at": "2026-05-31T11:05:00.000Z"
    },
    {
      "id": "comment-uuid-2",
      "ticket_id": "ticket-uuid-1",
      "user_id": "user-uuid-1",
      "user_name": "Madhu P",
      "user_email": "madhu@example.com",
      "comment": "Please prioritise this — blocking QA.",
      "created_at": "2026-05-31T11:10:00.000Z"
    }
  ]
}
```

---

### 5.3 Delete Comment

```bash
curl -X DELETE http://localhost:5000/api/comments/\{\{comment_id\}\} \
  -H "Authorization: Bearer {{employee}}"
```

> Employees can only delete their own comments. Managers and Super Admins can delete any.

**200 OK**
```json
{
  "success": true,
  "message": "Comment deleted successfully"
}
```

**403 Forbidden**
```json
{
  "success": false,
  "message": "Forbidden"
}
```

---

## 6. Activity Logs

---

### 6.1 Get Activity Log for a Ticket

```bash
curl -X GET http://localhost:5000/api/tickets/\{\{ticket_id\}\}/activities \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": "activity-uuid-1",
      "ticket_id": "ticket-uuid-1",
      "user_id": "user-uuid-1",
      "user_name": "Madhu P",
      "action_type": "TICKET_CREATED",
      "old_value": null,
      "new_value": "Fix login bug",
      "created_at": "2026-05-31T10:15:00.000Z"
    },
    {
      "id": "activity-uuid-2",
      "ticket_id": "ticket-uuid-1",
      "user_id": "user-uuid-3",
      "user_name": "Priya M",
      "action_type": "STATUS_CHANGED",
      "old_value": "todo",
      "new_value": "in_progress",
      "created_at": "2026-05-31T11:00:00.000Z"
    },
    {
      "id": "activity-uuid-3",
      "ticket_id": "ticket-uuid-1",
      "user_id": "user-uuid-1",
      "user_name": "Madhu P",
      "action_type": "PRIORITY_CHANGED",
      "old_value": "high",
      "new_value": "critical",
      "created_at": "2026-05-31T11:30:00.000Z"
    },
    {
      "id": "activity-uuid-4",
      "ticket_id": "ticket-uuid-1",
      "user_id": "user-uuid-3",
      "user_name": "Priya M",
      "action_type": "COMMENT_ADDED",
      "old_value": null,
      "new_value": "I can reproduce this. Working on a fix.",
      "created_at": "2026-05-31T11:05:00.000Z"
    }
  ]
}
```

---

## 7. Invitations

---

### 7.1 Create Invitation (send invite email)

```bash
curl -X POST http://localhost:5000/api/invitations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{manager}}" \
  -d '{
    "email": "newemployee@example.com",
    "project_id": "{{project_id}}",
    "role": "employee"
  }'
```

> Save the returned `token` as `{{invite_token}}`.

**201 Created**
```json
{
  "success": true,
  "data": {
    "id": "invite-uuid-1",
    "email": "newemployee@example.com",
    "project_id": "proj-uuid-1",
    "role": "employee",
    "status": "pending",
    "token": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "expires_at": "2026-06-02T10:20:00.000Z",
    "invited_by": "user-uuid-2",
    "created_at": "2026-05-31T10:20:00.000Z"
  }
}
```

**400 Duplicate Invite**
```json
{
  "success": false,
  "message": "A pending invitation already exists for this email and project"
}
```

---

### 7.2 List All Invitations

```bash
curl -X GET http://localhost:5000/api/invitations \
  -H "Authorization: Bearer {{super_admin}}"
```

**200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": "invite-uuid-1",
      "email": "newemployee@example.com",
      "project_id": "proj-uuid-1",
      "role": "employee",
      "status": "pending",
      "token": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "expires_at": "2026-06-02T10:20:00.000Z",
      "invited_by": "user-uuid-2",
      "created_at": "2026-05-31T10:20:00.000Z"
    }
  ]
}
```

---

### 7.3 Accept Invitation

> The invited user must first register and login. Use their token here.

```bash
curl -X GET "http://localhost:5000/api/invitations/accept?token={{invite_token}}" \
  -H "Authorization: Bearer {{employee}}"
```

**200 OK**
```json
{
  "success": true,
  "message": "Invitation accepted. You now have project access."
}
```

**400 Invalid Token**
```json
{
  "success": false,
  "message": "Invalid invitation token"
}
```

**400 Expired**
```json
{
  "success": false,
  "message": "Invitation token has expired"
}
```

**400 Already Accepted**
```json
{
  "success": false,
  "message": "Invitation has already been accepted"
}
```

---

## 8. Common Error Responses

| Status | Message | Cause |
|--------|---------|-------|
| `400` | Validation error | Missing or invalid fields |
| `401` | Unauthorised: No token provided | Missing `Authorization` header |
| `401` | Unauthorised: Invalid token | Token is malformed |
| `401` | Unauthorised: Token expired | JWT exceeded 7-day TTL |
| `403` | Forbidden: Insufficient permissions | Role not allowed for this action |
| `404` | Route not found | Unknown URL path |
| `500` | Internal server error | Unhandled server error |

---

## 9. Quick Test Flow

Copy-paste these in order for a full end-to-end smoke test. Replace UUIDs returned from each step before running the next.

```bash
# Step 1 — Register super_admin
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Madhu P","email":"madhu@example.com","password":"password123","role":"super_admin"}'

# Step 2 — Register manager
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Rahul Singh","email":"rahul@example.com","password":"password123","role":"manager"}'

# Step 3 — Register employee
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Priya M","email":"priya@example.com","password":"password123"}'

# Step 4 — Login as super_admin → save token as {{super_admin}}
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"madhu@example.com","password":"password123"}'

# Step 5 — Login as manager → save token as {{manager}}
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"rahul@example.com","password":"password123"}'

# Step 6 — Login as employee → save token as {{employee}}
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"priya@example.com","password":"password123"}'

# Step 7 — Verify token
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer {{super_admin}}"

# Step 8 — Create project → save id as {{project_id}}
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{"name":"Website Redesign","description":"Full redesign"}'

# Step 9 — Add employee to project → replace {{employee_user_id}}
curl -X POST http://localhost:5000/api/projects/\{\{project_id\}\}/members \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{"user_id":"{{employee_user_id}}"}'

# Step 10 — Create ticket → save id as {{ticket_id}}
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{super_admin}}" \
  -d '{"project_id":"{{project_id}}","title":"Fix login bug","ticket_type_id":1,"priority":"high","assigned_to":"{{employee_user_id}}"}'

# Step 11 — Change status to in_progress
curl -X PUT http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{employee}}" \
  -d '{"status":"in_progress"}'

# Step 12 — Change priority to critical
curl -X PUT http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{manager}}" \
  -d '{"priority":"critical"}'

# Step 13 — Add comment → save id as {{comment_id}}
curl -X POST http://localhost:5000/api/tickets/\{\{ticket_id\}\}/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{employee}}" \
  -d '{"comment":"Working on a fix, found root cause."}'

# Step 14 — List comments
curl -X GET http://localhost:5000/api/tickets/\{\{ticket_id\}\}/comments \
  -H "Authorization: Bearer {{super_admin}}"

# Step 15 — View activity log
curl -X GET http://localhost:5000/api/tickets/\{\{ticket_id\}\}/activities \
  -H "Authorization: Bearer {{super_admin}}"

# Step 16 — Send invitation
curl -X POST http://localhost:5000/api/invitations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{manager}}" \
  -d '{"email":"newemployee@example.com","project_id":"{{project_id}}","role":"employee"}'

# Step 17 — Accept invitation (replace {{invite_token}} from step 16 response)
curl -X GET "http://localhost:5000/api/invitations/accept?token={{invite_token}}" \
  -H "Authorization: Bearer {{employee}}"

# Step 18 — Delete comment
curl -X DELETE http://localhost:5000/api/comments/\{\{comment_id\}\} \
  -H "Authorization: Bearer {{employee}}"

# Step 19 — Delete ticket
curl -X DELETE http://localhost:5000/api/tickets/\{\{ticket_id\}\} \
  -H "Authorization: Bearer {{super_admin}}"

# Step 20 — Delete project
curl -X DELETE http://localhost:5000/api/projects/\{\{project_id\}\} \
  -H "Authorization: Bearer {{super_admin}}"
```

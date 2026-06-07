# Workflows

> All diagrams follow the standard request lifecycle across system layers:
>
> **Client → Route → Middleware → Controller → Service → Repository → Database**

---

## Group 1: Authentication

### 1.1 Register

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant V as Validation
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: POST /auth/register
    R->>V: Validate body (name, email, password)
    V-->>C: 400 Validation Error (if invalid)
    V->>Ctrl: Validated data
    Ctrl->>S: registerUser(data)
    S->>Repo: findByEmail(email)
    Repo->>DB: SELECT user WHERE email
    DB-->>Repo: null (not found)
    Repo-->>S: null
    S->>S: hashPassword(password)
    S->>Repo: createUser(name, email, hash)
    Repo->>DB: INSERT INTO users
    DB-->>Repo: New user row
    Repo-->>S: User
    S-->>Ctrl: User
    Ctrl-->>C: 201 Created
```

---

### 1.2 Login

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant V as Validation
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: POST /auth/login
    R->>V: Validate body (email, password)
    V-->>C: 400 Validation Error (if invalid)
    V->>Ctrl: Validated data
    Ctrl->>S: loginUser(email, password)
    S->>Repo: findByEmail(email)
    Repo->>DB: SELECT user WHERE email
    DB-->>Repo: User row
    Repo-->>S: User
    S->>S: comparePassword(plain, hash)
    S-->>C: 401 Invalid Credentials (if mismatch)
    S->>S: generateJWT(userId, role)
    S-->>Ctrl: JWT Token
    Ctrl-->>C: 200 OK + token
```

---

### 1.3 Access Protected Route (JWT Verification)

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant RM as Role Middleware
    participant Ctrl as Controller

    C->>R: Any protected request + Bearer token
    R->>AM: verifyToken(token)
    AM-->>C: 401 Unauthorised (missing / invalid token)
    AM-->>C: 401 Token Expired
    AM->>RM: Attach user payload to req.user
    RM-->>C: 403 Forbidden (insufficient role)
    RM->>Ctrl: Proceed
    Ctrl-->>C: 200 Response
```

---

## Group 2: Project Management

### 2.1 Create Project

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant RM as Role Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: POST /projects
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>RM: Check role (Manager / Super Admin)
    RM-->>C: 403 (if Employee)
    RM->>Ctrl: createProject(body)
    Ctrl->>S: createProject(name, description, managerId)
    S->>Repo: insert(project)
    Repo->>DB: INSERT INTO projects
    DB-->>Repo: New project row
    Repo-->>S: Project
    S-->>Ctrl: Project
    Ctrl-->>C: 201 Created
```

---

### 2.2 Update / Delete Project

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant RM as Role Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: PUT /projects/:id or DELETE /projects/:id
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>RM: Check role (Manager / Super Admin)
    RM-->>C: 403 (if unauthorised)
    RM->>Ctrl: updateProject / deleteProject
    Ctrl->>S: findById(projectId)
    S->>Repo: findById
    Repo->>DB: SELECT project WHERE id
    DB-->>Repo: Project row
    Repo-->>S: Project
    S-->>Ctrl: 404 Not Found (if missing)
    S->>Repo: update / delete
    Repo->>DB: UPDATE or DELETE
    DB-->>Repo: Updated / Deleted row
    Repo-->>S: Result
    S-->>Ctrl: Result
    Ctrl-->>C: 200 OK
```

---

## Group 3: Membership & Invitations

### 3.1 Invite Employee

```mermaid
sequenceDiagram
    participant M as Manager / Super Admin
    participant R as Route
    participant AM as Auth Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database
    participant ES as Email Service (Resend)
    participant E as Employee

    M->>R: POST /invitations
    R->>AM: verifyToken + role check
    AM-->>M: 401 / 403 (if unauthorised)
    AM->>Ctrl: createInvitation(email, projectId, role)
    Ctrl->>S: createInvitation(data)
    S->>Repo: findExistingInvitation(email, projectId)
    Repo->>DB: SELECT invitation WHERE email + project_id
    DB-->>Repo: null (not duplicate)
    S->>S: generateToken() - UUID
    S->>S: setExpiresAt() - 48h from now
    S->>Repo: insertInvitation(email, token, expires_at)
    Repo->>DB: INSERT INTO invitations
    DB-->>Repo: Invitation row
    Repo-->>S: Invitation
    S->>ES: sendInviteEmail(email, token)
    ES-->>E: Email with invite link
    S-->>Ctrl: Invitation created
    Ctrl-->>M: 201 Created
```

---

### 3.2 Accept Invitation

```mermaid
sequenceDiagram
    participant E as Employee
    participant R as Route
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    E->>R: GET /invitations/accept?token=UUID
    R->>Ctrl: acceptInvitation(token)
    Ctrl->>S: acceptInvitation(token)
    S->>Repo: findByToken(token)
    Repo->>DB: SELECT invitation WHERE token
    DB-->>Repo: Invitation row
    Repo-->>S: Invitation
    S-->>E: 400 Invalid Token (if not found)
    S->>S: Check expires_at > now
    S-->>E: 400 Token Expired (if expired)
    S->>S: Check status !== accepted
    S-->>E: 400 Already Accepted (if duplicate)
    S->>Repo: insertProjectMember(userId, projectId)
    Repo->>DB: INSERT INTO project_members
    S->>Repo: updateInvitationStatus(token, accepted)
    Repo->>DB: UPDATE invitations SET status
    DB-->>Repo: Done
    Repo-->>S: Done
    S-->>Ctrl: Success
    Ctrl-->>E: 200 Access Granted
```

---

## Group 4: Ticket Management

### 4.1 Create Ticket

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant V as Validation
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: POST /tickets
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>V: Validate body
    V-->>C: 400 Validation Error (if invalid)
    V->>Ctrl: createTicket(body)
    Ctrl->>S: createTicket(data)
    S->>Repo: insertTicket(data)
    Repo->>DB: INSERT INTO tickets
    DB-->>Repo: Ticket row
    Repo-->>S: Ticket
    S->>Repo: insertActivityLog(TICKET_CREATED)
    Repo->>DB: INSERT INTO ticket_activities
    S-->>Ctrl: Ticket
    Ctrl-->>C: 201 Created
```

---

### 4.2 Update Ticket Status

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: PUT /tickets/:id (status change)
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>Ctrl: updateTicket(id, status)
    Ctrl->>S: updateTicketStatus(id, status, userId)
    S->>Repo: findById(ticketId)
    Repo->>DB: SELECT ticket WHERE id
    DB-->>Repo: Ticket row
    Repo-->>S: Ticket
    S-->>C: 404 Not Found (if missing)
    S->>S: Check user role / ownership
    S-->>C: 403 Forbidden (if unauthorised)
    S->>Repo: updateStatus(id, newStatus)
    Repo->>DB: UPDATE tickets SET status
    S->>Repo: insertActivityLog(STATUS_CHANGED, old, new)
    Repo->>DB: INSERT INTO ticket_activities
    DB-->>Repo: Done
    S-->>Ctrl: Updated Ticket
    Ctrl-->>C: 200 OK
```

---

### 4.3 Assign Ticket

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: PUT /tickets/:id (assignee change)
    R->>AM: verifyToken + role check (Manager / Super Admin)
    AM-->>C: 401 / 403 (if unauthorised)
    AM->>Ctrl: assignTicket(id, assignedTo)
    Ctrl->>S: assignTicket(id, assignedTo, userId)
    S->>Repo: findById(ticketId)
    Repo->>DB: SELECT ticket WHERE id
    DB-->>Repo: Ticket row
    S->>Repo: validateMembership(assignedTo, projectId)
    Repo->>DB: SELECT project_members WHERE user + project
    DB-->>Repo: Member row
    S-->>C: 400 User Not Project Member (if missing)
    S->>Repo: updateAssignee(id, assignedTo)
    Repo->>DB: UPDATE tickets SET assigned_to
    S->>Repo: insertActivityLog(ASSIGNEE_CHANGED, old, new)
    Repo->>DB: INSERT INTO ticket_activities
    S-->>Ctrl: Updated Ticket
    Ctrl-->>C: 200 OK
```

---

### 4.4 Delete Ticket

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: DELETE /tickets/:id
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>Ctrl: deleteTicket(id)
    Ctrl->>S: deleteTicket(id, userId, role)
    S->>Repo: findById(ticketId)
    Repo->>DB: SELECT ticket WHERE id
    DB-->>Repo: Ticket row
    S-->>C: 404 Not Found (if missing)
    S->>S: Check ownership or Manager / Super Admin
    S-->>C: 403 Forbidden (if unauthorised)
    S->>Repo: insertActivityLog(TICKET_DELETED)
    Repo->>DB: INSERT INTO ticket_activities
    S->>Repo: deleteTicket(id)
    Repo->>DB: DELETE FROM tickets
    S-->>Ctrl: Success
    Ctrl-->>C: 200 OK
```

---

## Group 5: Comments

### 5.1 Add Comment

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: POST /tickets/:id/comments
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>Ctrl: addComment(ticketId, comment)
    Ctrl->>S: addComment(ticketId, userId, comment)
    S->>Repo: validateTicketExists(ticketId)
    Repo->>DB: SELECT ticket WHERE id
    DB-->>Repo: Ticket row
    S-->>C: 404 Ticket Not Found (if missing)
    S->>Repo: insertComment(ticketId, userId, comment)
    Repo->>DB: INSERT INTO ticket_comments
    S->>Repo: insertActivityLog(COMMENT_ADDED)
    Repo->>DB: INSERT INTO ticket_activities
    DB-->>Repo: Done
    S-->>Ctrl: Comment
    Ctrl-->>C: 201 Created
```

---

### 5.2 Delete Comment

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: DELETE /comments/:id
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>Ctrl: deleteComment(commentId)
    Ctrl->>S: deleteComment(commentId, userId, role)
    S->>Repo: findById(commentId)
    Repo->>DB: SELECT comment WHERE id
    DB-->>Repo: Comment row
    S-->>C: 404 Not Found (if missing)
    S->>S: Check ownership or Manager / Super Admin
    S-->>C: 403 Forbidden (if unauthorised)
    S->>Repo: deleteComment(commentId)
    Repo->>DB: DELETE FROM ticket_comments
    S->>Repo: insertActivityLog(COMMENT_DELETED)
    Repo->>DB: INSERT INTO ticket_activities
    S-->>Ctrl: Success
    Ctrl-->>C: 200 OK
```

---

## Group 6: Activity Logs

### 6.1 Auto-log on Ticket Events

```mermaid
sequenceDiagram
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    Note over S: Triggered automatically inside any<br/>ticket mutation (create, update, delete,<br/>assign, comment add/delete)

    S->>Repo: insertActivityLog(ticketId, userId, actionType, oldValue, newValue)
    Repo->>DB: INSERT INTO ticket_activities
    DB-->>Repo: Activity row
    Repo-->>S: Done
```

---

### 6.2 Fetch Activity Timeline

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant AM as Auth Middleware
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant DB as Database

    C->>R: GET /tickets/:id/activities
    R->>AM: verifyToken
    AM-->>C: 401 (if invalid)
    AM->>Ctrl: getActivities(ticketId)
    Ctrl->>S: getActivities(ticketId)
    S->>Repo: findByTicketId(ticketId)
    Repo->>DB: SELECT ticket_activities WHERE ticket_id ORDER BY created_at DESC
    DB-->>Repo: Activity rows
    Repo-->>S: Activities[]
    S-->>Ctrl: Activities[]
    Ctrl-->>C: 200 OK + timeline data
```
# UI Pages

## Public Pages

| Route          | Description         | Access  |
|----------------|---------------------|---------|
| /auth/login    | Login form          | Public  |
| /auth/register | Registration form   | Public  |

## Protected Pages

| Route             | Description                         | Roles              |
|-------------------|-------------------------------------|--------------------|
| /dashboard        | Overview: projects, tickets, activity | All               |
| /projects         | List of all accessible projects     | All                |
| /projects/:id     | Project detail, members, tickets    | All                |
| /tickets/:id      | Ticket detail, comments, activity   | All                |
| /admin/users      | User management                     | Super Admin        |
| /admin/projects   | All projects overview               | Super Admin        |

## Page Breakdown

### /dashboard

- My assigned tickets
- Recent activity feed
- Project summary cards

### /projects

- Project list with search/filter
- Create project button (Manager / Super Admin)

### /projects/:id

- Project info header
- Member list
- Ticket board (kanban or table)
- Invite member button

### /tickets/:id

- Ticket detail (title, description, status, priority, assignee)
- Edit controls
- Comment thread
- Activity timeline

### /admin/users

- User table with role badges
- Role change action

### /admin/projects

- All projects table
- Manager assignment

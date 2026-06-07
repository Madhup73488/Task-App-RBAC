# Folder Structure

## Frontend

src

├── pages/
├── layouts/
├── routes/
│   ├── auth.routes.tsx
│   ├── project.routes.tsx
│   ├── ticket.routes.tsx
│   ├── admin.routes.tsx
│   └── index.tsx
├── hooks/
├── context/
├── services/
├── components/
├── utils/
└── types/
    ├── user.types.ts
    ├── project.types.ts
    ├── ticket.types.ts
    ├── invitation.types.ts
    ├── activity.types.ts
    ├── auth.types.ts
    ├── api.types.ts
    └── index.ts

--------------------------------

## Backend

src

├── controllers/
├── services/
│   ├── auth.service.ts
│   ├── project.service.ts
│   ├── ticket.service.ts
│   ├── invitation.service.ts
│   ├── email.service.ts
│   └── ...
├── repositories/
├── middlewares/
├── validations/
├── routes/
│   ├── auth/
│   │   └── auth.routes.ts
│   ├── projects/
│   │   └── projects.routes.ts
│   ├── tickets/
│   │   └── tickets.routes.ts
│   ├── comments/
│   │   └── comments.routes.ts
│   ├── invitations/
│   │   └── invitations.routes.ts
│   ├── activities/
│   │   └── activities.routes.ts
│   ├── members/
│   │   └── members.routes.ts
│   └── index.ts
├── config/
├── db/
├── types/
│   ├── user.types.ts
│   ├── project.types.ts
│   ├── ticket.types.ts
│   ├── invitation.types.ts
│   ├── activity.types.ts
│   ├── comment.types.ts
│   ├── express.types.ts
│   ├── api.types.ts
│   └── index.ts
├── utils/
└── app.ts

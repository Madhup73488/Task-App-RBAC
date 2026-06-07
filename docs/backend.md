# Backend Architecture

## Folder Structure

src

├── controllers/
├── services/
│   └── email.service.ts
├── repositories/
├── middlewares/
├── validations/
├── routes/
│   └── index.ts
├── config/
├── db/
├── types/
├── utils/
└── app.ts

--------------------------------

## Middleware

authMiddleware

roleMiddleware

errorHandler

--------------------------------

## Language

TypeScript

Entry point: app.ts

Dev runtime: ts-node / tsx

Production build: tsc

--------------------------------

## Layers

Routes

↓

Controller

↓

Service

↓

Repository

↓

Database

--------------------------------

## JWT Flow

Login

↓

Generate Token

↓

Frontend Stores Token

↓

Protected APIs

↓

Verify JWT Middleware

--------------------------------

## Email Service

Provider: Resend

Triggered by: Invitation creation (Manager / Super Admin only)

Flow:

Create Invitation Record

↓

Generate Invite Token (UUID)

↓

Set Token Expiry (expires_at)

↓

Send Email via Resend

↓

Employee Clicks Invite Link

↓

Token Verified

↓

Invitation Accepted

↓

Insert Project Member

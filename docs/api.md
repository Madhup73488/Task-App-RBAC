# API Reference

## Authentication

POST /auth/register
POST /auth/login
GET  /auth/me

----------------------------------

## Projects

GET    /projects
GET    /projects/:id
POST   /projects
PUT    /projects/:id
DELETE /projects/:id

----------------------------------

## Members

GET    /projects/:id/members
POST   /projects/:id/members
DELETE /projects/:id/members/:userId

----------------------------------

## Invitations

POST /invitations
GET  /invitations
PUT  /invitations/:id/accept
GET  /invitations/accept?token=

----------------------------------

## Tickets

GET    /tickets
GET    /tickets/:id
POST   /tickets
PUT    /tickets/:id
DELETE /tickets/:id

----------------------------------

## Comments

GET    /tickets/:id/comments
POST   /tickets/:id/comments
DELETE /comments/:id

----------------------------------

## Activities

GET /tickets/:id/activities

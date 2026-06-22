# Database Schema

## users

id
name
email
password_hash
role
notify_on_assign
created_at

---

## projects

id
name
description
manager_id
created_by
created_at

---

## project_members

id
project_id
user_id
joined_at

---

## ticket_types

id
name

Values:

BUG
TASK
FEATURE

---

## tickets

id
project_id
title
description
ticket_type_id

status

priority

assigned_to

created_by

created_at
updated_at

---

## ticket_comments

id
ticket_id
user_id
comment
created_at

---

## ticket_activities

id
ticket_id
user_id

action_type

old_value

new_value

created_at

---

## invitations

id
email
project_id
role
status
token
expires_at
invited_by
created_at
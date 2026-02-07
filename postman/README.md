# Postman Collection

## Import

1. Open Postman.
2. **Import** → **File** → select `Swagger-Nest-API.postman_collection.json`.
3. Optionally import `localhost.postman_environment.json` and set it as the active environment.

## Variables

| Variable       | Description                          | Default                |
|----------------|--------------------------------------|------------------------|
| `baseUrl`     | API base URL                         | `http://localhost:3000` |
| `access_token`| JWT (set automatically after Login)  | (empty)                 |
| `userId`      | User ID for Get/Update/Delete user   | `1`                    |
| `productId`   | Product ID for product endpoints     | `1`                    |

## Quick Start

1. Start the app: `npm run start:dev`.
2. In Postman, run **Auth → Login (Admin)**. This saves the JWT to `access_token`.
3. All **Users** and **Products** requests use Bearer `{{access_token}}` automatically.
4. To test as a regular user: run **Auth → Signup** (or use existing user), then **Auth → Login (User)**.

## Folders

- **Auth** – Signup, Login (Admin/User), Forgot Password, Reset Password. No auth required.
- **Users** – Create (admin), Get All (admin/supervisor), Get Profile, Get by ID, Update, Delete (admin). JWT required.
- **Products** – Create/Update/Delete (admin), Get All/Get by ID (any). JWT required.

## Roles

- **Admin:** Full access. Default login: `admin@example.com` / `admin123`.
- **Supervisor:** View all users, edit non-admin users; products read-only.
- **User:** Own profile view/update only; products read-only.

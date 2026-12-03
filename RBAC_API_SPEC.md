# API Specification — RBAC (Roles, Permissions, User Roles & Role Permissions)

**Base URL:** `http://localhost:3000`  
**Header wajib (`POST` / `PATCH`):**
```http
Content-Type: application/json
```

> **Catatan:** Seluruh ID pada tabel `users`, `roles`, dan `permissions` bertipe **UUID**.

---

## 1. Roles CRUD (`/roles`)

### 1.1 Get All Roles
- **Endpoint:** `GET /roles`
- **Response `200 OK`:**
  ```json
  [
    {
      "id": "b62f54e2-8f6a-4c4b-9e77-112233445566",
      "nama": "admin",
      "description": "Administrator sistem",
      "createdAt": "2026-12-03T11:00:00.000Z",
      "updatedAt": "2026-12-03T11:00:00.000Z",
      "deletedAt": null
    }
  ]
  ```

### 1.2 Get Role by ID
- **Endpoint:** `GET /roles/:id`
- **Path Parameter:** `id` (UUID role)
- **Response `200 OK`:** objek role tunggal.
- **Response `404 Not Found`:** `Role dengan id <id> tidak ditemukan`

### 1.3 Create Role
- **Endpoint:** `POST /roles`
- **Request Body:**
  ```json
  {
    "nama": "admin",
    "description": "Administrator sistem"
  }
  ```
  - `nama`: `string` (wajib, maks. 100 karakter, unik)
  - `description`: `string | null` (opsional, maks. 65 karakter)
- **Response `201 Created`:** objek role yang tersimpan.
- **Response `409 Conflict`:** `Role "admin" sudah ada`

### 1.4 Update Role
- **Endpoint:** `PATCH /roles/:id`
- **Path Parameter:** `id` (UUID role)
- **Request Body:**
  ```json
  {
    "nama": "superadmin",
    "description": "Akses penuh seluruh sistem"
  }
  ```
- **Response `200 OK`:** objek role setelah diperbarui.

### 1.5 Delete Role (Soft Delete)
- **Endpoint:** `DELETE /roles/:id`
- **Path Parameter:** `id` (UUID role)
- **Response `200 OK`:**
  ```json
  {
    "message": "Role \"superadmin\" berhasil dihapus"
  }
  ```

---

## 2. Permissions CRUD (`/permissions`)

### 2.1 Get All Permissions
- **Endpoint:** `GET /permissions`
- **Response `200 OK`:** array daftar permission.

### 2.2 Get Permission by ID
- **Endpoint:** `GET /permissions/:id`
- **Path Parameter:** `id` (UUID permission)
- **Response `200 OK`:** objek permission tunggal.
- **Response `404 Not Found`:** `Permission dengan id <id> tidak ditemukan`

### 2.3 Create Permission
- **Endpoint:** `POST /permissions`
- **Request Body:**
  ```json
  {
    "nama": "create_book",
    "description": "Izin membuat data buku"
  }
  ```
  - `nama`: `string` (wajib, maks. 100 karakter, unik)
  - `description`: `string | null` (opsional, maks. 65 karakter)
- **Response `201 Created`:** objek permission yang tersimpan.
- **Response `409 Conflict`:** `Permission "create_book" sudah ada`

### 2.4 Update Permission
- **Endpoint:** `PATCH /permissions/:id`
- **Path Parameter:** `id` (UUID permission)
- **Request Body:**
  ```json
  {
    "nama": "manage_books",
    "description": "Izin kelola buku"
  }
  ```
- **Response `200 OK`:** objek permission setelah diperbarui.

### 2.5 Delete Permission (Soft Delete)
- **Endpoint:** `DELETE /permissions/:id`
- **Path Parameter:** `id` (UUID permission)
- **Response `200 OK`:**
  ```json
  {
    "message": "Permission \"manage_books\" berhasil dihapus"
  }
  ```

---

## 3. Users CRUD (`/users`)

### 3.1 Get All Users
- **Endpoint:** `GET /users`
- **Response `200 OK`:** array user (field `password` tidak dikembalikan).

### 3.2 Get User by ID
- **Endpoint:** `GET /users/:id`
- **Path Parameter:** `id` (UUID user)
- **Response `200 OK`:** objek user tanpa field `password`.

### 3.3 Create User
- **Endpoint:** `POST /users`
- **Request Body:**
  ```json
  {
    "nama": "Fatih",
    "email": "fatih@example.com",
    "phone": "081234567890",
    "password": "password123",
    "alamat": "Jakarta"
  }
  ```
- **Response `201 Created`:** objek user baru tanpa field `password`.

### 3.4 Update User
- **Endpoint:** `PATCH /users/:id`
- **Request Body:** field opsional dari `CreateUserDto`.
- **Response `200 OK`:** objek user setelah diperbarui.

### 3.5 Delete User (Soft Delete)
- **Endpoint:** `DELETE /users/:id`
- **Response `200 OK`:**
  ```json
  {
    "message": "User \"Fatih\" berhasil dihapus"
  }
  ```

---

## 4. Assign Permission ke Role

### 4.1 Menetapkan Permission ke Role
- **Endpoint:** `POST /role/:id/assign-permission` *(juga mendukung `POST /roles/:id/assign-permission`)*
- **Path Parameter:**
  - `id`: UUID role tujuan
- **Request Body:**
  ```json
  {
    "permission": "<PERMISSION_UUID>"
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "message": "Permission \"create_book\" berhasil ditetapkan ke role \"admin\"",
    "roleId": "<ROLE_UUID>",
    "permissionId": "<PERMISSION_UUID>"
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: `id` atau `permission` bukan UUID valid
  - `404 Not Found`: Role atau Permission tidak ditemukan
  - `409 Conflict`: Permission sudah ditetapkan pada role ini

### 4.2 Melihat Daftar Permission pada Role
- **Endpoint:** `GET /role/:id/permissions` *(atau `GET /roles/:id/permissions`)*
- **Response `200 OK`:** array objek `Permission` yang dimiliki role.

### 4.3 Mencabut Permission dari Role
- **Endpoint:** `DELETE /role/:id/permissions/:permissionId`
- **Response `200 OK`:**
  ```json
  {
    "message": "Permission berhasil dicabut dari role"
  }
  ```

---

## 5. Assign Role ke User

### 5.1 Menetapkan Role ke User
- **Endpoint:** `POST /user/:id/assign-role` *(juga mendukung `POST /users/:id/assign-role`)*
- **Path Parameter:**
  - `id`: UUID user tujuan
- **Request Body:**
  ```json
  {
    "role": "<ROLE_UUID>"
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "message": "Role \"admin\" berhasil ditetapkan ke user \"Fatih\"",
    "userId": "<USER_UUID>",
    "roleId": "<ROLE_UUID>"
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: `id` atau `role` bukan UUID valid
  - `404 Not Found`: User atau Role tidak ditemukan
  - `409 Conflict`: Role sudah ditetapkan pada user ini

### 5.2 Melihat Daftar Role pada User
- **Endpoint:** `GET /user/:id/roles` *(atau `GET /users/:id/roles`)*
- **Response `200 OK`:** array objek `Role` yang dimiliki user.

### 5.3 Mencabut Role dari User
- **Endpoint:** `DELETE /user/:id/roles/:roleId`
- **Response `200 OK`:**
  ```json
  {
    "message": "Role berhasil dicabut dari user"
  }
  ```

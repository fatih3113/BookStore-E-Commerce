# BookStore E-Commerce API

RESTful API sistem toko buku online menggunakan **NestJS**, **TypeORM**, **PostgreSQL**, dan **Docker Compose**, lengkap dengan penerapan **Database Transaction (ACID)** pada alur transaksi pesanan (`orders`).


## 1. Setup & Menjalankan Proyek

### Prasyarat
- **Node.js** (v20+ / v24)
- **Docker Desktop**
- **Postman** / Insomnia / Thunder Client

### Menjalankan Database & Aplikasi
1. **Install dependencies** (jika belum):
   ```bash
   npm install
   ```
2. **Siapkan environment variable** sesuai konfigurasi database PostgreSQL lokal Anda.
3. **Jalankan container PostgreSQL:**
   ```bash
   docker compose up -d
   ```
4. **Jalankan server NestJS (mode development):**
   ```bash
   npm run start:dev
   ```
   Server berjalan di **`http://localhost:3000`**.

> **Catatan Postman:** Untuk semua request `POST` dan `PATCH`, pastikan header berikut aktif:
> `Content-Type: application/json`

---

## 2. Alur Pengujian Manual Berurutan

Karena relasi antar tabel menggunakan **UUID**, ikuti urutan pengujian berikut agar foreign key valid:

```text
1. Categories, Authors, Publishers
          │
          ▼
2. Books (+ Book Authors)
          │
          ▼
3. Customers & Customer Addresses
          │
          ▼
4. Orders (Checkout / ACID Transaction)
          ├───────────────┐
          ▼               ▼
5. Payments         6. Shipments
```

---

## 3. Panduan Test Manual Semua Endpoint

Base URL: `http://localhost:3000`

### A. Root / Health Check
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/` | Cek server aktif (mengembalikan `Hello World!`) |

---

### B. Categories (`/categories`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/categories` | Tambah kategori baru |
| `GET` | `/categories` | Ambil semua kategori |
| `GET` | `/categories/:id` | Detail kategori by UUID |
| `PATCH` | `/categories/:id` | Update nama kategori |
| `DELETE` | `/categories/:id` | Hapus kategori |

**Body `POST /categories` & `PATCH /categories/:id`:**
```json
{
  "name": "Teknologi"
}
```
> Simpan `id` kategori dari response sebagai `<CATEGORY_ID>`.

---

### C. Authors (`/authors`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/authors` | Tambah penulis baru |
| `GET` | `/authors` | Ambil semua penulis |
| `GET` | `/authors/:id` | Detail penulis by UUID |
| `PATCH` | `/authors/:id` | Update nama penulis |
| `DELETE` | `/authors/:id` | Hapus penulis |

**Body `POST /authors` & `PATCH /authors/:id`:**
```json
{
  "name": "Fatih Muhammad"
}
```
> Simpan `id` penulis dari response sebagai `<AUTHOR_ID>`.

---

### D. Publishers (`/publishers`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/publishers` | Tambah penerbit baru |
| `GET` | `/publishers` | Ambil semua penerbit |
| `GET` | `/publishers/:id` | Detail penerbit by UUID |
| `PATCH` | `/publishers/:id` | Update nama penerbit |
| `DELETE` | `/publishers/:id` | Hapus penerbit |

**Body `POST /publishers` & `PATCH /publishers/:id`:**
```json
{
  "name": "Gramedia Pustaka"
}
```
> Simpan `id` penerbit dari response sebagai `<PUBLISHER_ID>`.

---

### E. Books (`/books`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/books` | Tambah buku baru (maks. judul 30 karakter) |
| `GET` | `/books` | Ambil semua buku |
| `GET` | `/books?search=NestJS&isAvailable=true` | Filter/cari berdasarkan judul, ISBN, `categoryId`, `publisherId`, `isAvailable` |
| `GET` | `/books/:id` | Detail buku beserta kategori, penerbit, dan penulis |
| `PATCH` | `/books/:id` | Update harga, stok, atau relasi buku |
| `DELETE` | `/books/:id` | Soft delete buku |

**Body `POST /books`:**
```json
{
  "title": "Belajar NestJS & Docker",
  "isbn": "978-602-000-001",
  "publishedYear": 2026,
  "isAvailable": true,
  "price": 100000,
  "stock": 10,
  "categoryId": "<CATEGORY_ID>",
  "publisherId": "<PUBLISHER_ID>",
  "authorIds": ["<AUTHOR_ID>"]
}
```

**Body `PATCH /books/:id`:**
```json
{
  "price": 120000,
  "stock": 15
}
```
> Simpan `id` buku dari response sebagai `<BOOK_ID>`.

---

### F. Book Authors (`/book-authors`)
Endpoint untuk mengelola relasi many-to-many buku dan penulis secara langsung.

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/book-authors` | Hubungkan buku dengan penulis |
| `GET` | `/book-authors` | Ambil semua relasi (filter opsional: `?bookId=&authorId=`) |
| `GET` | `/book-authors/:bookId/:authorId` | Detail relasi spesifik |
| `DELETE` | `/book-authors/:bookId/:authorId` | Hapus relasi buku-penulis |

**Body `POST /book-authors`:**
```json
{
  "bookId": "<BOOK_ID>",
  "authorId": "<AUTHOR_ID>"
}
```

---

### G. Customers (`/customers`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/customers` | Daftarkan pelanggan baru |
| `GET` | `/customers` | Ambil semua pelanggan |
| `GET` | `/customers/:id` | Detail pelanggan by UUID |
| `GET` | `/customers/:id/orders` | Lihat riwayat pesanan milik pelanggan |
| `PATCH` | `/customers/:id` | Update data pelanggan |
| `DELETE` | `/customers/:id` | Soft delete pelanggan |

**Body `POST /customers`:**
```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "phone": "081234567890"
}
```
> Simpan `id` pelanggan dari response sebagai `<CUSTOMER_ID>`.

---

### H. Customer Addresses (`/customer-addresses`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/customer-addresses` | Tambah alamat pengiriman pelanggan |
| `GET` | `/customer-addresses?customerId=<CUSTOMER_ID>` | Ambil alamat (filter opsional `customerId`) |
| `GET` | `/customer-addresses/:id` | Detail alamat by UUID |
| `PATCH` | `/customer-addresses/:id` | Update alamat (`customerId` tidak dapat diubah) |
| `DELETE` | `/customer-addresses/:id` | Hapus alamat |

**Body `POST /customer-addresses`:**
```json
{
  "customerId": "<CUSTOMER_ID>",
  "recipientName": "Budi Santoso",
  "phone": "081234567890",
  "address": "Jl. Sudirman No. 123",
  "city": "Jakarta Selatan",
  "postalCode": "12190"
}
```

---

### I. Orders & Test Transaksi ACID (`/orders`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/orders` | Checkout pembelian produk (menggunakan `dataSource.transaction`) |
| `GET` | `/orders` | Ambil semua pesanan (filter opsional: `?customerId=&status=`) |
| `GET` | `/orders/:id` | Detail pesanan beserta items, payment, dan shipment |
| `PATCH` | `/orders/:id` | Update status pesanan |
| `PATCH` | `/orders/:id/status` | Alternatif endpoint update status pesanan |

**Body `POST /orders` (Checkout):**
```json
{
  "customerId": "<CUSTOMER_ID>",
  "items": [
    {
      "bookId": "<BOOK_ID>",
      "quantity": 2
    }
  ]
}
```

**Body `PATCH /orders/:id` (Update Status):**
```json
{
  "status": "paid"
}
```
> Status valid: `pending`, `paid`, `processing`, `shipped`, `completed`, `cancelled`.
> Alur status yang diizinkan:
> - `pending` ➔ `paid` atau `cancelled`
> - `paid` ➔ `processing` atau `cancelled` (catatan: `paid` mewajibkan payment sudah berstatus `paid`)
> - `processing` ➔ `shipped` atau `cancelled` (catatan: `shipped` mewajibkan shipment sudah berstatus `shipped`)
> - `shipped` ➔ `completed` (catatan: `completed` mewajibkan shipment sudah berstatus `delivered`)

---

### J. Order Items (`/order-items`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/order-items` | Tambah item buku ke order berstatus `pending` |
| `GET` | `/order-items?orderId=<ORDER_ID>` | Ambil item pesanan (filter opsional `orderId`) |
| `GET` | `/order-items/:id` | Detail item pesanan |
| `PATCH` | `/order-items/:id` | Ubah jumlah (`quantity`) item |
| `DELETE` | `/order-items/:id` | Hapus item dari order |

**Body `POST /order-items`:**
```json
{
  "orderId": "<ORDER_ID>",
  "bookId": "<BOOK_ID>",
  "quantity": 1
}
```

**Body `PATCH /order-items/:id`:**
```json
{
  "quantity": 3
}
```

---

### K. Payments (`/payments`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/payments` | Buat pembayaran untuk order `pending` (`amount` opsional; jika diisi harus sama dengan total order) |
| `GET` | `/payments?orderId=&status=` | Ambil pembayaran (filter opsional `orderId`, `status`) |
| `GET` | `/payments/:id` | Detail pembayaran |
| `PATCH` | `/payments/:id` | Ubah `paymentMethod` dan/atau `status` |
| `PATCH` | `/payments/:id/status` | Ubah `status` pembayaran (`pending`, `paid`, `failed`) |
| `DELETE` | `/payments/:id` | Hapus data pembayaran |

**Body `POST /payments`:**
```json
{
  "orderId": "<ORDER_ID>",
  "paymentMethod": "BCA_TRANSFER",
  "amount": 200000
}
```

**Body `PATCH /payments/:id` (Lunasi Pembayaran):**
```json
{
  "status": "paid"
}
```

---

### L. Shipments (`/shipments`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/shipments` | Buat pengiriman untuk order berstatus `paid` / `processing` |
| `GET` | `/shipments?orderId=&status=` | Ambil pengiriman (filter opsional `orderId`, `status`) |
| `GET` | `/shipments/:id` | Detail pengiriman |
| `PATCH` | `/shipments/:id` | Ubah `courier`, `trackingNumber`, dan/atau `status` |
| `PATCH` | `/shipments/:id/status` | Ubah `status` pengiriman (`pending`, `shipped`, `delivered`) |
| `DELETE` | `/shipments/:id` | Hapus data pengiriman |

**Body `POST /shipments`:**
```json
{
  "orderId": "<ORDER_ID>",
  "courier": "JNE",
  "trackingNumber": "JNE123456789"
}
```

**Body `PATCH /shipments/:id`:**
```json
{
  "status": "shipped"
}
```

---

## 4. Skenario Khusus Test Transaksi (ACID)

Fitur transaksi pada `OrdersService.create` dan `OrdersService.updateStatus` berjalan di dalam `this.dataSource.transaction(async (manager) => { ... })`. Lakukan 4 skenario test manual berikut untuk memastikannya berjalan dengan benar:

### Test 1: Transaksi Berhasil (Commit)
1. Cek stok awal buku via `GET /books/<BOOK_ID>` (misal `stock: 10`, `price: 100000`).
2. Kirim `POST /orders`:
   ```json
   {
     "customerId": "<CUSTOMER_ID>",
     "items": [
       { "bookId": "<BOOK_ID>", "quantity": 2 }
     ]
   }
   ```
3. **Hasil yang diharapkan:**
   - Response `201 Created` dengan `status: "pending"` dan `totalAmount: 200000`.
   - Cek `GET /orders/<ORDER_ID>`: data `items` tercatat `quantity: 2` dan `subtotal: 200000`.
   - Cek `GET /books/<BOOK_ID>`: `stock` berkurang menjadi `8`.

### Test 2: Transaksi Gagal karena Stok Kurang (Rollback)
1. Gunakan 2 buku dalam 1 order: `<BOOK_1>` (stok cukup, misal `8`) dan `<BOOK_2>` (stok kurang, misal `1` tapi diminta `99`).
2. Kirim `POST /orders`:
   ```json
   {
     "customerId": "<CUSTOMER_ID>",
     "items": [
       { "bookId": "<BOOK_1>", "quantity": 2 },
       { "bookId": "<BOOK_2>", "quantity": 99 }
     ]
   }
   ```
3. **Hasil yang diharapkan:**
   - Response `400 Bad Request` (`Stok buku "..." tidak mencukupi`).
   - Cek `GET /orders`: **tidak ada** order baru yang tersimpan.
   - Cek `GET /order-items`: **tidak ada** item dari `<BOOK_1>` yang nyangkut.
   - Cek `GET /books/<BOOK_1>`: `stock` tetap `8` (tidak terkurangi karena seluruh transaksi di-rollback).

### Test 3: Transaksi Gagal karena Buku Tidak Ditemukan (Rollback)
1. Kirim `POST /orders` dengan `<BOOK_1>` valid dan item kedua berisi UUID buku yang tidak ada (misal `00000000-0000-0000-0000-000000000000`).
2. **Hasil yang diharapkan:**
   - Response `404 Not Found` (`Buku tidak ditemukan`).
   - Order, order item untuk `<BOOK_1>`, serta pengurangan stok `<BOOK_1>` semuanya di-rollback.

### Test 4: Pembatalan Order Mengembalikan Stok (Atomic Cancel)
1. Pastikan order masih berstatus `pending` / `paid` / `processing`.
2. Kirim `PATCH /orders/<ORDER_ID>`:
   ```json
   {
     "status": "cancelled"
   }
   ```
3. **Hasil yang diharapkan:**
   - Status order berubah menjadi `"cancelled"`.
   - Cek `GET /books/<BOOK_ID>`: `stock` kembali bertambah sejumlah `quantity` yang dibatalkan.

### Test 5: Alur Lengkap End-to-End (Order ➔ Payment ➔ Shipment ➔ Completed)
1. `POST /orders` ➔ order terbuat (`status: "pending"`).
2. `POST /payments` ➔ payment terbuat (`status: "pending"`).
3. `PATCH /payments/<PAYMENT_ID>` dengan `{"status": "paid"}` ➔ payment menjadi `"paid"`, status order otomatis menjadi `"paid"`.
4. `POST /shipments` (dengan `trackingNumber`) ➔ shipment terbuat (`status: "pending"`), status order menjadi `"processing"`.
5. `PATCH /shipments/<SHIPMENT_ID>` dengan `{"status": "shipped"}` ➔ shipment `"shipped"`, order `"shipped"`.
6. `PATCH /shipments/<SHIPMENT_ID>` dengan `{"status": "delivered"}` ➔ shipment `"delivered"`, order `"completed"`.

---

## 5. Verifikasi di Database (DBeaver / psql)

Untuk mengecek langsung isi tabel di PostgreSQL setelah melakukan test manual:

```bash
docker exec bookstore-db psql -U postgres -d bookstore -c "SELECT id, order_number, status, total_amount FROM orders;"
docker exec bookstore-db psql -U postgres -d bookstore -c "SELECT id, title, stock, is_available FROM books;"
docker exec bookstore-db psql -U postgres -d bookstore -c "SELECT id, quantity, price, subtotal FROM order_items;"
docker exec bookstore-db psql -U postgres -d bookstore -c "SELECT id, nama, description FROM roles;"
docker exec bookstore-db psql -U postgres -d bookstore -c "SELECT id, nama, description FROM permissions;"
docker exec bookstore-db psql -U postgres -d bookstore -c "SELECT user_id, role_id FROM user_roles;"
docker exec bookstore-db psql -U postgres -d bookstore -c "SELECT role_id, permission_id FROM role_permissions;"
```

---

## 6. API Specification — RBAC (Roles, Permissions, Users, Assign Role & Permission)

**Base URL:** `http://localhost:3000`  
**Header wajib (`POST` / `PATCH`):** `Content-Type: application/json`

> **Catatan:** Seluruh ID pada tabel `users`, `roles`, dan `permissions` bertipe **UUID**.

### 6.1 Roles CRUD (`/roles`)

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/roles` | Ambil semua role |
| `GET` | `/roles/:id` | Detail role by UUID |
| `POST` | `/roles` | Tambah role baru |
| `PATCH` | `/roles/:id` | Update role |
| `DELETE` | `/roles/:id` | Soft delete role |

**Request Body `POST /roles`:**
```json
{
  "nama": "admin",
  "description": "Administrator sistem"
}
```
- `nama`: `string` (wajib, maks. 100 karakter, unik)
- `description`: `string | null` (opsional, maks. 65 karakter)

**Response `201 Created`:**
```json
{
  "id": "<ROLE_UUID>",
  "nama": "admin",
  "description": "Administrator sistem",
  "createdAt": "2026-12-03T11:00:00.000Z",
  "updatedAt": "2026-12-03T11:00:00.000Z",
  "deletedAt": null
}
```

### 6.2 Permissions CRUD (`/permissions`)

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/permissions` | Ambil semua permission |
| `GET` | `/permissions/:id` | Detail permission by UUID |
| `POST` | `/permissions` | Tambah permission baru |
| `PATCH` | `/permissions/:id` | Update permission |
| `DELETE` | `/permissions/:id` | Soft delete permission |

**Request Body `POST /permissions`:**
```json
{
  "name": "create_book",
  "description": "Izin membuat data buku",
  "isActive": true
}
```
- `name`: `string` (wajib, maks. 100 karakter, unik)
- `description`: `string | null` (opsional, maks. 255 karakter di DTO / maks. 65 karakter di kolom DB saat ini)
- `isActive`: `boolean` (opsional)

### 6.3 Users CRUD (`/users`)

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/users` | Ambil semua user (tanpa `password`) |
| `GET` | `/users/:id` | Detail user by UUID (tanpa `password`) |
| `POST` | `/users` | Tambah user baru |
| `PATCH` | `/users/:id` | Update data user |
| `DELETE` | `/users/:id` | Soft delete user |

**Request Body `POST /users`:**
```json
{
  "nama": "Fatih",
  "email": "fatih@example.com",
  "phone": "081234567890",
  "password": "password123",
  "alamat": "Jakarta"
}
```

### 6.4 Assign Permission ke Role

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/role/:id/assign-permission` *(atau `/roles/:id/assign-permission`)* | Menetapkan permission ke role |
| `GET` | `/role/:id/permissions` *(atau `/roles/:id/permissions`)* | Melihat daftar permission milik role |
| `DELETE` | `/role/:id/permissions/:permissionId` | Mencabut permission dari role |

**Request Body `POST /role/:id/assign-permission`:**
```json
{
  "permission": "<PERMISSION_UUID>"
}
```

**Response `201 Created`:**
```json
{
  "message": "Permission \"create_book\" berhasil ditetapkan ke role \"admin\"",
  "roleId": "<ROLE_UUID>",
  "permissionId": "<PERMISSION_UUID>"
}
```
- `400 Bad Request`: `id` atau `permission` bukan UUID valid
- `404 Not Found`: Role atau Permission tidak ditemukan
- `409 Conflict`: Permission sudah ditetapkan pada role ini

### 6.5 Assign Role ke User

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` | `/user/:id/assign-role` *(atau `/users/:id/assign-role`)* | Menetapkan role ke user |
| `GET` | `/user/:id/roles` *(atau `/users/:id/roles`)* | Melihat daftar role milik user |
| `DELETE` | `/user/:id/roles/:roleId` | Mencabut role dari user |

**Request Body `POST /user/:id/assign-role`:**
```json
{
  "role": "<ROLE_UUID>"
}
```

**Response `201 Created`:**
```json
{
  "message": "Role \"admin\" berhasil ditetapkan ke user \"Fatih\"",
  "userId": "<USER_UUID>",
  "roleId": "<ROLE_UUID>"
}
```
- `400 Bad Request`: `id` atau `role` bukan UUID valid
- `404 Not Found`: User atau Role tidak ditemukan
- `409 Conflict`: Role sudah ditetapkan pada user ini

# Serenity Medical Center API

API backend untuk sistem manajemen rumah sakit Serenity Medical Center yang dibangun dengan PHP dan MySQL.

## Fitur Utama

- **Authentication**: Register, login, logout dengan password hashing
- **Patient Management**: CRUD pasien dengan pencarian dan filter
- **Doctor Services**: Direktori dokter dengan spesialisasi dan jadwal
- **Room Management**: Manajemen kamar dengan kategori dan booking
- **Prescriptions**: Resep digital dengan detail obat
- **Appointments**: Penjadwalan janji temu dokter
- **Admissions**: Sistem rawat inap dengan tracking kamar
- **Medical Records**: Riwayat medis pasien
- **User Profile**: Manajemen profil dan pengaturan akun

## Setup Database

1. Buka phpMyAdmin atau MySQL client
2. Import file `setup_database.sql`
3. Database `serenity_medical_center` akan otomatis dibuat dengan sample data

Default password untuk semua user sample: `password`

## Konfigurasi

Edit `config.php` untuk mengubah konfigurasi database:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'serenity_medical_center');
```

## Endpoint API

### Authentication (`auth.php`)

**Register**
```
POST /auth.php
Body: {
  "action": "register",
  "username": "string",
  "email": "string",
  "password": "string",
  "full_name": "string",
  "phone": "string"
}
```

**Login**
```
POST /auth.php
Body: {
  "action": "login",
  "username": "string",
  "password": "string"
}
```

### Patients (`patients.php`)

**Get All Patients**
```
GET /patients.php
Query: ?search=keyword&status=outpatient|inpatient
```

**Get Single Patient**
```
GET /patients.php?id=1
```

**Create Patient**
```
POST /patients.php
Body: {
  "full_name": "string",
  "medical_record_number": "string",
  "date_of_birth": "YYYY-MM-DD",
  "gender": "male|female",
  "phone": "string",
  ...
}
```

**Update Patient**
```
PUT /patients.php
Body: {
  "id": 1,
  "full_name": "string",
  ...
}
```

**Delete Patient**
```
DELETE /patients.php
Body: { "id": 1 }
```

### Doctors (`doctors.php`)

**Get All Doctors**
```
GET /doctors.php
Query: ?specialization=1&search=name&available=true
```

**Get Single Doctor**
```
GET /doctors.php?id=1
```

### Specializations (`specializations.php`)

**Get All Specializations**
```
GET /specializations.php
```

### Rooms (`rooms.php`)

**Get All Rooms**
```
GET /rooms.php
Query: ?category=1&available=true&floor=2
```

**Get Single Room**
```
GET /rooms.php?id=1
```

### Room Categories (`room_categories.php`)

**Get All Categories**
```
GET /room_categories.php
```

### Medicines (`medicines.php`)

**Get All Medicines**
```
GET /medicines.php
Query: ?search=keyword&in_stock=true
```

**Get Single Medicine**
```
GET /medicines.php?id=1
```

### Prescriptions (`prescriptions.php`)

**Get Patient Prescriptions**
```
GET /prescriptions.php?patient_id=1
```

**Get Single Prescription**
```
GET /prescriptions.php?id=1
```

**Create Prescription**
```
POST /prescriptions.php
Body: {
  "patient_id": 1,
  "doctor_id": 1,
  "prescription_date": "YYYY-MM-DD",
  "items": [
    {
      "medicine_id": 1,
      "quantity": 10,
      "dosage": "500mg",
      "frequency": "3x sehari",
      "duration": "7 hari"
    }
  ]
}
```

### Appointments (`appointments.php`)

**Get Patient Appointments**
```
GET /appointments.php?patient_id=1&upcoming=true
```

**Create Appointment**
```
POST /appointments.php
Body: {
  "patient_id": 1,
  "doctor_id": 1,
  "appointment_date": "YYYY-MM-DD",
  "appointment_time": "HH:MM:SS",
  "reason": "string"
}
```

**Update Appointment**
```
PUT /appointments.php
Body: {
  "id": 1,
  "status": "completed|cancelled",
  "notes": "string"
}
```

**Cancel Appointment**
```
DELETE /appointments.php
Body: { "id": 1 }
```

### Admissions (`admissions.php`)

**Get Patient Admissions**
```
GET /admissions.php?patient_id=1
```

**Create Admission (Book Room)**
```
POST /admissions.php
Body: {
  "patient_id": 1,
  "room_id": 1,
  "doctor_id": 1,
  "admission_date": "YYYY-MM-DD HH:MM:SS",
  "reason": "string"
}
```

**Discharge Patient**
```
PUT /admissions.php
Body: {
  "id": 1,
  "discharge_date": "YYYY-MM-DD HH:MM:SS",
  "total_cost": 1000000,
  "notes": "string"
}
```

### Medical Records (`medical_records.php`)

**Get Patient Records**
```
GET /medical_records.php?patient_id=1
```

**Create Record**
```
POST /medical_records.php
Body: {
  "patient_id": 1,
  "doctor_id": 1,
  "visit_date": "YYYY-MM-DD",
  "diagnosis": "string",
  "symptoms": "string",
  "treatment": "string"
}
```

### Profile (`profile.php`)

**Get Profile**
```
GET /profile.php?user_id=1
```

**Update Profile**
```
PUT /profile.php
Body: {
  "user_id": 1,
  "full_name": "string",
  "phone": "string",
  ...
}
```

**Change Password**
```
PUT /profile.php
Body: {
  "user_id": 1,
  "action": "change_password",
  "current_password": "string",
  "new_password": "string"
}
```

## Response Format

Semua endpoint mengembalikan JSON dengan format:

**Success Response:**
```json
{
  "success": true,
  "message": "Success message",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message"
}
```

## Sample Data

Database setup sudah termasuk sample data:
- 5 Users (1 admin, 2 doctor, 2 patient)
- 5 Doctors dengan berbagai spesialisasi
- 4 Patients dengan data lengkap
- 8 Specializations (Dokter Umum, Anak, Bedah, dll)
- 10 Rooms dengan berbagai kategori
- 8 Medicines
- Sample appointments, prescriptions, dan medical records

## CORS Support

API sudah dikonfigurasi dengan CORS headers untuk integrasi dengan Ionic app. Default mengizinkan semua origin (`*`).

## Instalasi di XAMPP

1. Copy folder `serenity_api` ke `C:\xampp\htdocs\`
2. Start Apache dan MySQL di XAMPP Control Panel
3. Buka phpMyAdmin: http://localhost/phpmyadmin
4. Import `setup_database.sql`
5. Test API: http://localhost/serenity_api/auth.php

## Development Notes

- Password default untuk sample users: `password`
- Token authentication menggunakan base64 encode sederhana (untuk production gunakan JWT)
- Semua endpoint menggunakan prepared statements untuk keamanan
- Input validation untuk required fields
- Automatic transaction handling untuk admission booking

## Support

Untuk pertanyaan atau masalah, hubungi tim development Serenity Medical Center.

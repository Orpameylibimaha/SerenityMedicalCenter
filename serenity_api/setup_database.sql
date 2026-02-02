-- Serenity Medical Center Database Setup
-- Drop database if exists and create new one
DROP DATABASE IF EXISTS serenity_medical_center;
CREATE DATABASE serenity_medical_center CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE serenity_medical_center;

-- Users Table (for authentication)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    date_of_birth DATE,
    profile_photo VARCHAR(255),
    role ENUM('patient', 'admin', 'doctor') DEFAULT 'patient',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
) ENGINE=InnoDB;

-- Specializations Table
CREATE TABLE specializations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Doctors Table
CREATE TABLE doctors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    specialization_id INT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    qualification VARCHAR(255),
    experience_years INT DEFAULT 0,
    license_number VARCHAR(50),
    photo VARCHAR(255),
    schedule_info TEXT,
    consultation_fee DECIMAL(10, 2) DEFAULT 0,
    status ENUM('available', 'busy', 'off-duty') DEFAULT 'available',
    rating DECIMAL(3, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (specialization_id) REFERENCES specializations(id) ON DELETE CASCADE,
    INDEX idx_specialization (specialization_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- Patients Table
CREATE TABLE patients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    full_name VARCHAR(100) NOT NULL,
    medical_record_number VARCHAR(50) UNIQUE NOT NULL,
    date_of_birth DATE NOT NULL,
    gender ENUM('male', 'female') NOT NULL,
    blood_type ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    status ENUM('outpatient', 'inpatient') DEFAULT 'outpatient',
    allergies TEXT,
    chronic_conditions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_mrn (medical_record_number),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- Room Categories Table
CREATE TABLE room_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    description TEXT,
    price_per_day DECIMAL(10, 2) NOT NULL,
    facilities TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Rooms Table
CREATE TABLE rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_number VARCHAR(20) UNIQUE NOT NULL,
    category_id INT NOT NULL,
    floor INT,
    capacity INT DEFAULT 1,
    status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
    facilities TEXT,
    price_per_day DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES room_categories(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_category (category_id)
) ENGINE=InnoDB;

-- Appointments Table
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(20),
    appointment_time TIME NOT NULL,
    status ENUM('scheduled', 'completed', 'cancelled', 'no-show') DEFAULT 'scheduled',
    reason TEXT,
    complaint TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_doctor (doctor_id),
    INDEX idx_date (appointment_date),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- Medical Records Table
CREATE TABLE medical_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT,
    appointment_id INT,
    visit_date DATE NOT NULL,
    diagnosis TEXT,
    symptoms TEXT,
    treatment TEXT,
    notes TEXT,
    attachments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    INDEX idx_patient (patient_id),
    INDEX idx_visit_date (visit_date)
) ENGINE=InnoDB;

-- Medicines Table
CREATE TABLE medicines (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    generic_name VARCHAR(100),
    category VARCHAR(50),
    dosage_form VARCHAR(50),
    strength VARCHAR(50),
    price DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    description TEXT,
    manufacturer VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_stock (stock)
) ENGINE=InnoDB;

-- Prescriptions Table
CREATE TABLE prescriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_id INT,
    prescription_date DATE NOT NULL,
    notes TEXT,
    status ENUM('pending', 'dispensed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    INDEX idx_patient (patient_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- Prescription Items Table
CREATE TABLE prescription_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    prescription_id INT NOT NULL,
    medicine_id INT NOT NULL,
    quantity INT NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration VARCHAR(50),
    instructions TEXT,
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Medication Purchases Table
CREATE TABLE medication_purchases (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT,
    medicine_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    purchase_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'completed',
    notes TEXT,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_purchase_date (purchase_date)
) ENGINE=InnoDB;

-- Doctor Schedules Table
CREATE TABLE doctor_schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    doctor_id INT NOT NULL,
    day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_doctor (doctor_id),
    INDEX idx_day (day_of_week)
) ENGINE=InnoDB;

-- Admissions Table (Room Bookings)
CREATE TABLE admissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    room_id INT NOT NULL,
    doctor_id INT,
    admission_date DATETIME NOT NULL,
    discharge_date DATETIME,
    reason TEXT,
    status ENUM('active', 'discharged') DEFAULT 'active',
    total_cost DECIMAL(10, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
    INDEX idx_patient (patient_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- Insert Sample Data

-- Insert Specializations
INSERT INTO specializations (name, description, icon) VALUES
('Dokter Umum', 'Pelayanan kesehatan umum dan konsultasi medis dasar', 'medical'),
('Dokter Anak', 'Spesialis kesehatan anak dan bayi', 'baby'),
('Dokter Bedah', 'Spesialis tindakan bedah dan operasi', 'cut'),
('Dokter Jantung', 'Spesialis penyakit jantung dan pembuluh darah', 'heart'),
('Dokter Gigi', 'Spesialis kesehatan gigi dan mulut', 'tooth'),
('Dokter Mata', 'Spesialis kesehatan mata', 'eye'),
('Dokter THT', 'Spesialis telinga, hidung, dan tenggorokan', 'ear'),
('Dokter Kulit', 'Spesialis kesehatan kulit dan kelamin', 'skin');

-- Insert Sample Users
INSERT INTO users (username, email, password, full_name, phone, address, role) VALUES
('admin', 'admin@serenity.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', '081234567890', 'Jl. Sehat No. 1', 'admin'),
('dr.ahmad', 'ahmad@serenity.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dr. Ahmad Santoso', '081234567891', 'Jl. Dokter No. 1', 'doctor'),
('dr.siti', 'siti@serenity.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dr. Siti Nurhaliza', '081234567892', 'Jl. Dokter No. 2', 'doctor'),
('patient1', 'patient1@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Budi Santoso', '081234567893', 'Jl. Pasien No. 1', 'patient'),
('patient2', 'patient2@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ani Rahmawati', '081234567894', 'Jl. Pasien No. 2', 'patient');

-- Insert Sample Doctors
INSERT INTO doctors (user_id, specialization_id, full_name, email, phone, qualification, experience_years, license_number, schedule_info, consultation_fee, status, rating) VALUES
(2, 1, 'Dr. Ahmad Santoso, Sp.PD', 'ahmad@serenity.com', '081234567891', 'Spesialis Penyakit Dalam', 10, 'DOK-001', 'Senin-Jumat: 08:00-15:00', 150000, 'available', 4.8),
(3, 2, 'Dr. Siti Nurhaliza, Sp.A', 'siti@serenity.com', '081234567892', 'Spesialis Anak', 8, 'DOK-002', 'Senin-Sabtu: 09:00-16:00', 175000, 'available', 4.9),
(NULL, 3, 'Dr. Bambang Prasetyo, Sp.B', 'bambang@serenity.com', '081234567895', 'Spesialis Bedah Umum', 15, 'DOK-003', 'Senin-Jumat: 10:00-14:00', 200000, 'available', 4.7),
(NULL, 4, 'Dr. Rina Kartika, Sp.JP', 'rina@serenity.com', '081234567896', 'Spesialis Jantung', 12, 'DOK-004', 'Selasa-Kamis: 08:00-12:00', 250000, 'available', 4.9),
(NULL, 5, 'Drg. Hendra Wijaya', 'hendra@serenity.com', '081234567897', 'Dokter Gigi', 7, 'DOK-005', 'Senin-Sabtu: 13:00-20:00', 125000, 'available', 4.6);

-- Insert Sample Patients
INSERT INTO patients (user_id, full_name, medical_record_number, date_of_birth, gender, blood_type, phone, email, address, emergency_contact_name, emergency_contact_phone, status, allergies) VALUES
(4, 'Budi Santoso', 'MRN-2026-0001', '1990-05-15', 'male', 'A+', '081234567893', 'patient1@email.com', 'Jl. Pasien No. 1, Jakarta', 'Siti Santoso', '081234567898', 'outpatient', 'Tidak ada'),
(5, 'Ani Rahmawati', 'MRN-2026-0002', '1985-08-20', 'female', 'B+', '081234567894', 'patient2@email.com', 'Jl. Pasien No. 2, Jakarta', 'Joko Rahmawan', '081234567899', 'outpatient', 'Penisilin'),
(NULL, 'Dewi Lestari', 'MRN-2026-0003', '1995-03-10', 'female', 'O+', '081234567900', 'dewi@email.com', 'Jl. Pasien No. 3, Jakarta', 'Budi Lestari', '081234567901', 'outpatient', 'Tidak ada'),
(NULL, 'Andi Wijaya', 'MRN-2026-0004', '2010-11-25', 'male', 'AB+', '081234567902', 'andi@email.com', 'Jl. Pasien No. 4, Jakarta', 'Ratna Wijaya', '081234567903', 'inpatient', 'Sulfa');

-- Insert Room Categories
INSERT INTO room_categories (name, description, price_per_day, facilities) VALUES
('VIP', 'Kamar VIP dengan fasilitas premium', 1500000, 'AC, TV LED 42", Kulkas, Sofa, Kamar mandi dalam, WiFi premium, Makan 3x sehari'),
('Kelas 1', 'Kamar kelas 1 dengan fasilitas lengkap', 750000, 'AC, TV LED 32", Kamar mandi dalam, WiFi, Makan 3x sehari'),
('Kelas 2', 'Kamar kelas 2 standar', 500000, 'AC, TV, Kamar mandi dalam, Makan 3x sehari'),
('Kelas 3', 'Kamar kelas 3 ekonomis', 300000, 'Kipas angin, TV bersama, Kamar mandi luar, Makan 3x sehari');

-- Insert Sample Rooms
INSERT INTO rooms (room_number, category_id, floor, capacity, status, price_per_day) VALUES
('VIP-301', 1, 3, 1, 'available', 1500000),
('VIP-302', 1, 3, 1, 'available', 1500000),
('K1-201', 2, 2, 1, 'available', 750000),
('K1-202', 2, 2, 1, 'occupied', 750000),
('K1-203', 2, 2, 1, 'available', 750000),
('K2-101', 3, 1, 2, 'available', 500000),
('K2-102', 3, 1, 2, 'available', 500000),
('K2-103', 3, 1, 2, 'occupied', 500000),
('K3-001', 4, 1, 4, 'available', 300000),
('K3-002', 4, 1, 4, 'available', 300000);

-- Insert Sample Medicines
INSERT INTO medicines (name, generic_name, category, dosage_form, strength, price, stock, manufacturer) VALUES
('Paracetamol', 'Acetaminophen', 'Analgesik', 'Tablet', '500mg', 5000, 500, 'Kimia Farma'),
('Amoxicillin', 'Amoxicillin', 'Antibiotik', 'Kapsul', '500mg', 15000, 300, 'Kalbe Farma'),
('Omeprazole', 'Omeprazole', 'Antasida', 'Kapsul', '20mg', 8000, 200, 'Dexa Medica'),
('Cetirizine', 'Cetirizine HCl', 'Antihistamin', 'Tablet', '10mg', 6000, 250, 'Sanbe Farma'),
('Ibuprofen', 'Ibuprofen', 'Analgesik', 'Tablet', '400mg', 7000, 400, 'Kimia Farma'),
('Vitamin C', 'Ascorbic Acid', 'Vitamin', 'Tablet', '500mg', 10000, 1000, 'Kalbe Farma'),
('Metformin', 'Metformin HCl', 'Antidiabetes', 'Tablet', '500mg', 12000, 150, 'Dexa Medica'),
('Amlodipine', 'Amlodipine', 'Antihipertensi', 'Tablet', '5mg', 9000, 180, 'Kalbe Farma');

-- Insert Sample Appointments
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES
(1, 1, '2026-02-05', '09:00:00', 'scheduled', 'Konsultasi rutin - Diabetes'),
(2, 2, '2026-02-05', '10:00:00', 'scheduled', 'Pemeriksaan anak - Demam'),
(1, 3, '2026-01-28', '11:00:00', 'completed', 'Konsultasi pra-operasi'),
(3, 1, '2026-02-06', '14:00:00', 'scheduled', 'Pemeriksaan tekanan darah');

-- Insert Sample Prescriptions
INSERT INTO prescriptions (patient_id, doctor_id, appointment_id, prescription_date, status) VALUES
(1, 1, 3, '2026-01-28', 'dispensed'),
(2, 2, 2, '2026-02-05', 'pending');

-- Insert Sample Prescription Items
INSERT INTO prescription_items (prescription_id, medicine_id, quantity, dosage, frequency, duration, instructions) VALUES
(1, 1, 20, '500mg', '3x sehari', '7 hari', 'Diminum setelah makan'),
(1, 2, 15, '500mg', '3x sehari', '5 hari', 'Diminum setelah makan, habiskan'),
(2, 4, 10, '10mg', '1x sehari', '10 hari', 'Diminum malam hari sebelum tidur');

-- Insert Sample Doctor Schedules
INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, is_available) VALUES
-- Dr. Ahmad (ID: 1) - Senin-Jumat
(1, 'monday', '08:00:00', '15:00:00', TRUE),
(1, 'tuesday', '08:00:00', '15:00:00', TRUE),
(1, 'wednesday', '08:00:00', '15:00:00', TRUE),
(1, 'thursday', '08:00:00', '15:00:00', TRUE),
(1, 'friday', '08:00:00', '15:00:00', TRUE),

-- Dr. Siti (ID: 2) - Senin-Sabtu
(2, 'monday', '09:00:00', '16:00:00', TRUE),
(2, 'tuesday', '09:00:00', '16:00:00', TRUE),
(2, 'wednesday', '09:00:00', '16:00:00', TRUE),
(2, 'thursday', '09:00:00', '16:00:00', TRUE),
(2, 'friday', '09:00:00', '16:00:00', TRUE),
(2, 'saturday', '09:00:00', '13:00:00', TRUE),

-- Dr. Bambang (ID: 3) - Senin-Jumat
(3, 'monday', '10:00:00', '14:00:00', TRUE),
(3, 'tuesday', '10:00:00', '14:00:00', TRUE),
(3, 'wednesday', '10:00:00', '14:00:00', TRUE),
(3, 'thursday', '10:00:00', '14:00:00', TRUE),
(3, 'friday', '10:00:00', '14:00:00', TRUE),

-- Dr. Rina (ID: 4) - Selasa-Kamis
(4, 'tuesday', '08:00:00', '12:00:00', TRUE),
(4, 'wednesday', '08:00:00', '12:00:00', TRUE),
(4, 'thursday', '08:00:00', '12:00:00', TRUE),

-- Drg. Hendra (ID: 5) - Senin-Sabtu sore
(5, 'monday', '13:00:00', '20:00:00', TRUE),
(5, 'tuesday', '13:00:00', '20:00:00', TRUE),
(5, 'wednesday', '13:00:00', '20:00:00', TRUE),
(5, 'thursday', '13:00:00', '20:00:00', TRUE),
(5, 'friday', '13:00:00', '20:00:00', TRUE),
(5, 'saturday', '13:00:00', '20:00:00', TRUE);

-- Insert Sample Admissions
INSERT INTO admissions (patient_id, room_id, doctor_id, admission_date, status, reason, total_cost) VALUES
(4, 4, 3, '2026-01-30 08:00:00', 'active', 'Observasi pasca operasi apendisitis', 2250000);

-- Insert Sample Medical Records
INSERT INTO medical_records (patient_id, doctor_id, appointment_id, visit_date, diagnosis, symptoms, treatment) VALUES
(1, 1, 3, '2026-01-28', 'Diabetes Mellitus Type 2 terkontrol', 'Kadar gula darah stabil', 'Lanjutkan terapi Metformin, diet rendah gula'),
(2, 2, 2, '2026-02-05', 'ISPA (Infeksi Saluran Pernapasan Atas)', 'Batuk, pilek, demam ringan', 'Antibiotik, istirahat cukup, banyak minum air putih');

-- Success message
SELECT 'Database setup completed successfully!' AS message;

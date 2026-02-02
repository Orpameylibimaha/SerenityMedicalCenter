-- Add medication_purchases table for tracking medication purchases
CREATE TABLE IF NOT EXISTS medication_purchases (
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

-- Add time_slot column to appointments table if not exists
ALTER TABLE appointments 
ADD COLUMN IF NOT EXISTS time_slot VARCHAR(20) AFTER appointment_date;

-- Add complaint column to appointments table if not exists  
ALTER TABLE appointments
ADD COLUMN IF NOT EXISTS complaint TEXT AFTER reason;

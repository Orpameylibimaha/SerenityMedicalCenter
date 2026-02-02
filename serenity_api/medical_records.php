<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get medical records by patient
        if (!isset($_GET['patient_id'])) {
            sendResponse(false, 'Patient ID is required', null, 400);
        }
        
        $query = "
            SELECT mr.*, 
                d.full_name as doctor_name,
                s.name as specialization_name,
                a.appointment_date,
                a.appointment_time
            FROM medical_records mr
            LEFT JOIN doctors d ON mr.doctor_id = d.id
            LEFT JOIN specializations s ON d.specialization_id = s.id
            LEFT JOIN appointments a ON mr.appointment_id = a.id
            WHERE mr.patient_id = ?
            ORDER BY mr.visit_date DESC
        ";
        
        $stmt = $conn->prepare($query);
        $stmt->execute([$_GET['patient_id']]);
        $records = $stmt->fetchAll();
        
        sendResponse(true, 'Medical records retrieved successfully', $records);
        break;
        
    case 'POST':
        $input = getRequestBody();
        
        // Validate required fields
        $required = ['patient_id', 'visit_date'];
        $missing = validateRequired($input, $required);
        
        if (!empty($missing)) {
            sendResponse(false, 'Missing required fields: ' . implode(', ', $missing), null, 400);
        }
        
        // Insert medical record
        $stmt = $conn->prepare("
            INSERT INTO medical_records (patient_id, doctor_id, appointment_id, visit_date, diagnosis, symptoms, treatment, notes, attachments)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['patient_id'],
            $input['doctor_id'] ?? null,
            $input['appointment_id'] ?? null,
            $input['visit_date'],
            $input['diagnosis'] ?? null,
            $input['symptoms'] ?? null,
            $input['treatment'] ?? null,
            $input['notes'] ?? null,
            $input['attachments'] ?? null
        ]);
        
        $recordId = $conn->lastInsertId();
        
        // Get created record
        $stmt = $conn->prepare("SELECT * FROM medical_records WHERE id = ?");
        $stmt->execute([$recordId]);
        $record = $stmt->fetch();
        
        sendResponse(true, 'Medical record created successfully', $record, 201);
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

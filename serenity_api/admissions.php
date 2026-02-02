<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get admissions by patient
        if (!isset($_GET['patient_id'])) {
            sendResponse(false, 'Patient ID is required', null, 400);
        }
        
        $query = "
            SELECT a.*, 
                r.room_number,
                rc.name as room_category,
                rc.price_per_day,
                d.full_name as doctor_name,
                pat.full_name as patient_name
            FROM admissions a
            LEFT JOIN rooms r ON a.room_id = r.id
            LEFT JOIN room_categories rc ON r.category_id = rc.id
            LEFT JOIN doctors d ON a.doctor_id = d.id
            LEFT JOIN patients pat ON a.patient_id = pat.id
            WHERE a.patient_id = ?
        ";
        $params = [$_GET['patient_id']];
        
        // Status filter
        if (isset($_GET['status']) && !empty($_GET['status'])) {
            $query .= " AND a.status = ?";
            $params[] = $_GET['status'];
        }
        
        $query .= " ORDER BY a.admission_date DESC";
        
        $stmt = $conn->prepare($query);
        $stmt->execute($params);
        $admissions = $stmt->fetchAll();
        
        sendResponse(true, 'Admissions retrieved successfully', $admissions);
        break;
        
    case 'POST':
        $input = getRequestBody();
        
        // Validate required fields
        $required = ['patient_id', 'room_id', 'admission_date'];
        $missing = validateRequired($input, $required);
        
        if (!empty($missing)) {
            sendResponse(false, 'Missing required fields: ' . implode(', ', $missing), null, 400);
        }
        
        // Check if room is available
        $stmt = $conn->prepare("SELECT status FROM rooms WHERE id = ?");
        $stmt->execute([$input['room_id']]);
        $room = $stmt->fetch();
        
        if (!$room) {
            sendResponse(false, 'Room not found', null, 404);
        }
        
        if ($room['status'] !== 'available') {
            sendResponse(false, 'Room is not available', null, 409);
        }
        
        // Begin transaction
        $conn->beginTransaction();
        
        try {
            // Insert admission
            $stmt = $conn->prepare("
                INSERT INTO admissions (patient_id, room_id, doctor_id, admission_date, reason, status)
                VALUES (?, ?, ?, ?, ?, 'active')
            ");
            
            $stmt->execute([
                $input['patient_id'],
                $input['room_id'],
                $input['doctor_id'] ?? null,
                $input['admission_date'],
                $input['reason'] ?? null
            ]);
            
            $admissionId = $conn->lastInsertId();
            
            // Update room status to occupied
            $stmt = $conn->prepare("UPDATE rooms SET status = 'occupied' WHERE id = ?");
            $stmt->execute([$input['room_id']]);
            
            // Update patient status to inpatient
            $stmt = $conn->prepare("UPDATE patients SET status = 'inpatient' WHERE id = ?");
            $stmt->execute([$input['patient_id']]);
            
            $conn->commit();
            
            // Get created admission
            $stmt = $conn->prepare("
                SELECT a.*, r.room_number, rc.name as room_category
                FROM admissions a
                LEFT JOIN rooms r ON a.room_id = r.id
                LEFT JOIN room_categories rc ON r.category_id = rc.id
                WHERE a.id = ?
            ");
            $stmt->execute([$admissionId]);
            $admission = $stmt->fetch();
            
            sendResponse(true, 'Admission created successfully', $admission, 201);
            
        } catch (Exception $e) {
            $conn->rollBack();
            sendResponse(false, 'Failed to create admission: ' . $e->getMessage(), null, 500);
        }
        break;
        
    case 'PUT':
        $input = getRequestBody();
        
        // Get ID from query parameter or request body
        $admissionId = $_GET['id'] ?? $input['id'] ?? null;
        
        if (!$admissionId) {
            sendResponse(false, 'Admission ID is required', null, 400);
        }
        
        // Get admission details
        $stmt = $conn->prepare("SELECT * FROM admissions WHERE id = ?");
        $stmt->execute([$admissionId]);
        $admission = $stmt->fetch();
        
        if (!$admission) {
            sendResponse(false, 'Admission not found', null, 404);
        }
        
        // Begin transaction
        $conn->beginTransaction();
        
        try {
            // Update admission (discharge)
            $stmt = $conn->prepare("
                UPDATE admissions SET 
                    discharge_date = ?, 
                    status = 'discharged', 
                    total_cost = ?,
                    notes = ?
                WHERE id = ?
            ");
            
            $stmt->execute([
                $input['discharge_date'] ?? date('Y-m-d H:i:s'),
                $input['total_cost'] ?? 0,
                $input['notes'] ?? null,
                $admissionId
            ]);
            
            // Update room status to available
            $stmt = $conn->prepare("UPDATE rooms SET status = 'available' WHERE id = ?");
            $stmt->execute([$admission['room_id']]);
            
            // Update patient status to outpatient
            $stmt = $conn->prepare("UPDATE patients SET status = 'outpatient' WHERE id = ?");
            $stmt->execute([$admission['patient_id']]);
            
            $conn->commit();
            
            // Get updated admission
            $stmt = $conn->prepare("SELECT * FROM admissions WHERE id = ?");
            $stmt->execute([$input['id']]);
            $updatedAdmission = $stmt->fetch();
            
            sendResponse(true, 'Admission updated successfully', $updatedAdmission);
            
        } catch (Exception $e) {
            $conn->rollBack();
            sendResponse(false, 'Failed to update admission: ' . $e->getMessage(), null, 500);
        }
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

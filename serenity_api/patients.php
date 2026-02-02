<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single patient with details
            $stmt = $conn->prepare("
                SELECT p.*, u.email as user_email 
                FROM patients p
                LEFT JOIN users u ON p.user_id = u.id
                WHERE p.id = ?
            ");
            $stmt->execute([$_GET['id']]);
            $patient = $stmt->fetch();
            
            if (!$patient) {
                sendResponse(false, 'Patient not found', null, 404);
            }
            
            // Get recent medical records
            $stmt = $conn->prepare("
                SELECT mr.*, d.full_name as doctor_name 
                FROM medical_records mr
                LEFT JOIN doctors d ON mr.doctor_id = d.id
                WHERE mr.patient_id = ?
                ORDER BY mr.visit_date DESC
                LIMIT 5
            ");
            $stmt->execute([$_GET['id']]);
            $patient['recent_records'] = $stmt->fetchAll();
            
            sendResponse(true, 'Patient retrieved successfully', $patient);
            
        } else {
            // Get all patients with filters
            $query = "SELECT p.*, u.email as user_email FROM patients p LEFT JOIN users u ON p.user_id = u.id WHERE 1=1";
            $params = [];
            
            // Search filter
            if (isset($_GET['search']) && !empty($_GET['search'])) {
                $query .= " AND (p.full_name LIKE ? OR p.medical_record_number LIKE ?)";
                $searchTerm = '%' . $_GET['search'] . '%';
                $params[] = $searchTerm;
                $params[] = $searchTerm;
            }
            
            // Status filter
            if (isset($_GET['status']) && !empty($_GET['status'])) {
                $query .= " AND p.status = ?";
                $params[] = $_GET['status'];
            }
            
            $query .= " ORDER BY p.created_at DESC";
            
            $stmt = $conn->prepare($query);
            $stmt->execute($params);
            $patients = $stmt->fetchAll();
            
            sendResponse(true, 'Patients retrieved successfully', $patients);
        }
        break;
        
    case 'POST':
        $input = getRequestBody();
        
        // Validate required fields
        $required = ['full_name', 'medical_record_number', 'date_of_birth', 'gender', 'phone'];
        $missing = validateRequired($input, $required);
        
        if (!empty($missing)) {
            sendResponse(false, 'Missing required fields: ' . implode(', ', $missing), null, 400);
        }
        
        // Check if medical record number already exists
        $stmt = $conn->prepare("SELECT id FROM patients WHERE medical_record_number = ?");
        $stmt->execute([$input['medical_record_number']]);
        
        if ($stmt->fetch()) {
            sendResponse(false, 'Medical record number already exists', null, 409);
        }
        
        // Insert new patient
        $stmt = $conn->prepare("
            INSERT INTO patients (
                user_id, full_name, medical_record_number, date_of_birth, gender, 
                blood_type, phone, email, address, emergency_contact_name, 
                emergency_contact_phone, status, allergies, chronic_conditions
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['user_id'] ?? null,
            $input['full_name'],
            $input['medical_record_number'],
            $input['date_of_birth'],
            $input['gender'],
            $input['blood_type'] ?? null,
            $input['phone'],
            $input['email'] ?? null,
            $input['address'] ?? null,
            $input['emergency_contact_name'] ?? null,
            $input['emergency_contact_phone'] ?? null,
            $input['status'] ?? 'outpatient',
            $input['allergies'] ?? null,
            $input['chronic_conditions'] ?? null
        ]);
        
        $patientId = $conn->lastInsertId();
        
        // Get created patient
        $stmt = $conn->prepare("SELECT * FROM patients WHERE id = ?");
        $stmt->execute([$patientId]);
        $patient = $stmt->fetch();
        
        sendResponse(true, 'Patient created successfully', $patient, 201);
        break;
        
    case 'PUT':
        $input = getRequestBody();
        
        if (!isset($input['id'])) {
            sendResponse(false, 'Patient ID is required', null, 400);
        }
        
        // Check if patient exists
        $stmt = $conn->prepare("SELECT id FROM patients WHERE id = ?");
        $stmt->execute([$input['id']]);
        
        if (!$stmt->fetch()) {
            sendResponse(false, 'Patient not found', null, 404);
        }
        
        // Update patient
        $stmt = $conn->prepare("
            UPDATE patients SET
                full_name = ?, date_of_birth = ?, gender = ?, phone = ?, email = ?, address = ?,
                blood_type = ?, emergency_contact_name = ?, emergency_contact_phone = ?,
                status = ?, allergies = ?, chronic_conditions = ?
            WHERE id = ?
        ");
        
        
        $stmt->execute([
            $input['full_name'] ?? null,
            $input['date_of_birth'] ?? null,
            $input['gender'] ?? null,
            $input['phone'] ?? null,
            $input['email'] ?? null,
            $input['address'] ?? null,
            $input['blood_type'] ?? null,
            $input['emergency_contact_name'] ?? null,
            $input['emergency_contact_phone'] ?? null,
            $input['status'] ?? 'outpatient',
            $input['allergies'] ?? null,
            $input['chronic_conditions'] ?? null,
            $input['id']
        ]);
        
        // Get updated patient
        $stmt = $conn->prepare("SELECT * FROM patients WHERE id = ?");
        $stmt->execute([$input['id']]);
        $patient = $stmt->fetch();
        
        sendResponse(true, 'Patient updated successfully', $patient);
        break;
        
    case 'DELETE':
        $input = getRequestBody();
        
        // Get ID from query parameter or request body
        $patientId = $_GET['id'] ?? $input['id'] ?? null;
        
        if (!$patientId) {
            sendResponse(false, 'Patient ID is required', null, 400);
        }
        
        // Check if patient exists
        $stmt = $conn->prepare("SELECT id FROM patients WHERE id = ?");
        $stmt->execute([$patientId]);
        
        if (!$stmt->fetch()) {
            sendResponse(false, 'Patient not found', null, 404);
        }
        
        // Delete patient
        $stmt = $conn->prepare("DELETE FROM patients WHERE id = ?");
        $stmt->execute([$patientId]);
        
        sendResponse(true, 'Patient deleted successfully');
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

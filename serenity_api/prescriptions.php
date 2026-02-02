<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single prescription with items
            $stmt = $conn->prepare("
                SELECT p.*, 
                    pat.full_name as patient_name, 
                    d.full_name as doctor_name,
                    d.specialization_id,
                    s.name as specialization_name
                FROM prescriptions p
                LEFT JOIN patients pat ON p.patient_id = pat.id
                LEFT JOIN doctors d ON p.doctor_id = d.id
                LEFT JOIN specializations s ON d.specialization_id = s.id
                WHERE p.id = ?
            ");
            $stmt->execute([$_GET['id']]);
            $prescription = $stmt->fetch();
            
            if (!$prescription) {
                sendResponse(false, 'Prescription not found', null, 404);
            }
            
            // Get prescription items with medicine details
            $stmt = $conn->prepare("
                SELECT pi.*, m.name as medicine_name, m.generic_name, m.price, m.dosage_form
                FROM prescription_items pi
                LEFT JOIN medicines m ON pi.medicine_id = m.id
                WHERE pi.prescription_id = ?
            ");
            $stmt->execute([$_GET['id']]);
            $prescription['items'] = $stmt->fetchAll();
            
            sendResponse(true, 'Prescription retrieved successfully', $prescription);
            
        } else {
            // Get prescriptions by patient
            if (!isset($_GET['patient_id'])) {
                sendResponse(false, 'Patient ID is required', null, 400);
            }
            
            $query = "
                SELECT p.*, 
                    d.full_name as doctor_name,
                    s.name as specialization_name
                FROM prescriptions p
                LEFT JOIN doctors d ON p.doctor_id = d.id
                LEFT JOIN specializations s ON d.specialization_id = s.id
                WHERE p.patient_id = ?
            ";
            $params = [$_GET['patient_id']];
            
            // Status filter
            if (isset($_GET['status']) && !empty($_GET['status'])) {
                $query .= " AND p.status = ?";
                $params[] = $_GET['status'];
            }
            
            $query .= " ORDER BY p.prescription_date DESC";
            
            $stmt = $conn->prepare($query);
            $stmt->execute($params);
            $prescriptions = $stmt->fetchAll();
            
            // Get item count for each prescription
            foreach ($prescriptions as &$prescription) {
                $stmt = $conn->prepare("SELECT COUNT(*) as item_count FROM prescription_items WHERE prescription_id = ?");
                $stmt->execute([$prescription['id']]);
                $prescription['item_count'] = $stmt->fetch()['item_count'];
            }
            
            sendResponse(true, 'Prescriptions retrieved successfully', $prescriptions);
        }
        break;
        
    case 'POST':
        $input = getRequestBody();
        
        // Validate required fields
        $required = ['patient_id', 'doctor_id', 'prescription_date'];
        $missing = validateRequired($input, $required);
        
        if (!empty($missing)) {
            sendResponse(false, 'Missing required fields: ' . implode(', ', $missing), null, 400);
        }
        
        // Insert prescription
        $stmt = $conn->prepare("
            INSERT INTO prescriptions (patient_id, doctor_id, appointment_id, prescription_date, notes, status)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['patient_id'],
            $input['doctor_id'],
            $input['appointment_id'] ?? null,
            $input['prescription_date'],
            $input['notes'] ?? null,
            $input['status'] ?? 'pending'
        ]);
        
        $prescriptionId = $conn->lastInsertId();
        
        // Insert prescription items if provided
        if (isset($input['items']) && is_array($input['items'])) {
            $stmt = $conn->prepare("
                INSERT INTO prescription_items (prescription_id, medicine_id, quantity, dosage, frequency, duration, instructions)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            
            foreach ($input['items'] as $item) {
                $stmt->execute([
                    $prescriptionId,
                    $item['medicine_id'],
                    $item['quantity'],
                    $item['dosage'] ?? null,
                    $item['frequency'] ?? null,
                    $item['duration'] ?? null,
                    $item['instructions'] ?? null
                ]);
            }
        }
        
        // Get created prescription
        $stmt = $conn->prepare("SELECT * FROM prescriptions WHERE id = ?");
        $stmt->execute([$prescriptionId]);
        $prescription = $stmt->fetch();
        
        sendResponse(true, 'Prescription created successfully', $prescription, 201);
        break;
    
    case 'PUT':
        $input = getRequestBody();
        
        if (!isset($_GET['id'])) {
            sendResponse(false, 'Prescription ID is required', null, 400);
        }
        
        $prescriptionId = $_GET['id'];
        
        // Build update query dynamically
        $updateFields = [];
        $params = [];
        
        if (isset($input['status'])) {
            $updateFields[] = "status = ?";
            $params[] = $input['status'];
        }
        
        if (isset($input['notes'])) {
            $updateFields[] = "notes = ?";
            $params[] = $input['notes'];
        }
        
        if (empty($updateFields)) {
            sendResponse(false, 'No fields to update', null, 400);
        }
        
        $params[] = $prescriptionId;
        
        $sql = "UPDATE prescriptions SET " . implode(", ", $updateFields) . " WHERE id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->execute($params);
        
        // Get updated prescription
        $stmt = $conn->prepare("
            SELECT p.*, 
                pat.full_name as patient_name, 
                d.full_name as doctor_name,
                s.name as specialization_name
            FROM prescriptions p
            LEFT JOIN patients pat ON p.patient_id = pat.id
            LEFT JOIN doctors d ON p.doctor_id = d.id
            LEFT JOIN specializations s ON d.specialization_id = s.id
            WHERE p.id = ?
        ");
        $stmt->execute([$prescriptionId]);
        $prescription = $stmt->fetch();
        
        sendResponse(true, 'Prescription updated successfully', $prescription);
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

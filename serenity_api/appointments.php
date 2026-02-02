<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $patient_id = isset($_GET['patient_id']) ? intval($_GET['patient_id']) : null;
        $id = isset($_GET['id']) ? intval($_GET['id']) : null;
        $status = isset($_GET['status']) ? $_GET['status'] : null;

        if ($id) {
            // Get single appointment
            $sql = "SELECT a.*, 
                    d.full_name as doctor_name,
                    s.name as specialization_name,
                    p.full_name as patient_name
                    FROM appointments a
                    LEFT JOIN doctors d ON a.doctor_id = d.id
                    LEFT JOIN specializations s ON d.specialization_id = s.id
                    LEFT JOIN patients p ON a.patient_id = p.id
                    WHERE a.id = ?";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([$id]);
            $appointment = $stmt->fetch();
            
            if ($appointment) {
                echo json_encode($appointment);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Appointment not found']);
            }
        } elseif ($patient_id) {
            // Get patient appointments
            $sql = "SELECT a.*, 
                    d.full_name as doctor_name,
                    s.name as specialization_name
                    FROM appointments a
                    LEFT JOIN doctors d ON a.doctor_id = d.id
                    LEFT JOIN specializations s ON d.specialization_id = s.id
                    WHERE a.patient_id = ?";
            
            $params = [$patient_id];
            
            if ($status) {
                $sql .= " AND a.status = ?";
                $params[] = $status;
            }
            
            $sql .= " ORDER BY a.appointment_date DESC, a.created_at DESC";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute($params);
            $appointments = $stmt->fetchAll();
            
            echo json_encode($appointments);
        } else {
            // Get all appointments
            $sql = "SELECT a.*, 
                    d.full_name as doctor_name,
                    s.name as specialization_name,
                    p.full_name as patient_name
                    FROM appointments a
                    LEFT JOIN doctors d ON a.doctor_id = d.id
                    LEFT JOIN specializations s ON d.specialization_id = s.id
                    LEFT JOIN patients p ON a.patient_id = p.id
                    ORDER BY a.appointment_date DESC";
            
            $stmt = $conn->query($sql);
            $appointments = $stmt->fetchAll();
            
            echo json_encode($appointments);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        
        $required = ['patient_id', 'doctor_id', 'appointment_date', 'time_slot'];
        foreach ($required as $field) {
            if (!isset($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Missing required field: $field"]);
                exit;
            }
        }
        
        $patient_id = $data['patient_id'];
        $doctor_id = $data['doctor_id'];
        $appointment_date = $data['appointment_date'];
        $time_slot = $data['time_slot'];
        $complaint = isset($data['complaint']) ? $data['complaint'] : null;
        $reason = isset($data['reason']) ? $data['reason'] : null;
        $status = 'scheduled';
        
        $sql = "INSERT INTO appointments (patient_id, doctor_id, appointment_date, time_slot, complaint, reason, status) 
                VALUES (?, ?, ?, ?, ?, ?, ?)";
        
        try {
            $stmt = $conn->prepare($sql);
            $stmt->execute([$patient_id, $doctor_id, $appointment_date, $time_slot, $complaint, $reason, $status]);
            
            $appointment_id = $conn->lastInsertId();
            
            // Return created appointment
            $sql = "SELECT a.*, 
                    d.full_name as doctor_name,
                    s.name as specialization_name
                    FROM appointments a
                    LEFT JOIN doctors d ON a.doctor_id = d.id
                    LEFT JOIN specializations s ON d.specialization_id = s.id
                    WHERE a.id = ?";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([$appointment_id]);
            $appointment = $stmt->fetch();
            
            http_response_code(201);
            echo json_encode($appointment);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to create appointment: ' . $e->getMessage()]);
        }
        break;

    case 'PUT':
        $id = isset($_GET['id']) ? intval($_GET['id']) : null;
        
        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'Appointment ID required']);
            exit;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        $updateFields = [];
        $params = [];
        
        if (isset($data['status'])) {
            $updateFields[] = "status = ?";
            $params[] = $data['status'];
        }
        
        if (isset($data['appointment_date'])) {
            $updateFields[] = "appointment_date = ?";
            $params[] = $data['appointment_date'];
        }
        
        if (isset($data['time_slot'])) {
            $updateFields[] = "time_slot = ?";
            $params[] = $data['time_slot'];
        }
        
        if (empty($updateFields)) {
            http_response_code(400);
            echo json_encode(['error' => 'No fields to update']);
            exit;
        }
        
        $params[] = $id;
        
        $sql = "UPDATE appointments SET " . implode(", ", $updateFields) . " WHERE id = ?";
        
        try {
            $stmt = $conn->prepare($sql);
            $stmt->execute($params);
            
            // Return updated appointment
            $sql = "SELECT a.*, 
                    d.full_name as doctor_name,
                    s.name as specialization_name,
                    p.full_name as patient_name
                    FROM appointments a
                    LEFT JOIN doctors d ON a.doctor_id = d.id
                    LEFT JOIN specializations s ON d.specialization_id = s.id
                    LEFT JOIN patients p ON a.patient_id = p.id
                    WHERE a.id = ?";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([$id]);
            $appointment = $stmt->fetch();
            
            echo json_encode($appointment);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update appointment: ' . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        $id = isset($_GET['id']) ? intval($_GET['id']) : null;
        
        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'Appointment ID required']);
            exit;
        }
        
        $sql = "DELETE FROM appointments WHERE id = ?";
        $stmt = $conn->prepare($sql);
        
        if ($stmt->execute([$id])) {
            echo json_encode(['success' => true, 'message' => 'Appointment deleted']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete appointment']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}
?>

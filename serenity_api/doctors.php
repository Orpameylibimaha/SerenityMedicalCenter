<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get specializations list
        if (isset($_GET['action']) && $_GET['action'] === 'specializations') {
            $stmt = $conn->query("SELECT * FROM specializations ORDER BY name ASC");
            $specializations = $stmt->fetchAll();
            sendResponse(true, 'Specializations retrieved successfully', $specializations);
            exit;
        }

        // Get doctor schedule
        if (isset($_GET['action']) && $_GET['action'] === 'schedule' && isset($_GET['doctor_id'])) {
            $stmt = $conn->prepare("
                SELECT * FROM doctor_schedules
                WHERE doctor_id = ?
                ORDER BY FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
            ");
            $stmt->execute([$_GET['doctor_id']]);
            $schedule = $stmt->fetchAll();
            sendResponse(true, 'Schedule retrieved successfully', $schedule);
            exit;
        }

        // Check doctor availability
        if (isset($_GET['action']) && $_GET['action'] === 'check_availability') {
            if (!isset($_GET['doctor_id']) || !isset($_GET['date'])) {
                sendResponse(false, 'Missing required parameters', null, 400);
            }
            
            $doctorId = $_GET['doctor_id'];
            $date = $_GET['date'];
            $dayOfWeek = strtolower(date('l', strtotime($date)));
            
            // Check schedule
            $stmt = $conn->prepare("
                SELECT * FROM doctor_schedules
                WHERE doctor_id = ? AND day_of_week = ? AND is_available = TRUE
            ");
            $stmt->execute([$doctorId, $dayOfWeek]);
            $schedule = $stmt->fetch();
            
            if (!$schedule) {
                sendResponse(true, 'Doctor not available', ['available' => false, 'message' => 'Doctor not available on this day']);
                exit;
            }
            
            // Check appointments count
            $appointmentStmt = $conn->prepare("
                SELECT COUNT(*) as count FROM appointments
                WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'
            ");
            $appointmentStmt->execute([$doctorId, $date]);
            $appointmentCount = $appointmentStmt->fetch()['count'];
            
            $maxAppointments = 10;
            $available = $appointmentCount < $maxAppointments;
            
            sendResponse(true, 'Availability checked', [
                'available' => $available,
                'schedule' => $schedule,
                'available_slots' => $maxAppointments - $appointmentCount
            ]);
            exit;
        }

        if (isset($_GET['id'])) {
            // Get single doctor with details
            $stmt = $conn->prepare("
                SELECT d.*, s.name as specialization_name, s.description as specialization_description, s.icon as specialization_icon
                FROM doctors d
                LEFT JOIN specializations s ON d.specialization_id = s.id
                WHERE d.id = ?
            ");
            $stmt->execute([$_GET['id']]);
            $doctor = $stmt->fetch();
            
            if (!$doctor) {
                sendResponse(false, 'Doctor not found', null, 404);
            }
            
            // Get schedule
            $scheduleStmt = $conn->prepare("
                SELECT * FROM doctor_schedules
                WHERE doctor_id = ?
                ORDER BY FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
            ");
            $scheduleStmt->execute([$_GET['id']]);
            $doctor['schedule'] = $scheduleStmt->fetchAll();
            
            // Get statistics
            $statsStmt = $conn->prepare("
                SELECT COUNT(*) as total_appointments
                FROM appointments
                WHERE doctor_id = ? AND status = 'completed'
            ");
            $statsStmt->execute([$_GET['id']]);
            $doctor['stats'] = $statsStmt->fetch();
            
            // Get upcoming appointments
            $stmt = $conn->prepare("
                SELECT COUNT(*) as upcoming_count 
                FROM appointments 
                WHERE doctor_id = ? AND appointment_date >= CURDATE() AND status = 'scheduled'
            ");
            $stmt->execute([$_GET['id']]);
            $doctor['upcoming_appointments'] = $stmt->fetch()['upcoming_count'];
            
            sendResponse(true, 'Doctor retrieved successfully', $doctor);
            
        } else {
            // Get all doctors with filters
            $query = "
                SELECT d.*, s.name as specialization_name, s.icon as specialization_icon
                FROM doctors d
                LEFT JOIN specializations s ON d.specialization_id = s.id
                WHERE 1=1
            ";
            $params = [];
            
            // Specialization filter by ID
            if (isset($_GET['specialization']) && !empty($_GET['specialization'])) {
                $query .= " AND d.specialization_id = ?";
                $params[] = $_GET['specialization'];
            }
            
            // Specialization filter by name
            if (isset($_GET['specialization_name']) && !empty($_GET['specialization_name'])) {
                $query .= " AND s.name = ?";
                $params[] = $_GET['specialization_name'];
            }
            
            // Search filter
            if (isset($_GET['search']) && !empty($_GET['search'])) {
                $query .= " AND d.full_name LIKE ?";
                $params[] = '%' . $_GET['search'] . '%';
            }
            
            // Status filter
            if (isset($_GET['status']) && !empty($_GET['status'])) {
                $query .= " AND d.status = ?";
                $params[] = $_GET['status'];
            }
            
            // Available only filter
            if (isset($_GET['available']) && $_GET['available'] === 'true') {
                $query .= " AND d.status = 'available'";
            }
            
            $query .= " ORDER BY d.rating DESC, d.full_name ASC";
            
            $stmt = $conn->prepare($query);
            $stmt->execute($params);
            $doctors = $stmt->fetchAll();
            
            sendResponse(true, 'Doctors retrieved successfully', $doctors);
        }
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

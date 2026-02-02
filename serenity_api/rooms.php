<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get room categories list
        if (isset($_GET['action']) && $_GET['action'] === 'categories') {
            $stmt = $conn->query("SELECT * FROM room_categories ORDER BY price_per_day DESC");
            $categories = $stmt->fetchAll();
            sendResponse(true, 'Categories retrieved successfully', $categories);
            exit;
        }

        // Get room statistics
        if (isset($_GET['action']) && $_GET['action'] === 'statistics') {
            $statsQuery = "
                SELECT 
                    rc.name as category,
                    COUNT(r.id) as total_rooms,
                    SUM(CASE WHEN r.status = 'available' THEN 1 ELSE 0 END) as available,
                    SUM(CASE WHEN r.status = 'occupied' THEN 1 ELSE 0 END) as occupied,
                    SUM(CASE WHEN r.status = 'maintenance' THEN 1 ELSE 0 END) as maintenance
                FROM rooms r
                LEFT JOIN room_categories rc ON r.category_id = rc.id
                GROUP BY rc.name
            ";
            $stmt = $conn->query($statsQuery);
            $stats = $stmt->fetchAll();
            sendResponse(true, 'Statistics retrieved successfully', $stats);
            exit;
        }

        if (isset($_GET['id'])) {
            // Get single room with details
            $stmt = $conn->prepare("
                SELECT r.*, rc.name as category_name, rc.description as category_description, rc.facilities as category_facilities
                FROM rooms r
                LEFT JOIN room_categories rc ON r.category_id = rc.id
                WHERE r.id = ?
            ");
            $stmt->execute([$_GET['id']]);
            $room = $stmt->fetch();
            
            if (!$room) {
                sendResponse(false, 'Room not found', null, 404);
            }
            
            // Get current admission if occupied
            if ($room['status'] === 'occupied') {
                $admissionStmt = $conn->prepare("
                    SELECT a.*, p.full_name as patient_name, d.full_name as doctor_name
                    FROM admissions a
                    LEFT JOIN patients p ON a.patient_id = p.id
                    LEFT JOIN doctors d ON a.doctor_id = d.id
                    WHERE a.room_id = ? AND a.status = 'active'
                    ORDER BY a.admission_date DESC
                    LIMIT 1
                ");
                $admissionStmt->execute([$_GET['id']]);
                $room['current_admission'] = $admissionStmt->fetch();
            }
            
            sendResponse(true, 'Room retrieved successfully', $room);
            
        } else {
            // Get all rooms with filters
            $query = "
                SELECT r.*, rc.name as category_name, rc.price_per_day as category_price
                FROM rooms r
                LEFT JOIN room_categories rc ON r.category_id = rc.id
                WHERE 1=1
            ";
            $params = [];
            
            // Category filter by ID
            if (isset($_GET['category']) && !empty($_GET['category'])) {
                $query .= " AND r.category_id = ?";
                $params[] = $_GET['category'];
            }
            
            // Category filter by name
            if (isset($_GET['category_name']) && !empty($_GET['category_name'])) {
                $query .= " AND rc.name = ?";
                $params[] = $_GET['category_name'];
            }
            
            // Status filter
            if (isset($_GET['status']) && !empty($_GET['status'])) {
                $query .= " AND r.status = ?";
                $params[] = $_GET['status'];
            }
            
            // Available only filter
            if (isset($_GET['available']) && $_GET['available'] === 'true') {
                $query .= " AND r.status = 'available'";
            }
            
            // Floor filter
            if (isset($_GET['floor']) && !empty($_GET['floor'])) {
                $query .= " AND r.floor = ?";
                $params[] = $_GET['floor'];
            }
            
            $query .= " ORDER BY r.floor DESC, r.room_number";
            
            $stmt = $conn->prepare($query);
            $stmt->execute($params);
            $rooms = $stmt->fetchAll();
            
            sendResponse(true, 'Rooms retrieved successfully', $rooms);
        }
        break;

    case 'POST':
        // Book a room (create admission)
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['room_id']) || !isset($input['patient_id']) || !isset($input['admission_date'])) {
            sendResponse(false, 'Missing required fields', null, 400);
        }
        
        // Check if room is available
        $roomStmt = $conn->prepare("SELECT status FROM rooms WHERE id = ?");
        $roomStmt->execute([$input['room_id']]);
        $room = $roomStmt->fetch();
        
        if (!$room || $room['status'] !== 'available') {
            sendResponse(false, 'Room is not available', null, 400);
        }
        
        // Create admission
        $stmt = $conn->prepare("
            INSERT INTO admissions (patient_id, room_id, doctor_id, admission_date, reason, notes, status)
            VALUES (?, ?, ?, ?, ?, ?, 'active')
        ");
        $stmt->execute([
            $input['patient_id'],
            $input['room_id'],
            $input['doctor_id'] ?? null,
            $input['admission_date'],
            $input['reason'] ?? null,
            $input['notes'] ?? null
        ]);
        
        $admissionId = $conn->lastInsertId();
        
        // Update room status to occupied
        $updateStmt = $conn->prepare("UPDATE rooms SET status = 'occupied' WHERE id = ?");
        $updateStmt->execute([$input['room_id']]);
        
        sendResponse(true, 'Room booked successfully', ['id' => $admissionId], 201);
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $patient_id = isset($_GET['patient_id']) ? intval($_GET['patient_id']) : null;
        
        if ($patient_id) {
            $sql = "SELECT mp.*, 
                    m.name as medicine_name,
                    m.generic_name,
                    m.category
                    FROM medication_purchases mp
                    LEFT JOIN medicines m ON mp.medicine_id = m.id
                    WHERE mp.patient_id = ?
                    ORDER BY mp.purchase_date DESC";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([$patient_id]);
            $purchases = $stmt->fetchAll();
            
            echo json_encode($purchases);
        } else {
            http_response_code(400);
            echo json_encode(['error' => 'patient_id required']);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        
        $required = ['patient_id', 'medicine_id', 'quantity', 'unit_price', 'total_price'];
        foreach ($required as $field) {
            if (!isset($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Missing required field: $field"]);
                exit;
            }
        }
        
        $patient_id = $data['patient_id'];
        $medicine_id = $data['medicine_id'];
        $quantity = $data['quantity'];
        $unit_price = $data['unit_price'];
        $total_price = $data['total_price'];
        $notes = isset($data['notes']) ? $data['notes'] : null;
        $status = 'completed';
        
        try {
            // Insert purchase
            $sql = "INSERT INTO medication_purchases (patient_id, medicine_id, quantity, unit_price, total_price, status, notes) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([$patient_id, $medicine_id, $quantity, $unit_price, $total_price, $status, $notes]);
            
            $purchase_id = $conn->lastInsertId();
            
            // Optional: Update medicine stock
            $sql = "UPDATE medicines SET stock = stock - ? WHERE id = ? AND stock >= ?";
            $stmt = $conn->prepare($sql);
            $stmt->execute([$quantity, $medicine_id, $quantity]);
            
            // Return created purchase
            $sql = "SELECT mp.*, 
                    m.name as medicine_name,
                    m.generic_name,
                    m.category
                    FROM medication_purchases mp
                    LEFT JOIN medicines m ON mp.medicine_id = m.id
                    WHERE mp.id = ?";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([$purchase_id]);
            $purchase = $stmt->fetch();
            
            http_response_code(201);
            echo json_encode($purchase);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to create purchase: ' . $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}
?>

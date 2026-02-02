<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single medicine
            $stmt = $conn->prepare("SELECT * FROM medicines WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $medicine = $stmt->fetch();
            
            if (!$medicine) {
                sendResponse(false, 'Medicine not found', null, 404);
            }
            
            sendResponse(true, 'Medicine retrieved successfully', $medicine);
            
        } else {
            // Get all medicines with filters
            $query = "SELECT * FROM medicines WHERE 1=1";
            $params = [];
            
            // Search filter
            if (isset($_GET['search']) && !empty($_GET['search'])) {
                $query .= " AND (name LIKE ? OR generic_name LIKE ?)";
                $searchTerm = '%' . $_GET['search'] . '%';
                $params[] = $searchTerm;
                $params[] = $searchTerm;
            }
            
            // Category filter
            if (isset($_GET['category']) && !empty($_GET['category'])) {
                $query .= " AND category = ?";
                $params[] = $_GET['category'];
            }
            
            // In stock filter
            if (isset($_GET['in_stock']) && $_GET['in_stock'] === 'true') {
                $query .= " AND stock > 0";
            }
            
            $query .= " ORDER BY name";
            
            $stmt = $conn->prepare($query);
            $stmt->execute($params);
            $medicines = $stmt->fetchAll();
            
            sendResponse(true, 'Medicines retrieved successfully', $medicines);
        }
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

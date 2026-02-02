<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get medication categories list
        if (isset($_GET['action']) && $_GET['action'] === 'categories') {
            $stmt = $conn->query("SELECT DISTINCT category FROM medicines WHERE category IS NOT NULL ORDER BY category ASC");
            $categories = $stmt->fetchAll(PDO::FETCH_COLUMN);
            sendResponse(true, 'Categories retrieved successfully', $categories);
            exit;
        }

        if (isset($_GET['id'])) {
            // Get single medication with details
            $stmt = $conn->prepare("SELECT * FROM medicines WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $medication = $stmt->fetch();
            
            if (!$medication) {
                sendResponse(false, 'Medication not found', null, 404);
            }
            
            sendResponse(true, 'Medication retrieved successfully', $medication);
            
        } else {
            // Get all medications with filters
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
            
            // Low stock filter
            if (isset($_GET['low_stock']) && $_GET['low_stock'] === 'true') {
                $query .= " AND stock > 0 AND stock < 50";
            }
            
            $query .= " ORDER BY name ASC";
            
            $stmt = $conn->prepare($query);
            $stmt->execute($params);
            $medications = $stmt->fetchAll();
            
            sendResponse(true, 'Medications retrieved successfully', $medications);
        }
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

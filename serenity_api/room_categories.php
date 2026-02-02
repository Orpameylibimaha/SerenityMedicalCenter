<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Simple endpoint to list all room categories
        $stmt = $conn->prepare("SELECT * FROM room_categories ORDER BY price_per_day DESC");
        $stmt->execute();
        $categories = $stmt->fetchAll();
        
        // Add room count for each category
        foreach ($categories as &$category) {
            $stmt = $conn->prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available FROM rooms WHERE category_id = ?");
            $stmt->execute([$category['id']]);
            $counts = $stmt->fetch();
            $category['total_rooms'] = $counts['total'];
            $category['available_rooms'] = $counts['available'];
        }
        
        sendResponse(true, 'Room categories retrieved successfully', $categories);
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

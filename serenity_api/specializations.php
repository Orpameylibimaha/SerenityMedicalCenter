<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Simple endpoint to list all specializations
        $stmt = $conn->prepare("SELECT * FROM specializations ORDER BY name");
        $stmt->execute();
        $specializations = $stmt->fetchAll();
        
        sendResponse(true, 'Specializations retrieved successfully', $specializations);
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

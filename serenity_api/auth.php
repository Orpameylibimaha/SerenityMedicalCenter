<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'POST':
        $input = getRequestBody();
        
        if (!isset($input['action'])) {
            sendResponse(false, 'Action not specified', null, 400);
        }
        
        $action = $input['action'];
        
        if ($action === 'register') {
            // Validate required fields
            $required = ['username', 'email', 'password', 'full_name', 'phone'];
            $missing = validateRequired($input, $required);
            
            if (!empty($missing)) {
                sendResponse(false, 'Missing required fields: ' . implode(', ', $missing), null, 400);
            }
            
            // Validate email format
            if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
                sendResponse(false, 'Invalid email format', null, 400);
            }
            
            // Check if username or email already exists
            $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
            $stmt->execute([$input['username'], $input['email']]);
            
            if ($stmt->fetch()) {
                sendResponse(false, 'Username or email already exists', null, 409);
            }
            
            // Hash password
            $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
            
            // Insert new user
            $stmt = $conn->prepare("
                INSERT INTO users (username, email, password, full_name, phone, address, date_of_birth, role) 
                VALUES (?, ?, ?, ?, ?, ?, ?, 'admin')
            ");
            
            $stmt->execute([
                $input['username'],
                $input['email'],
                $hashedPassword,
                $input['full_name'],
                $input['phone'],
                $input['address'] ?? null,
                $input['date_of_birth'] ?? null
            ]);
            
            $userId = $conn->lastInsertId();
            
            // Get user data
            $stmt = $conn->prepare("SELECT id, username, email, full_name, phone, address, role FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            
            sendResponse(true, 'Registration successful', [
                'user' => $user,
                'token' => base64_encode($user['id'] . ':' . time()) // Simple token simulation
            ], 201);
            
        } elseif ($action === 'login') {
            // Validate required fields
            $required = ['username', 'password'];
            $missing = validateRequired($input, $required);
            
            if (!empty($missing)) {
                sendResponse(false, 'Missing required fields: ' . implode(', ', $missing), null, 400);
            }
            
            // Get user by username or email
            $stmt = $conn->prepare("SELECT * FROM users WHERE username = ? OR email = ?");
            $stmt->execute([$input['username'], $input['username']]);
            $user = $stmt->fetch();
            
            if (!$user || !password_verify($input['password'], $user['password'])) {
                sendResponse(false, 'Invalid credentials', null, 401);
            }
            
            // Remove password from response
            unset($user['password']);
            
            sendResponse(true, 'Login successful', [
                'user' => $user,
                'token' => base64_encode($user['id'] . ':' . time()) // Simple token simulation
            ]);
            
        } elseif ($action === 'logout') {
            sendResponse(true, 'Logout successful');
            
        } else {
            sendResponse(false, 'Invalid action', null, 400);
        }
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get user profile
        if (!isset($_GET['user_id'])) {
            sendResponse(false, 'User ID is required', null, 400);
        }
        
        $stmt = $conn->prepare("
            SELECT id, username, email, full_name, phone, address, date_of_birth, profile_photo, role, created_at
            FROM users 
            WHERE id = ?
        ");
        $stmt->execute([$_GET['user_id']]);
        $user = $stmt->fetch();
        
        if (!$user) {
            sendResponse(false, 'User not found', null, 404);
        }
        
        // If user is a patient, get patient details
        if ($user['role'] === 'patient') {
            $stmt = $conn->prepare("SELECT * FROM patients WHERE user_id = ?");
            $stmt->execute([$_GET['user_id']]);
            $user['patient_details'] = $stmt->fetch();
        }
        
        sendResponse(true, 'Profile retrieved successfully', $user);
        break;
        
    case 'PUT':
        $input = getRequestBody();
        
        if (!isset($input['user_id'])) {
            sendResponse(false, 'User ID is required', null, 400);
        }
        
        // Check if updating password
        if (isset($input['action']) && $input['action'] === 'change_password') {
            // Validate required fields
            $required = ['current_password', 'new_password'];
            $missing = validateRequired($input, $required);
            
            if (!empty($missing)) {
                sendResponse(false, 'Missing required fields: ' . implode(', ', $missing), null, 400);
            }
            
            // Get current password
            $stmt = $conn->prepare("SELECT password FROM users WHERE id = ?");
            $stmt->execute([$input['user_id']]);
            $user = $stmt->fetch();
            
            if (!$user || !password_verify($input['current_password'], $user['password'])) {
                sendResponse(false, 'Current password is incorrect', null, 401);
            }
            
            // Update password
            $hashedPassword = password_hash($input['new_password'], PASSWORD_DEFAULT);
            $stmt = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");
            $stmt->execute([$hashedPassword, $input['user_id']]);
            
            sendResponse(true, 'Password changed successfully');
            
        } else {
            // Update profile
            $stmt = $conn->prepare("
                UPDATE users SET 
                    full_name = COALESCE(?, full_name),
                    phone = COALESCE(?, phone),
                    address = COALESCE(?, address),
                    date_of_birth = COALESCE(?, date_of_birth),
                    profile_photo = COALESCE(?, profile_photo)
                WHERE id = ?
            ");
            
            $stmt->execute([
                $input['full_name'] ?? null,
                $input['phone'] ?? null,
                $input['address'] ?? null,
                $input['date_of_birth'] ?? null,
                $input['profile_photo'] ?? null,
                $input['user_id']
            ]);
            
            // Get updated profile
            $stmt = $conn->prepare("
                SELECT id, username, email, full_name, phone, address, date_of_birth, profile_photo, role
                FROM users 
                WHERE id = ?
            ");
            $stmt->execute([$input['user_id']]);
            $user = $stmt->fetch();
            
            sendResponse(true, 'Profile updated successfully', $user);
        }
        break;
        
    default:
        sendResponse(false, 'Method not allowed', null, 405);
}
?>

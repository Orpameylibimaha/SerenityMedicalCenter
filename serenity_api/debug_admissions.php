<?php
require_once 'config.php';

$patientId = 2; // Default ID used in app
if (isset($_GET['id'])) $patientId = $_GET['id'];

echo "<h1>Debug Admissions for Patient ID: $patientId</h1>";

try {
    $query = "
        SELECT a.*, 
            r.room_number,
            r.category_id,
            rc.name as room_category,
            rc.price_per_day
        FROM admissions a
        LEFT JOIN rooms r ON a.room_id = r.id
        LEFT JOIN room_categories rc ON r.category_id = rc.id
        WHERE a.patient_id = ?
    ";
    
    $stmt = $conn->prepare($query);
    $stmt->execute([$patientId]);
    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($results) > 0) {
        echo "<table border='1' cellpadding='5'>";
        echo "<tr><th>ID</th><th>Date</th><th>Status</th><th>Total Cost (DB)</th><th>Room ID</th><th>Category ID</th><th>Price Per Day</th></tr>";
        foreach ($results as $row) {
            echo "<tr>";
            echo "<td>{$row['id']}</td>";
            echo "<td>{$row['admission_date']}</td>";
            echo "<td>{$row['status']}</td>";
            echo "<td>{$row['total_cost']}</td>";
            echo "<td>{$row['room_id']}</td>";
            echo "<td>{$row['category_id']}</td>";
            echo "<td>{$row['price_per_day']}</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "No admissions found.";
    }

} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>

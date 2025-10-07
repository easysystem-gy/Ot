<?php
/**
 * OT Task Manager API
 * Modern PHP 8.2 RESTful API
 */

declare(strict_types=1);

// Enable error reporting for development
error_reporting(E_ALL);
ini_set('display_errors', '1');

// Set content type
header('Content-Type: application/json');

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Autoload classes
require_once 'config/database.php';
require_once 'models/Task.php';
require_once 'controllers/TaskController.php';

try {
    // Parse request
    $method = $_SERVER['REQUEST_METHOD'];
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $path = str_replace('/api', '', $path);
    $path = trim($path, '/');
    
    // Parse path segments
    $segments = $path ? explode('/', $path) : [];
    $resource = $segments[0] ?? '';
    $id = $segments[1] ?? null;
    $action = $segments[2] ?? null;
    
    // Initialize controller
    $taskController = new TaskController();
    
    // Route requests
    $response = match(true) {
        // Health check
        $path === 'health' && $method === 'GET' => [
            'status' => 'ok',
            'timestamp' => date('c'),
            'version' => '1.0.0'
        ],
        
        // API info
        $path === 'info' && $method === 'GET' => [
            'name' => 'OT API',
            'version' => '1.0.0',
            'description' => 'Modern PHP API for task management',
            'endpoints' => [
                'GET /tasks' => 'Get all tasks',
                'GET /tasks/{id}' => 'Get specific task',
                'POST /tasks' => 'Create new task',
                'PUT /tasks/{id}' => 'Update task',
                'DELETE /tasks/{id}' => 'Delete task',
                'GET /stats' => 'Get statistics'
            ]
        ],
        
        // Tasks endpoints
        $resource === 'tasks' && $method === 'GET' && !$id => $taskController->getAllTasks(),
        $resource === 'tasks' && $method === 'GET' && $id => $taskController->getTask((int)$id),
        $resource === 'tasks' && $method === 'POST' => $taskController->createTask(),
        $resource === 'tasks' && $method === 'PUT' && $id => $taskController->updateTask((int)$id),
        $resource === 'tasks' && $method === 'DELETE' && $id => $taskController->deleteTask((int)$id),
        
        // Search endpoint
        $resource === 'tasks' && $action === 'search' && $method === 'GET' => $taskController->searchTasks(),
        
        // Statistics endpoint
        $resource === 'stats' && $method === 'GET' => $taskController->getStats(),
        
        // Default - not found
        default => throw new Exception('Endpoint not found', 404)
    };
    
    // Send response
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $response,
        'timestamp' => date('c')
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    // Error response
    $statusCode = $e->getCode() ?: 500;
    http_response_code($statusCode);
    
    echo json_encode([
        'success' => false,
        'error' => [
            'message' => $e->getMessage(),
            'code' => $statusCode
        ],
        'timestamp' => date('c')
    ], JSON_PRETTY_PRINT);
}

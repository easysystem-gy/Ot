<?php
/**
 * TaskController - Handles HTTP requests for tasks
 */

declare(strict_types=1);

class TaskController
{
    private Database $db;

    public function __construct()
    {
        $this->db = new Database();
    }

    /**
     * Get all tasks with optional filtering
     */
    public function getAllTasks(): array
    {
        $sql = "SELECT * FROM tasks";
        $params = [];
        $conditions = [];

        // Handle query parameters
        if (isset($_GET['status'])) {
            $conditions[] = "status = ?";
            $params[] = $_GET['status'];
        }

        if (isset($_GET['priority'])) {
            $conditions[] = "priority = ?";
            $params[] = $_GET['priority'];
        }

        if (!empty($conditions)) {
            $sql .= " WHERE " . implode(" AND ", $conditions);
        }

        $sql .= " ORDER BY created_at DESC";

        $stmt = $this->db->execute($sql, $params);
        return $stmt->fetchAll();
    }

    /**
     * Get a specific task by ID
     */
    public function getTask(int $id): array
    {
        $stmt = $this->db->execute("SELECT * FROM tasks WHERE id = ?", [$id]);
        $task = $stmt->fetch();

        if (!$task) {
            throw new Exception("Task not found", 404);
        }

        return $task;
    }

    /**
     * Create a new task
     */
    public function createTask(): array
    {
        $input = $this->getJsonInput();
        $data = Task::sanitize($input);

        // Validate input
        $errors = Task::validate($data);
        if (!empty($errors)) {
            throw new Exception("Validation failed: " . json_encode($errors), 400);
        }

        // Insert task
        $sql = "INSERT INTO tasks (title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?)";
        $this->db->execute($sql, [
            $data['title'],
            $data['description'],
            $data['priority'],
            $data['status'],
            $data['due_date']
        ]);

        $id = (int)$this->db->lastInsertId();
        return $this->getTask($id);
    }

    /**
     * Update an existing task
     */
    public function updateTask(int $id): array
    {
        // Check if task exists
        $this->getTask($id);

        $input = $this->getJsonInput();
        $data = Task::sanitize($input);

        // Validate input
        $errors = Task::validate($data);
        if (!empty($errors)) {
            throw new Exception("Validation failed: " . json_encode($errors), 400);
        }

        // Update task
        $sql = "UPDATE tasks SET title = ?, description = ?, priority = ?, status = ?, due_date = ? WHERE id = ?";
        $this->db->execute($sql, [
            $data['title'],
            $data['description'],
            $data['priority'],
            $data['status'],
            $data['due_date'],
            $id
        ]);

        return $this->getTask($id);
    }

    /**
     * Delete a task
     */
    public function deleteTask(int $id): array
    {
        // Check if task exists
        $task = $this->getTask($id);

        // Delete task
        $this->db->execute("DELETE FROM tasks WHERE id = ?", [$id]);

        return ['message' => 'Task deleted successfully', 'id' => $id];
    }

    /**
     * Search tasks
     */
    public function searchTasks(): array
    {
        $query = $_GET['q'] ?? '';
        
        if (empty($query)) {
            return $this->getAllTasks();
        }

        $sql = "SELECT * FROM tasks WHERE title LIKE ? OR description LIKE ? ORDER BY created_at DESC";
        $searchTerm = '%' . $query . '%';
        $stmt = $this->db->execute($sql, [$searchTerm, $searchTerm]);
        
        return $stmt->fetchAll();
    }

    /**
     * Get task statistics
     */
    public function getStats(): array
    {
        $stats = [];

        // Total tasks
        $stmt = $this->db->execute("SELECT COUNT(*) as count FROM tasks");
        $stats['total'] = (int)$stmt->fetch()['count'];

        // Tasks by status
        $stmt = $this->db->execute("SELECT status, COUNT(*) as count FROM tasks GROUP BY status");
        $statusCounts = $stmt->fetchAll();
        
        $stats['by_status'] = [
            'pending' => 0,
            'completed' => 0
        ];
        
        foreach ($statusCounts as $row) {
            $stats['by_status'][$row['status']] = (int)$row['count'];
        }

        // Tasks by priority
        $stmt = $this->db->execute("SELECT priority, COUNT(*) as count FROM tasks GROUP BY priority");
        $priorityCounts = $stmt->fetchAll();
        
        $stats['by_priority'] = [
            'low' => 0,
            'medium' => 0,
            'high' => 0,
            'urgent' => 0
        ];
        
        foreach ($priorityCounts as $row) {
            $stats['by_priority'][$row['priority']] = (int)$row['count'];
        }

        // Overdue tasks
        $stmt = $this->db->execute(
            "SELECT COUNT(*) as count FROM tasks WHERE status = 'pending' AND due_date < date('now')"
        );
        $stats['overdue'] = (int)$stmt->fetch()['count'];

        // Completion rate
        $stats['completion_rate'] = $stats['total'] > 0 
            ? round(($stats['by_status']['completed'] / $stats['total']) * 100, 2)
            : 0;

        // Recent activity (last 7 days)
        $stmt = $this->db->execute(
            "SELECT DATE(created_at) as date, COUNT(*) as count 
             FROM tasks 
             WHERE created_at >= date('now', '-7 days') 
             GROUP BY DATE(created_at) 
             ORDER BY date DESC"
        );
        $stats['recent_activity'] = $stmt->fetchAll();

        return $stats;
    }

    /**
     * Get JSON input from request body
     */
    private function getJsonInput(): array
    {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception("Invalid JSON input", 400);
        }

        return $data ?? [];
    }
}

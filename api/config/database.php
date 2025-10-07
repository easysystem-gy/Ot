<?php
/**
 * Database configuration and connection class
 * Uses SQLite for simplicity and portability
 */

declare(strict_types=1);

class Database
{
    private readonly string $dbPath;
    private ?PDO $connection = null;

    public function __construct()
    {
        // Use SQLite database in the database directory
        $this->dbPath = dirname(__DIR__, 2) . '/database/ot.sqlite';
        
        // Ensure database directory exists
        $dbDir = dirname($this->dbPath);
        if (!is_dir($dbDir)) {
            mkdir($dbDir, 0755, true);
        }
    }

    /**
     * Get database connection
     */
    public function getConnection(): PDO
    {
        if ($this->connection === null) {
            try {
                $this->connection = new PDO(
                    "sqlite:{$this->dbPath}",
                    null,
                    null,
                    [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                        PDO::ATTR_EMULATE_PREPARES => false,
                    ]
                );
                
                // Enable foreign key constraints
                $this->connection->exec('PRAGMA foreign_keys = ON');
                
                // Create tables if they don't exist
                $this->createTables();
                
            } catch (PDOException $e) {
                throw new Exception("Database connection failed: " . $e->getMessage(), 500);
            }
        }
        
        return $this->connection;
    }

    /**
     * Create database tables
     */
    private function createTables(): void
    {
        $sql = "
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title VARCHAR(100) NOT NULL,
                description TEXT,
                priority VARCHAR(10) NOT NULL DEFAULT 'medium',
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                due_date DATE,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                
                CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
                CHECK (status IN ('pending', 'completed'))
            );
            
            CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
            CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
            CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
            CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
            
            -- Trigger to update updated_at timestamp
            CREATE TRIGGER IF NOT EXISTS update_tasks_updated_at 
                AFTER UPDATE ON tasks
                FOR EACH ROW
            BEGIN
                UPDATE tasks SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
            END;
        ";
        
        $this->connection->exec($sql);
        
        // Insert sample data if table is empty
        $this->insertSampleData();
    }

    /**
     * Insert sample data for demonstration
     */
    private function insertSampleData(): void
    {
        // Check if table has any data
        $stmt = $this->connection->query("SELECT COUNT(*) as count FROM tasks");
        $result = $stmt->fetch();
        
        if ($result['count'] > 0) {
            return; // Data already exists
        }
        
        $sampleTasks = [
            [
                'title' => 'Welcome to OT!',
                'description' => 'This is your first task. Explore the features and start managing your tasks efficiently.',
                'priority' => 'medium',
                'status' => 'pending',
                'due_date' => date('Y-m-d', strtotime('+7 days'))
            ],
            [
                'title' => 'Set up your workspace',
                'description' => 'Customize your dashboard and explore all the available features.',
                'priority' => 'high',
                'status' => 'pending',
                'due_date' => date('Y-m-d', strtotime('+3 days'))
            ],
            [
                'title' => 'Review project requirements',
                'description' => 'Go through the project documentation and understand the scope.',
                'priority' => 'urgent',
                'status' => 'pending',
                'due_date' => date('Y-m-d', strtotime('+1 day'))
            ],
            [
                'title' => 'Team meeting preparation',
                'description' => 'Prepare agenda and materials for the upcoming team meeting.',
                'priority' => 'medium',
                'status' => 'completed',
                'due_date' => date('Y-m-d', strtotime('-1 day'))
            ],
            [
                'title' => 'Code review',
                'description' => 'Review the latest pull requests and provide feedback.',
                'priority' => 'high',
                'status' => 'pending',
                'due_date' => date('Y-m-d', strtotime('+2 days'))
            ]
        ];
        
        $sql = "INSERT INTO tasks (title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?)";
        $stmt = $this->connection->prepare($sql);
        
        foreach ($sampleTasks as $task) {
            $stmt->execute([
                $task['title'],
                $task['description'],
                $task['priority'],
                $task['status'],
                $task['due_date']
            ]);
        }
    }

    /**
     * Execute a prepared statement
     */
    public function execute(string $sql, array $params = []): PDOStatement
    {
        $stmt = $this->getConnection()->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }

    /**
     * Get the last inserted ID
     */
    public function lastInsertId(): string
    {
        return $this->getConnection()->lastInsertId();
    }

    /**
     * Begin transaction
     */
    public function beginTransaction(): bool
    {
        return $this->getConnection()->beginTransaction();
    }

    /**
     * Commit transaction
     */
    public function commit(): bool
    {
        return $this->getConnection()->commit();
    }

    /**
     * Rollback transaction
     */
    public function rollback(): bool
    {
        return $this->getConnection()->rollback();
    }
}

<?php
/**
 * Task Model - Data model with validation
 */

declare(strict_types=1);

enum Priority: string
{
    case LOW = 'low';
    case MEDIUM = 'medium';
    case HIGH = 'high';
    case URGENT = 'urgent';
}

enum Status: string
{
    case PENDING = 'pending';
    case COMPLETED = 'completed';
}

readonly class Task
{
    public function __construct(
        public ?int $id,
        public string $title,
        public ?string $description,
        public Priority $priority,
        public Status $status,
        public ?string $due_date,
        public ?string $created_at,
        public ?string $updated_at
    ) {}

    /**
     * Create Task from array data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            id: $data['id'] ?? null,
            title: $data['title'],
            description: $data['description'] ?? null,
            priority: Priority::from($data['priority'] ?? 'medium'),
            status: Status::from($data['status'] ?? 'pending'),
            due_date: $data['due_date'] ?? null,
            created_at: $data['created_at'] ?? null,
            updated_at: $data['updated_at'] ?? null
        );
    }

    /**
     * Convert Task to array
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'priority' => $this->priority->value,
            'status' => $this->status->value,
            'due_date' => $this->due_date,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at
        ];
    }

    /**
     * Validate task data
     */
    public static function validate(array $data): array
    {
        $errors = [];

        // Title validation
        if (empty($data['title'])) {
            $errors['title'] = 'Title is required';
        } elseif (strlen($data['title']) > 100) {
            $errors['title'] = 'Title must be 100 characters or less';
        }

        // Description validation
        if (isset($data['description']) && strlen($data['description']) > 500) {
            $errors['description'] = 'Description must be 500 characters or less';
        }

        // Priority validation
        if (isset($data['priority'])) {
            $validPriorities = ['low', 'medium', 'high', 'urgent'];
            if (!in_array($data['priority'], $validPriorities)) {
                $errors['priority'] = 'Priority must be one of: ' . implode(', ', $validPriorities);
            }
        }

        // Status validation
        if (isset($data['status'])) {
            $validStatuses = ['pending', 'completed'];
            if (!in_array($data['status'], $validStatuses)) {
                $errors['status'] = 'Status must be one of: ' . implode(', ', $validStatuses);
            }
        }

        // Due date validation
        if (isset($data['due_date']) && !empty($data['due_date'])) {
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $data['due_date'])) {
                $errors['due_date'] = 'Due date must be in YYYY-MM-DD format';
            } elseif (!strtotime($data['due_date'])) {
                $errors['due_date'] = 'Due date must be a valid date';
            }
        }

        return $errors;
    }

    /**
     * Sanitize input data
     */
    public static function sanitize(array $data): array
    {
        return [
            'title' => trim($data['title'] ?? ''),
            'description' => isset($data['description']) ? trim($data['description']) : null,
            'priority' => $data['priority'] ?? 'medium',
            'status' => $data['status'] ?? 'pending',
            'due_date' => !empty($data['due_date']) ? $data['due_date'] : null
        ];
    }
}

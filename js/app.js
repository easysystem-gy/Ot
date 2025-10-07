/**
 * OT Task Manager - Main Application
 * Modern JavaScript ES6+ Single Page Application
 */

import { TaskManager } from './components/TaskManager.js';
import { Modal } from './components/Modal.js';
import { Toast } from './components/Toast.js';
import { Analytics } from './components/Analytics.js';
import { API } from './utils/api.js';

class App {
    constructor() {
        this.currentView = 'dashboard';
        this.taskManager = new TaskManager();
        this.modal = new Modal();
        this.toast = new Toast();
        this.analytics = new Analytics();
        this.api = new API();
        
        this.init();
    }

    async init() {
        try {
            // Show loading
            this.showLoading();
            
            // Initialize components
            await this.initializeComponents();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Load initial data
            await this.loadInitialData();
            
            // Hide loading
            this.hideLoading();
            
            // Show success message
            this.toast.show('Welcome to OT!', 'Application loaded successfully', 'success');
            
        } catch (error) {
            console.error('App initialization failed:', error);
            this.hideLoading();
            this.toast.show('Error', 'Failed to initialize application', 'error');
            
            // Fallback to offline mode
            await this.initializeOfflineMode();
        }
    }

    async initializeComponents() {
        // Initialize task manager
        await this.taskManager.init();
        
        // Check API status
        await this.checkApiStatus();
    }

    async checkApiStatus() {
        try {
            const status = await this.api.getStatus();
            const statusElement = document.getElementById('api-status');
            
            if (status && status.name) {
                statusElement.textContent = `${status.name} - Online`;
                statusElement.className = 'api-status online';
            } else {
                throw new Error('API not responding');
            }
        } catch (error) {
            const statusElement = document.getElementById('api-status');
            statusElement.textContent = 'OT API - Offline';
            statusElement.className = 'api-status offline';
        }
    }

    async loadInitialData() {
        try {
            // Load tasks
            await this.taskManager.loadTasks();
            
            // Update UI
            this.updateStats();
            this.renderTasks();
            
        } catch (error) {
            console.error('Failed to load initial data:', error);
            // Continue with offline mode
        }
    }

    async createSampleData() {
        const sampleTasks = [
            {
                title: 'Welcome to OT!',
                description: 'This is your first task. Click the edit button to modify it or mark it as complete.',
                priority: 'medium',
                status: 'pending',
                due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
            },
            {
                title: 'Explore the features',
                description: 'Try creating, editing, and completing tasks. Use the search and filter options.',
                priority: 'low',
                status: 'pending',
                due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
            },
            {
                title: 'Check out Analytics',
                description: 'Click on the Analytics tab to see your productivity insights.',
                priority: 'low',
                status: 'pending',
                due_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
            }
        ];

        for (const task of sampleTasks) {
            await this.taskManager.createTask(task);
        }
    }

    async initializeOfflineMode() {
        console.log('Initializing offline mode...');
        
        // Create sample data for offline mode
        this.tasks = [
            {
                id: 1,
                title: 'Welcome to OT!',
                description: 'This is your first task. The app is running in offline mode.',
                priority: 'medium',
                status: 'pending',
                due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                created_at: new Date().toISOString()
            },
            {
                id: 2,
                title: 'Offline Mode Active',
                description: 'Your data is stored locally. Start the PHP server to enable full functionality.',
                priority: 'high',
                status: 'pending',
                due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                created_at: new Date().toISOString()
            }
        ];

        // Initialize task manager with offline data
        this.taskManager.tasks = this.tasks;
        this.updateStats();
        this.renderTasks();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.dataset.view);
            });
        });

        // Add task button
        document.getElementById('add-task-btn').addEventListener('click', () => {
            this.showAddTaskModal();
        });

        // Search
        const searchInput = document.getElementById('search-input');
        searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Filters
        document.getElementById('status-filter').addEventListener('change', (e) => {
            this.handleFilter('status', e.target.value);
        });

        document.getElementById('priority-filter').addEventListener('change', (e) => {
            this.handleFilter('priority', e.target.value);
        });

        // Bulk actions
        document.getElementById('select-all-btn').addEventListener('click', () => {
            this.toggleSelectAll();
        });

        document.getElementById('delete-selected-btn').addEventListener('click', () => {
            this.deleteSelected();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });

        // Task manager events
        this.taskManager.on('taskCreated', () => {
            this.updateStats();
            this.renderTasks();
            this.toast.show('Success', 'Task created successfully', 'success');
        });

        this.taskManager.on('taskUpdated', () => {
            this.updateStats();
            this.renderTasks();
            this.toast.show('Success', 'Task updated successfully', 'success');
        });

        this.taskManager.on('taskDeleted', () => {
            this.updateStats();
            this.renderTasks();
            this.toast.show('Success', 'Task deleted successfully', 'success');
        });

        this.taskManager.on('error', (error) => {
            this.toast.show('Error', error.message, 'error');
        });
    }

    switchView(viewName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${viewName}"]`).classList.add('active');

        // Update views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(`${viewName}-view`).classList.add('active');

        this.currentView = viewName;

        // Load view-specific data
        if (viewName === 'analytics') {
            this.loadAnalytics();
        }
    }

    async loadAnalytics() {
        const tasks = this.taskManager.getTasks();
        this.analytics.render(tasks);
    }

    showAddTaskModal() {
        const modalContent = `
            <form id="task-form">
                <div class="form-group">
                    <label class="form-label" for="task-title">Title *</label>
                    <input type="text" id="task-title" class="form-input" required maxlength="100">
                </div>
                <div class="form-group">
                    <label class="form-label" for="task-description">Description</label>
                    <textarea id="task-description" class="form-textarea" rows="3" maxlength="500"></textarea>
                </div>
                <div class="form-group">
                    <label class="form-label" for="task-priority">Priority</label>
                    <select id="task-priority" class="form-select">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label" for="task-due-date">Due Date</label>
                    <input type="date" id="task-due-date" class="form-input">
                </div>
            </form>
        `;

        this.modal.show('Add New Task', modalContent, [
            {
                text: 'Cancel',
                class: 'btn-secondary',
                action: () => this.modal.hide()
            },
            {
                text: 'Create Task',
                class: 'btn-primary',
                action: () => this.handleCreateTask()
            }
        ]);

        // Focus on title input
        setTimeout(() => {
            document.getElementById('task-title').focus();
        }, 100);
    }

    showEditTaskModal(task) {
        const modalContent = `
            <form id="task-form">
                <div class="form-group">
                    <label class="form-label" for="task-title">Title *</label>
                    <input type="text" id="task-title" class="form-input" value="${this.escapeHtml(task.title)}" required maxlength="100">
                </div>
                <div class="form-group">
                    <label class="form-label" for="task-description">Description</label>
                    <textarea id="task-description" class="form-textarea" rows="3" maxlength="500">${this.escapeHtml(task.description || '')}</textarea>
                </div>
                <div class="form-group">
                    <label class="form-label" for="task-priority">Priority</label>
                    <select id="task-priority" class="form-select">
                        <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low</option>
                        <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium</option>
                        <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High</option>
                        <option value="urgent" ${task.priority === 'urgent' ? 'selected' : ''}>Urgent</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label" for="task-due-date">Due Date</label>
                    <input type="date" id="task-due-date" class="form-input" value="${task.due_date || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label" for="task-status">Status</label>
                    <select id="task-status" class="form-select">
                        <option value="pending" ${task.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>
            </form>
        `;

        this.modal.show('Edit Task', modalContent, [
            {
                text: 'Cancel',
                class: 'btn-secondary',
                action: () => this.modal.hide()
            },
            {
                text: 'Update Task',
                class: 'btn-primary',
                action: () => this.handleUpdateTask(task.id)
            }
        ]);
    }

    async handleCreateTask() {
        const form = document.getElementById('task-form');
        const formData = new FormData(form);
        
        const taskData = {
            title: document.getElementById('task-title').value.trim(),
            description: document.getElementById('task-description').value.trim(),
            priority: document.getElementById('task-priority').value,
            due_date: document.getElementById('task-due-date').value || null
        };

        // Validate
        if (!taskData.title) {
            this.toast.show('Error', 'Title is required', 'error');
            return;
        }

        try {
            await this.taskManager.createTask(taskData);
            this.modal.hide();
        } catch (error) {
            console.error('Failed to create task:', error);
        }
    }

    async handleUpdateTask(taskId) {
        const taskData = {
            title: document.getElementById('task-title').value.trim(),
            description: document.getElementById('task-description').value.trim(),
            priority: document.getElementById('task-priority').value,
            status: document.getElementById('task-status').value,
            due_date: document.getElementById('task-due-date').value || null
        };

        // Validate
        if (!taskData.title) {
            this.toast.show('Error', 'Title is required', 'error');
            return;
        }

        try {
            await this.taskManager.updateTask(taskId, taskData);
            this.modal.hide();
        } catch (error) {
            console.error('Failed to update task:', error);
        }
    }

    async handleDeleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            try {
                await this.taskManager.deleteTask(taskId);
            } catch (error) {
                console.error('Failed to delete task:', error);
            }
        }
    }

    async toggleTaskStatus(taskId) {
        try {
            const task = this.taskManager.getTask(taskId);
            const newStatus = task.status === 'completed' ? 'pending' : 'completed';
            await this.taskManager.updateTask(taskId, { status: newStatus });
        } catch (error) {
            console.error('Failed to toggle task status:', error);
        }
    }

    handleSearch(query) {
        this.taskManager.setFilter('search', query);
        this.renderTasks();
    }

    handleFilter(type, value) {
        this.taskManager.setFilter(type, value);
        this.renderTasks();
    }

    toggleSelectAll() {
        const checkboxes = document.querySelectorAll('.task-checkbox');
        const allChecked = Array.from(checkboxes).every(cb => cb.checked);
        
        checkboxes.forEach(cb => {
            cb.checked = !allChecked;
        });

        this.updateBulkActions();
    }

    updateBulkActions() {
        const checkedBoxes = document.querySelectorAll('.task-checkbox:checked');
        const deleteBtn = document.getElementById('delete-selected-btn');
        
        deleteBtn.disabled = checkedBoxes.length === 0;
        deleteBtn.textContent = `Delete Selected (${checkedBoxes.length})`;
    }

    async deleteSelected() {
        const checkedBoxes = document.querySelectorAll('.task-checkbox:checked');
        const taskIds = Array.from(checkedBoxes).map(cb => parseInt(cb.dataset.taskId));
        
        if (taskIds.length === 0) return;

        if (confirm(`Are you sure you want to delete ${taskIds.length} task(s)?`)) {
            try {
                for (const taskId of taskIds) {
                    await this.taskManager.deleteTask(taskId);
                }
                this.updateBulkActions();
            } catch (error) {
                console.error('Failed to delete selected tasks:', error);
            }
        }
    }

    handleKeyboardShortcuts(e) {
        // Ctrl+N - New task
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            this.showAddTaskModal();
        }
        
        // Ctrl+F - Focus search
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            document.getElementById('search-input').focus();
        }
        
        // Escape - Close modal
        if (e.key === 'Escape') {
            this.modal.hide();
        }
    }

    updateStats() {
        const tasks = this.taskManager.getTasks();
        const stats = this.taskManager.getStats();

        document.getElementById('total-tasks').textContent = stats.total;
        document.getElementById('pending-tasks').textContent = stats.pending;
        document.getElementById('completed-tasks').textContent = stats.completed;
        document.getElementById('overdue-tasks').textContent = stats.overdue;
    }

    renderTasks() {
        const tasks = this.taskManager.getFilteredTasks();
        const taskList = document.getElementById('task-list');
        const emptyState = document.getElementById('empty-state');

        if (tasks.length === 0) {
            taskList.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        taskList.style.display = 'block';
        emptyState.style.display = 'none';

        taskList.innerHTML = tasks.map(task => this.renderTaskItem(task)).join('');

        // Add event listeners to task items
        this.attachTaskEventListeners();
    }

    renderTaskItem(task) {
        const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status === 'pending';
        const dueDateText = task.due_date ? new Date(task.due_date).toLocaleDateString() : '';

        return `
            <div class="task-item ${task.status}" data-task-id="${task.id}">
                <input type="checkbox" class="task-checkbox" data-task-id="${task.id}">
                <div class="task-content">
                    <div class="task-title">${this.escapeHtml(task.title)}</div>
                    ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                    <div class="task-meta">
                        <span class="task-priority ${task.priority}">${task.priority}</span>
                        ${task.due_date ? `<span class="task-due-date ${isOverdue ? 'overdue' : ''}">${dueDateText}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-action-btn toggle" data-task-id="${task.id}" title="Toggle status">
                        ${task.status === 'completed' ? '↶' : '✓'}
                    </button>
                    <button class="task-action-btn edit" data-task-id="${task.id}" title="Edit task">
                        ✏️
                    </button>
                    <button class="task-action-btn delete" data-task-id="${task.id}" title="Delete task">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    }

    attachTaskEventListeners() {
        // Toggle status buttons
        document.querySelectorAll('.task-action-btn.toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = parseInt(e.target.dataset.taskId);
                this.toggleTaskStatus(taskId);
            });
        });

        // Edit buttons
        document.querySelectorAll('.task-action-btn.edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = parseInt(e.target.dataset.taskId);
                const task = this.taskManager.getTask(taskId);
                this.showEditTaskModal(task);
            });
        });

        // Delete buttons
        document.querySelectorAll('.task-action-btn.delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = parseInt(e.target.dataset.taskId);
                this.handleDeleteTask(taskId);
            });
        });

        // Checkboxes
        document.querySelectorAll('.task-checkbox').forEach(cb => {
            cb.addEventListener('change', () => {
                this.updateBulkActions();
            });
        });
    }

    showLoading() {
        document.getElementById('loading-overlay').style.display = 'flex';
    }

    hideLoading() {
        document.getElementById('loading-overlay').style.display = 'none';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new App();
});

export { App };

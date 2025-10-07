/**
 * TaskManager - Handles all task-related operations
 */

import { API } from '../utils/api.js';

class TaskManager {
    constructor() {
        this.tasks = [];
        this.filters = {
            search: '',
            status: '',
            priority: ''
        };
        this.api = new API();
        this.eventListeners = {};
    }

    async init() {
        // Initialize task manager
        console.log('TaskManager initialized');
    }

    // Event system
    on(event, callback) {
        if (!this.eventListeners[event]) {
            this.eventListeners[event] = [];
        }
        this.eventListeners[event].push(callback);
    }

    emit(event, data) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => callback(data));
        }
    }

    async loadTasks() {
        try {
            const response = await this.api.getTasks();
            if (response && response.data) {
                this.tasks = response.data;
            } else {
                throw new Error('No tasks data received');
            }
        } catch (error) {
            console.error('Failed to load tasks:', error);
            this.emit('error', error);
            throw error;
        }
    }

    async createTask(taskData) {
        try {
            const response = await this.api.createTask(taskData);
            if (response && response.data) {
                this.tasks.push(response.data);
                this.emit('taskCreated', response.data);
                return response.data;
            } else {
                throw new Error('Failed to create task');
            }
        } catch (error) {
            console.error('Failed to create task:', error);
            this.emit('error', error);
            throw error;
        }
    }

    async updateTask(taskId, taskData) {
        try {
            const response = await this.api.updateTask(taskId, taskData);
            if (response && response.data) {
                const index = this.tasks.findIndex(task => task.id === taskId);
                if (index !== -1) {
                    this.tasks[index] = response.data;
                }
                this.emit('taskUpdated', response.data);
                return response.data;
            } else {
                throw new Error('Failed to update task');
            }
        } catch (error) {
            console.error('Failed to update task:', error);
            this.emit('error', error);
            throw error;
        }
    }

    async deleteTask(taskId) {
        try {
            await this.api.deleteTask(taskId);
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.emit('taskDeleted', taskId);
        } catch (error) {
            console.error('Failed to delete task:', error);
            this.emit('error', error);
            throw error;
        }
    }

    getTask(taskId) {
        return this.tasks.find(task => task.id === taskId);
    }

    getTasks() {
        return this.tasks;
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        // Search filter
        if (this.filters.search) {
            const search = this.filters.search.toLowerCase();
            filtered = filtered.filter(task => 
                task.title.toLowerCase().includes(search) ||
                (task.description && task.description.toLowerCase().includes(search))
            );
        }

        // Status filter
        if (this.filters.status) {
            filtered = filtered.filter(task => task.status === this.filters.status);
        }

        // Priority filter
        if (this.filters.priority) {
            filtered = filtered.filter(task => task.priority === this.filters.priority);
        }

        return filtered;
    }

    setFilter(type, value) {
        this.filters[type] = value;
    }

    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.status === 'completed').length;
        const pending = this.tasks.filter(task => task.status === 'pending').length;
        
        // Calculate overdue tasks
        const now = new Date();
        const overdue = this.tasks.filter(task => 
            task.status === 'pending' && 
            task.due_date && 
            new Date(task.due_date) < now
        ).length;

        return {
            total,
            completed,
            pending,
            overdue
        };
    }
}

export { TaskManager };

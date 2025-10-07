/**
 * API Utility - HTTP client for backend communication
 */

class API {
    constructor() {
        this.baseURL = '/api';
        this.timeout = 10000;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);
        config.signal = controller.signal;

        try {
            const response = await fetch(url, config);
            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else {
                return await response.text();
            }
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }
            
            throw error;
        }
    }

    // Task endpoints
    async getTasks() {
        return this.request('/tasks');
    }

    async getTask(id) {
        return this.request(`/tasks/${id}`);
    }

    async createTask(taskData) {
        return this.request('/tasks', {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
    }

    async updateTask(id, taskData) {
        return this.request(`/tasks/${id}`, {
            method: 'PUT',
            body: JSON.stringify(taskData)
        });
    }

    async deleteTask(id) {
        return this.request(`/tasks/${id}`, {
            method: 'DELETE'
        });
    }

    // Search and filter
    async searchTasks(query) {
        return this.request(`/tasks/search?q=${encodeURIComponent(query)}`);
    }

    async getTasksByStatus(status) {
        return this.request(`/tasks?status=${encodeURIComponent(status)}`);
    }

    async getTasksByPriority(priority) {
        return this.request(`/tasks?priority=${encodeURIComponent(priority)}`);
    }

    // Statistics
    async getStats() {
        return this.request('/stats');
    }

    // System endpoints
    async getStatus() {
        try {
            return await this.request('/info');
        } catch (error) {
            return {
                version: '1.0.0',
                name: 'OT API',
                status: 'offline'
            };
        }
    }

    async healthCheck() {
        return this.request('/health');
    }
}

export { API };

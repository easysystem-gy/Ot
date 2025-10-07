/**
 * Analytics Component - Data visualization and statistics
 */

class Analytics {
    constructor() {
        this.container = document.getElementById('analytics-content');
    }

    render(tasks) {
        if (!tasks || tasks.length === 0) {
            this.renderEmptyState();
            return;
        }

        const analytics = this.calculateAnalytics(tasks);
        this.renderAnalytics(analytics);
    }

    calculateAnalytics(tasks) {
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        const pending = tasks.filter(t => t.status === 'pending').length;
        
        // Priority distribution
        const priorities = {
            low: tasks.filter(t => t.priority === 'low').length,
            medium: tasks.filter(t => t.priority === 'medium').length,
            high: tasks.filter(t => t.priority === 'high').length,
            urgent: tasks.filter(t => t.priority === 'urgent').length
        };

        // Completion rate
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        // Overdue tasks
        const now = new Date();
        const overdue = tasks.filter(t => 
            t.status === 'pending' && 
            t.due_date && 
            new Date(t.due_date) < now
        ).length;

        // Tasks by creation date (last 7 days)
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const tasksOnDate = tasks.filter(t => {
                if (!t.created_at) return false;
                const taskDate = new Date(t.created_at).toISOString().split('T')[0];
                return taskDate === dateStr;
            }).length;

            last7Days.push({
                date: dateStr,
                count: tasksOnDate,
                label: date.toLocaleDateString('en-US', { weekday: 'short' })
            });
        }

        return {
            total,
            completed,
            pending,
            overdue,
            completionRate,
            priorities,
            last7Days
        };
    }

    renderAnalytics(analytics) {
        this.container.innerHTML = `
            <div class="analytics-card">
                <h3>Completion Rate</h3>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${analytics.completionRate}%"></div>
                </div>
                <div class="progress-text">${analytics.completionRate}% Complete</div>
                <p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.875rem;">
                    ${analytics.completed} of ${analytics.total} tasks completed
                </p>
            </div>

            <div class="analytics-card">
                <h3>Task Status</h3>
                <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span>Completed</span>
                        <span style="font-weight: 600; color: var(--accent-color);">${analytics.completed}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span>Pending</span>
                        <span style="font-weight: 600; color: var(--warning-color);">${analytics.pending}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span>Overdue</span>
                        <span style="font-weight: 600; color: var(--danger-color);">${analytics.overdue}</span>
                    </div>
                </div>
            </div>

            <div class="analytics-card">
                <h3>Priority Distribution</h3>
                <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                    ${Object.entries(analytics.priorities).map(([priority, count]) => `
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span style="text-transform: capitalize;">${priority}</span>
                            <span style="font-weight: 600;">${count}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="analytics-card">
                <h3>Tasks Created (Last 7 Days)</h3>
                <div style="display: flex; justify-content: space-between; align-items: end; height: 100px; margin-top: 1rem;">
                    ${analytics.last7Days.map(day => {
                        const maxCount = Math.max(...analytics.last7Days.map(d => d.count), 1);
                        const height = (day.count / maxCount) * 80;
                        return `
                            <div style="display: flex; flex-direction: column; align-items: center; gap: 0.25rem;">
                                <div style="
                                    width: 20px; 
                                    height: ${height}px; 
                                    background-color: var(--primary-color); 
                                    border-radius: 2px;
                                    display: flex;
                                    align-items: end;
                                    justify-content: center;
                                    color: white;
                                    font-size: 0.75rem;
                                    font-weight: 600;
                                ">
                                    ${day.count > 0 ? day.count : ''}
                                </div>
                                <span style="font-size: 0.75rem; color: var(--text-secondary);">${day.label}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <div class="analytics-card">
                <h3>Productivity Insights</h3>
                <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                    ${this.generateInsights(analytics).map(insight => `
                        <div style="padding: 0.75rem; background-color: var(--bg-secondary); border-radius: var(--radius-md); border-left: 3px solid ${insight.color};">
                            <div style="font-weight: 600; margin-bottom: 0.25rem;">${insight.title}</div>
                            <div style="font-size: 0.875rem; color: var(--text-secondary);">${insight.message}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    generateInsights(analytics) {
        const insights = [];

        // Completion rate insights
        if (analytics.completionRate >= 80) {
            insights.push({
                title: 'Great Progress!',
                message: 'You have completed most of your tasks. Keep up the excellent work!',
                color: 'var(--accent-color)'
            });
        } else if (analytics.completionRate >= 50) {
            insights.push({
                title: 'Good Progress',
                message: 'You are making steady progress on your tasks.',
                color: 'var(--warning-color)'
            });
        } else if (analytics.total > 0) {
            insights.push({
                title: 'Room for Improvement',
                message: 'Consider focusing on completing more of your pending tasks.',
                color: 'var(--info-color)'
            });
        }

        // Overdue tasks
        if (analytics.overdue > 0) {
            insights.push({
                title: 'Overdue Tasks',
                message: `You have ${analytics.overdue} overdue task${analytics.overdue > 1 ? 's' : ''}. Consider prioritizing them.`,
                color: 'var(--danger-color)'
            });
        }

        // Priority insights
        if (analytics.priorities.urgent > 0) {
            insights.push({
                title: 'Urgent Tasks',
                message: `You have ${analytics.priorities.urgent} urgent task${analytics.priorities.urgent > 1 ? 's' : ''}. Focus on these first.`,
                color: 'var(--danger-color)'
            });
        }

        // Activity insights
        const recentActivity = analytics.last7Days.slice(-3).reduce((sum, day) => sum + day.count, 0);
        if (recentActivity === 0 && analytics.total > 0) {
            insights.push({
                title: 'Low Activity',
                message: 'No new tasks created recently. Consider planning your upcoming work.',
                color: 'var(--info-color)'
            });
        } else if (recentActivity > 5) {
            insights.push({
                title: 'High Activity',
                message: 'You have been very active lately. Make sure to balance creation with completion.',
                color: 'var(--warning-color)'
            });
        }

        // Default insight if no specific insights
        if (insights.length === 0) {
            insights.push({
                title: 'Getting Started',
                message: 'Create your first task to start tracking your productivity!',
                color: 'var(--primary-color)'
            });
        }

        return insights;
    }

    renderEmptyState() {
        this.container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📊</div>
                <h3 style="margin-bottom: 0.5rem; color: var(--text-primary);">No Data Available</h3>
                <p>Create some tasks to see your analytics and productivity insights.</p>
            </div>
        `;
    }
}

export { Analytics };

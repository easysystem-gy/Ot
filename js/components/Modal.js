/**
 * Modal Component - Reusable modal dialog
 */

class Modal {
    constructor() {
        this.container = document.getElementById('modal-container');
        this.currentModal = null;
    }

    show(title, content, buttons = []) {
        this.hide(); // Close any existing modal

        const modalHTML = `
            <div class="modal-overlay" id="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">${this.escapeHtml(title)}</h3>
                        <button class="modal-close" id="modal-close" type="button">&times;</button>
                    </div>
                    <div class="modal-body">
                        ${content}
                    </div>
                    ${buttons.length > 0 ? `
                        <div class="modal-footer">
                            ${buttons.map(btn => `
                                <button class="btn ${btn.class || 'btn-secondary'}" data-action="${btn.text}">
                                    ${this.escapeHtml(btn.text)}
                                </button>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        this.container.innerHTML = modalHTML;
        this.currentModal = document.getElementById('modal-overlay');

        // Add event listeners
        this.setupEventListeners(buttons);

        // Focus trap
        this.setupFocusTrap();

        // Animate in
        requestAnimationFrame(() => {
            this.currentModal.style.opacity = '1';
        });
    }

    hide() {
        if (this.currentModal) {
            this.currentModal.style.opacity = '0';
            setTimeout(() => {
                this.container.innerHTML = '';
                this.currentModal = null;
            }, 200);
        }
    }

    setupEventListeners(buttons) {
        // Close button
        const closeBtn = document.getElementById('modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide());
        }

        // Overlay click
        const overlay = document.getElementById('modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.hide();
                }
            });
        }

        // Action buttons
        buttons.forEach(btn => {
            const element = document.querySelector(`[data-action="${btn.text}"]`);
            if (element && btn.action) {
                element.addEventListener('click', btn.action);
            }
        });

        // Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                this.hide();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }

    setupFocusTrap() {
        if (!this.currentModal) return;

        const focusableElements = this.currentModal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        // Focus first element
        firstElement.focus();

        // Trap focus
        const handleTab = (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        };

        this.currentModal.addEventListener('keydown', handleTab);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

export { Modal };

# OT - Modern Single Page Application

A modern, responsive task management application built with vanilla JavaScript (ES6+) frontend and PHP 8.2 backend.

## 🚀 Features

### Frontend
- **Modern JavaScript ES6+**: Built with ES6+ modules, async/await, and modern web APIs
- **Responsive Design**: Mobile-first design with CSS Grid and Flexbox
- **Single Page Application**: Smooth navigation without page reloads
- **Real-time Updates**: Dynamic content loading and updates
- **Interactive Components**: Modal dialogs, toast notifications, and analytics
- **Keyboard Shortcuts**: Ctrl+N (new task), Ctrl+F (search), Esc (close modal)
- **Dark Mode Support**: Automatic dark mode based on system preferences
- **Accessibility**: WCAG compliant with proper ARIA labels and keyboard navigation

### Backend
- **Modern PHP 8.2**: Uses latest PHP features including enums, readonly classes, and match expressions
- **RESTful API**: Clean, well-documented API endpoints
- **SQLite Database**: Lightweight, portable database with automatic setup
- **Data Validation**: Comprehensive input validation and sanitization
- **Error Handling**: Proper HTTP status codes and error responses
- **CORS Support**: Cross-origin resource sharing for development

### Task Management
- ✅ Create, read, update, and delete tasks
- 🎯 Priority levels (Low, Medium, High, Urgent)
- 📅 Due date tracking with overdue detection
- 🔍 Search and filter functionality
- 📊 Analytics and statistics dashboard
- 📈 Progress tracking and completion rates
- 🔄 Batch operations support

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic markup with modern standards
- **CSS3**: Custom properties, Grid, Flexbox, animations
- **JavaScript ES6+**: Modules, classes, async/await, fetch API
- **No Framework Dependencies**: Pure vanilla JavaScript for maximum performance

### Backend
- **PHP 8.2**: Modern PHP with strict typing
- **SQLite**: Embedded database with automatic schema creation
- **PDO**: Prepared statements for security
- **RESTful Architecture**: Standard HTTP methods and status codes

## 📁 Project Structure

```
ot/
├── index.html              # Main HTML file
├── css/
│   └── style.css          # Main stylesheet with modern CSS
├── js/
│   ├── app.js             # Main application entry point
│   ├── components/        # Reusable JavaScript components
│   │   ├── Modal.js       # Modal dialog component
│   │   ├── Toast.js       # Toast notification component
│   │   ├── Analytics.js   # Analytics and charts component
│   │   └── TaskManager.js # Task management logic
│   └── utils/
│       └── api.js         # API communication utility
├── api/                   # PHP backend
│   ├── index.php          # Main API entry point
│   ├── config/
│   │   └── database.php   # Database configuration
│   ├── models/
│   │   └── Task.php       # Task model with validation
│   └── controllers/
│       └── TaskController.php # API request handlers
├── database/              # SQLite database (auto-created)
└── README.md             # This file
```

## 🚀 Getting Started

### Prerequisites
- PHP 8.2 or higher
- Web server (Apache, Nginx, or PHP built-in server)
- Modern web browser with ES6+ support

### Installation

1. **Clone or download the project**
   ```bash
   # If using git
   git clone <repository-url>
   cd ot
   ```

2. **Start the PHP development server**
   ```bash
   php -S localhost:8000
   ```

3. **Open your browser**
   Navigate to `http://localhost:8000`

### Alternative Setup (Apache/Nginx)

1. **Copy files to web root**
   ```bash
   cp -r ot/* /var/www/html/ot/
   ```

2. **Set permissions**
   ```bash
   chmod 755 /var/www/html/ot/database/
   chmod 644 /var/www/html/ot/database/*.sqlite
   ```

3. **Configure virtual host** (optional)
   Create a virtual host pointing to the ot directory

## 📖 API Documentation

### Base URL
```
http://localhost:8000/api/
```

### Endpoints

#### Tasks
- `GET /tasks` - Get all tasks
- `GET /tasks/{id}` - Get specific task
- `POST /tasks` - Create new task
- `PUT /tasks/{id}` - Update task
- `DELETE /tasks/{id}` - Delete task

#### Search & Filter
- `GET /tasks/search?q={query}` - Search tasks
- `GET /tasks?status={status}` - Filter by status
- `GET /tasks?priority={priority}` - Filter by priority

#### Statistics
- `GET /stats` - Get task statistics
- `GET /health` - API health check
- `GET /info` - API information

### Request/Response Examples

#### Create Task
```bash
curl -X POST http://localhost:8000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project",
    "description": "Finish the task management app",
    "priority": "high",
    "due_date": "2024-12-31"
  }'
```

#### Response
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Complete project",
    "description": "Finish the task management app",
    "priority": "high",
    "status": "pending",
    "due_date": "2024-12-31",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 🎨 Customization

### Styling
The application uses CSS custom properties for easy theming:

```css
:root {
  --primary-color: #6366f1;
  --secondary-color: #f3f4f6;
  --accent-color: #10b981;
  /* ... more variables */
}
```

### Adding Features
1. **New Components**: Add to `js/components/`
2. **API Endpoints**: Extend `TaskController.php`
3. **Database Schema**: Modify `database.php`

## 🔧 Development

### Code Style
- **PHP**: PSR-12 coding standard with strict typing
- **JavaScript**: ES6+ with consistent formatting
- **CSS**: BEM methodology with modern features

### Testing
```bash
# Test API endpoints
curl -X GET http://localhost:8000/api/health

# Test database connection
php -r "require 'api/config/database.php'; $db = new Database(); echo 'OK';"
```

### Debugging
- Enable PHP error reporting in `api/index.php`
- Use browser developer tools for JavaScript debugging
- Check browser console for API errors

## 📱 Browser Support

- **Chrome**: 88+
- **Firefox**: 85+
- **Safari**: 14+
- **Edge**: 88+

Features gracefully degrade in older browsers.

## 🔒 Security Features

- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Protection**: Prepared statements with PDO
- **XSS Prevention**: HTML escaping and Content Security Policy
- **CSRF Protection**: Same-origin policy enforcement
- **Error Handling**: Secure error messages without information disclosure

## 📊 Performance

- **Lightweight**: No external dependencies
- **Fast Loading**: Optimized CSS and JavaScript
- **Efficient Database**: SQLite with proper indexing
- **Caching**: Browser caching for static assets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

If you encounter any issues:

1. Check the browser console for JavaScript errors
2. Verify PHP version and extensions
3. Ensure database directory is writable
4. Check web server error logs

## 🎯 Roadmap

- [ ] User authentication and authorization
- [ ] File attachments for tasks
- [ ] Team collaboration features
- [ ] Mobile app (PWA)
- [ ] Email notifications
- [ ] Advanced reporting
- [ ] Integration with external calendars

---

**Built with ❤️ using modern web technologies**

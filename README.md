# FirstLevelApp Backend API

CRUD API for FirstLevelApp built with Node.js, Express, and MySQL.

## Features

- ✅ Full CRUD operations for Tasks
- ✅ MySQL database integration (Aiven)
- ✅ RESTful API endpoints
- ✅ CORS enabled for mobile app
- ✅ Health check endpoint

## API Endpoints

### Health Check
- `GET /api/health` - Check API and database connection

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

## Environment Variables

Create a `.env` file with:

```
DB_HOST=your-mysql-host
DB_PORT=your-mysql-port
DB_USER=your-mysql-user
DB_PASSWORD=your-mysql-password
DB_NAME=your-database-name
DB_SSL=true
PORT=3000
```

## Installation

```bash
npm install
```

## Run Locally

```bash
npm start
```

Server runs on `http://localhost:3000`

## Deployment

Deployed on Render.com with MySQL database on Aiven.

## Database Schema

```sql
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```


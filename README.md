# Quiz Management System

A full-stack quiz management application built with Rails 8.1 (API) and React 19 (frontend). Features JWT authentication, role-based access control (Admin/User), and a complete quiz taking experience.

## Features

- **Authentication**: JWT-based authentication using Devise
- **Role-Based Access**: Admin and User roles with different permissions
- **Admin Panel**: Create/manage quizzes, questions, and options
- **Quiz Taking**: Users can take assigned quizzes with MCQ and True/False questions
- **Results**: View quiz results and scores after completion

## Tech Stack

- **Backend**: Ruby 3.2.3, Rails 8.1.1, PostgreSQL
- **Frontend**: React 19, React Router, Axios
- **Authentication**: Devise + devise-jwt
- **Deployment**: Kamal 2.9.0, Docker

## Prerequisites

- Ruby 3.2.3
- Node.js 20.x
- PostgreSQL 15+
- Docker (for deployment)

## Local Development Setup

### 1. Clone the repository

```bash
git clone https://github.com/anand0115/quiz_management.git
cd quiz_management
```

### 2. Install dependencies

```bash
# Install Ruby gems
bundle install

# Install Node.js dependencies (root)
yarn install

# Install React frontend dependencies
cd frontend && npm install && cd ..
```

### 3. Setup database

```bash
# Create and migrate database
bin/rails db:create db:migrate

# Seed with sample data (admin + users + quizzes)
bin/rails db:seed
```

### 4. Start the development servers

```bash
# Terminal 1: Start Rails server
bin/rails server

# Terminal 2: Build React frontend (with watch)
cd frontend && npm run build
```

### 5. Access the application

- **URL**: http://localhost:3000
- **Admin Login**: admin@example.com / password
- **User Login**: alice@example.com / password

## Production Deployment (Kamal)

### Prerequisites

- Docker Hub account
- SSH access to target server
- Docker installed on server

### 1. Configure deployment

Edit `config/deploy.yml`:
- Update `image` with your Docker Hub username
- Update `servers.web` with your server IP

Edit `.kamal/secrets`:
- Ensure `KAMAL_REGISTRY_PASSWORD` is configured
- Set `POSTGRES_PASSWORD` for production

### 2. Setup and deploy

```bash
# First-time setup (installs Docker, sets up proxy)
bin/kamal setup

# Subsequent deployments
bin/kamal deploy

# Seed production database
bin/kamal app exec "bin/rails db:seed"
```

### 3. Useful Kamal commands

```bash
# View logs
bin/kamal app logs

# Rails console
bin/kamal app exec -i "bin/rails console"

# Check container status
bin/kamal app details

# Database console
bin/kamal dbc
```

## API Endpoints

### Authentication
- `POST /api/v1/login` - Login with email/password
- `DELETE /api/v1/logout` - Logout

### Admin Routes (requires admin role)
- `GET/POST /api/v1/admin/quizzes` - List/Create quizzes
- `PUT/DELETE /api/v1/admin/quizzes/:id` - Update/Delete quiz
- `POST /api/v1/admin/quizzes/:id/questions` - Add question
- `POST /api/v1/admin/quizzes/:id/assign` - Assign quiz to users
- `GET /api/v1/admin/users` - List all users

### User Routes
- `GET /api/v1/quizzes` - List assigned quizzes
- `GET /api/v1/quizzes/:id` - Quiz details with questions
- `POST /api/v1/quizzes/:id/attempts` - Start quiz attempt
- `POST /api/v1/quiz_attempts/:id/answers` - Submit answers
- `POST /api/v1/quiz_attempts/:id/finish` - Complete quiz

## Running Tests

```bash
bin/rails test
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `POSTGRES_USER` | Database username | postgres |
| `POSTGRES_PASSWORD` | Database password | postgres |
| `POSTGRES_DB` | Database name | quiz_management_production |
| `RAILS_MASTER_KEY` | Rails credentials key | (from config/master.key) |

## License

MIT

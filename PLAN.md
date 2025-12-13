# Quiz Management System - Project Plan

## Overview

This document outlines the assumptions, scope, and approach for building a Quiz Management System with role-based access control.

---

## Assumptions

### Technical Assumptions

1. **Database**: PostgreSQL is used as the primary database for production reliability and performance
2. **Authentication**: JWT tokens are used for stateless API authentication, suitable for React SPA frontend
3. **Single Server Deployment**: Initial deployment targets a single server; can be scaled horizontally later
4. **Modern Browsers**: Frontend targets modern browsers with ES6+ support
5. **Docker Available**: Production deployment assumes Docker is available on the target server

### Business Assumptions

1. **Two Roles Only**: System has exactly two roles - Admin and User (no hierarchical roles)
2. **Open Quiz Access**: All quizzes are visible to all authenticated users (no assignment required)
3. **Multiple Attempts Allowed**: Users can take quizzes multiple times
4. **Immediate Scoring**: Scores are calculated immediately upon quiz submission
5. **No Time Limits**: Quizzes do not have time limits (can be added as future enhancement)

### User Assumptions

1. **Admin Creates Content**: Only admins can create quizzes, questions, and options
2. **Users Take Quizzes**: Regular users can only view and take assigned quizzes
3. **Self-Registration Disabled**: Users are created by admins or via database seeds

---

## Scope

### In Scope (Implemented)

#### Authentication & Authorization
- [x] JWT-based authentication with Devise
- [x] Role-based access control (Admin/User)
- [x] Protected API endpoints
- [x] Token refresh mechanism

#### Admin Features
- [x] Create, update, delete quizzes
- [x] Add questions to quizzes (MCQ and True/False types)
- [x] Add options to MCQ questions
- [x] Assign quizzes to specific users
- [x] View all users
- [x] Delete users

#### User Features
- [x] View assigned quizzes
- [x] Take quizzes (answer questions)
- [x] Submit quiz attempts
- [x] View results and scores

#### Technical Features
- [x] React 19 SPA frontend with React Router
- [x] RESTful JSON API
- [x] Docker containerization
- [x] Kamal deployment configuration
- [x] PostgreSQL as Kamal accessory
- [x] Database seeds for demo data

### Out of Scope (Future Enhancements)

#### Features Not Implemented
- [ ] User self-registration
- [ ] Password reset functionality
- [ ] Quiz time limits
- [ ] Restrict to single attempt per quiz (optional)
- [ ] Quiz assignment to specific users (optional)
- [ ] Question randomization
- [ ] Image/media in questions
- [ ] Quiz categories/tags
- [ ] Leaderboards
- [ ] Email notifications
- [ ] Export results (CSV/PDF)
- [ ] Question bank (reusable questions)
- [ ] Bulk quiz assignment

#### Technical Items Not Implemented
- [ ] Real-time updates (WebSockets)
- [ ] Caching layer (Redis)
- [ ] Background job processing (beyond Solid Queue)
- [ ] CDN for static assets
- [ ] SSL/HTTPS configuration
- [ ] Load balancing / multi-server deployment
- [ ] Database backups automation
- [ ] Monitoring and alerting

---

## Approach

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│  React 19 + React Router + Axios                            │
│  - SPA with client-side routing                              │
│  - JWT stored in localStorage                                │
│  - Role-based UI rendering                                   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Rails API (Backend)                      │
│  - Devise + devise-jwt for authentication                    │
│  - Namespaced API routes (/api/v1/*)                        │
│  - Role-based authorization in controllers                   │
│  - Propshaft for asset pipeline                              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      PostgreSQL                              │
│  - Primary database for all models                           │
│  - Separate databases for cache, queue, cable               │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema

```
users
  ├── id
  ├── email (unique)
  ├── encrypted_password
  ├── role (admin/user)
  └── timestamps

quizzes
  ├── id
  ├── title
  ├── description
  └── timestamps

questions
  ├── id
  ├── quiz_id (FK)
  ├── content
  ├── question_type (mcq/true_false)
  ├── correct_answer (for true_false)
  └── timestamps

options
  ├── id
  ├── question_id (FK)
  ├── content
  ├── correct (boolean)
  └── timestamps

quiz_assignments
  ├── id
  ├── user_id (FK)
  ├── quiz_id (FK)
  └── timestamps

quiz_attempts
  ├── id
  ├── user_id (FK)
  ├── quiz_id (FK)
  ├── score
  ├── completed_at
  └── timestamps

answers
  ├── id
  ├── quiz_attempt_id (FK)
  ├── question_id (FK)
  ├── option_id (FK, nullable)
  ├── text_answer (for true_false)
  └── timestamps
```

### Development Approach

1. **API-First Development**: Built Rails API endpoints first, then React frontend
2. **Iterative Development**: Started with core features (auth, CRUD), then added quiz-taking
3. **Test-Driven**: Controller tests for API endpoints
4. **Mobile-Ready**: Responsive CSS for mobile compatibility

### Deployment Strategy

1. **Containerization**: Dockerfile for consistent environments
2. **Kamal Deployment**: Zero-downtime deployments with Kamal 2.x
3. **Database as Accessory**: PostgreSQL runs as Docker container managed by Kamal
4. **Asset Compilation**: React frontend built during Docker image build
5. **Environment Variables**: Secrets managed via `.kamal/secrets`

### Security Considerations

1. **JWT Tokens**: Short-lived tokens (1 hour expiry)
2. **Password Hashing**: Devise bcrypt hashing
3. **CORS**: Configured for same-origin requests
4. **SQL Injection**: ActiveRecord parameterized queries
5. **XSS Protection**: Rails default headers
6. **CSRF**: Disabled for API endpoints (JWT used instead)

---

## Timeline Summary

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 1 | Project setup, authentication | ✅ Complete |
| Phase 2 | Admin CRUD (quizzes, questions) | ✅ Complete |
| Phase 3 | User quiz-taking flow | ✅ Complete |
| Phase 4 | React frontend with routing | ✅ Complete |
| Phase 5 | Docker & Kamal deployment | ✅ Complete |
| Phase 6 | Bug fixes & UI polish | ✅ Complete |

---

## Known Limitations

1. **No Email Service**: Password reset and notifications not available
2. **Single Server**: No horizontal scaling configured
3. **No HTTPS**: SSL must be configured separately (e.g., via Cloudflare)
4. **Limited Error Handling**: Some edge cases may show generic errors
5. **No Audit Trail**: User actions are not logged for auditing

---

## Future Roadmap

### Version 1.1 (Short-term)
- User self-registration with email verification
- Password reset functionality
- Quiz time limits
- Question randomization

### Version 1.2 (Medium-term)
- Quiz categories and search
- Export results to CSV
- Multiple attempt modes
- Leaderboards

### Version 2.0 (Long-term)
- Real-time collaboration (WebSockets)
- Question bank with reusability
- Advanced analytics dashboard
- Multi-tenant support

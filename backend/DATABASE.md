# Database Setup Guide

This guide explains how to set up the SpamSafe Analyzer database using migrations and seeders.

## Prerequisites

1. MySQL server running
2. Database created (e.g., `spamsafe_db`)
3. Database user with appropriate permissions
4. `.env` file configured with database credentials

## Quick Setup

Run the automated setup script:

```bash
./setup-db.sh
```

This will:
- Run all migrations to create tables
- Seed the database with default data
- Create the default admin user

## Manual Setup

### 1. Run Migrations

Create all database tables:

```bash
npm run db:migrate
```

### 2. Run Seeders

Populate the database with default data:

```bash
npm run db:seed
```

### 3. Complete Setup

Run both migrations and seeders:

```bash
npm run db:setup
```

## Database Management Commands

### Migrations

```bash
# Run all pending migrations
npm run db:migrate

# Undo the last migration
npm run db:migrate:undo

# Undo all migrations
npm run db:migrate:undo:all
```

### Seeders

```bash
# Run all seeders
npm run db:seed

# Undo all seeders
npm run db:seed:undo
```

### Reset Database

```bash
# Reset everything and start fresh
npm run db:reset
```

## Database Schema

### Tables

1. **users** - User accounts and authentication
2. **roles** - User roles (admin, analyst, user, viewer)
3. **permissions** - System permissions
4. **user_roles** - Many-to-many relationship between users and roles
5. **role_permissions** - Many-to-many relationship between roles and permissions
6. **analyses** - URL analysis records
7. **reports** - Analysis reports

### Default Data

#### Roles
- `admin` - Full system access
- `analyst` - Analysis and reporting permissions
- `user` - Basic analysis permissions
- `viewer` - Read-only access

#### Permissions
- User Management: `manage_users`, `view_users`
- Role Management: `manage_roles`, `view_roles`
- Analysis: `analyze_url`, `view_analyses`
- Reports: `view_reports`, `export_reports`, `manage_reports`
- Analytics: `view_analytics`
- System: `manage_system`

#### Default Admin User
- Username: `admin`
- Email: `admin@spamsafe.com`
- Password: `admin123`
- Role: `admin` (all permissions)

## Environment Variables

Make sure your `.env` file contains:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=spamsafe_db
DB_USER=spamsafe_user
DB_PASSWORD=spamsafe_password
```

## Troubleshooting

### Migration Errors

1. Check database connection in `.env`
2. Ensure database exists
3. Verify user permissions
4. Check for existing tables (run `npm run db:migrate:undo:all` first)

### Seeder Errors

1. Ensure migrations have been run first
2. Check for duplicate data
3. Verify foreign key relationships

### Common Issues

- **Port already in use**: Kill existing processes or change port
- **Permission denied**: Check database user permissions
- **Connection refused**: Verify MySQL is running and accessible 
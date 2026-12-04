
## Shopify Development Stack

### Frontend
- React 19
- Vite
- JavaScript ES Modules

### Backend
- Node.js 22
- Express.js 5
- Nodemon
- mysql2
- ioredis

### Database
- MySQL 8.4 LTS
- phpMyAdmin

### Caching
- Redis 7

### Infrastructure
- Docker
- Docker Compose

## Development Services

| Service | Port | Purpose |
|---|---:|---|
| React + Vite | 5173 | Frontend |
| Node.js + Express | 5000 | Backend API |
| MySQL | 3306 | Relational Database |
| phpMyAdmin | 8081 | Database Management |
| Redis | 6379 | Cache and Queues |

## Development Features

- Dockerized development environment.
- Backend auto-restart using Nodemon.
- Frontend HMR using Vite.
- MySQL connection pooling.
- Persistent database storage.
- Redis persistence using AOF.
- Docker internal networking.
- Database health checks.

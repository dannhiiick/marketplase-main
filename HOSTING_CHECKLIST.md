# Production Hosting Checklist

## ✅ Completed Configuration

### Environment & Build
- [x] Created `.env.local` with production settings
- [x] Updated `next.config.ts` with production optimization
  - `output: "standalone"` for Docker deployment
  - `swcMinify: true` for smaller bundle
  - Added `turbopack` root configuration for path issues
- [x] Fixed `package.json` build scripts
  - Removed platform-specific `cp` commands
  - Using Next.js built-in static file handling

### Docker Configuration
- [x] Updated `Dockerfile` multi-stage build
  - Changed `npm install` to `npm ci` for reproducible builds
  - Added proper data and uploads directories initialization
  - Persist file permissions for non-root user
  - Data directory: `/app/data`
  - Uploads directory: `/app/public/uploads`

### Docker Compose
- [x] Updated `docker-compose.yml`
  - Added `playtoys-data` volume for database persistence
  - Added `playtoys-uploads` volume for user uploads
  - Configured health checks (30s interval, 40s startup wait)
  - Auto-restart on failure
  - Environment variables properly set

### Database
- [x] JSON-based database configured for persistence
- [x] Initial data included in `data/db.json`
- [x] Volumes ensure data survives container restarts
- **Note**: For high-traffic production, consider migrating to PostgreSQL

### File Uploads
- [x] Upload endpoint configured at `src/app/api/upload/route.ts`
- [x] Validation: Max 5MB, image types only
- [x] Files persisted in Docker volume

### Documentation
- [x] Created `DEPLOYMENT.md` with:
  - Quick start instructions
  - Manual Docker commands
  - Environment variables documentation
  - Security considerations
  - Production recommendations
  - Troubleshooting guide

## 📋 Before Production Deployment

1. **Move Project**
   - Currently in path with Cyrillic characters
   - Move to ASCII-only path (e.g., `C:\projects\playtoys`)
   - This fixes any build issues with Turbopack

2. **Build & Test Locally**
   ```bash
   npm install
   npm run build
   docker-compose up -d
   ```

3. **Test Endpoints**
   - Homepage: `http://localhost:8080`
   - Upload endpoint: `POST /api/upload`
   - Other API routes

4. **Verify Data Persistence**
   ```bash
   # Check volumes
   docker volume ls
   docker volume inspect playtoys-data
   ```

5. **Review Security**
   - HTTPS/SSL termination (use nginx reverse proxy)
   - Rate limiting
   - CORS configuration if needed
   - Database backups strategy

## 🚀 Deployment Commands

### First Time
```bash
docker-compose up -d
docker-compose logs -f playtoys
```

### Rebuild After Code Changes
```bash
docker-compose down
docker-compose up -d --build
```

### Backup Database
```bash
docker run --rm -v playtoys-data:/data -v $(pwd):/backup \
  alpine tar czf /backup/db-$(date +%Y%m%d_%H%M%S).tar.gz -C /data .
```

### Restore Database
```bash
docker-compose down
docker run --rm -v playtoys-data:/data -v $(pwd):/backup \
  alpine tar xzf /backup/db-XXXXXXXX_XXXXXX.tar.gz -C /data
docker-compose up -d
```

## 🔧 Configuration Files Modified

1. `.env.local` - NEW
2. `.env.example` - existing (no changes needed)
3. `next.config.ts` - updated
4. `package.json` - updated (build scripts)
5. `Dockerfile` - updated
6. `docker-compose.yml` - updated
7. `DEPLOYMENT.md` - NEW

## 📊 System Requirements

- Docker & Docker Compose
- 512MB RAM minimum (1GB recommended)
- 1GB disk space for application + volumes

## ✋ Current Limitation

- **Path Issue**: Project directory contains Cyrillic characters
  - Affects: Build process
  - Solution: Already added workaround, but moving to ASCII path recommended

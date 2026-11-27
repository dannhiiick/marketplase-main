# PlayToys - Deployment Guide

## Development

```bash
npm install
npm run dev
```

Visit `http://localhost:8080`

## Production Deployment

### Using Docker Compose (Recommended)

```bash
docker-compose up -d
```

This will:
- Build the image
- Run the container on port 8080
- Persist database to `playtoys-data` volume
- Persist uploaded files to `playtoys-uploads` volume
- Auto-restart on failure
- Health checks enabled (checks service is alive every 30s)

### Manual Docker Build

```bash
docker build -t playtoys .
docker run -d \
  --name playtoys \
  -p 8080:8080 \
  -v playtoys-data:/app/data \
  -v playtoys-uploads:/app/public/uploads \
  -e NODE_ENV=production \
  playtoys
```

### Environment Variables

Configure `.env.local`:
- `PORT`: Server port (default: 8080)
- `HOSTNAME`: Server hostname (default: 0.0.0.0)
- `NEXT_PUBLIC_APP_URL`: Public app URL for production
- `NEXT_PUBLIC_APP_NAME`: Application name

### Database

- Uses JSON file-based database stored in `/app/data/db.json`
- Persisted via Docker volume in production
- Initial data loaded from `data/db.json` on first run
- Note: JSON DB not recommended for high-traffic production. Consider migrating to PostgreSQL for better performance.

### File Uploads

- Uploaded files stored in `/app/public/uploads`
- Persisted via Docker volume in production
- Max file size: 5MB
- Allowed types: JPEG, PNG, GIF, WebP, SVG

### Security Considerations

- Running as non-root user (nextjs) for security
- Health checks enabled to detect failures
- Consider adding:
  - Rate limiting (nginx reverse proxy)
  - SSL/TLS termination (reverse proxy)
  - Database backups for production use

### Troubleshooting

**Turbopack error with Cyrillic path names:**

If build fails with "byte index is not a char boundary" errors:
- This happens when project path contains non-ASCII characters (e.g., Russian/Cyrillic)
- **Solution**: Move project to path with ASCII-only characters
  - Example: `C:\projects\playtoys` instead of `C:\OneDrive\Рабочий стол\avavы`
- Already added workaround in `next.config.ts` with `turbopack.root` setting

**Port already in use:**
```bash
docker-compose down
# Or change port in docker-compose.yml
```

**Database lost after restart:**
- Ensure volume is mounted: `docker volume inspect playtoys-data`
- Check volume driver: `docker volume ls`
- Verify volume permissions: `docker exec playtoys ls -la /app/data`

**Uploads not persisting:**
- Check uploads volume: `docker volume inspect playtoys-uploads`
- Verify permissions: `docker exec playtoys ls -la /app/public/uploads`

**Check logs:**
```bash
docker-compose logs -f playtoys
```

**Remove all data and start fresh:**
```bash
docker-compose down -v  # -v removes volumes
docker-compose up -d
```

### Production Recommendations

1. **Database Migration**: Replace JSON DB with PostgreSQL
   ```sql
   -- Would require Prisma schema setup
   ```

2. **File Storage**: Use S3 or similar for uploaded files

3. **Reverse Proxy**: Use nginx/Apache for SSL/TLS and load balancing

4. **Monitoring**: Add health checks and monitoring
   - Current: Basic health check (HTTP GET on port 8080)
   - Add: Prometheus metrics, error tracking

5. **Backups**: Implement regular backups for volumes
   ```bash
   docker run --rm -v playtoys-data:/data -v $(pwd):/backup alpine tar czf /backup/db-backup.tar.gz -C /data .
   ```

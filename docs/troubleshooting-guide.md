# Troubleshooting Guide

This guide provides solutions to common issues that may arise when setting up, running, or using the Student Revision Reminder App.

## Setup Issues

### 1. Environment Variables Not Found

**Problem:** Application fails to start with "Missing environment variables" error.

**Solution:**
1. Ensure you have created a `.env` file in the `backend` directory
2. Copy the example file: `cp backend/.env.example backend/.env`
3. Update the values in `.env` with your actual configuration
4. Restart the application

### 2. MongoDB Connection Failed

**Problem:** Backend fails to connect to MongoDB with "Connection refused" or "Authentication failed" error.

**Solution:**
1. Verify MongoDB is running: `mongod` or check your MongoDB service
2. Check the `DATABASE_URL` in your `.env` file
3. Ensure the MongoDB credentials are correct
4. For MongoDB Atlas, verify your IP is whitelisted
5. Test connection with MongoDB Compass or mongo shell

### 3. Port Already in Use

**Problem:** Application fails to start with "Port already in use" error.

**Solution:**
1. Change the PORT in your `.env` file to an available port
2. Kill the process using the port:
   - On Linux/Mac: `lsof -ti:5000 | xargs kill -9`
   - On Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
3. Restart the application

### 4. npm install Fails

**Problem:** Dependency installation fails with various errors.

**Solution:**
1. Clear npm cache: `npm cache clean --force`
2. Delete `node_modules` and `package-lock.json`:
   ```
   rm -rf node_modules package-lock.json
   ```
3. Reinstall dependencies: `npm install`
4. If using npm v7+, try with npm v6 or use `npm install --legacy-peer-deps`

## Runtime Issues

### 1. JWT Token Expired

**Problem:** User is logged out unexpectedly or gets "Invalid token" errors.

**Solution:**
1. The default token expiration is 7 days
2. User needs to log in again to get a new token
3. For development, you can increase the expiration time in the auth controller

### 2. Push Notifications Not Working

**Problem:** Users don't receive push notifications despite enabling them.

**Solution:**
1. Verify the service worker is registered in the browser console
2. Check that notification permissions are granted
3. Ensure the VAPID keys are correctly configured
4. Verify the FCM_SERVER_KEY in `.env` file
5. Check browser compatibility (Chrome, Firefox, Edge work best)

### 3. Email Notifications Not Sent

**Problem:** Email notifications are not being delivered.

**Solution:**
1. Verify email service credentials in `.env`
2. Check spam/junk folders
3. Ensure the email service (SendGrid, Mailgun, etc.) is properly configured
4. Test email sending with a simple script
5. Check email service quotas and limits

### 4. Calendar Not Displaying Reminders

**Problem:** Reminders are created but don't appear in the calendar.

**Solution:**
1. Check the date format being sent to the backend (should be ISO 8601)
2. Verify the user's timezone settings
3. Confirm the date range being queried
4. Check browser console for JavaScript errors
5. Verify the API response in browser dev tools

## API Issues

### 1. CORS Errors

**Problem:** Frontend cannot make API requests due to CORS policy.

**Solution:**
1. Ensure `FRONTEND_URL` is set correctly in `.env`
2. Check that the CORS middleware is properly configured in `server.js`
3. For development, you can allow all origins temporarily (not recommended for production)
4. Restart the backend server after making changes

### 2. 401 Unauthorized Errors

**Problem:** API requests return 401 errors despite being logged in.

**Solution:**
1. Verify the JWT token is being sent in the Authorization header
2. Check that the token hasn't expired
3. Ensure the token format is correct: `Bearer <token>`
4. Verify the JWT_SECRET matches between issuing and validating

### 3. 500 Internal Server Errors

**Problem:** API requests fail with 500 errors.

**Solution:**
1. Check server logs for detailed error messages
2. Verify all required environment variables are set
3. Check database connectivity
4. Look for syntax errors in recently modified code
5. Ensure all dependencies are properly installed

## Database Issues

### 1. Slow Query Performance

**Problem:** Application feels slow, especially when loading reminders.

**Solution:**
1. Verify indexes are created on MongoDB collections
2. Check MongoDB logs for slow queries
3. Optimize date range queries
4. Consider implementing pagination for large datasets
5. Use MongoDB Compass to analyze query performance

### 2. Duplicate Key Errors

**Problem:** MongoDB throws "duplicate key" errors.

**Solution:**
1. Check unique indexes on fields like email and device tokens
2. Implement proper validation in the application layer
3. Handle duplicate errors gracefully in the frontend
4. Consider using upsert operations where appropriate

### 3. Data Validation Errors

**Problem:** Invalid data causes errors when saving to database.

**Solution:**
1. Ensure frontend validation matches backend validation
2. Check Mongoose schema validation rules
3. Implement proper error handling in frontend forms
4. Provide clear error messages to users

## Docker Issues

### 1. Containers Fail to Start

**Problem:** Docker containers exit immediately after starting.

**Solution:**
1. Check container logs: `docker-compose logs <service-name>`
2. Verify all environment variables are set in `docker-compose.yml`
3. Ensure volume mappings are correct
4. Check port conflicts between host and containers

### 2. Services Cannot Communicate

**Problem:** Backend cannot connect to MongoDB or frontend cannot reach backend.

**Solution:**
1. Verify service names in `docker-compose.yml` match connection strings
2. Check that services are on the same Docker network
3. Ensure dependent services are declared in `depends_on`
4. Test connectivity with `docker-compose exec` commands

### 3. Volume Permissions Issues

**Problem:** MongoDB or other services cannot write to mounted volumes.

**Solution:**
1. Check file ownership and permissions on host directories
2. Use named volumes instead of bind mounts where possible
3. Adjust user IDs in Docker containers to match host permissions
4. Consider using Docker's user namespace remapping

## Frontend Issues

### 1. Blank Page or White Screen

**Problem:** Application loads but shows nothing or a blank page.

**Solution:**
1. Check browser console for JavaScript errors
2. Verify all required environment variables are set
3. Check network tab for failed API requests
4. Ensure the build was successful without errors

### 2. Routing Issues

**Problem:** Navigation doesn't work or routes return 404.

**Solution:**
1. For BrowserRouter, ensure server is configured to serve `index.html` for all routes
2. Check route definitions in `App.js`
3. Verify links use `<Link>` components from react-router-dom
4. For production deployments, configure web server correctly

### 3. Styling Problems

**Problem:** Components don't look right or styles are missing.

**Solution:**
1. Verify Bootstrap CSS is properly imported
2. Check for conflicting CSS rules
3. Ensure FontAwesome icons are loaded
4. Verify responsive breakpoints are working correctly

## Worker Issues

### 1. Notifications Not Being Sent

**Problem:** Scheduled reminders are not triggering notifications.

**Solution:**
1. Verify the worker process is running
2. Check worker logs for errors
3. Ensure the worker has database connectivity
4. Verify reminder statuses are being updated correctly

### 2. Duplicate Notifications

**Problem:** Users receive multiple notifications for the same reminder.

**Solution:**
1. Check that reminders are properly marked as notified
2. Verify database transactions or atomic updates
3. Implement idempotency checks in notification logic
4. Review worker scheduling intervals

## Testing Issues

### 1. Tests Fail Due to Database State

**Problem:** Tests fail because of leftover data from previous runs.

**Solution:**
1. Implement test database isolation
2. Use beforeEach/afterEach hooks to clean up data
3. Use separate database for testing
4. Implement factory patterns for test data

### 2. Async Test Failures

**Problem:** Tests involving asynchronous operations fail intermittently.

**Solution:**
1. Ensure all async operations are properly awaited
2. Use done() callbacks correctly in callback-based async tests
3. Increase test timeouts for slow operations
4. Mock external services where possible

## Performance Issues

### 1. Slow Page Loads

**Problem:** Pages take too long to load, especially with many reminders.

**Solution:**
1. Implement pagination or infinite scrolling
2. Optimize database queries with proper indexing
3. Use caching for frequently accessed data
4. Implement lazy loading for components

### 2. High Memory Usage

**Problem:** Application consumes excessive memory over time.

**Solution:**
1. Check for memory leaks in JavaScript code
2. Optimize large data structures
3. Implement proper cleanup in useEffect hooks
4. Monitor memory usage with browser dev tools

## Security Issues

### 1. Vulnerability Scans Flag Dependencies

**Problem:** Security tools report vulnerabilities in npm packages.

**Solution:**
1. Run `npm audit` to identify vulnerabilities
2. Update vulnerable packages to patched versions
3. Use `npm audit fix` for automatic fixes
4. Consider using npm shrinkwrap for dependency locking

### 2. Authentication Bypass Attempts

**Problem:** Suspicious activity suggesting attempts to bypass authentication.

**Solution:**
1. Implement rate limiting on authentication endpoints
2. Add logging for failed authentication attempts
3. Consider implementing CAPTCHA for suspicious activity
4. Monitor and review access logs regularly

## Deployment Issues

### 1. Production Build Fails

**Problem:** Application builds successfully in development but fails in production.

**Solution:**
1. Check environment-specific configuration
2. Verify all required environment variables are set
3. Ensure production dependencies are installed
4. Check build logs for specific error messages

### 2. SSL/HTTPS Configuration

**Problem:** Mixed content warnings or SSL handshake failures.

**Solution:**
1. Ensure all API endpoints use HTTPS in production
2. Update frontend to use secure cookies
3. Configure reverse proxy (nginx/Apache) correctly
4. Verify SSL certificates are valid and properly installed

## Browser Compatibility

### 1. Features Not Working in Specific Browsers

**Problem:** Application works in Chrome but fails in other browsers.

**Solution:**
1. Check browser support for JavaScript features used
2. Add polyfills for older browsers
3. Test in target browsers during development
4. Use Babel to transpile modern JavaScript

## Monitoring and Debugging

### 1. Lack of Visibility into Issues

**Problem:** Problems occur in production but are difficult to diagnose.

**Solution:**
1. Implement comprehensive logging
2. Add error boundaries in React components
3. Use monitoring tools like Sentry for error tracking
4. Implement health check endpoints
5. Add performance monitoring

This troubleshooting guide should help resolve most common issues encountered with the Student Revision Reminder App. For issues not covered here, please check the application logs and consult the development team.
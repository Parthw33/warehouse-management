# Troubleshooting Guide

## Server Action Errors

### Error: "Failed to find Server Action"
This error occurs when there's a mismatch between the server action hash and what the client is trying to call.

**Solutions:**
1. Clear browser cache and hard refresh (`Ctrl+Shift+R`)
2. Run `npm run clear-cache` to clear build cache
3. Restart the development server: `npm run dev`

### Error: "Cannot find module '.next/server/pages/_document.js'"
This error occurs when the Next.js build is corrupted or incomplete.

**Solutions:**
1. Stop all Node.js processes: `taskkill /f /im node.exe`
2. Clear build cache: `npm run clear-cache`
3. Regenerate Prisma client: `npx prisma generate`
4. Restart development server: `npm run dev`

## Common Issues and Solutions

### Permission Errors on Windows
If you encounter permission errors when clearing cache:

1. Close all terminals and VS Code
2. Run as Administrator if needed
3. Manually delete the `.next` folder
4. Restart your computer if issues persist

### Module Resolution Errors
If you see module resolution errors:

1. Clear npm cache: `npm cache clean --force`
2. Delete node_modules: `Remove-Item -Recurse -Force node_modules`
3. Reinstall dependencies: `npm install`
4. Regenerate Prisma client: `npx prisma generate`

### Development Server Issues
If the development server won't start:

1. Check if port 3000 is in use: `netstat -ano | findstr :3000`
2. Kill the process using the port
3. Clear cache and restart: `npm run clear-cache && npm run dev`

## Prevention Tips

1. **Always use the clear-cache script** when experiencing server action issues
2. **Don't interrupt builds** - let them complete
3. **Keep your dependencies updated** regularly
4. **Use the retry logic** implemented in the code for server actions

## Quick Fix Commands

```bash
# Clear all cache and restart
npm run clear-cache
npx prisma generate
npm run dev

# If that doesn't work, try a full reset
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force .next
npm install
npx prisma generate
npm run dev
``` 
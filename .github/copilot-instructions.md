# M-Files UIX Laravel Integration - AI Coding Agent Instructions

## Project Overview
This is an M-Files User Interface Extensibility (UIX) Version 2 application that embeds a Laravel web application inside M-Files. When a user selects exactly one object in M-Files, a custom tab appears showing object-specific data fetched from an external Laravel endpoint.

## Architecture

### Core Components
- **`dist/appdef.xml`**: Application manifest defining the UIX module, dashboards, and metadata (GUID: `B8F4E7A2-9D3C-4E1F-8B6A-2C5D9E8F1A3B`)
- **`dist/main.js`**: Event-driven UIX logic handling M-Files events and object selection
- **`dist/dashboard.html`**: Dashboard container with test mode UI for URL preview
- **`dist/style.css`**: Dashboard styling

### M-Files UIX Event Flow
The application follows this event chain:
1. `OnNewShellUI` → Register for `NewShellFrame` events
2. `NewShellFrame` → Register for `Started` events
3. `Started` → Create dashboard tab, register for `NewShellListing` events
4. `NewShellListing` → Register for `SelectionChanged` events
5. `SelectionChanged` → Update dashboard URL and visibility based on selection

**Critical Pattern**: Always register event handlers **before** the events fire. Store tab references in `shellFrame._laravelTab` for later updates.

### Object Data Structures
M-Files Web v2 uses nested structures for object versions:
```javascript
objVer.object_info.obj_id.type                    // Object Type ID
objVer.object_info.obj_id.item_id.internal_id    // Object ID
objVer.version_info.version.internal_version      // Version number
```

Handle both Web v2 and Desktop client structures when accessing object properties.

### Dashboard Communication
The dashboard receives URLs via three mechanisms (in priority order):
1. `window.postMessage` with `{ type: 'LARAVEL_URL', url: '...' }`
2. `sessionStorage.getItem('LaravelIntegrationUrl')`
3. `window.name` (legacy fallback)

Use `sessionStorage` for persistence across dashboard reloads. The dashboard polls `sessionStorage` every 750ms to detect changes.

## Development Workflows

### Building & Packaging
```powershell
# From the dist/ directory
Compress-Archive -Path * -DestinationPath ..\LaravelIntegration.zip
Rename-Item ..\LaravelIntegration.zip LaravelIntegration.mfappx
```
**Important**: Zip the *contents* of `dist/`, not the folder itself. The `.mfappx` file is a renamed ZIP archive.

### Testing with Test Mode
`dashboard.html` includes a test mode that displays generated URLs without iframe loading. Enable by keeping the test mode HTML intact. When ready for production, replace test mode content with:
```html
<iframe id="laravel-iframe" sandbox="allow-same-origin allow-scripts allow-forms"></iframe>
```

### Configuration
All environment-specific settings live in the `CONFIG` object at the top of `main.js`:
- `laravelBaseUrl`: Full URL to Laravel endpoint
- `secretKey`: Shared secret for authentication (⚠️ use vault config in production)
- `dashboardId`: Must match the `<dashboard id>` in `appdef.xml`
- `tabName`: Display name for the M-Files tab

## Project-Specific Conventions

### Console Logging Pattern
All logs use the prefix `[Laravel Integration]` for easy filtering:
```javascript
console.log('[Laravel Integration] Selection changed, count:', count);
```

### Error Handling
This is demonstration code with minimal error handling. When enhancing:
- Wrap M-Files API calls in try-catch blocks
- Validate object data structure before accessing nested properties
- Provide user-friendly fallbacks when external requests fail

### URL Parameter Contract
The Laravel endpoint receives these query parameters:
- `objectType`, `objectID`, `objectVersion` (integers)
- `username` (string, currently hardcoded to "unknown")
- `secret` (string, authentication key)

Changes to this contract require coordinated updates to both M-Files UIX and Laravel backend.

### Tab Visibility Logic
The tab is **only visible** when exactly 1 object is selected. For 0 or 2+ objects, call `laravelTab.SetVisible(false)`. This prevents errors and avoids ambiguous context.

## Common Modifications

### Adding URL Parameters
Extend the `URLSearchParams` construction in `main.js`:
```javascript
const params = new URLSearchParams({
    objectType: objectType.toString(),
    objectID: objectID.toString(),
    objectVersion: (objectVersion || 1).toString(),
    username: username,
    secret: CONFIG.secretKey,
    customParam: "value"  // Add here
});
```

### Changing Tab Behavior
To show tab for multiple objects, modify the selection check in `getSelectionChangedHandler()`. Be aware this changes the single-object contract with Laravel.

### Debugging
- Open browser DevTools (F12) in M-Files client
- Check Console for `[Laravel Integration]` logs
- Inspect Network tab for Laravel endpoint requests
- Use test mode in `dashboard.html` to verify URL generation

## Security Notes
- **Never commit production secrets** to `main.js`
- Use M-Files vault configuration for production API keys
- Ensure Laravel endpoint validates the `secret` parameter
- Require HTTPS for all external endpoints
- Configure CORS headers in Laravel to restrict origins

## Language
Project documentation is in Dutch (Nederlands). Code comments and console logs are in English. User-facing strings (tab names, error messages) use Dutch.

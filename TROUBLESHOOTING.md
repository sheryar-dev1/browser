# 🔧 Chrome Clone Troubleshooting Guide

## Common Issues and Solutions

### 1. Browser Not Starting
**Problem**: App doesn't start or shows errors

**Solutions**:
```bash
# Make sure you're in the right directory
cd /home/sheryar/chrome-clone

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Start with debug mode
npm start
```

### 2. Search Not Working
**Problem**: Address bar search doesn't work

**Solutions**:
- Make sure you're typing in the address bar (not a search box on a webpage)
- Press Enter after typing your search term
- Try typing a full URL like `https://www.google.com`

### 3. Tabs Not Working
**Problem**: Can't create new tabs or switch between tabs

**Solutions**:
- Click the `+` button in the title bar to create a new tab
- Click on any tab to switch to it
- Hover over a tab to see the close button (`×`)

### 4. Navigation Buttons Not Working
**Problem**: Back/Forward/Refresh buttons don't work

**Solutions**:
- Make sure you're on a webpage (not the test page)
- Try navigating to a website first
- Check if the buttons are enabled (not grayed out)

### 5. Panels Not Opening
**Problem**: Bookmarks, History, Settings panels don't open

**Solutions**:
- Click the star icon for bookmarks
- Click the clock icon for history  
- Click the gear icon for settings
- Make sure you're clicking the right buttons in the title bar

### 6. Webview Not Loading
**Problem**: Pages don't load in the browser

**Solutions**:
- Check your internet connection
- Try refreshing the page
- Try a different website
- Check the console for errors (F12)

## Testing the Browser

### Step 1: Basic Functionality
1. Start the browser: `npm start`
2. You should see the test page
3. Try clicking the `+` button to create a new tab
4. Type `google.com` in the address bar and press Enter

### Step 2: Test Navigation
1. Go to a website (like google.com)
2. Click some links on the website
3. Try the back and forward buttons
4. Try the refresh button

### Step 3: Test Features
1. Click the star icon to open bookmarks
2. Click the clock icon to open history
3. Click the gear icon to open settings
4. Try adding a bookmark

### Step 4: Test Search
1. Type a search term in the address bar
2. Press Enter
3. You should see search results

## Debug Mode

To run the browser in debug mode:

```bash
npm run dev
```

This will open the browser with developer tools enabled, so you can see any errors.

## Console Commands

Open the browser console (F12) and run these commands to test:

```javascript
// Check if browser manager exists
console.log(window.browserManager);

// Check active tab
console.log(window.browserManager.activeTabId);

// Check number of tabs
console.log(window.browserManager.tabs.length);

// Test navigation
window.browserManager.navigateToUrl('https://www.google.com');
```

## Common Error Messages

### "Electron API is not available"
- Make sure you're running the app with `npm start`
- Check that preload.js is working

### "Webview not found"
- Check that webviewTag is enabled in main.js
- Make sure the webview container exists

### "Navigation error"
- Check your internet connection
- Try a different URL
- Check if the URL is valid

## Getting Help

If you're still having issues:

1. Check the console for error messages
2. Try the debug mode
3. Make sure all files are in the correct location
4. Check that Node.js and npm are installed correctly

## File Structure Check

Make sure you have all these files:
```
chrome-clone/
├── main.js
├── preload.js
├── index.html
├── styles.css
├── renderer.js
├── test.html
├── package.json
├── assets/
└── node_modules/
```

If any files are missing, the browser won't work properly. 
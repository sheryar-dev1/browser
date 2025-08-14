const { app, BrowserWindow, Menu, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const Store = require('electron-store');

const store = new Store();

let mainWindow;

function createWindow() {
  // Get screen dimensions
  const { screen } = require('electron');
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;
  
  // Create the browser window with Chrome-like properties
  mainWindow = new BrowserWindow({
    width: width,
    height: height,
    x: 0,
    y: 0,
    minWidth: 400,
    minHeight: 600,
    show: false,
    titleBarStyle: 'hidden',
    frame: false,
    fullscreen: false,
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: true,
      plugins: true,
      experimentalFeatures: true,
      webgl: true,
      enableWebCodecs: true,
      enableBlinkFeatures: 'WebCodecs',
      devTools: true
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#ffffff'
  });

  // Load the index.html file
  mainWindow.loadFile('index.html');

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // Enable developer tools
    mainWindow.webContents.openDevTools();
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

// Create window when app is ready
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers for window controls
ipcMain.handle('window-minimize', () => {
  mainWindow.minimize();
});

ipcMain.handle('window-maximize', () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
  return mainWindow.isMaximized();
});

ipcMain.handle('window-close', () => {
  mainWindow.close();
});

ipcMain.handle('window-is-maximized', () => {
  return mainWindow.isMaximized();
});

// Handle new tab creation
ipcMain.handle('create-new-tab', () => {
  mainWindow.webContents.send('create-new-tab');
});

// Handle tab navigation
ipcMain.handle('navigate-tab', (event, tabId, url) => {
  mainWindow.webContents.send('navigate-tab', tabId, url);
});

// Handle tab close
ipcMain.handle('close-tab', (event, tabId) => {
  mainWindow.webContents.send('close-tab', tabId);
});

// Handle tab switch
ipcMain.handle('switch-tab', (event, tabId) => {
  mainWindow.webContents.send('switch-tab', tabId);
});

// Handle refresh
ipcMain.handle('refresh-page', () => {
  mainWindow.webContents.send('refresh-page');
});

// Handle back navigation
ipcMain.handle('go-back', () => {
  mainWindow.webContents.send('go-back');
});

// Handle forward navigation
ipcMain.handle('go-forward', () => {
  mainWindow.webContents.send('go-forward');
});

// Handle home navigation
ipcMain.handle('go-home', () => {
  mainWindow.webContents.send('go-home');
});

// Handle bookmarks
ipcMain.handle('add-bookmark', (event, url, title) => {
  const bookmarks = store.get('bookmarks', []);
  bookmarks.push({ url, title, date: new Date().toISOString() });
  store.set('bookmarks', bookmarks);
  mainWindow.webContents.send('bookmarks-updated', bookmarks);
});

ipcMain.handle('get-bookmarks', () => {
  return store.get('bookmarks', []);
});

ipcMain.handle('remove-bookmark', (event, url) => {
  const bookmarks = store.get('bookmarks', []);
  const filtered = bookmarks.filter(bookmark => bookmark.url !== url);
  store.set('bookmarks', filtered);
  mainWindow.webContents.send('bookmarks-updated', filtered);
});

// Handle history
ipcMain.handle('add-history', (event, url, title) => {
  const history = store.get('history', []);
  history.unshift({ url, title, date: new Date().toISOString() });
  // Keep only last 1000 entries
  if (history.length > 1000) {
    history.splice(1000);
  }
  store.set('history', history);
});

ipcMain.handle('get-history', () => {
  return store.get('history', []);
});

ipcMain.handle('clear-history', () => {
  store.delete('history');
  mainWindow.webContents.send('history-cleared');
});

// Handle downloads
ipcMain.handle('download-file', (event, url, filename) => {
  console.log('Downloading:', filename, 'from:', url);
  
  // Set up download with custom filename
  mainWindow.webContents.session.once('will-download', (event, item, webContents) => {
    // Set the custom filename
    const downloadPath = path.join(app.getPath('downloads'), filename);
    item.setSavePath(downloadPath);
    
    console.log('Download started:', filename);
    
    item.on('updated', (event, state) => {
      if (state === 'interrupted') {
        console.log('Download interrupted:', filename);
      } else if (state === 'progressing') {
        if (item.isPaused()) {
          console.log('Download paused:', filename);
        } else {
          console.log(`Download progress: ${filename} - ${item.getReceivedBytes()}/${item.getTotalBytes()}`);
        }
      }
    });
    
    item.once('done', (event, state) => {
      if (state === 'completed') {
        console.log('Download completed:', filename);
      } else {
        console.log('Download failed:', filename, state);
      }
    });
  });
  
  // Start the download
  mainWindow.webContents.downloadURL(url);
});

// Handle settings
ipcMain.handle('get-settings', () => {
  return store.get('settings', {
    homepage: 'https://www.google.com',
    searchEngine: 'google',
    downloadPath: app.getPath('downloads'),
    enableExtensions: false,
    theme: 'light'
  });
});

ipcMain.handle('save-settings', (event, settings) => {
  store.set('settings', settings);
  mainWindow.webContents.send('settings-updated', settings);
}); 
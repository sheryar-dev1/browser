const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimizeWindow: () => ipcRenderer.invoke('window-minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window-maximize'),
  closeWindow: () => ipcRenderer.invoke('window-close'),
  isWindowMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  
  // Tab management
  createNewTab: () => ipcRenderer.invoke('create-new-tab'),
  navigateTab: (tabId, url) => ipcRenderer.invoke('navigate-tab', tabId, url),
  closeTab: (tabId) => ipcRenderer.invoke('close-tab', tabId),
  switchTab: (tabId) => ipcRenderer.invoke('switch-tab', tabId),
  
  // Navigation
  refreshPage: () => ipcRenderer.invoke('refresh-page'),
  goBack: () => ipcRenderer.invoke('go-back'),
  goForward: () => ipcRenderer.invoke('go-forward'),
  goHome: () => ipcRenderer.invoke('go-home'),
  
  // Bookmarks
  addBookmark: (url, title) => ipcRenderer.invoke('add-bookmark', url, title),
  getBookmarks: () => ipcRenderer.invoke('get-bookmarks'),
  removeBookmark: (url) => ipcRenderer.invoke('remove-bookmark', url),
  
  // History
  addHistory: (url, title) => ipcRenderer.invoke('add-history', url, title),
  getHistory: () => ipcRenderer.invoke('get-history'),
  clearHistory: () => ipcRenderer.invoke('clear-history'),
  
  // Downloads
  downloadFile: (url, filename) => ipcRenderer.invoke('download-file', url, filename),
  
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  
  // Event listeners
  on: (channel, callback) => {
    // Whitelist channels
    const validChannels = [
      'create-new-tab',
      'navigate-tab',
      'close-tab',
      'switch-tab',
      'refresh-page',
      'go-back',
      'go-forward',
      'go-home',
      'bookmarks-updated',
      'history-cleared',
      'settings-updated'
    ];
    
    if (validChannels.includes(channel)) {
      // Deliberately strip event as it includes `sender`
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },
  
  removeAllListeners: (channel) => {
    const validChannels = [
      'create-new-tab',
      'navigate-tab',
      'close-tab',
      'switch-tab',
      'refresh-page',
      'go-back',
      'go-forward',
      'go-home',
      'bookmarks-updated',
      'history-cleared',
      'settings-updated'
    ];
    
    if (validChannels.includes(channel)) {
      ipcRenderer.removeAllListeners(channel);
    }
  }
}); 
// Browser state management
class BrowserManager {
    constructor() {
        this.tabs = [];
        this.activeTabId = null;
        this.settings = {
            homepage: 'https://www.google.com',
            searchEngine: 'google',
            theme: 'light'
        };
        this.bookmarks = [];
        this.history = [];
        this.geminiApiKey = 'AIzaSyC9aPmVWmohmRrrdU2FGK-XsoBofV1PUFM';
        
        this.init();
    }

    async init() {
        await this.loadSettings();
        await this.loadBookmarks();
        await this.loadHistory();
        this.setupEventListeners();
        this.createInitialTab();
        this.updateWindowControls();
    }

    async loadSettings() {
        try {
            this.settings = await window.electronAPI.getSettings();
        } catch (error) {
            console.error('Failed to load settings:', error);
        }
    }

    async loadBookmarks() {
        try {
            this.bookmarks = await window.electronAPI.getBookmarks();
        } catch (error) {
            console.error('Failed to load bookmarks:', error);
        }
    }

    async loadHistory() {
        try {
            this.history = await window.electronAPI.getHistory();
        } catch (error) {
            console.error('Failed to load history:', error);
        }
    }

    setupEventListeners() {
        // Window controls
        document.getElementById('minimizeBtn').addEventListener('click', () => {
            window.electronAPI.minimizeWindow();
        });

        document.getElementById('maximizeBtn').addEventListener('click', async () => {
            const isMaximized = await window.electronAPI.maximizeWindow();
            this.updateMaximizeButton(isMaximized);
        });

        document.getElementById('closeBtn').addEventListener('click', () => {
            window.electronAPI.closeWindow();
        });

        // Navigation controls
        document.getElementById('backBtn').addEventListener('click', () => {
            this.goBack();
        });

        document.getElementById('forwardBtn').addEventListener('click', () => {
            this.goForward();
        });

        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.refreshPage();
        });

        document.getElementById('homeBtn').addEventListener('click', () => {
            this.goHome();
        });

        // Address bar
        const addressInput = document.getElementById('addressInput');
        addressInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const input = addressInput.value.trim();
                console.log('Address bar input:', input);
                
                if (input) {
                    // Show what we're navigating to
                    const processedUrl = this.processUrl(input);
                    console.log('Navigating to:', processedUrl);
                    
                    // Update address bar to show the processed URL immediately
                    if (processedUrl.startsWith('https://www.google.com/search')) {
                        // For search queries, keep the original input
                        addressInput.value = input;
                    } else {
                        // For URLs, show the full URL
                        addressInput.value = processedUrl;
                    }
                    
                    this.navigateToUrl(input);
                }
            }
        });
        
        // Also handle bookmark button
        document.getElementById('bookmarkBtn').addEventListener('click', () => {
            if (this.activeTabId) {
                const webview = this.getActiveWebview();
                if (webview) {
                    this.addBookmark(webview.src, webview.getTitle());
                }
            }
        });

        // Action buttons
        document.getElementById('newTabBtn').addEventListener('click', () => {
            this.createNewTab();
        });

        document.getElementById('bookmarksBtn').addEventListener('click', () => {
            this.toggleBookmarksPanel();
        });

        document.getElementById('historyBtn').addEventListener('click', () => {
            this.toggleHistoryPanel();
        });

        document.getElementById('downloadsBtn').addEventListener('click', () => {
            this.toggleDownloadsPanel();
        });

        document.getElementById('aiBtn').addEventListener('click', () => {
            this.toggleAiPanel();
        });

        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.toggleSettingsPanel();
        });

        // Panel close buttons
        document.getElementById('bookmarksPanelClose').addEventListener('click', () => {
            this.hideBookmarksPanel();
        });

        document.getElementById('historyPanelClose').addEventListener('click', () => {
            this.hideHistoryPanel();
        });

        document.getElementById('downloadsPanelClose').addEventListener('click', () => {
            this.hideDownloadsPanel();
        });

        document.getElementById('aiPanelClose').addEventListener('click', () => {
            this.hideAiPanel();
        });

        document.getElementById('settingsPanelClose').addEventListener('click', () => {
            this.hideSettingsPanel();
        });

        // AI Assistant
        document.getElementById('aiSendBtn').addEventListener('click', () => {
            this.sendAiMessage();
        });

        document.getElementById('aiInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.sendAiMessage();
            }
        });

        // Settings
        document.getElementById('saveSettingsBtn').addEventListener('click', () => {
            this.saveSettings();
        });

        // Error handling
        document.getElementById('errorBackBtn').addEventListener('click', () => {
            this.goBack();
        });

        // IPC event listeners
        window.electronAPI.on('create-new-tab', () => {
            this.createNewTab();
        });

        window.electronAPI.on('navigate-tab', (tabId, url) => {
            this.navigateTab(tabId, url);
        });

        window.electronAPI.on('close-tab', (tabId) => {
            this.closeTab(tabId);
        });

        window.electronAPI.on('switch-tab', (tabId) => {
            this.switchTab(tabId);
        });

        window.electronAPI.on('refresh-page', () => {
            this.refreshPage();
        });

        window.electronAPI.on('go-back', () => {
            this.goBack();
        });

        window.electronAPI.on('go-forward', () => {
            this.goForward();
        });

        window.electronAPI.on('go-home', () => {
            this.goHome();
        });

        window.electronAPI.on('bookmarks-updated', (bookmarks) => {
            this.bookmarks = bookmarks;
            this.updateBookmarksPanel();
        });

        window.electronAPI.on('history-cleared', () => {
            this.history = [];
            this.updateHistoryPanel();
        });

        window.electronAPI.on('settings-updated', (settings) => {
            this.settings = settings;
        });
    }

    createInitialTab() {
        this.createNewTab();
    }

    createNewTab(url = null) {
        const tabId = 'tab_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        const tab = {
            id: tabId,
            url: url || this.settings.homepage,
            title: 'New Tab',
            favicon: null,
            loading: false,
            canGoBack: false,
            canGoForward: false
        };

        this.tabs.push(tab);
        this.createTabElement(tab);
        this.switchTab(tabId);
        
        // Delay navigation to ensure webview is ready
        setTimeout(() => {
            this.navigateTab(tabId, tab.url);
        }, 500);
    }

    createTabElement(tab) {
        const tabsContainer = document.getElementById('browserTabs');
        const tabElement = document.createElement('div');
        tabElement.className = 'tab';
        tabElement.dataset.tabId = tab.id;

        tabElement.innerHTML = `
            <div class="tab-content">
                <img class="tab-favicon" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSIjOWFhMGE2Ii8+CjxwYXRoIGQ9Ik04IDRMMTIgOEw4IDEyVjRaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K" alt="favicon">
                <span class="tab-title">${tab.title}</span>
                <button class="tab-close" title="Close tab">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Tab click event
        tabElement.addEventListener('click', (e) => {
            if (!e.target.closest('.tab-close')) {
                this.switchTab(tab.id);
            }
        });

        // Tab close event
        const closeBtn = tabElement.querySelector('.tab-close');
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(tab.id);
        });

        tabsContainer.appendChild(tabElement);

        // Create webview
        this.createWebview(tab);
    }

    createWebview(tab) {
        const container = document.getElementById('webviewContainer');
        const webview = document.createElement('webview');
        
        webview.id = `webview_${tab.id}`;
        webview.src = tab.url;
        webview.dataset.tabId = tab.id;
        webview.style.width = '100%';
        webview.style.height = '100%';
        webview.style.display = 'none';
        webview.style.border = 'none';
        webview.style.outline = 'none';
        webview.style.flex = '1';
        webview.style.minHeight = '0';
        
        // Enable webview features
        webview.setAttribute('webpreferences', 'contextIsolation=yes, nodeIntegration=no, webSecurity=yes, allowRunningInsecureContent=no');
        webview.setAttribute('allowpopups', '');
        webview.setAttribute('partition', 'persist:main');
        webview.setAttribute('useragent', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        
        // Webview event listeners
        webview.addEventListener('did-start-loading', () => {
            console.log('Webview started loading:', tab.url);
            this.updateTabLoading(tab.id, true);
            this.showRefreshButtonLoading();
        });

        webview.addEventListener('did-stop-loading', () => {
            console.log('Webview stopped loading');
            this.updateTabLoading(tab.id, false);
            this.hideRefreshButtonLoading();
        });

        webview.addEventListener('did-finish-load', () => {
            console.log('Webview finished loading');
            this.updateTabInfo(tab.id);
            this.hideErrorOverlay();
            
            // Inject CSS again after page loads
            this.injectFooterHidingCSS(webview);
        });

        webview.addEventListener('did-fail-load', (e) => {
            console.error('Webview failed to load:', e);
            this.handleLoadError(tab.id, e);
        });

        webview.addEventListener('dom-ready', () => {
            console.log('Webview DOM ready');
            this.updateTabInfo(tab.id);
            
            // Inject CSS as soon as DOM is ready
            this.injectFooterHidingCSS(webview);
        });

        webview.addEventListener('console-message', (e) => {
            console.log('Webview console:', e.message);
        });

        webview.addEventListener('page-title-updated', (e) => {
            this.updateTabTitle(tab.id, e.title);
        });

        webview.addEventListener('page-favicon-updated', (e) => {
            this.updateTabFavicon(tab.id, e.favicons[0]);
        });

        webview.addEventListener('did-navigate', (e) => {
            this.updateTabUrl(tab.id, e.url);
            this.updateAddressBar(e.url);
            this.addToHistory(e.url, '');
        });

        webview.addEventListener('did-navigate-in-page', (e) => {
            this.updateTabUrl(tab.id, e.url);
            this.updateAddressBar(e.url);
        });

        webview.addEventListener('new-window', (e) => {
            this.createNewTab(e.url);
        });

        container.appendChild(webview);
        
        // Test if webview is working
        setTimeout(() => {
            if (webview && webview.src) {
                console.log('Webview created successfully for tab:', tab.id);
                console.log('Webview src:', webview.src);
            }
        }, 1000);
    }

    injectFooterHidingCSS(webview) {
        const css = `
            /* Hide Google footer elements immediately */
            .fbar, 
            .uU7dJb,
            div[data-ved] + div:last-child,
            .KxwPGc,
            .country {
                display: none !important;
                visibility: hidden !important;
            }
            
            /* Hide the bottom links section */
            div[style*="position:absolute"][style*="bottom"] {
                display: none !important;
            }
            
            /* Remove bottom padding from body */
            body {
                padding-bottom: 0 !important;
            }
        `;
        
        try {
            webview.insertCSS(css);
            console.log('Footer hiding CSS injected');
        } catch (error) {
            console.log('Could not inject CSS:', error);
        }
    }

    switchTab(tabId) {
        // Update active tab
        this.activeTabId = tabId;
        
        // Update tab elements
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        
        const activeTabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
        if (activeTabElement) {
            activeTabElement.classList.add('active');
        }

        // Update webviews
        document.querySelectorAll('webview').forEach(webview => {
            webview.style.display = 'none';
            webview.classList.remove('active');
        });
        
        const activeWebview = document.getElementById(`webview_${tabId}`);
        if (activeWebview) {
            activeWebview.style.display = 'flex';
            activeWebview.style.flex = '1';
            activeWebview.style.height = '100%';
            activeWebview.classList.add('active');
            this.updateAddressBar(activeWebview.src);
            this.updateNavigationState(tabId);
            console.log('Switched to tab:', tabId, 'URL:', activeWebview.src);
        }
    }

    closeTab(tabId) {
        if (this.tabs.length <= 1) {
            return; // Don't close the last tab
        }

        const tabIndex = this.tabs.findIndex(tab => tab.id === tabId);
        if (tabIndex === -1) return;

        // Remove tab from array
        this.tabs.splice(tabIndex, 1);

        // Remove tab element
        const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
        if (tabElement) {
            tabElement.remove();
        }

        // Remove webview
        const webview = document.getElementById(`webview_${tabId}`);
        if (webview) {
            webview.remove();
        }

        // Switch to another tab
        if (this.activeTabId === tabId) {
            const newActiveTab = this.tabs[Math.max(0, tabIndex - 1)];
            this.switchTab(newActiveTab.id);
        }
    }

    navigateTab(tabId, url) {
        const webview = document.getElementById(`webview_${tabId}`);
        if (webview) {
            const processedUrl = this.processUrl(url);
            console.log('Navigating to:', processedUrl);
            try {
                webview.loadURL(processedUrl);
                console.log('✅ Navigation successful');
            } catch (error) {
                console.error('Navigation error:', error);
                // Retry after delay
                setTimeout(() => {
                    try {
                        console.log('🔄 Retrying navigation...');
                        webview.loadURL(processedUrl);
                    } catch (retryError) {
                        console.error('Retry failed, loading Google:', retryError);
                        webview.loadURL('https://www.google.com');
                    }
                }, 1000);
            }
        } else {
            console.error('Webview not found for tab:', tabId);
        }
    }

    processUrl(url) {
        if (!url) return this.settings.homepage;
        
        // Trim whitespace
        url = url.trim();
        
        // If it already has a protocol, use it as is
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        
        // Fix the file:// issue - if it contains google.com, redirect to actual Google
        if (url.includes('google.com')) {
            return 'https://www.google.com';
        }
        
        // Common site shortcuts
        const shortcuts = {
            'youtube': 'https://www.youtube.com',
            'gmail': 'https://mail.google.com',
            'facebook': 'https://www.facebook.com',
            'twitter': 'https://www.twitter.com',
            'instagram': 'https://www.instagram.com',
            'github': 'https://www.github.com',
            'stackoverflow': 'https://stackoverflow.com',
            'reddit': 'https://www.reddit.com'
        };
        
        // Check for shortcuts
        const lowerUrl = url.toLowerCase();
        if (shortcuts[lowerUrl]) {
            return shortcuts[lowerUrl];
        }
        
        // If it looks like a domain (contains dot and no spaces), add https://
        if (url.includes('.') && !url.includes(' ') && !url.includes('?')) {
            // Common domain patterns
            if (url.match(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/)) {
                return `https://${url}`;
            }
        }
        
        // If it's localhost or IP address
        if (url.startsWith('localhost') || url.match(/^\d+\.\d+\.\d+\.\d+/)) {
            return `http://${url}`;
        }
        
        // Otherwise, treat as search query
        return this.getSearchUrl(url);
    }

    getSearchUrl(query) {
        return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    }

    navigateToUrl(url) {
        if (this.activeTabId) {
            this.navigateTab(this.activeTabId, url);
        }
    }

    goBack() {
        const webview = this.getActiveWebview();
        if (webview && webview.canGoBack()) {
            webview.goBack();
        }
    }

    goForward() {
        const webview = this.getActiveWebview();
        if (webview && webview.canGoForward()) {
            webview.goForward();
        }
    }

    refreshPage() {
        const webview = this.getActiveWebview();
        if (webview) {
            webview.reload();
        }
    }

    goHome() {
        this.navigateToUrl(this.settings.homepage);
    }

    getActiveWebview() {
        if (!this.activeTabId) return null;
        return document.getElementById(`webview_${this.activeTabId}`);
    }

    updateTabLoading(tabId, loading) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            tab.loading = loading;
            this.updateTabElement(tabId);
        }
    }

    updateTabInfo(tabId) {
        const webview = document.getElementById(`webview_${tabId}`);
        if (!webview) return;

        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            tab.url = webview.src;
            tab.title = webview.getTitle();
            tab.canGoBack = webview.canGoBack();
            tab.canGoForward = webview.canGoForward();
            
            this.updateTabElement(tabId);
            this.updateNavigationState(tabId);
            
            if (tabId === this.activeTabId) {
                this.updateAddressBar(tab.url);
            }
        }
    }

    updateTabElement(tabId) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
        if (!tabElement) return;

        const titleElement = tabElement.querySelector('.tab-title');
        const faviconElement = tabElement.querySelector('.tab-favicon');

        if (titleElement) {
            titleElement.textContent = tab.title;
        }

        if (faviconElement && tab.favicon) {
            faviconElement.src = tab.favicon;
        }
    }

    updateTabTitle(tabId, title) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            tab.title = title;
            this.updateTabElement(tabId);
        }
    }

    updateTabFavicon(tabId, favicon) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            tab.favicon = favicon;
            this.updateTabElement(tabId);
        }
    }

    updateTabUrl(tabId, url) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            tab.url = url;
        }
    }

    updateAddressBar(url) {
        const addressInput = document.getElementById('addressInput');
        if (addressInput) {
            addressInput.value = url;
        }
    }

    updateNavigationState(tabId) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        const backBtn = document.getElementById('backBtn');
        const forwardBtn = document.getElementById('forwardBtn');

        if (backBtn) {
            backBtn.disabled = !tab.canGoBack;
        }

        if (forwardBtn) {
            forwardBtn.disabled = !tab.canGoForward;
        }
    }

    handleLoadError(tabId, error) {
        console.error('Load error:', error);
        this.hideRefreshButtonLoading();
        
        // Don't retry if it's already Google.com to prevent infinite loops
        const webview = document.getElementById(`webview_${tabId}`);
        if (webview && !webview.src.includes('google.com')) {
            console.log('Trying fallback to Google...');
            try {
                webview.loadURL('https://www.google.com');
            } catch (fallbackError) {
                console.error('Fallback failed:', fallbackError);
                this.showErrorOverlay();
            }
        } else {
            console.log('Already on Google or webview not found, showing error overlay');
            this.showErrorOverlay();
        }
    }

    showLoadingOverlay() {
        // Don't show the center loading overlay anymore
        // const overlay = document.getElementById('loadingOverlay');
        // if (overlay) {
        //     overlay.style.display = 'flex';
        // }
    }

    hideLoadingOverlay() {
        // Don't show the center loading overlay anymore
        // const overlay = document.getElementById('loadingOverlay');
        // if (overlay) {
        //     overlay.style.display = 'none';
        // }
    }

    showRefreshButtonLoading() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            const icon = refreshBtn.querySelector('i');
            if (icon) {
                icon.className = 'fas fa-spinner fa-spin';
            }
        }
    }

    hideRefreshButtonLoading() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            const icon = refreshBtn.querySelector('i');
            if (icon) {
                icon.className = 'fas fa-redo';
            }
        }
    }

    showErrorOverlay() {
        const overlay = document.getElementById('errorOverlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
    }

    hideErrorOverlay() {
        const overlay = document.getElementById('errorOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }

    addToHistory(url, title) {
        window.electronAPI.addHistory(url, title);
    }

    async addBookmark(url, title) {
        await window.electronAPI.addBookmark(url, title);
    }

    async removeBookmark(url) {
        await window.electronAPI.removeBookmark(url);
    }

    toggleBookmarksPanel() {
        const panel = document.getElementById('bookmarksPanel');
        if (panel.style.display === 'block') {
            this.hideBookmarksPanel();
        } else {
            this.showBookmarksPanel();
        }
    }

    showBookmarksPanel() {
        this.hideAllPanels();
        const panel = document.getElementById('bookmarksPanel');
        panel.style.display = 'block';
        this.updateBookmarksPanel();
    }

    hideBookmarksPanel() {
        const panel = document.getElementById('bookmarksPanel');
        panel.style.display = 'none';
    }

    updateBookmarksPanel() {
        const list = document.getElementById('bookmarksList');
        if (!list) return;

        list.innerHTML = '';
        
        this.bookmarks.forEach(bookmark => {
            const item = document.createElement('div');
            item.className = 'bookmark-item';
            item.innerHTML = `
                <img class="bookmark-favicon" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSIjOWFhMGE2Ii8+CjxwYXRoIGQ9Ik04IDRMMTIgOEw4IDEyVjRaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K" alt="favicon">
                <div class="bookmark-info">
                    <div class="bookmark-title">${bookmark.title || bookmark.url}</div>
                    <div class="bookmark-url">${bookmark.url}</div>
                </div>
                <button class="bookmark-remove" title="Remove bookmark">
                    <i class="fas fa-times"></i>
                </button>
            `;

            item.addEventListener('click', (e) => {
                if (!e.target.closest('.bookmark-remove')) {
                    this.navigateToUrl(bookmark.url);
                    this.hideBookmarksPanel();
                }
            });

            const removeBtn = item.querySelector('.bookmark-remove');
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeBookmark(bookmark.url);
            });

            list.appendChild(item);
        });
    }

    toggleHistoryPanel() {
        const panel = document.getElementById('historyPanel');
        if (panel.style.display === 'block') {
            this.hideHistoryPanel();
        } else {
            this.showHistoryPanel();
        }
    }

    showHistoryPanel() {
        this.hideAllPanels();
        const panel = document.getElementById('historyPanel');
        panel.style.display = 'block';
        this.updateHistoryPanel();
    }

    hideHistoryPanel() {
        const panel = document.getElementById('historyPanel');
        panel.style.display = 'none';
    }

    updateHistoryPanel() {
        const list = document.getElementById('historyList');
        if (!list) return;

        list.innerHTML = '';
        
        this.history.slice(0, 50).forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            const time = new Date(item.date).toLocaleString();
            
            historyItem.innerHTML = `
                <img class="history-favicon" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSIjOWFhMGE2Ii8+CjxwYXRoIGQ9Ik04IDRMMTIgOEw4IDEyVjRaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K" alt="favicon">
                <div class="history-info">
                    <div class="history-title">${item.title || item.url}</div>
                    <div class="history-url">${item.url}</div>
                </div>
                <div class="history-time">${time}</div>
                
            `;

            historyItem.addEventListener('click', () => {
                this.navigateToUrl(item.url);
                this.hideHistoryPanel();
            });

            list.appendChild(historyItem);
        });
    }

    toggleDownloadsPanel() {
        const panel = document.getElementById('downloadsPanel');
        if (panel.style.display === 'block') {
            this.hideDownloadsPanel();
        } else {
            this.showDownloadsPanel();
        }
    }

    showDownloadsPanel() {
        this.hideAllPanels();
        const panel = document.getElementById('downloadsPanel');
        panel.style.display = 'block';
    }

    hideDownloadsPanel() {
        const panel = document.getElementById('downloadsPanel');
        panel.style.display = 'none';
    }

    toggleSettingsPanel() {
        const panel = document.getElementById('settingsPanel');
        if (panel.style.display === 'block') {
            this.hideSettingsPanel();
        } else {
            this.showSettingsPanel();
        }
    }

    showSettingsPanel() {
        this.hideAllPanels();
        const panel = document.getElementById('settingsPanel');
        panel.style.display = 'block';
        this.loadSettingsForm();
    }

    hideSettingsPanel() {
        const panel = document.getElementById('settingsPanel');
        panel.style.display = 'none';
    }

    loadSettingsForm() {
        const homepageInput = document.getElementById('homepageInput');
        const themeSelect = document.getElementById('themeSelect');

        if (homepageInput) homepageInput.value = this.settings.homepage;
        if (themeSelect) themeSelect.value = this.settings.theme;
    }

    async saveSettings() {
        const homepageInput = document.getElementById('homepageInput');
        const themeSelect = document.getElementById('themeSelect');

        const newSettings = {
            homepage: homepageInput.value,
            searchEngine: 'google', // Always use Google
            theme: themeSelect.value,
            downloadPath: this.settings.downloadPath,
            enableExtensions: this.settings.enableExtensions
        };

        await window.electronAPI.saveSettings(newSettings);
        this.settings = newSettings;
        this.hideSettingsPanel();
    }

    hideAllPanels() {
        this.hideBookmarksPanel();
        this.hideHistoryPanel();
        this.hideDownloadsPanel();
        this.hideSettingsPanel();
        this.hideAiPanel();
    }

    toggleAiPanel() {
        const panel = document.getElementById('aiPanel');
        if (panel.style.display === 'block') {
            this.hideAiPanel();
        } else {
            this.showAiPanel();
        }
    }

    showAiPanel() {
        this.hideAllPanels();
        const panel = document.getElementById('aiPanel');
        panel.style.display = 'block';
    }

    hideAiPanel() {
        const panel = document.getElementById('aiPanel');
        panel.style.display = 'none';
    }

    async sendAiMessage() {
        const input = document.getElementById('aiInput');
        const message = input.value.trim();
        
        if (!message) return;
        
        // Add user message to chat
        this.addAiMessage(message, 'user');
        input.value = '';
        
        // Show typing indicator
        this.showAiTyping();
        
        try {
            // Process AI request
            await this.processAiRequest(message);
        } catch (error) {
            console.error('AI Error:', error);
            this.addAiMessage('Sorry, I encountered an error. Please try again.', 'ai');
        }
        
        this.hideAiTyping();
    }

    addAiMessage(message, sender) {
        const chat = document.getElementById('aiChat');
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ${sender === 'user' ? 'user-message' : ''}`;
        
        const avatar = sender === 'user' ? '👤' : '🤖';
        
        messageDiv.innerHTML = `
            <div class="ai-avatar">${avatar}</div>
            <div class="ai-text">${message}</div>
        `;
        
        chat.appendChild(messageDiv);
        chat.scrollTop = chat.scrollHeight;
    }

    showAiTyping() {
        const chat = document.getElementById('aiChat');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'ai-message ai-typing';
        typingDiv.id = 'aiTyping';
        typingDiv.innerHTML = `
            <div class="ai-avatar">🤖</div>
            <div class="ai-text">Thinking...</div>
        `;
        chat.appendChild(typingDiv);
        chat.scrollTop = chat.scrollHeight;
    }

    hideAiTyping() {
        const typing = document.getElementById('aiTyping');
        if (typing) {
            typing.remove();
        }
    }

    async processAiRequest(message) {
        console.log('🤖 Processing AI request:', message);
        const lowerMessage = message.toLowerCase();
        
        // Auto download request
        if (lowerMessage.includes('auto download')) {
            await this.handleAutoDownload();
            return;
        }
        
        // SIMPLE IMAGE DOWNLOAD DETECTION - catch any download request
        if (lowerMessage.includes('download') || lowerMessage.includes('kr do') || lowerMessage.includes('kar do')) {
            console.log('✅ Detected download request');
            await this.handleImageDownloadRequest(message);
            return;
        }
        
        // Search requests (English + Urdu/Hindi patterns)
        if (lowerMessage.includes('search') || lowerMessage.includes('find') || 
            lowerMessage.includes('dhundo') || lowerMessage.includes('talash')) {
            console.log('✅ Detected search request');
            await this.handleSearchRequest(message);
            return;
        }
        
        // Navigation requests
        if (lowerMessage.includes('go to') || lowerMessage.includes('open') || lowerMessage.includes('visit') ||
            lowerMessage.includes('chalo') || lowerMessage.includes('kholo')) {
            console.log('✅ Detected navigation request');
            await this.handleNavigationRequest(message);
            return;
        }
        
        // Test command for debugging
        if (lowerMessage.includes('test')) {
            console.log('✅ Running test command');
            console.log('🔍 Current activeTabId:', this.activeTabId);
            console.log('📊 Total tabs:', this.tabs.length);
            
            this.addAiMessage('🧪 Testing... Creating new tab and searching for cats', 'ai');
            this.createNewTab();
            
            setTimeout(() => {
                console.log('🔍 After createNewTab - activeTabId:', this.activeTabId);
                const testUrl = 'https://www.google.com/search?q=cats&tbm=isch';
                console.log('🔗 Test URL:', testUrl);
                this.navigateToUrl(testUrl);
            }, 1000);
            return;
        }
        
        // Direct command test
        if (lowerMessage.includes('direct test')) {
            console.log('🎯 Direct test - no new tab');
            const testUrl = 'https://www.google.com/search?q=dogs&tbm=isch';
            console.log('🔗 Direct test URL:', testUrl);
            this.addAiMessage('🎯 Direct navigation test...', 'ai');
            this.navigateToUrl(testUrl);
            return;
        }
        
        console.log('❓ No specific pattern matched, using general response');
        // Default: Use general responses
        await this.handleGeneralAiRequest(message);
    }

    async handleImageDownloadRequest(message) {
        try {
            console.log('🖼️ Processing image download request:', message);
            
            // Simple extraction
            const extractedData = this.extractImageRequestData(message);
            const { searchTerm, count } = extractedData;
            
            console.log('📊 Extracted data:', { searchTerm, count });
            
            if (!searchTerm || searchTerm.length < 2) {
                console.log('❌ No valid search term found');
                this.addAiMessage('Please specify what images you want to download. Example: "Download 5 pictures of cats"', 'ai');
                return;
            }
            
            console.log('✅ Valid search term found, proceeding...');
            this.addAiMessage(`🔍 Searching for ${count} images of "${searchTerm}"...`, 'ai');
            
            // Use the working Google Images URL format
            const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchTerm)}&tbm=isch`;
            console.log('🔗 Search URL:', searchUrl);
            
            // Create new tab with the search URL directly
            console.log('🆕 Creating new tab with search URL...');
            this.createNewTab(searchUrl);
            
            // Auto download after page loads
            setTimeout(() => {
                this.addAiMessage(`✅ Opened Google Images search for "${searchTerm}". Starting automatic download...`, 'ai');
                
                // Wait for Google Images to fully load, then download
                setTimeout(() => {
                    this.simpleDownloadApproach(count, searchTerm);
                }, 5000); // Wait 5 seconds for page to load completely
            }, 2000);
            
        } catch (error) {
            console.error('❌ Image download error:', error);
            this.addAiMessage('Error occurred. Please try: "Download 5 pictures of cats"', 'ai');
        }
    }

    extractImageRequestData(message) {
        console.log('Extracting from message:', message);
        
        // Extract number of images
        const numberMatch = message.match(/(\d+)/);
        const count = numberMatch ? parseInt(numberMatch[1]) : 5;
        
        // Better search term extraction
        let searchTerm = message.toLowerCase();
        
        // Remove common download-related words more carefully
        const wordsToRemove = [
            'download', 'image', 'images', 'picture', 'pictures', 'pic', 'pics', 
            'photo', 'photos', 'of', 'the', 'a', 'an', 'some', 'few', 'for', 'me',
            'mujy', 'mujhe', 'kr', 'kar', 'do', 'da', 'de', 'ke', 'ka', 'ki', 'ko', 'se', 'sa', 'me', 'main', 'waly', 'wala', 'wali',
            'please', 'can', 'you', 'get', 'find', 'show', 'bachy', 'oicture'
        ];
        
        // Remove numbers first
        searchTerm = searchTerm.replace(/\d+/g, '');
        
        // Remove common words
        wordsToRemove.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            searchTerm = searchTerm.replace(regex, '');
        });
        
        // Clean up extra spaces and trim
        searchTerm = searchTerm.replace(/\s+/g, ' ').trim();
        
        // If search term is too short or empty, try to extract meaningful words
        if (!searchTerm || searchTerm.length < 2) {
            const words = message.split(' ').filter(word => 
                word.length > 2 && 
                !wordsToRemove.includes(word.toLowerCase()) &&
                !/^\d+$/.test(word)
            );
            searchTerm = words.slice(0, 2).join(' '); // Take first 2 meaningful words
        }
        
        // Fix common typos
        searchTerm = searchTerm.replace(/kutty/gi, 'puppy');
        searchTerm = searchTerm.replace(/oicture/gi, '');
        
        console.log('Extracted search term:', searchTerm);
        console.log('Extracted count:', count);
        
        return { searchTerm, count };
    }

    async handleSearchRequest(message) {
        try {
            // Extract search term without API dependency
            let searchTerm = message
                .replace(/search|find|for|about|dhundo|talash|mujy|kr|do|da/gi, '')
                .trim();
            
            if (!searchTerm) {
                this.addAiMessage('What would you like me to search for?', 'ai');
                return;
            }
            
            this.addAiMessage(`🔍 Searching for "${searchTerm}"...`, 'ai');
            this.navigateToUrl(searchTerm);
            
        } catch (error) {
            console.error('Search error:', error);
            this.addAiMessage('Sorry, I had trouble with that search. Please try again.', 'ai');
        }
    }

    async handleNavigationRequest(message) {
        const urlMatch = message.match(/(go to|open|visit)\s+(.+)/i);
        if (urlMatch) {
            const site = urlMatch[2].trim();
            this.addAiMessage(`Opening ${site}...`, 'ai');
            this.navigateToUrl(site);
        }
    }

    async callGeminiAPI(prompt) {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.geminiApiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });
        
        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }
        
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }

    async handleGeneralAiRequest(message) {
        // Smart responses without API dependency
        const lowerMessage = message.toLowerCase();
        
        // Predefined smart responses
        const responses = {
            'hello': '👋 Hello! I\'m your AI assistant. I can help you download images, search the web, and navigate websites. What can I do for you?',
            'hi': '👋 Hi there! I can help you with downloading images, searching, and browsing. Try: "Download 5 pics of cats"',
            'help': '🤖 I can help you with:\n• Download images: "Download 5 pics of cats"\n• Search: "Search for JavaScript tutorials"\n• Navigate: "Go to YouTube"\n• Auto download: After image search, type "auto download"',
            'thanks': '😊 You\'re welcome! Anything else I can help you with?',
            'thank you': '😊 Happy to help! What else can I do for you?',
            'how are you': '🤖 I\'m doing great! Ready to help you browse and download images. What do you need?',
            'what can you do': '🚀 I can:\n• Download images from Google\n• Search the web\n• Navigate to websites\n• Open new tabs\n• Auto-download images\n\nTry: "Download 10 pictures of nature"'
        };
        
        // Check for exact matches first
        for (const [key, value] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                this.addAiMessage(value, 'ai');
                return;
            }
        }
        
        // Check if it's a question that needs web search
        if (lowerMessage.includes('?') || lowerMessage.includes('what') || lowerMessage.includes('how') || 
            lowerMessage.includes('when') || lowerMessage.includes('where') || lowerMessage.includes('why')) {
            this.addAiMessage(`🔍 That's a great question! I can search for "${message}" on the web. Would you like me to search for it?`, 'ai');
            return;
        }
        
        // Default helpful response
        this.addAiMessage(`I understand you're asking about "${message}". I can help you:

🔍 **Search for it**: I can search the web for this information
📥 **Download images**: If you want images, try "Download 5 pics of [subject]"
🌐 **Navigate**: I can open websites for you

What would you like me to do?`, 'ai');
    }

    async autoDownloadImages(count, searchTerm) {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) {
            this.addAiMessage('❌ Could not find active tab for download.', 'ai');
            return;
        }
        
        this.addAiMessage(`🤖 Automatically downloading ${count} images of "${searchTerm}"...`, 'ai');
        
        try {
            // Simplified script to download images
            const script = `
                (function() {
                    const maxDownloads = ${count};
                    let downloadCount = 0;
                    
                    console.log('Starting image download process...');
                    
                    // Find all images on the page with better selectors
                    const images = Array.from(document.querySelectorAll('img')).filter(img => {
                        return img.src && 
                               img.src.startsWith('http') && 
                               !img.src.includes('data:image') &&
                               !img.src.includes('logo') &&
                               img.width > 50 && 
                               img.height > 50;
                    });
                    
                    console.log('Found total images:', images.length);
                    
                    // Take first maxDownloads images
                    const imagesToDownload = images.slice(0, maxDownloads);
                    console.log('Images to download:', imagesToDownload.length);
                    
                    // Download each image with better method
                    imagesToDownload.forEach((img, index) => {
                        setTimeout(() => {
                            try {
                                let url = img.src;
                                const filename = '${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_' + (index + 1) + '.jpg';
                                
                                console.log('Downloading image ' + (index + 1) + ':', url);
                                
                                // Try to get higher quality image URL
                                if (url.includes('tbn:')) {
                                    // For Google thumbnail images, try to get original
                                    const imgElement = img.closest('a');
                                    if (imgElement && imgElement.href) {
                                        // This might contain a link to the original image
                                        console.log('Found parent link:', imgElement.href);
                                    }
                                }
                                
                                // Method 1: Fetch and download as blob
                                fetch(url, { 
                                    mode: 'cors',
                                    credentials: 'omit'
                                })
                                .then(response => {
                                    if (!response.ok) throw new Error('Network response was not ok');
                                    return response.blob();
                                })
                                .then(blob => {
                                    const blobUrl = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = blobUrl;
                                    a.download = filename;
                                    a.style.display = 'none';
                                    document.body.appendChild(a);
                                    a.click();
                                    
                                    // Clean up
                                    setTimeout(() => {
                                        if (document.body.contains(a)) {
                                            document.body.removeChild(a);
                                        }
                                        URL.revokeObjectURL(blobUrl);
                                    }, 1000);
                                    
                                    console.log('Blob download triggered for:', filename);
                                })
                                .catch(fetchError => {
                                    console.log('Fetch failed, trying direct download:', fetchError);
                                    
                                    // Method 2: Direct download link
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = filename;
                                    a.style.display = 'none';
                                    a.setAttribute('target', '_blank');
                                    document.body.appendChild(a);
                                    a.click();
                                    
                                    setTimeout(() => {
                                        if (document.body.contains(a)) {
                                            document.body.removeChild(a);
                                        }
                                    }, 1000);
                                    
                                    console.log('Direct download triggered for:', filename);
                                });
                                
                                downloadCount++;
                                
                            } catch (error) {
                                console.error('Download error for image ' + (index + 1) + ':', error);
                                
                                // Fallback: open in new tab
                                try {
                                    window.open(img.src, '_blank');
                                    console.log('Opened in new tab:', img.src);
                                } catch (openError) {
                                    console.error('Failed to open in new tab:', openError);
                                }
                            }
                        }, index * 2000); // 2 second delay between downloads
                    });
                    
                    return {
                        found: images.length,
                        downloading: imagesToDownload.length
                    };
                })();
            `;
            
            activeWebview.executeJavaScript(script).then((result) => {
                if (result && result.downloading > 0) {
                    this.addAiMessage(`✅ Found ${result.downloading} images of "${searchTerm}"! 
                    
🔄 **Downloading ${result.downloading} images...**
📁 Files will be saved as: ${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_1.jpg, ${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_2.jpg, etc.
⏳ Please wait ${Math.ceil(result.downloading * 2)} seconds for all downloads to complete.
                    
💡 **Note:** Downloads will appear in your default Downloads folder automatically!`, 'ai');
                    
                } else {
                    this.addAiMessage(`❌ No images found on this page. Let me try a different approach...`, 'ai');
                    
                    // Try alternative method
                    setTimeout(() => {
                        this.tryAlternativeDownload(count, searchTerm);
                    }, 1000);
                }
            }).catch((error) => {
                console.error('Auto download error:', error);
                this.addAiMessage(`❌ Download script failed. Trying alternative method...`, 'ai');
                
                // Try alternative method
                setTimeout(() => {
                    this.tryAlternativeDownload(count, searchTerm);
                }, 1000);
            });
            
        } catch (error) {
            console.error('Auto download error:', error);
            this.addAiMessage('❌ Auto download encountered an error. Please try again.', 'ai');
        }
    }

    async scrollAndRetryDownload(count, searchTerm) {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) return;
        
        try {
            // Scroll down to load more images
            const scrollScript = `
                window.scrollTo(0, document.body.scrollHeight);
                setTimeout(() => {
                    window.scrollTo(0, document.body.scrollHeight);
                }, 1000);
            `;
            
            await activeWebview.executeJavaScript(scrollScript);
            
            // Wait for images to load then retry download
            setTimeout(() => {
                this.addAiMessage('🔄 Retrying download with more images...', 'ai');
                this.autoDownloadImages(count, searchTerm);
            }, 3000);
            
        } catch (error) {
            console.error('Scroll and retry error:', error);
            this.addAiMessage('❌ Could not load more images. Please try manual download.', 'ai');
        }
    }

    async tryElectronDownload(count, searchTerm) {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) return;
        
        this.addAiMessage(`🔄 Using Electron's built-in downloader for ${count} images...`, 'ai');
        
        try {
            // Get image URLs from actual Google Images search results
            const script = `
                (function() {
                    console.log('Electron download: Looking for Google Images results...');
                    
                    let targetImages = [];
                    
                    // Method 1: Target Google Images search result containers
                    const containers = Array.from(document.querySelectorAll('div[data-ri]')).slice(0, ${count});
                    console.log('Found containers:', containers.length);
                    
                    containers.forEach(container => {
                        const img = container.querySelector('img');
                        if (img && img.src && img.src.startsWith('http') && !img.src.includes('data:')) {
                            targetImages.push(img);
                        }
                    });
                    
                    // Method 2: If no containers, look for specific Google Images selectors
                    if (targetImages.length === 0) {
                        const selectors = [
                            'img[data-src*="gstatic"]',
                            'img[data-src*="googleusercontent"]',
                            '.rg_i img',
                            '.Q4LuWd img'
                        ];
                        
                        selectors.forEach(selector => {
                            const imgs = Array.from(document.querySelectorAll(selector));
                            imgs.forEach(img => {
                                if (img.src && img.src.startsWith('http') && !img.src.includes('data:')) {
                                    targetImages.push(img);
                                }
                            });
                        });
                    }
                    
                    // Method 3: Fallback to largest images (main results are usually larger)
                    if (targetImages.length === 0) {
                        const allImages = Array.from(document.querySelectorAll('img')).filter(img => {
                            return img.src && 
                                   img.src.startsWith('http') && 
                                   !img.src.includes('data:') &&
                                   !img.src.includes('logo') &&
                                   img.naturalWidth > 150 && 
                                   img.naturalHeight > 150;
                        });
                        
                        // Sort by size (larger first)
                        targetImages = allImages.sort((a, b) => 
                            (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight)
                        );
                    }
                    
                    console.log('Total target images found:', targetImages.length);
                    
                    // Take only requested count
                    const finalImages = targetImages.slice(0, ${count});
                    
                    return finalImages.map((img, index) => {
                        const timestamp = Date.now();
                        const randomStr = Math.random().toString(36).substring(2, 8);
                        return {
                            url: img.src,
                            filename: '${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_' + (index + 1) + '_' + timestamp + '_' + randomStr + '.jpg',
                            width: img.naturalWidth,
                            height: img.naturalHeight
                        };
                    });
                })();
            `;
            
            const imageData = await activeWebview.executeJavaScript(script);
            
            if (imageData && imageData.length > 0) {
                this.addAiMessage(`🚀 Found ${imageData.length} images. Starting Electron downloads...`, 'ai');
                
                // Use Electron's download API if available
                if (window.electronAPI && window.electronAPI.downloadFile) {
                    imageData.forEach((data, index) => {
                        setTimeout(() => {
                            console.log('Electron downloading:', data.filename, 'from:', data.url);
                            window.electronAPI.downloadFile(data.url, data.filename);
                        }, index * 1000);
                    });
                    
                    this.addAiMessage(`✅ Started downloading ${imageData.length} images using Electron downloader!
                    
📁 **Files will be saved to Downloads folder as:**
${imageData.map(data => `• ${data.filename}`).join('\n')}
                    
⏳ **Please wait ${imageData.length} seconds for downloads to complete.**`, 'ai');
                } else {
                    // Fallback to alternative method
                    this.addAiMessage(`❌ Electron downloader not available. Trying alternative...`, 'ai');
                    this.tryAlternativeDownload(count, searchTerm);
                }
            } else {
                this.addAiMessage(`❌ No images found. Trying alternative method...`, 'ai');
                this.tryAlternativeDownload(count, searchTerm);
            }
            
        } catch (error) {
            console.error('Electron download error:', error);
            this.addAiMessage(`❌ Electron download failed. Trying alternative...`, 'ai');
            this.tryAlternativeDownload(count, searchTerm);
        }
    }

    async tryAlternativeDownload(count, searchTerm) {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) return;
        
        this.addAiMessage(`🔄 Trying alternative method: Opening images in new tabs for easy download...`, 'ai');
        
        try {
            // Open images in new tabs
            const script = `
                (function() {
                    const images = Array.from(document.querySelectorAll('img')).filter(img => {
                        return img.src && 
                               img.src.startsWith('http') && 
                               !img.src.includes('data:image') &&
                               img.width > 100 && 
                               img.height > 100;
                    }).slice(0, ${count});
                    
                    images.forEach((img, index) => {
                        setTimeout(() => {
                            window.open(img.src, '_blank');
                        }, index * 1000);
                    });
                    
                    return images.length;
                })();
            `;
            
            const openedCount = await activeWebview.executeJavaScript(script);
            
            if (openedCount > 0) {
                this.addAiMessage(`✅ Opened ${openedCount} images in new tabs! 
                
📥 **To download:**
1. Right-click on each image
2. Select "Save image as..."
3. Choose your download location

💡 **Tip:** Use Ctrl+S to quickly save each image!`, 'ai');
            } else {
                this.addAiMessage(`❌ Could not find images to download. Please try:
1. Scrolling down on the Google Images page
2. Waiting for more images to load
3. Then try the command again`, 'ai');
            }
            
        } catch (error) {
            console.error('Alternative download error:', error);
            this.addAiMessage('❌ All download methods failed. Please try manual download by right-clicking on images.', 'ai');
        }
    }

    async trySimpleImageDownload(count, searchTerm) {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) {
            this.addAiMessage('❌ Could not find active tab.', 'ai');
            return;
        }
        
        this.addAiMessage(`🤖 Automatically downloading ${count} images of "${searchTerm}"...`, 'ai');
        
        try {
            // Direct download script - target actual Google Images search results
            const script = `
                (function() {
                    console.log('Auto download script starting...');
                    
                    // Wait a bit for images to load
                    setTimeout(() => {
                        console.log('Looking for Google Images search results...');
                    }, 1000);
                    
                    // Target Google Images search result containers specifically
                    const imageContainers = Array.from(document.querySelectorAll('div[data-ri]')).slice(0, ${count});
                    console.log('Found image containers:', imageContainers.length);
                    
                    let actualImages = [];
                    
                    if (imageContainers.length > 0) {
                        // Method 1: Get images from search result containers
                        imageContainers.forEach(container => {
                            const img = container.querySelector('img');
                            if (img && img.src && img.src.startsWith('http') && !img.src.includes('data:')) {
                                actualImages.push(img);
                            }
                        });
                        console.log('Found images from containers:', actualImages.length);
                    }
                    
                    if (actualImages.length === 0) {
                        // Method 2: Look for images in specific Google Images classes
                        const googleImageSelectors = [
                            'img[data-src*="gstatic"]',
                            'img[data-src*="googleusercontent"]',
                            '.rg_i img',
                            '.Q4LuWd img',
                            '.YQ4gaf img',
                            'div[data-ri] img'
                        ];
                        
                        googleImageSelectors.forEach(selector => {
                            const imgs = Array.from(document.querySelectorAll(selector));
                            imgs.forEach(img => {
                                if (img.src && img.src.startsWith('http') && !img.src.includes('data:')) {
                                    actualImages.push(img);
                                }
                            });
                        });
                        
                        console.log('Found images from selectors:', actualImages.length);
                    }
                    
                    if (actualImages.length === 0) {
                        // Method 3: Fallback to all images but filter better
                        const allImages = Array.from(document.querySelectorAll('img')).filter(img => {
                            return img.src && 
                                   img.src.startsWith('http') && 
                                   !img.src.includes('data:') &&
                                   !img.src.includes('logo') &&
                                   !img.src.includes('icon') &&
                                   img.naturalWidth > 100 && 
                                   img.naturalHeight > 100;
                        });
                        
                        // Sort by size (larger images first - these are usually the main results)
                        actualImages = allImages.sort((a, b) => (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight));
                        console.log('Found images from fallback:', actualImages.length);
                    }
                    
                    if (actualImages.length === 0) {
                        return { success: false, message: 'No images found' };
                    }
                    
                    // Take only the requested number of top images
                    const imagesToDownload = actualImages.slice(0, ${count});
                    let downloadCount = 0;
                    
                    console.log('Will download', imagesToDownload.length, 'images');
                    
                    imagesToDownload.forEach((img, index) => {
                        setTimeout(() => {
                            try {
                                const url = img.src;
                                const filename = '${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_' + (index + 1) + '.jpg';
                                
                                console.log('Downloading:', filename, 'from:', url);
                                
                                // Create invisible download link
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = filename;
                                a.style.display = 'none';
                                a.setAttribute('target', '_blank');
                                
                                // Add to DOM, click, then remove
                                document.body.appendChild(a);
                                a.click();
                                
                                setTimeout(() => {
                                    if (document.body.contains(a)) {
                                        document.body.removeChild(a);
                                    }
                                }, 500);
                                
                                downloadCount++;
                                console.log('Download triggered for:', filename);
                                
                            } catch (error) {
                                console.error('Download failed for image ' + (index + 1) + ':', error);
                            }
                        }, index * 1500); // 1.5 second delay between downloads
                    });
                    
                    return { 
                        success: true, 
                        count: imagesToDownload.length,
                        message: 'Downloads started'
                    };
                })();
            `;
            
            const result = await activeWebview.executeJavaScript(script);
            
            if (result && result.success) {
                this.addAiMessage(`✅ Started downloading ${result.count} images of "${searchTerm}"!
                
📁 **Files will be saved as:**
• ${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_1.jpg
• ${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_2.jpg
• ${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_3.jpg
• etc.

⏳ **Please wait ${Math.ceil(result.count * 1.5)} seconds for all downloads to complete.**
📂 **Check your Downloads folder!**`, 'ai');
            } else {
                this.addAiMessage(`❌ Could not find images. Let me try using Electron's downloader...`, 'ai');
                setTimeout(() => {
                    this.tryElectronDownload(count, searchTerm);
                }, 1000);
            }
            
        } catch (error) {
            console.error('Auto download error:', error);
            this.addAiMessage(`❌ Auto download failed. Trying Electron downloader...`, 'ai');
            setTimeout(() => {
                this.tryElectronDownload(count, searchTerm);
            }, 1000);
        }
    }

    async waitForImagesAndDownload(count, searchTerm) {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) return;
        
        this.addAiMessage(`⏳ Waiting for Google Images to load the top ${count} results for "${searchTerm}"...`, 'ai');
        
        try {
            // Check if images are loaded
            const checkScript = `
                (function() {
                    const containers = document.querySelectorAll('div[data-ri]');
                    const loadedImages = Array.from(containers).filter(container => {
                        const img = container.querySelector('img');
                        return img && img.complete && img.naturalWidth > 0;
                    });
                    
                    return {
                        totalContainers: containers.length,
                        loadedImages: loadedImages.length,
                        ready: loadedImages.length >= ${Math.min(count, 10)}
                    };
                })();
            `;
            
            const checkResult = await activeWebview.executeJavaScript(checkScript);
            console.log('Image loading check:', checkResult);
            
            if (checkResult.ready) {
                this.addAiMessage(`✅ Found ${checkResult.loadedImages} loaded images. Starting download of top ${count}...`, 'ai');
                this.tryMultipleDownloadMethods(count, searchTerm);
            } else {
                this.addAiMessage(`🔄 Only ${checkResult.loadedImages} images loaded so far. Waiting a bit more...`, 'ai');
                
                // Wait a bit more and try again
                setTimeout(() => {
                    this.tryMultipleDownloadMethods(count, searchTerm);
                }, 3000);
            }
            
        } catch (error) {
            console.error('Error checking image loading:', error);
            // Fallback to direct download
            this.tryMultipleDownloadMethods(count, searchTerm);
        }
    }

    async tryMultipleDownloadMethods(count, searchTerm) {
        this.addAiMessage(`🤖 Downloading the top ${count} images of "${searchTerm}" from Google Images...`, 'ai');
        
        // Method 1: Direct JavaScript download targeting Google Images results
        try {
            await this.trySimpleImageDownload(count, searchTerm);
        } catch (error) {
            console.error('Method 1 failed:', error);
            
            // Method 2: Electron downloader
            setTimeout(() => {
                this.tryElectronDownload(count, searchTerm);
            }, 2000);
        }
    }

    async handleAutoDownload() {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) {
            this.addAiMessage('❌ Please open a Google Images search first.', 'ai');
            return;
        }
        
        const currentUrl = activeWebview.src;
        if (!currentUrl.includes('google.com')) {
            this.addAiMessage('❌ Please navigate to Google Images search first.', 'ai');
            return;
        }
        
        // Extract search term from URL for filename
        const urlParams = new URLSearchParams(currentUrl.split('?')[1]);
        const searchTerm = urlParams.get('q') || 'images';
        
        this.tryMultipleDownloadMethods(5, searchTerm);
    }

    async simpleDownloadApproach(count, searchTerm) {
        const activeWebview = this.getActiveWebview();
        if (!activeWebview) {
            this.addAiMessage('❌ Could not find active tab.', 'ai');
            return;
        }
        
        // Check if page loaded properly
        const currentUrl = activeWebview.src;
        if (!currentUrl.includes('google.com') || currentUrl.includes('error')) {
            this.addAiMessage(`❌ Google Images page failed to load. Trying alternative URL...`, 'ai');
            
            // Try alternative URL
            const altUrl = `https://www.google.com/search?q=${encodeURIComponent(searchTerm)}&source=lnms&tbm=isch`;
            try {
                activeWebview.loadURL(altUrl);
                
                // Wait and try again
                setTimeout(() => {
                    this.simpleDownloadApproach(count, searchTerm);
                }, 5000);
                return;
            } catch (error) {
                this.addAiMessage(`❌ Could not load Google Images. Please try again.`, 'ai');
                return;
            }
        }
        
        this.addAiMessage(`🤖 Looking for ${count} search result images of "${searchTerm}"...`, 'ai');
        
        // First scroll down to load more images
        try {
            await activeWebview.executeJavaScript(`
                window.scrollTo(0, document.body.scrollHeight);
                setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 1000);
            `);
            
            // Wait for images to load after scrolling
            await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (scrollError) {
            console.log('Scroll failed:', scrollError);
        }
        
        try {
            const success = await window.simpleImageDownload(count, searchTerm);
            
            if (success) {
                this.addAiMessage(`✅ Started downloading ${count} search result images of "${searchTerm}"!
                
📁 **Files will be saved with unique names like:**
• ${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_1_[timestamp]_[random].jpg
• ${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_2_[timestamp]_[random].jpg
• etc.

📂 **Check your Downloads folder in ${count} seconds!**

💡 **Note:** Each file has a unique name to prevent overwriting previous downloads.`, 'ai');
            } else {
                this.addAiMessage(`❌ Could not find search result images. The page might not have loaded properly.
                
🔄 **Try:**
1. Wait a few seconds for the page to load completely
2. Then try the download command again`, 'ai');
            }
            
        } catch (error) {
            console.error('Simple download approach failed:', error);
            this.addAiMessage(`❌ Download failed. The Google Images page might not have loaded properly.`, 'ai');
        }
    }

    updateWindowControls() {
        this.updateMaximizeButton(false);
    }

    async updateMaximizeButton(isMaximized) {
        const maximizeBtn = document.getElementById('maximizeBtn');
        if (maximizeBtn) {
            const icon = maximizeBtn.querySelector('i');
            if (isMaximized) {
                icon.className = 'fas fa-window-restore';
            } else {
                icon.className = 'fas fa-square';
            }
        }
    }
}

// Initialize the browser when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.browserManager = new BrowserManager();
});

// Handle window resize for maximize button
window.addEventListener('resize', async () => {
    if (window.browserManager) {
        const isMaximized = await window.electronAPI.isWindowMaximized();
        window.browserManager.updateMaximizeButton(isMaximized);
    }
});

// Simple working download function
window.simpleImageDownload = async function(count, searchTerm) {
    console.log('Simple download function called:', count, searchTerm);
    
    const activeWebview = document.querySelector('webview.active');
    if (!activeWebview) {
        console.error('No active webview found');
        return;
    }
    
    try {
        // Get image URLs from actual search results, not logos/UI elements
        const script = `
            // First try to get images from Google Images search result containers
            let searchImages = [];
            
            // Method 1: Look for Google Images result containers
            const containers = document.querySelectorAll('div[data-ri]');
            console.log('Found containers:', containers.length);
            
            containers.forEach(container => {
                const img = container.querySelector('img');
                if (img && img.src && img.src.startsWith('http') && !img.src.includes('data:')) {
                    searchImages.push(img.src);
                }
            });
            
            // Method 2: If no containers, look for images with better selectors
            if (searchImages.length === 0) {
                // Try specific Google Images selectors
                const googleSelectors = [
                    'img[data-src*="gstatic"]',
                    'img[data-src*="googleusercontent"]', 
                    '.rg_i img',
                    '.Q4LuWd img',
                    '.YQ4gaf img',
                    'img[jsname]'
                ];
                
                googleSelectors.forEach(selector => {
                    const imgs = document.querySelectorAll(selector);
                    imgs.forEach(img => {
                        const src = img.src || img.dataset.src;
                        if (src && src.startsWith('http') && !src.includes('data:')) {
                            searchImages.push(src);
                        }
                    });
                });
            }
            
            // Method 3: Fallback to all images with better filtering
            if (searchImages.length === 0) {
                const imageElements = Array.from(document.querySelectorAll('img')).filter(img => {
                    return img.src && 
                           img.src.startsWith('http') && 
                           !img.src.includes('data:') &&
                           !img.src.includes('logo') &&
                           !img.src.includes('doodle') &&
                           !img.src.includes('google.com/logos') &&
                           !img.src.includes('gstatic.com/images/branding') &&
                           img.width > 50 && 
                           img.height > 50;
                });
                
                // Sort by size (larger images are usually search results)
                imageElements.sort((a, b) => (b.width * b.height) - (a.width * a.height));
                searchImages = imageElements.map(img => img.src);
            }
            
            console.log('Found search result images:', searchImages.length);
            searchImages.slice(0, ${count});
        `;
        
        const imageUrls = await activeWebview.executeJavaScript(script);
        console.log('Found image URLs:', imageUrls);
        
        if (imageUrls && imageUrls.length > 0) {
            // Try to download using Electron API
            if (window.electronAPI && window.electronAPI.downloadFile) {
                imageUrls.forEach((url, index) => {
                    setTimeout(() => {
                        // Create unique filename with timestamp and random string
                        const timestamp = Date.now();
                        const randomStr = Math.random().toString(36).substring(2, 8);
                        const filename = `${searchTerm.replace(/[^a-zA-Z0-9]/g, '_')}_${index + 1}_${timestamp}_${randomStr}.jpg`;
                        console.log('Downloading:', filename, 'from:', url);
                        window.electronAPI.downloadFile(url, filename);
                    }, index * 1000);
                });
                
                console.log('Started Electron downloads');
                return true;
            } else {
                console.log('Electron API not available');
                return false;
            }
        } else {
            console.log('No images found');
            return false;
        }
        
    } catch (error) {
        console.error('Simple download error:', error);
        return false;
    }
}; 
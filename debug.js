// Debug script for Chrome Clone Browser
console.log('🔍 Chrome Clone Debug Script');

// Check if Electron API is available
if (typeof window.electronAPI !== 'undefined') {
    console.log('✅ Electron API is available');
} else {
    console.error('❌ Electron API is not available');
}

// Check if all required elements exist
const requiredElements = [
    'minimizeBtn',
    'maximizeBtn', 
    'closeBtn',
    'newTabBtn',
    'bookmarksBtn',
    'historyBtn',
    'downloadsBtn',
    'settingsBtn',
    'backBtn',
    'forwardBtn',
    'refreshBtn',
    'homeBtn',
    'addressInput',
    'browserTabs',
    'webviewContainer'
];

console.log('🔍 Checking required elements:');
requiredElements.forEach(id => {
    const element = document.getElementById(id);
    if (element) {
        console.log(`✅ ${id} found`);
    } else {
        console.error(`❌ ${id} not found`);
    }
});

// Test webview functionality
function testWebview() {
    const container = document.getElementById('webviewContainer');
    if (container) {
        console.log('✅ Webview container found');
        
        // Check if webview tag is supported
        if (typeof HTMLWebViewElement !== 'undefined') {
            console.log('✅ Webview element is supported');
        } else {
            console.error('❌ Webview element is not supported');
        }
    } else {
        console.error('❌ Webview container not found');
    }
}

// Test browser manager
if (typeof window.browserManager !== 'undefined') {
    console.log('✅ Browser manager is available');
    console.log('Active tab ID:', window.browserManager.activeTabId);
    console.log('Number of tabs:', window.browserManager.tabs.length);
} else {
    console.error('❌ Browser manager is not available');
}

// Run tests
testWebview();

console.log('🎯 Debug script completed'); 
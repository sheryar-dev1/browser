# Alimcosoft Browser

A custom web browser built with Electron, featuring AI-powered image downloading and a modern Chrome-like interface.

## Features

🌐 **Modern Browser Interface**
- Chrome-like UI with custom green theme
- Multi-tab browsing support
- Address bar with smart URL processing
- Navigation controls (back, forward, refresh, home)

🤖 **AI Assistant Integration**
- Built-in AI assistant for image downloading
- Natural language commands: "Download 5 pictures of cats"
- Automatic Google Images search and download
- Support for multiple languages (English, Urdu/Hindi)

📥 **Smart Image Downloads**
- Automatic image detection from Google Images
- Unique filename generation to prevent overwriting
- Multiple download methods with fallbacks
- Progress tracking and error handling

🎨 **Custom Branding**
- Alimcosoft branding throughout the interface
- Professional green color scheme (#2d873c)
- Custom window title and branding

⚙️ **Advanced Features**
- Bookmarks management
- History tracking
- Settings panel
- Footer hiding for clean browsing
- Error handling and fallbacks

## Installation

1. Clone the repository:
```bash
git clone https://github.com/sheryar-dev1/browser.git
cd browser
```

2. Install dependencies:
```bash
npm install
```

3. Run the application:
```bash
npm start
```

## Usage

### Basic Browsing
- Use the address bar to navigate to websites
- Click tabs to switch between pages
- Use navigation buttons for back/forward/refresh

### AI Image Downloads
1. Click the AI assistant button (🤖)
2. Type commands like:
   - "Download 5 pictures of cars"
   - "Download 3 images of nature"
   - "Mujy cats ke 10 pics download kr do"
3. AI will automatically search Google Images and download the files

### File Naming
Downloaded images are saved with unique names:
- Format: `searchterm_1_timestamp_random.jpg`
- Example: `cars_1_1755185713646_gqdkja.jpg`

## Technology Stack

- **Electron** - Desktop app framework
- **Node.js** - Backend runtime
- **HTML/CSS/JavaScript** - Frontend
- **Electron Store** - Data persistence
- **Font Awesome** - Icons

## Development

### Project Structure
```
├── main.js          # Main Electron process
├── renderer.js      # Renderer process (UI logic)
├── preload.js       # Preload script (IPC bridge)
├── index.html       # Main UI
├── styles.css       # Styling
├── package.json     # Dependencies and scripts
└── README.md        # This file
```

### Building
```bash
npm run build
```

### Distribution
```bash
npm run dist
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Author

**Alimcosoft**
- Custom browser development
- AI integration specialist
- Electron application expert

---

*Built with ❤️ by Alimcosoft Team*
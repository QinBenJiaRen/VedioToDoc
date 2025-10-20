# Video to Doc Browser Extension Development Guide

## Project Overview
This is a browser extension built with Next.js that converts video content to structured documents using AI. The extension supports both Chrome and Edge browsers via Manifest V3 and features a green-black theme design.

## Architecture

### Core Components
- **Background Script** (`src/scripts/background.ts`): Service worker handling AI API calls and message routing
- **Content Script** (`src/scripts/content.ts`): Detects videos on web pages and manages page interactions
- **Popup Interface** (`public/popup.html` + `public/popup.js`): Main user interface using vanilla JS for compatibility
- **Document Viewer** (`public/document-viewer.html`): Displays processed video documents with timestamp navigation

### Key Processing Flow
1. Video detection → 2. Audio extraction/transcription → 3. Translation → 4. Structuring → 5. Content enhancement → 6. Timestamp mapping

## Development Patterns

### Extension-Specific Patterns
- Use `chrome.storage.local` for persistent data (API keys, processed documents)
- Message passing between background/content scripts via `chrome.runtime.sendMessage`
- Manifest V3 service worker instead of background pages
- Content Security Policy restrictions require inline styles/scripts separation

### AI Service Integration (`src/utils/aiService.ts`)
- Supports multiple providers: OpenAI, Anthropic, Google, custom endpoints
- Modular API calling with provider-specific request/response handling
- Error handling with user-friendly messages

### Timestamp Navigation
- Content script listens for `SEEK_TO_TIME` messages
- Injected script (`src/scripts/injected.ts`) accesses page JavaScript context for video control
- Document viewer sends timestamp clicks to active tab

## Build Process

### Key Commands
- `npm run build:extension`: Builds and copies extension files to `dist/extension/`
- TypeScript files are transpiled by removing type annotations (see `scripts/copy-extension.js`)
- Static files copied from `public/` directory

### File Structure After Build
```
dist/extension/
├── manifest.json
├── popup.html & popup.js
├── background.js, content.js, injected.js
├── document-viewer.html
└── icons/
```

## Chrome APIs Usage

### Storage API
```javascript
// Store configuration
await chrome.storage.local.set({ aiConfig: config });

// Retrieve data
const { currentVideo } = await chrome.storage.local.get(['currentVideo']);
```

### Messaging API
```javascript
// Background to content script
chrome.runtime.sendMessage({ type: 'UPDATE_PROGRESS', data: progress });

// Content to background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {});
```

### Tabs API
```javascript
// Send message to active tab
const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
await chrome.tabs.sendMessage(tabs[0].id, { type: 'SEEK_TO_TIME', time: timestamp });
```

## Platform Support

### Video Platform Detection
- YouTube: Look for `ytd-video-primary-info-renderer` elements
- Bilibili: Check for `.video-title` selectors
- Vimeo: Find `.clip-title` elements
- Generic: Detect `<video>` elements

### Browser Compatibility
- Chrome/Edge Manifest V3 required
- No `executeScript` - use `chrome.scripting.executeScript`
- Service worker limitations (no DOM access)

## Styling Guidelines

### Theme Colors
- Background: `#0a0a0a` (extension-bg)
- Cards: `#1a1a1a` (extension-card)
- Borders: `#2a2a2a` (extension-border)
- Accent: `#22c55e` (green)
- Text: `#ffffff` primary, `#a3a3a3` secondary

### UI Patterns
- 384px width for popup (standard extension width)
- Rounded corners (8px) for cards
- Consistent spacing (8px, 16px, 24px increments)
- Loading states with spinners
- Progressive disclosure for settings

## Common Issues & Solutions

### TypeScript in Extension Context
- Use `declare const chrome: any;` for Chrome APIs
- Avoid Node.js imports in browser scripts
- Type definitions needed for extension development only

### Content Security Policy
- No inline `eval()` or `new Function()`
- External scripts must be included in `web_accessible_resources`
- Use message passing instead of direct DOM manipulation from background

### Cross-Origin Requests
- AI API calls must be made from background script (service worker)
- Content scripts have limited CORS permissions
- Store API responses in chrome.storage for popup access

## Testing Strategy
- Load unpacked extension in Chrome dev mode
- Test on multiple video platforms
- Verify message passing between scripts
- Check localStorage persistence across browser restarts
- Test with different AI providers

When working on this extension, focus on the manifest configuration, message passing architecture, and Chrome API integration patterns rather than traditional web development approaches.
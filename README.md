# Drawing App | 绘图应用

A feature-rich, web-based drawing application with an intuitive interface and powerful tools. Perfect for sketching, note-taking, and creative drawing on both desktop and mobile devices.

## ✨ Features

### 🎨 Drawing Tools
- **Brush (笔刷)** - Freehand drawing with pressure sensitivity support
- **Eraser (橡皮)** - Erase specific parts of your drawing
- **Rectangle (矩形)** - Draw perfect rectangles with live preview
- **Circle (圆形)** - Create circles of any size with live preview
- **Line (直线)** - Draw straight lines with live preview
- **Pan (平移)** - Navigate large canvases by panning the view

### 🎨 Color System
- 12 predefined colors for quick access
- 3 customizable color pickers for unlimited color options
- Visual feedback for selected color
- Easy color switching during drawing

### ⚙️ Advanced Controls
- **Brush Size Slider** - Adjust stroke width from 2-30 pixels
- **Pressure Sensitivity** - Toggle pen pressure support for compatible devices
- **Undo/Redo** - Full history management for your drawing actions
- **Clear Canvas** - Start fresh with one click
- **Zoom Controls** - Zoom in/out/reset for detailed work
- **Local Storage** - Save and load drawings across sessions
- **Export** - Save drawings as image files

### ⌨️ Keyboard Shortcuts

#### Actions
- `Ctrl+Z` - Undo last action
- `Ctrl+Y` - Redo last undone action
- `Ctrl+Delete` - Clear entire canvas
- `Ctrl+S` - Save drawing as image file

#### Tool Selection
- `B` - Select Brush tool
- `E` - Select Eraser tool
- `R` - Select Rectangle tool
- `C` - Select Circle tool
- `L` - Select Line tool
- `H` or `P` - Select Pan tool

### 📱 Mobile Optimized
- Touch-friendly interface
- Horizontal scrolling tool panel
- Optimized button sizes for touch
- Full gesture support (pan, zoom, draw)
- Responsive layout adapts to screen size

## 🚀 Getting Started

### Quick Start
1. Open `index.html` in a modern web browser
2. Select a drawing tool from the toolbar
3. Choose your desired color
4. Adjust brush size if needed
5. Start drawing on the canvas!

### Usage Tips
- Use the **Pan tool** to navigate around large drawings
- Enable **Pressure Sensitivity** if using a stylus or pen tablet
- **Zoom in** for detailed work, zoom out for overview
- **Save to local storage** to preserve work between sessions
- Use **keyboard shortcuts** for faster workflow

## 🛠️ Technical Details

### Technologies Used
- **HTML5 Canvas API** - Core drawing engine
- **Pointer Events API** - Unified input handling (mouse, touch, pen)
- **Local Storage API** - Client-side data persistence
- **SVG Icons** - Scalable, crisp tool icons
- **CSS Grid & Flexbox** - Responsive layout system

### Architecture
- Modular JavaScript structure
- Transform-based zoom and pan system
- Path-based undo/redo implementation
- Coordinate transformation for consistent drawing across zoom levels
- Event-driven architecture for tool switching

### Performance Optimizations
- Efficient canvas redrawing
- Transform caching
- Touch action optimization
- Minimal DOM manipulation

## 🌐 Browser Compatibility

Works seamlessly on modern browsers including:
- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

### Requirements
- HTML5 Canvas support
- Pointer Events API
- Local Storage API
- ES6+ JavaScript support

## 📂 Project Structure

```
draw/
├── index.html          # Main HTML file
├── script.js           # Application logic
├── assets/
│   ├── style.css      # Stylesheet
│   └── icons/         # SVG tool icons
│       ├── brush.svg
│       ├── eraser.svg
│       ├── rectangle.svg
│       ├── circle.svg
│       ├── line.svg
│       └── pan.svg
└── README.md          # This file
```

## 📝 License

This project is open source and available under the MIT License.

---

Made with ❤️ using vanilla JavaScript and HTML5 Canvas

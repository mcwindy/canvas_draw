// Disable pull-down refresh (additional fallback for older browsers)
// Main prevention is handled in CSS with overscroll-behavior-y: contain
document.body.addEventListener(
  'touchmove',
  function (e) {
    // Only prevent default if not scrolling within the tools panel
    if (e.target.closest('.tools-board')) {
      return; // Allow scrolling in tools panel
    }
    e.preventDefault();
  },
  { passive: false }
);

const canvas = document.querySelector('canvas'),
  toolBtns = document.querySelectorAll('.tool'),
  fillColor = document.querySelector('#fill-color'),
  sizeSlider = document.querySelector('#size-slider'),
  colorBtns = document.querySelectorAll('.color-options .option'),
  colorPickers = document.querySelectorAll('.color-picker'),
  penModeBtn = document.querySelector('#pen-mode-checkbox'),
  undo = document.querySelector('.undo'),
  redo = document.querySelector('.redo'),
  clearCanvas = document.querySelector('.clear-canvas'),
  saveImg = document.querySelector('.save-img'),
  zoomIn = document.querySelector('.zoom-in'),
  zoomOut = document.querySelector('.zoom-out'),
  zoomReset = document.querySelector('.zoom-reset'),
  saveLocal = document.querySelector('.save-local'),
  loadLocal = document.querySelector('.load-local'),
  ctx = canvas.getContext('2d');

// global variables with default value
let prevX,
  prevY,
  // snapshot,
  paths = [],
  redo_paths = [],
  points = [],
  isDrawing = false,
  selectedTool = 'brush',
  brushWidth = 5,
  selectedColor = '#000',
  startX,
  startY,
  isShapeTool = false,
  isPanTool = false,
  scale = 1,
  offsetX = 0,
  offsetY = 0;

window.addEventListener('load', () => {
  // setting canvas width/height.. offsetwidth/height returns viewable width/height of an element
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

function redrawCanvas() {
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  paths.forEach((path) => drawPath(path));
  ctx.restore();
}

getLineWidth = (pressure) => {
  return brushWidth * (penModeBtn.checked ? pressure : 0.5);
};

// Convert screen coordinates to canvas coordinates
const screenToCanvas = (screenX, screenY) => {
  return {
    x: (screenX - offsetX) / scale,
    y: (screenY - offsetY) / scale,
  };
};

const startDraw = (x, y, pressure) => {
  isDrawing = true;

  if (isPanTool) {
    // For pan tool, use screen coordinates
    prevX = x;
    prevY = y;
    startX = x;
    startY = y;
    canvas.style.cursor = 'grabbing';
    return;
  }

  // Convert screen coordinates to canvas coordinates for drawing tools
  const canvasCoords = screenToCanvas(x, y);
  prevX = canvasCoords.x;
  prevY = canvasCoords.y;

  if (isShapeTool) {
    startX = canvasCoords.x;
    startY = canvasCoords.y;
    return;
  }

  ctx.filter =
    'url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxmaWx0ZXIgaWQ9ImZpbHRlciIgeD0iMCIgeT0iMCIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgY29sb3ItaW50ZXJwb2xhdGlvbi1maWx0ZXJzPSJzUkdCIj48ZmVDb21wb25lbnRUcmFuc2Zlcj48ZmVGdW5jUiB0eXBlPSJpZGVudGl0eSIvPjxmZUZ1bmNHIHR5cGU9ImlkZW50aXR5Ii8+PGZlRnVuY0IgdHlwZT0iaWRlbnRpdHkiLz48ZmVGdW5jQSB0eXBlPSJkaXNjcmV0ZSIgdGFibGVWYWx1ZXM9IjAgMSIvPjwvZmVDb21wb25lbnRUcmFuc2Zlcj48L2ZpbHRlcj48L3N2Zz4=#filter)';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = getLineWidth(pressure); // passing brushSize as line width
  ctx.strokeStyle = selectedColor; // passing selectedColor as stroke style
  ctx.fillStyle = selectedColor; // passing selectedColor as fill style
  ctx.strokeStyle = selectedTool === 'eraser' ? '#fff' : selectedColor;
  ctx.beginPath(); // creating new path to draw
  points = [];
  drawing(x, y, pressure);
  if (redo_paths.length > 0) {
    redo_paths = [];
    redo.disabled = 'disabled';
  }
  // copying canvas data & passing as snapshot value.. this avoids dragging the image
  // snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
};

const drawing = (x, y, pressure = 0.5) => {
  if (!isDrawing) return; // if isDrawing is false return from here

  if (isPanTool) {
    // Calculate pan offset using screen coordinates
    const dx = x - prevX;
    const dy = y - prevY;
    offsetX += dx;
    offsetY += dy;
    prevX = x;
    prevY = y;

    // Redraw canvas with new offset
    redrawCanvas();
    return;
  }

  // Convert screen coordinates to canvas coordinates for drawing tools
  const canvasCoords = screenToCanvas(x, y);

  if (isShapeTool) {
    // Update current position for shape preview
    prevX = canvasCoords.x;
    prevY = canvasCoords.y;

    // Clear canvas and redraw all paths
    redrawCanvas();

    // Draw shape preview with transform applied
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = brushWidth;
    ctx.setLineDash([5, 5]); // Dashed line for preview

    switch (selectedTool) {
      case 'rectangle':
        const width = prevX - startX;
        const height = prevY - startY;
        ctx.strokeRect(startX, startY, width, height);
        break;
      case 'circle':
        const radius = Math.sqrt((prevX - startX) ** 2 + (prevY - startY) ** 2);
        ctx.beginPath();
        ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
        ctx.stroke();
        break;
      case 'line':
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(prevX, prevY);
        ctx.stroke();
        break;
    }

    ctx.setLineDash([]); // Reset to solid line
    ctx.restore();
    return;
  }

  // ctx.putImageData(snapshot, 0, 0); // adding copied canvas data on to this canvas

  // if selected tool is eraser then set strokeStyle to white
  // to paint white color on to the existing canvas content else set the stroke color to selected color
  ctx.lineWidth = getLineWidth(pressure); // passing brushSize as line width

  // Apply transform for brush/eraser tools
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(prevX, prevY); // creating line according to the mouse pointer
  ctx.lineTo(canvasCoords.x, canvasCoords.y);
  ctx.closePath();
  ctx.stroke(); // drawing/filling line with color

  ctx.restore();

  prevX = canvasCoords.x;
  prevY = canvasCoords.y;

  // saving the points in the points array
  points.push({ x: canvasCoords.x, y: canvasCoords.y, width: ctx.lineWidth });
};

const finishDrawing = () => {
  if (!isDrawing) return;
  isDrawing = false;

  if (isPanTool) {
    canvas.style.cursor = 'grab';
    return;
  }

  if (isShapeTool) {
    // Draw the final shape
    const shapeData = {
      item: selectedTool,
      color: selectedColor,
      stroke: selectedColor,
      brushWidth: brushWidth,
      startX: startX,
      startY: startY,
      endX: prevX,
      endY: prevY,
    };

    switch (selectedTool) {
      case 'rectangle':
        const rectWidth = prevX - startX;
        const rectHeight = prevY - startY;
        shapeData.rectWidth = rectWidth;
        shapeData.rectHeight = rectHeight;
        break;
      case 'circle':
        const radius = Math.sqrt((prevX - startX) ** 2 + (prevY - startY) ** 2);
        shapeData.radius = radius;
        break;
      case 'line':
        // Line only needs start and end points
        break;
    }

    paths.push(shapeData);
    if (redo_paths.length > 0) {
      redo_paths = [];
      redo.disabled = 'disabled';
    }
    undo.disabled = '';

    // Redraw canvas with the new shape
    redrawCanvas();
    return;
  }

  paths.push({
    item: selectedTool,
    color: selectedColor,
    stroke: selectedTool === 'eraser' ? '#fff' : selectedColor,
    width: brushWidth,
    points: points,
  });
  undo.disabled = '';
};

toolBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    // adding click event to all tool option
    // removing active class from the previous option and adding on current clicked option
    document.querySelector('.options .active').classList.remove('active');
    btn.classList.add('active');
    selectedTool = btn.id;
    isShapeTool = ['rectangle', 'circle', 'line'].includes(selectedTool);
    isPanTool = selectedTool === 'pan';

    // Change cursor for pan tool
    if (isPanTool) {
      canvas.style.cursor = 'grab';
    } else {
      canvas.style.cursor = 'crosshair';
    }
  });
});

sizeSlider.addEventListener('change', () => (brushWidth = sizeSlider.value)); // passing slider value as brushSize

colorBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    // adding click event to all color button
    // removing selected class from the previous option and adding on current clicked option
    const currentSelected = document.querySelector('.color-options .selected');
    if (currentSelected) {
      currentSelected.classList.remove('selected');
    }
    btn.classList.add('selected');
    // passing selected btn background color as selectedColor value
    selectedColor = window
      .getComputedStyle(btn)
      .getPropertyValue('background-color');
    console.log('Selected color:', selectedColor);
  });
});

colorPickers.forEach((colorPicker) => {
  colorPicker.addEventListener('change', () => {
    // passing picked color value from color picker to last color btn background
    colorPicker.parentElement.style.background = colorPicker.value;
    colorPicker.parentElement.click();
  });
});

function drawPath(path) {
  if (path.length == 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // clearing whole canvas
    return;
  }

  if (path.item === 'rectangle') {
    ctx.strokeStyle = path.stroke;
    ctx.lineWidth = path.brushWidth;
    ctx.strokeRect(path.startX, path.startY, path.rectWidth, path.rectHeight);
    return;
  }

  if (path.item === 'circle') {
    ctx.strokeStyle = path.stroke;
    ctx.lineWidth = path.brushWidth;
    ctx.beginPath();
    ctx.arc(path.startX, path.startY, path.radius, 0, 2 * Math.PI);
    ctx.stroke();
    return;
  }

  if (path.item === 'line') {
    ctx.strokeStyle = path.stroke;
    ctx.lineWidth = path.brushWidth;
    ctx.beginPath();
    ctx.moveTo(path.startX, path.startY);
    ctx.lineTo(path.endX, path.endY);
    ctx.stroke();
    return;
  }

  // Original brush/eraser drawing logic
  ctx.filter =
    'url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxmaWx0ZXIgaWQ9ImZpbHRlciIgeD0iMCIgeT0iMCIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgY29sb3ItaW50ZXJwb2xhdGlvbi1maWx0ZXJzPSJzUkdCIj48ZmVDb21wb25lbnRUcmFuc2Zlcj48ZmVGdW5jUiB0eXBlPSJpZGVudGl0eSIvPjxmZUZ1bmNHIHR5cGU9ImlkZW50aXR5Ii8+PGZlRnVuY0IgdHlwZT0iaWRlbnRpdHkiLz48ZmVGdW5jQSB0eXBlPSJkaXNjcmV0ZSIgdGFibGVWYWx1ZXM9IjAgMSIvPjwvZmVDb21wb25lbnRUcmFuc2Zlcj48L2ZpbHRlcj48L3N2Zz4=#filter)';
  // ctx.lineWidth = path.width; // passing brushSize as line width
  ctx.strokeStyle = path.stroke; // passing selectedColor as stroke style
  ctx.fillStyle = path.color; // passing selectedColor as fill style
  // ctx.moveTo(path.points[0].x, path.points[0].y);
  // ctx.beginPath();

  for (let i = 1; i < path.points.length; i++) {
    // ctx.lineTo(path.points[i].x, path.points[i].y);
    ctx.lineWidth = path.points[i].width;
    ctx.beginPath();
    ctx.moveTo(path.points[i - 1].x, path.points[i - 1].y); // creating line according to the mouse pointer
    ctx.lineTo(path.points[i].x, path.points[i].y);
    ctx.closePath();
    ctx.stroke(); // drawing/filling line with color
  }
  // ctx.stroke();
}

undo.addEventListener('click', () => {
  if (paths.length > 0) {
    // console.log(paths[paths.length - 1]);
    redo_paths.push(paths.pop());
    redo.disabled = '';

    redrawCanvas();
  }
  if (paths.length === 0) {
    undo.disabled = 'disabled';
  }
});

redo.addEventListener('click', () => {
  if (redo_paths.length > 0) {
    undo.disabled = '';
    paths.push(redo_paths.pop());
    redrawCanvas();
  }
  if (redo_paths.length === 0) {
    redo.disabled = 'disabled';
  }
});

clearCanvas.addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height); // clearing whole canvas
  paths.push([]);
});

saveImg.addEventListener('click', () => {
  const link = document.createElement('a'); // creating <a> element
  link.download = `${Date.now()}.jpg`; // passing current date as link download value
  link.href = canvas.toDataURL(); // passing canvasData as link href value
  link.click(); // clicking link to download image
});

zoomIn.addEventListener('click', () => {
  scale *= 1.2;
  redrawCanvas();
});

zoomOut.addEventListener('click', () => {
  scale /= 1.2;
  redrawCanvas();
});

zoomReset.addEventListener('click', () => {
  scale = 1;
  offsetX = 0;
  offsetY = 0;
  redrawCanvas();
});

saveLocal.addEventListener('click', () => {
  const drawingData = {
    paths: paths,
    canvasWidth: canvas.width,
    canvasHeight: canvas.height,
  };
  localStorage.setItem('drawingApp', JSON.stringify(drawingData));
  alert('Drawing saved to local storage!');
});

loadLocal.addEventListener('click', () => {
  const savedData = localStorage.getItem('drawingApp');
  if (savedData) {
    const drawingData = JSON.parse(savedData);
    paths = drawingData.paths || [];
    redo_paths = [];
    undo.disabled = paths.length === 0 ? 'disabled' : '';
    redo.disabled = 'disabled';

    // Reset zoom and pan to default
    scale = 1;
    offsetX = 0;
    offsetY = 0;

    redrawCanvas();
    alert('Drawing loaded from local storage!');
  } else {
    alert('No saved drawing found.');
  }
});

canvas.addEventListener('pointerdown', (event) => {
  startDraw(event.offsetX, event.offsetY);
});
canvas.addEventListener('pointermove', (event) => {
  console.log('pointermove', event.pressure);
  drawing(event.offsetX, event.offsetY, event.pressure);
});
canvas.addEventListener('pointerup', (event) => {
  finishDrawing();
});
canvas.addEventListener('contextmenu', function (e) {
  e.preventDefault();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey) {
    switch (e.key.toLowerCase()) {
      case 'z':
        e.preventDefault();
        if (!undo.disabled) undo.click();
        break;
      case 'y':
        e.preventDefault();
        if (!redo.disabled) redo.click();
        break;
      case 'delete':
      case 'backspace':
        e.preventDefault();
        clearCanvas.click();
        break;
      case 's':
        e.preventDefault();
        saveImg.click();
        break;
    }
  } else {
    // Tool shortcuts
    switch (e.key.toLowerCase()) {
      case 'b':
        document.getElementById('brush').click();
        break;
      case 'e':
        document.getElementById('eraser').click();
        break;
      case 'r':
        document.getElementById('rectangle').click();
        break;
      case 'c':
        document.getElementById('circle').click();
        break;
      case 'l':
        document.getElementById('line').click();
        break;
      case 'h':
      case 'p':
        document.getElementById('pan').click();
        break;
    }
  }
});

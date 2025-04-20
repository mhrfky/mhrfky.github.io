// matrixUtils.js
// Utility functions for Matrix rain effect

// Constants
const FONT_SIZE = 16;
const MATRIX_CHARS = "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. ";

// Load the duck image
export function loadDuckImage(onLoad) {
  const img = new Image();
  img.crossOrigin = 'Anonymous';
  
  img.onload = () => {
    const scale = 2.5;
    const imageWidth = img.width * scale;
    const imageHeight = img.height * scale;
    onLoad(img, imageWidth, imageHeight);
  };
  
  img.onerror = () => {
    console.log("Trying fallback duck image...");
    // Fallback to simple duck silhouette
    img.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNNzAsMzBjMC0xNi41LTEzLjUtMzAtMzAtMzBTMTAsMTMuNSwxMCwzMGMwLDEzLjMsOC43LDI0LjUsMjAuNywyOC4zYy0wLjIsMC41LTAuNywxLTEuNywxLjRjLTIsMC44LTUsMC41LTgsMUM0LjMsNTcuNiwxLDY0LjcsMSw3MmMwLDExLDksMjAsMjAsMjBjNi44LDAsMTIuOC0zLjQsMTYuNC04LjZjMi42LDIuMiw2LDMuNiw5LjYsMy42YzguMywwLDE1LTYuNywxNS0xNWMwLTQuNi0yLjEtOC43LTUuMy0xMS40YzAuMi0xLjMsMC4zLTIuNiwwLjMtNGMwLTEyLjctMTAtMjMuMS0yMi42LTIzLjhjMS4xLTIuMiwyLjYtNS41LDQtOC44QzQ5LDIwLDY1LDIyLDY1LDIyYzAsMCwyLDE1LTMsNGMtMywyLTIsMC0yLDBjNS0yLDYsNC42LDBjMCwwLTEsMy0zLDRoMTNWMzBNMzAsODVjLTcuMiwwLTEzLTUuOC0xMy0xM2MwLTcuMiw1LjgtMTMsMTMtMTNjNy4yLDAsMTMsNS44LDEzLDEzQzQzLDc5LjIsMzcuMiw4NSwzMCw4NXoiLz48L3N2Zz4=';
  };
  
  // Try primary image source
  img.src = 'https://i.imgur.com/AanAdvF.png';
  
  return img;
}

// Create the ASCII mapping from duck image
export function updateAsciiMap({ 
  img, 
  angle, 
  imageWidth, 
  imageHeight, 
  imageX, 
  imageY, 
  width, 
  height 
}) {
  // Create a temporary canvas for rotation
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = imageWidth;
  tempCanvas.height = imageHeight;
  const tempCtx = tempCanvas.getContext('2d');
  
  // Clear and prepare for rotation
  tempCtx.clearRect(0, 0, imageWidth, imageHeight);
  tempCtx.save();
  tempCtx.translate(imageWidth/2, imageHeight/2);
  tempCtx.rotate(angle * Math.PI / 180);
  tempCtx.drawImage(
    img, 
    -img.width/2, 
    -img.height/2, 
    img.width, 
    img.height
  );
  tempCtx.restore();
  
  // Get the pixel data
  const imageData = tempCtx.getImageData(0, 0, imageWidth, imageHeight);
  const pixels = imageData.data;
  
  // Calculate rows and columns
  const rows = Math.floor(imageHeight / FONT_SIZE);
  const cols = Math.floor(imageWidth / FONT_SIZE);
  const columns = Math.floor(width / FONT_SIZE);
  
  // Result array
  const asciiMap = [];
  
  // Process image data and create ASCII map
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const posX = x * FONT_SIZE;
      const posY = y * FONT_SIZE;
      const pos = (posY * imageWidth + posX) * 4;
      
      const r = pixels[pos];
      const g = pixels[pos + 1];
      const b = pixels[pos + 2];
      const a = pixels[pos + 3];
      
      // Only process if pixel isn't transparent
      if (a > 20) {
        const brightness = (0.299 * r + 0.587 * g + 0.114 * b);
        const charIndex = Math.floor(brightness / 256 * MATRIX_CHARS.length);
        const char = MATRIX_CHARS[charIndex];
        
        const screenX = imageX - imageWidth/2 + posX;
        const screenY = imageY - imageHeight/2 + posY;
        
        const matrixCol = Math.floor(screenX / FONT_SIZE);
        const matrixRow = Math.floor(screenY / FONT_SIZE);
        
        // Only add if within screen bounds
        if (matrixCol >= 0 && matrixCol < columns && 
            matrixRow >= 0 && matrixRow < Math.ceil(height / FONT_SIZE)) {
          asciiMap.push({
            col: matrixCol,
            row: matrixRow,
            char: char,
            x: matrixCol * FONT_SIZE,
            y: matrixRow * FONT_SIZE
          });
        }
      }
    }
  }
  
  return asciiMap;
}

// Draw a single frame of the matrix animation
export function drawMatrixFrame({ 
  ctx, 
  width, 
  height, 
  drops, 
  asciiMap, 
  img,
  opacity = 1
}) {
  // Apply fade effect for motion blur, with overall opacity
  ctx.fillStyle = `rgba(0,0,0,${0.1 * opacity})`;
  ctx.fillRect(0, 0, width, height);
  
  // Set text properties
  ctx.font = "700 " + FONT_SIZE + "px monospace";
  
  // Keep track of image positions
  const imagePositions = new Set();
  
  // Draw duck ASCII characters
  if (img && asciiMap.length > 0) {
    ctx.fillStyle = `rgba(0,255,68,${opacity})`; // Brighter green for duck with opacity
    
    for (let j = 0; j < asciiMap.length; j++) {
      const item = asciiMap[j];
      ctx.fillText(item.char, item.x, item.y);
      imagePositions.add(item.col + ',' + item.row);
    }
  }
  
  // Draw matrix rain, avoiding image positions
  ctx.fillStyle = `rgba(0,204,51,${opacity})`; // Standard matrix green with opacity
  
  const columns = Math.floor(width / FONT_SIZE);
  
  for(let i = 0; i < columns; i++) {
    const index = Math.floor(Math.random() * MATRIX_CHARS.length);
    const x = i * FONT_SIZE;
    const y = drops[i] * FONT_SIZE;
    
    if (!imagePositions.has(i + ',' + drops[i])) {
      ctx.fillText(MATRIX_CHARS[index], x, y);
    }
    
    // Reset drops after reaching bottom
    if(y >= height && Math.random() > 0.99) {
      drops[i] = 0;
    }
    drops[i]++;
  }
  
  return drops;
}

// Initialize or resize the matrix drops array
export function initializeDrops(width) {
  const columns = Math.floor(width / FONT_SIZE);
  return Array(columns).fill(0);
}

// Get scroll info for the element
export function getScrollInfo(element) {
  if (!element) return { isInView: false, scrollPercentage: 0 };
  
  const rect = element.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const totalHeight = document.body.scrollHeight;
  const scrollableDistance = totalHeight - viewportHeight;
  
  // Calculate viewport intersection
  const visibleHeight = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
  const visiblePercentage = visibleHeight / rect.height;
  
  // Calculate scroll percentage relative to document
  const scrollPercentage = Math.min(1, Math.max(0, scrollTop / scrollableDistance));
  
  // Calculate scroll percentage relative to element
  // 0 = element just entered at bottom, 0.5 = element centered, 1 = element just left at top
  let elementScrollProgress = 0;
  
  if (rect.height + viewportHeight > 0) {
    elementScrollProgress = (viewportHeight - rect.top) / (rect.height + viewportHeight);
    elementScrollProgress = Math.max(0, Math.min(1, elementScrollProgress));
  }
  
  return {
    isInView: visiblePercentage > 0,
    scrollPercentage,
    elementScrollProgress,
    visiblePercentage
  };
}
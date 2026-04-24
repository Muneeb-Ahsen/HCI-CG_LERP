// LERP (Linear Interpolation) helper function
export const lerp = (a, b, t) => a + (b - a) * t;

// Get interpolated polyline between two polylines
export const getInterpolatedPolyline = (polylineA, polylineB, t) => {
  // Only interpolate if both polylines exist and have the same number of vertices
  if (
    polylineA.length === 0 ||
    polylineB.length === 0 ||
    polylineA.length !== polylineB.length
  ) {
    return [];
  }
  
  return polylineA.map((pointA, i) => {
    const pointB = polylineB[i];
    // Safety check to prevent undefined errors
    if (!pointA || !pointB) return null;
    
    return {
      x: lerp(pointA.x, pointB.x, t),
      y: lerp(pointA.y, pointB.y, t),
    };
  }).filter(point => point !== null);
};

// Draw polyline on canvas
export const drawPolyline = (ctx, points, color) => {
  if (points.length === 0) return;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();

  // Draw vertices
  points.forEach((point) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fill();
  });
};

// Draw cursor ghost dot
export const drawGhostDot = (ctx, cursorPos) => {
  if (!cursorPos) return;
  
  ctx.fillStyle = 'rgba(200, 200, 200, 0.3)';
  ctx.beginPath();
  ctx.arc(cursorPos.x, cursorPos.y, 5, 0, Math.PI * 2);
  ctx.fill();
};

// Clear canvas
export const clearCanvas = (ctx, width, height) => {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, width, height);
};

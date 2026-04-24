import React, { useState, useRef, useEffect } from 'react';
import {
  lerp,
  getInterpolatedPolyline,
  drawPolyline,
  drawGhostDot,
  clearCanvas,
} from '../utils/lerpHelper';
import {
  COLORS,
  PHASES,
  PHASE_NAMES,
  CANVAS_HEIGHT,
  CANVAS_DEFAULTS,
  VERTEX_DEFAULTS,
  ANIMATION_STEP,
  MANUAL_T_STEP,
} from '../utils/constants';
import styles from './LerpTweeningDemo.module.css';

const LerpTweeningDemo = () => {
  // State Management
  const [phase, setPhase] = useState(PHASES.setup);
  const [vertexCount, setVertexCount] = useState(VERTEX_DEFAULTS.default);
  const [vertexInput, setVertexInput] = useState(String(VERTEX_DEFAULTS.default));
  const [polylineA, setPolylineA] = useState([]);
  const [polylineB, setPolylineB] = useState([]);
  const [t, setT] = useState(0);
  const [animationOn, setAnimationOn] = useState(false);
  const [cursorPos, setCursorPos] = useState(null);

  // Refs
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const tRef = useRef(0);
  const directionRef = useRef(1); // 1 for forward, -1 for backward

  // Handle vertex input confirmation
  const handleConfirm = () => {
    const count = Math.max(
      VERTEX_DEFAULTS.min,
      Math.min(VERTEX_DEFAULTS.max, parseInt(vertexInput) || VERTEX_DEFAULTS.default)
    );
    setVertexCount(count);
    setVertexInput(String(count));
    setPhase(PHASES.drawingA);
  };

  // Handle canvas click for drawing
  const handleCanvasClick = (e) => {
    if (phase === PHASES.drawingA || phase === PHASES.drawingB) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (phase === PHASES.drawingA) {
        const newPolylineA = [...polylineA, { x, y }];
        setPolylineA(newPolylineA);
        if (newPolylineA.length === vertexCount) {
          setPhase(PHASES.drawingB);
        }
      } else if (phase === PHASES.drawingB) {
        const newPolylineB = [...polylineB, { x, y }];
        setPolylineB(newPolylineB);
        if (newPolylineB.length === vertexCount) {
          setPhase(PHASES.tweening);
          setT(0);
          tRef.current = 0;
        }
      }
    }
  };

  // Handle canvas mouse move for cursor position
  const handleCanvasMouseMove = (e) => {
    if (phase === PHASES.drawingA || phase === PHASES.drawingB) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCursorPos({ x, y });
    } else {
      setCursorPos(null);
    }
  };

  const handleCanvasMouseLeave = () => {
    setCursorPos(null);
  };

  // Handle arrow key input for manual t adjustment
  useEffect(() => {
    if (phase !== PHASES.tweening) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAnimationOn(false);
        setT((prev) => Math.max(0, prev - MANUAL_T_STEP));
        tRef.current = Math.max(0, tRef.current - MANUAL_T_STEP);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAnimationOn(false);
        setT((prev) => Math.min(1, prev + MANUAL_T_STEP));
        tRef.current = Math.min(1, tRef.current + MANUAL_T_STEP);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  // Animation loop
  useEffect(() => {
    if (!animationOn || phase !== PHASES.tweening) return;

    const animate = () => {
      tRef.current += ANIMATION_STEP * directionRef.current;

      if (tRef.current >= 1) {
        tRef.current = 1;
        directionRef.current = -1;
      } else if (tRef.current <= 0) {
        tRef.current = 0;
        directionRef.current = 1;
      }

      setT(tRef.current);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animationOn, phase]);

  // Canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    clearCanvas(ctx, width, height);
    drawPolyline(ctx, polylineA, COLORS.polylineA);
    drawPolyline(ctx, polylineB, COLORS.polylineB);

    // Only draw interpolated polyline during tweening phase
    if (phase === PHASES.tweening) {
      const interpolated = getInterpolatedPolyline(polylineA, polylineB, t);
      if (interpolated.length > 0) {
        drawPolyline(ctx, interpolated, COLORS.interpolated);
      }
    }

    if (cursorPos && (phase === PHASES.drawingA || phase === PHASES.drawingB)) {
      drawGhostDot(ctx, cursorPos);
    }
  }, [polylineA, polylineB, t, phase, cursorPos]);

  // Adjust canvas size on window resize
  useEffect(() => {
    const updateCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas || !canvas.parentElement) return;

      const containerWidth = canvas.parentElement.offsetWidth;
      canvas.width = containerWidth;
      canvas.height = CANVAS_DEFAULTS.height;
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  // Determine current instruction text
  const getInstructionText = () => {
    switch (phase) {
      case PHASES.setup:
        return 'Enter a vertex count and confirm to begin.';
      case PHASES.drawingA:
        return `Click on the canvas to place ${vertexCount} vertices for Polyline A.`;
      case PHASES.drawingB:
        return `Click on the canvas to place ${vertexCount} vertices for Polyline B.`;
      case PHASES.tweening:
        return 'Use Left/Right arrows to change t. Press Toggle Animation to loop.';
      default:
        return '';
    }
  };

  return (
    <div className={styles.container}>
      {/* Header Card */}
      <div className={styles.headerCard}>
        <h1 className={styles.title}>LERP and Tweening Canvas Demo</h1>
        <p className={styles.subtitle}>
          Draw two equal-vertex polylines, then interpolate between them.
        </p>
      </div>

      {/* Status Bar */}
      <div className={styles.statusBar}>
        <div className={styles.statusPanel}>
          <div className={styles.statusLabel}>Phase</div>
          <div className={styles.statusValue}>{PHASE_NAMES[phase]}</div>
        </div>
        <div className={styles.statusPanel}>
          <div className={styles.statusLabel}>Interpolation</div>
          <div className={styles.statusValue}>t = {t.toFixed(2)}</div>
        </div>
        <div className={styles.statusPanel}>
          <div className={styles.statusLabel}>Animation</div>
          <div className={styles.statusValue}>{animationOn ? 'On' : 'Off'}</div>
        </div>
      </div>

      {/* Control Panel */}
      <div className={styles.controlCard}>
        <p className={styles.instructionText}>{getInstructionText()}</p>

        {phase === PHASES.setup && (
          <div className={styles.setupInputContainer}>
            <div className={styles.setupColumn}>
              <label className={styles.inputLabel}>How many vertices per polyline?</label>
              <input
                className={styles.input}
                type="number"
                min={VERTEX_DEFAULTS.min}
                max={VERTEX_DEFAULTS.max}
                value={vertexInput}
                onChange={(e) => setVertexInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleConfirm()}
              />
            </div>
            <div className={styles.buttonWrapper}>
              <button className={styles.button} onClick={handleConfirm}>
                Confirm
              </button>
            </div>
          </div>
        )}

        {phase === PHASES.tweening && (
          <button className={styles.toggleButton} onClick={() => setAnimationOn(!animationOn)}>
            Toggle Animation
          </button>
        )}
      </div>

      {/* Canvas Container */}
      <div className={styles.canvasContainer}>
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <div
              className={styles.legendDot}
              style={{ backgroundColor: COLORS.polylineA }}
            ></div>
            <span>Polyline A</span>
          </div>
          <div className={styles.legendItem}>
            <div
              className={styles.legendDot}
              style={{ backgroundColor: COLORS.polylineB }}
            ></div>
            <span>Polyline B</span>
          </div>
          <div className={styles.legendItem}>
            <div
              className={styles.legendDot}
              style={{ backgroundColor: COLORS.interpolated }}
            ></div>
            <span>Interpolated</span>
          </div>
        </div>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={handleCanvasMouseLeave}
          width={CANVAS_DEFAULTS.width}
          height={CANVAS_DEFAULTS.height}
        />
      </div>
    </div>
  );
};

export default LerpTweeningDemo;

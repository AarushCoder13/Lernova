import React, { useRef, useState, useEffect } from 'react';
import {
  Pen,
  Eraser,
  Square,
  Circle,
  Minus,
  Type,
  Undo2,
  Redo2,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Download,
  FileUp,
} from 'lucide-react';
import { WhiteboardStroke, WhiteboardTool, WhiteboardPoint } from '@learnova/shared';
import { liveKitService } from '../../lib/livekitService';

interface DigitalWhiteboardProps {
  isTeacher: boolean;
  classroomId: string;
  onSaveSnapshot?: (dataUrl: string) => void;
}

export const DigitalWhiteboard: React.FC<DigitalWhiteboardProps> = ({
  isTeacher,
  classroomId,
  onSaveSnapshot,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tools & Styling
  const [currentTool, setCurrentTool] = useState<WhiteboardTool>('pen');
  const [currentColor, setCurrentColor] = useState<string>('#3B82F6'); // Electric blue default
  const [currentThickness, setCurrentThickness] = useState<number>(3);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [textInput, setTextInput] = useState<string>('');
  const [textCoords, setTextCoords] = useState<WhiteboardPoint | null>(null);

  // Multi-page state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageStrokes, setPageStrokes] = useState<Record<number, WhiteboardStroke[]>>({
    1: [],
  });
  const [undoStack, setUndoStack] = useState<Record<number, WhiteboardStroke[]>>({
    1: [],
  });

  const currentPoints = useRef<WhiteboardPoint[]>([]);

  const colors = [
    '#3B82F6', // Electric Blue
    '#F8FAFC', // White
    '#10B981', // Emerald
    '#EF4444', // Rose
    '#F59E0B', // Amber
    '#A855F7', // Purple
    '#06B6D4', // Cyan
    '#FACC15', // Yellow
  ];

  const thicknesses = [2, 4, 8, 14];

  // Subscribe to LiveKit real-time strokes (for students and synced peers)
  useEffect(() => {
    const unsubscribe = liveKitService.onWhiteboardStroke((stroke) => {
      setPageStrokes((prev) => {
        const page = currentPage;
        const existing = prev[page] || [];
        if (existing.some((s) => s.id === stroke.id)) return prev;
        return {
          ...prev,
          [page]: [...existing, stroke],
        };
      });
    });

    return () => {
      unsubscribe();
    };
  }, [currentPage]);

  // Redraw canvas whenever strokes or page change
  useEffect(() => {
    redrawCanvas();
  }, [pageStrokes, currentPage]);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dark Navy canvas background
    ctx.fillStyle = '#0B0F19';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid pattern
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const strokes = pageStrokes[currentPage] || [];
    strokes.forEach((s) => drawStrokeOnCtx(ctx, s));
  };

  const drawStrokeOnCtx = (ctx: CanvasRenderingContext2D, s: WhiteboardStroke) => {
    ctx.save();
    ctx.strokeStyle = s.tool === 'eraser' ? '#0B0F19' : s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.tool === 'eraser' ? s.thickness * 4 : s.thickness;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (s.tool === 'pen' || s.tool === 'eraser') {
      if (s.points.length < 2) {
        ctx.restore();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      ctx.stroke();
    } else if (s.tool === 'rect') {
      if (s.points.length >= 2) {
        const start = s.points[0];
        const end = s.points[s.points.length - 1];
        ctx.beginPath();
        ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
      }
    } else if (s.tool === 'circle') {
      if (s.points.length >= 2) {
        const start = s.points[0];
        const end = s.points[s.points.length - 1];
        const radius = Math.sqrt(
          Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
        );
        ctx.beginPath();
        ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (s.tool === 'line') {
      if (s.points.length >= 2) {
        const start = s.points[0];
        const end = s.points[s.points.length - 1];
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }
    } else if (s.tool === 'text' && s.text && s.points.length >= 1) {
      ctx.font = `${s.font_size || 18}px sans-serif`;
      ctx.fillText(s.text, s.points[0].x, s.points[0].y);
    }
    ctx.restore();
  };

  // Drawing event handlers
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement>): WhiteboardPoint => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isTeacher) return;
    const pt = getCoordinates(e);

    if (currentTool === 'text') {
      setTextCoords(pt);
      return;
    }

    setIsDrawing(true);
    currentPoints.current = [pt];
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isTeacher || !isDrawing) return;
    const pt = getCoordinates(e);
    currentPoints.current.push(pt);

    // Live preview
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (currentTool === 'pen' || currentTool === 'eraser') {
      ctx.save();
      ctx.strokeStyle = currentTool === 'eraser' ? '#0B0F19' : currentColor;
      ctx.lineWidth = currentTool === 'eraser' ? currentThickness * 4 : currentThickness;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const pts = currentPoints.current;
      if (pts.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Shapes: Redraw and show current preview
      redrawCanvas();
      drawStrokeOnCtx(ctx, {
        id: 'preview',
        page_id: `page-${currentPage}`,
        tool: currentTool,
        color: currentColor,
        thickness: currentThickness,
        points: currentPoints.current,
        timestamp: Date.now(),
      });
    }
  };

  const handleMouseUp = () => {
    if (!isTeacher || !isDrawing) return;
    setIsDrawing(false);

    if (currentPoints.current.length > 0) {
      const newStroke: WhiteboardStroke = {
        id: `stroke-${Date.now()}-${Math.random().toString(36).substring(7)}`,
        page_id: `page-${currentPage}`,
        tool: currentTool,
        color: currentColor,
        thickness: currentThickness,
        points: [...currentPoints.current],
        timestamp: Date.now(),
      };

      setPageStrokes((prev) => ({
        ...prev,
        [currentPage]: [...(prev[currentPage] || []), newStroke],
      }));

      // Broadcast live to student participants
      liveKitService.broadcastWhiteboardStroke(newStroke);
    }
    currentPoints.current = [];
  };

  const handleAddText = () => {
    if (!textCoords || !textInput) return;
    const textStroke: WhiteboardStroke = {
      id: `text-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      page_id: `page-${currentPage}`,
      tool: 'text',
      color: currentColor,
      thickness: currentThickness,
      points: [textCoords],
      text: textInput,
      font_size: 18,
      timestamp: Date.now(),
    };

    setPageStrokes((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] || []), textStroke],
    }));

    liveKitService.broadcastWhiteboardStroke(textStroke);
    setTextInput('');
    setTextCoords(null);
  };

  // Undo / Redo
  const handleUndo = () => {
    if (!isTeacher) return;
    const strokes = pageStrokes[currentPage] || [];
    if (strokes.length === 0) return;

    const last = strokes[strokes.length - 1];
    setPageStrokes((prev) => ({
      ...prev,
      [currentPage]: strokes.slice(0, -1),
    }));
    setUndoStack((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] || []), last],
    }));
  };

  const handleRedo = () => {
    if (!isTeacher) return;
    const undos = undoStack[currentPage] || [];
    if (undos.length === 0) return;

    const restored = undos[undos.length - 1];
    setUndoStack((prev) => ({
      ...prev,
      [currentPage]: undos.slice(0, -1),
    }));
    setPageStrokes((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] || []), restored],
    }));
    liveKitService.broadcastWhiteboardStroke(restored);
  };

  const handleClearBoard = () => {
    if (!isTeacher) return;
    setPageStrokes((prev) => ({ ...prev, [currentPage]: [] }));
    setUndoStack((prev) => ({ ...prev, [currentPage]: [] }));
  };

  // Multi-page controls
  const handleAddPage = () => {
    const next = totalPages + 1;
    setTotalPages(next);
    setCurrentPage(next);
    setPageStrokes((prev) => ({ ...prev, [next]: [] }));
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handleSaveBoardSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    if (onSaveSnapshot) onSaveSnapshot(dataUrl);

    // Download locally
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `learnova_whiteboard_page_${currentPage}.png`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-learnova-navy-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative">
      {/* Top Whiteboard Control Bar */}
      <div className="bg-learnova-navy-900 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Tools Section */}
        {isTeacher ? (
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setCurrentTool('pen')}
              className={`p-2 rounded-lg transition ${
                currentTool === 'pen' ? 'bg-blue-600 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
              }`}
              title="Pen"
            >
              <Pen className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentTool('eraser')}
              className={`p-2 rounded-lg transition ${
                currentTool === 'eraser' ? 'bg-blue-600 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
              }`}
              title="Eraser"
            >
              <Eraser className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentTool('rect')}
              className={`p-2 rounded-lg transition ${
                currentTool === 'rect' ? 'bg-blue-600 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
              }`}
              title="Rectangle"
            >
              <Square className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentTool('circle')}
              className={`p-2 rounded-lg transition ${
                currentTool === 'circle' ? 'bg-blue-600 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
              }`}
              title="Circle"
            >
              <Circle className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentTool('line')}
              className={`p-2 rounded-lg transition ${
                currentTool === 'line' ? 'bg-blue-600 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
              }`}
              title="Straight Line"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentTool('text')}
              className={`p-2 rounded-lg transition ${
                currentTool === 'text' ? 'bg-blue-600 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
              }`}
              title="Text Annotation"
            >
              <Type className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-blue-400 font-semibold px-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <span>Interactive Scholar Whiteboard Stream</span>
          </div>
        )}

        {/* Colors & Thickness (Teacher Only) */}
        {isTeacher && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrentColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-5 h-5 rounded-full border transition ${
                    currentColor === c ? 'border-white scale-125 ring-2 ring-blue-500/50' : 'border-transparent'
                  }`}
                  title={c}
                />
              ))}
            </div>

            <div className="h-5 w-px bg-slate-800" />

            {/* Thickness selector */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
              {thicknesses.map((t) => (
                <button
                  key={t}
                  onClick={() => setCurrentThickness(t)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                    currentThickness === t ? 'bg-blue-600 text-white' : 'text-slate-400'
                  }`}
                >
                  {t}px
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Action Controls: Undo, Redo, Clear, Multi-Page, Save */}
        <div className="flex items-center gap-2">
          {isTeacher && (
            <>
              <button
                onClick={handleUndo}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title="Undo"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleRedo}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title="Redo"
              >
                <Redo2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleClearBoard}
                className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                title="Clear Board"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="h-5 w-px bg-slate-800" />
            </>
          )}

          {/* Multi-Page Navigation */}
          <div className="flex items-center gap-1 text-xs text-slate-300 font-semibold bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800">
            <button
              onClick={handlePrevPage}
              disabled={currentPage <= 1}
              className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              Page {currentPage} / {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage >= totalPages}
              className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {isTeacher && (
              <button
                onClick={handleAddPage}
                className="p-1 ml-1 text-blue-400 hover:text-white hover:bg-slate-800 rounded"
                title="Add Page"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={handleSaveBoardSnapshot}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title="Download Whiteboard PNG"
          >
            <Download className="w-4 h-4 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Interactive Canvas Area */}
      <div className="flex-1 relative overflow-hidden bg-[#0B0F19]">
        <canvas
          id="learnova-whiteboard-canvas"
          ref={canvasRef}
          width={1280}
          height={720}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`w-full h-full object-contain ${isTeacher ? 'cursor-crosshair' : 'cursor-default'}`}
        />

        {/* Text Input Modal Tooltip */}
        {textCoords && isTeacher && (
          <div
            style={{ left: `${textCoords.x / 1.3}px`, top: `${textCoords.y / 1.3}px` }}
            className="absolute z-20 glass-panel p-2.5 rounded-xl border border-blue-500 shadow-2xl flex items-center gap-2"
          >
            <input
              type="text"
              autoFocus
              placeholder="Type lecture note..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddText()}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-blue-500 w-48"
            />
            <button
              onClick={handleAddText}
              className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-xs"
            >
              Place
            </button>
            <button
              onClick={() => setTextCoords(null)}
              className="text-xs text-slate-400 hover:text-white px-1"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

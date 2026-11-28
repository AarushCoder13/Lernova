import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  PenTool,
  MessageSquare,
  Hand,
  Maximize2,
  Minimize2,
  PhoneOff,
  Circle,
  Users,
  Settings,
  AlertCircle,
  Camera,
  Share2,
  Columns,
  Layers,
  Move,
  CornerDownRight,
  Sparkles,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DigitalWhiteboard } from './DigitalWhiteboard';
import { liveKitService } from '../../lib/livekitService';
import { lmsService } from '../../lib/lmsService';
import { useAuth } from '../../context/AuthContext';
import {
  Classroom,
  ClassroomParticipant,
  ClassroomMessage,
  ClassroomRecording,
  ClassroomLayoutType,
  PipCornerPosition,
  PipSize,
  ClassroomLayoutState,
} from '@learnova/shared';

interface VirtualClassroomProps {
  classroom: Classroom;
  onEndClass: (recordingSummary?: { durationSeconds: number; videoUrl: string }) => void;
  onLeaveClass: () => void;
}

export const VirtualClassroom: React.FC<VirtualClassroomProps> = ({
  classroom,
  onEndClass,
  onLeaveClass,
}) => {
  const { user, role } = useAuth();
  const isTeacher = role === 'teacher' || role === 'admin';

  // Hardware states
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // ==============================================================================
  // DYNAMIC CLASSROOM LAYOUT STATES (LAYOUT A: SPLIT vs LAYOUT B: PRESENTATION)
  // ==============================================================================
  const [layoutMode, setLayoutMode] = useState<ClassroomLayoutType>('split'); // 'split' | 'presentation'
  const [splitRatio, setSplitRatio] = useState<number>(38); // 38% camera, 62% presentation in split view
  const [presentationContent, setPresentationContent] = useState<'whiteboard' | 'screen'>('whiteboard');

  // Floating Picture-in-Picture Camera States (Layout B)
  const [pipPosition, setPipPosition] = useState<PipCornerPosition>('bottom-right');
  const [pipCoords, setPipCoords] = useState<{ x: number; y: number } | null>(null);
  const [pipSize, setPipSize] = useState<PipSize>('md'); // 'sm' | 'md' | 'lg'
  const [isPipMinimized, setIsPipMinimized] = useState(false);
  const [isDraggingPip, setIsDraggingPip] = useState(false);
  const pipDragStartRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number }>({
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
  });

  // Split View Draggable Divider State
  const [isDraggingSplitter, setIsDraggingSplitter] = useState(false);
  const workspaceContainerRef = useRef<HTMLDivElement | null>(null);

  // Student Notification Toast on Teacher Layout Switch
  const [layoutNotification, setLayoutNotification] = useState<string | null>(null);

  // Chat & Participants
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ClassroomMessage[]>([
    {
      id: 'msg-init',
      classroom_id: classroom.id,
      sender_id: 'sys',
      sender_name: 'LEARNOVA System',
      sender_role: 'admin',
      text: 'Virtual Classroom connected. WebRTC encrypted channel active. Layout sync online.',
      created_at: new Date().toLocaleTimeString(),
    },
  ]);
  const [messageInput, setMessageInput] = useState('');
  const [hasHandRaised, setHasHandRaised] = useState(false);
  const [handRaiseAlerts, setHandRaiseAlerts] = useState<string[]>([]);

  // Recording State (LiveKit Egress Server-Side Engine)
  const [isRecording, setIsRecording] = useState(true);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // Devices
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  // Video track refs & stream states
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const splitVideoRef = useRef<HTMLVideoElement | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenShareRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraStatus, setCameraStatus] = useState<'live' | 'simulated' | 'error' | 'loading'>('loading');
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Canvas Compositor for Visual Composition Recording
  const compositorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const compositorIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /**
   * Generates a 30fps animated simulated camera stream with faculty presenter,
   * live audio frequency bars, moving studio aura, and real-time timestamp.
   * Ensures the classroom video feeds and visual compositor recording NEVER go black
   * even if physical hardware camera is unavailable or permissions are denied.
   */
  const createSimulatedCameraStream = (name: string): MediaStream => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');

    let tick = 0;
    const draw = () => {
      if (!ctx) return;
      tick++;

      // Gradient background
      const grad = ctx.createLinearGradient(0, 0, 640, 480);
      grad.addColorStop(0, '#0B1120');
      grad.addColorStop(0.5, '#1E293B');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 480);

      // Studio light aura
      const aura = ctx.createRadialGradient(320, 190, 20, 320, 190, 220);
      aura.addColorStop(0, 'rgba(59, 130, 246, 0.28)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 640, 480);

      // Teacher Avatar circle with gentle live motion
      const bounce = Math.sin(tick * 0.05) * 4;
      ctx.save();
      ctx.beginPath();
      ctx.arc(320, 180 + bounce, 70, 0, Math.PI * 2);
      ctx.fillStyle = '#2563EB';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#60A5FA';
      ctx.stroke();

      // Initials
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 46px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'FA';
      ctx.fillText(initials, 320, 180 + bounce);
      ctx.restore();

      // Instructor Name & Live Badge
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(name, 320, 285 + bounce);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '12px monospace';
      ctx.fillText('FACULTY PRESENTER • LEARNOVA WEBRTC', 320, 308 + bounce);

      // Audio waveform visualizer bars
      const barCount = 16;
      const barWidth = 6;
      const startX = 320 - (barCount * 12) / 2;
      for (let i = 0; i < barCount; i++) {
        const height = Math.abs(Math.sin(tick * 0.12 + i * 0.4)) * 26 + 6;
        ctx.fillStyle = i % 2 === 0 ? '#38BDF8' : '#3B82F6';
        ctx.fillRect(startX + i * 12, 355 - height / 2, barWidth, height);
      }

      // Top live watermarks
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(28, 28, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('FACULTY CAMERA • 1080p60', 40, 32);

      // Timestamp
      ctx.textAlign = 'right';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(new Date().toLocaleTimeString(), 615, 32);
    };

    const interval = setInterval(draw, 33);
    draw();

    const stream = canvas.captureStream(30);
    stream.getVideoTracks()[0]?.addEventListener('ended', () => {
      clearInterval(interval);
    });

    return stream;
  };

  /**
   * Resilient hardware webcam initiator with automatic audio-fallback and
   * real-time simulated stream fallback.
   */
  const startCamera = async (deviceId?: string) => {
    setCameraStatus('loading');
    setCameraError(null);
    let stream: MediaStream | null = null;

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      // 1. Try Hardware Camera + Audio
      try {
        const constraints: MediaStreamConstraints = {
          video: deviceId
            ? { deviceId: { exact: deviceId } }
            : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: true,
        };
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        setCameraStatus('live');
      } catch (err1: unknown) {
        console.warn('getUserMedia audio+video failed, trying video only:', err1);
        // 2. Try Hardware Camera Video-Only (in case mic is missing or blocked)
        try {
          const constraints: MediaStreamConstraints = {
            video: deviceId
              ? { deviceId: { exact: deviceId } }
              : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: false,
          };
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          setCameraStatus('live');
        } catch (err2: unknown) {
          console.warn('getUserMedia video-only failed, falling back to simulated stream:', err2);
          const msg = err2 instanceof Error ? err2.message : 'Webcam permission denied or device not found';
          setCameraError(msg);
        }
      }
    }

    // 3. Fallback: If hardware stream couldn't be opened, use simulated faculty stream
    if (!stream) {
      stream = createSimulatedCameraStream(classroom.teacher_name || 'Faculty Member');
      setCameraStatus('simulated');
    }

    // Stop previous tracks if any
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
    }

    localStreamRef.current = stream;
    setCameraStream(stream);

    // Attach to active video elements
    if (splitVideoRef.current) {
      splitVideoRef.current.srcObject = stream;
      splitVideoRef.current.play().catch(() => {});
    }
    if (pipVideoRef.current) {
      pipVideoRef.current.srcObject = stream;
      pipVideoRef.current.play().catch(() => {});
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
      localVideoRef.current.play().catch(() => {});
    }

    // Query devices if possible
    try {
      if (navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const vDevs = devices.filter((d) => d.kind === 'videoinput');
        setVideoDevices(vDevs);
        if (vDevs.length > 0 && !selectedDeviceId) {
          setSelectedDeviceId(vDevs[0].deviceId);
        }
      }
    } catch {}
  };

  // Re-attach active stream whenever layout changes or PiP minimizes/expands
  useEffect(() => {
    if (!localStreamRef.current) return;
    const stream = localStreamRef.current;

    if (splitVideoRef.current && splitVideoRef.current.srcObject !== stream) {
      splitVideoRef.current.srcObject = stream;
      splitVideoRef.current.play().catch(() => {});
    }
    if (pipVideoRef.current && pipVideoRef.current.srcObject !== stream) {
      pipVideoRef.current.srcObject = stream;
      pipVideoRef.current.play().catch(() => {});
    }
    if (localVideoRef.current && localVideoRef.current.srcObject !== stream) {
      localVideoRef.current.srcObject = stream;
      localVideoRef.current.play().catch(() => {});
    }
  }, [layoutMode, isCamOn, cameraStream, isPipMinimized]);

  // Setup media stream & device selection
  useEffect(() => {
    startCamera();

    // Start LiveKit room session
    liveKitService.connectToRoom({
      roomName: classroom.room_name || `room_${classroom.id}`,
      participantId: user?.id || 'usr-guest',
      participantName: user?.full_name || 'Scholar',
      isTeacher,
    });

    // Start simultaneous server-side recording if teacher
    if (isTeacher) {
      liveKitService.startServerSideRecording(classroom.id, classroom.room_name);
      // Broadcast initial default layout state
      liveKitService.broadcastLayoutChange({
        layout: 'split',
        splitRatio: 38,
        presentationContent: 'whiteboard',
        pipPosition: 'bottom-right',
        pipSize: 'md',
        lastUpdated: Date.now(),
      });
    }

    // Subscribe to chat & hand-raise signals
    const unsubChat = liveKitService.onChatMessage((msg) => {
      setChatMessages((prev) => [...prev, msg]);
    });

    const unsubHand = liveKitService.onHandRaise(({ userId, raised }) => {
      if (raised) {
        setHandRaiseAlerts((prev) => [...prev, userId]);
      } else {
        setHandRaiseAlerts((prev) => prev.filter((id) => id !== userId));
      }
    });

    // Subscribe to REAL-TIME LAYOUT CHANGES from Host
    const unsubLayout = liveKitService.onLayoutChange((layout: ClassroomLayoutState) => {
      if (!isTeacher) {
        setLayoutMode(layout.layout);
        setSplitRatio(layout.splitRatio);
        setPresentationContent(layout.presentationContent);
        setPipPosition(layout.pipPosition);
        if (layout.pipCustomCoords) {
          setPipCoords(layout.pipCustomCoords);
        } else {
          setPipCoords(null);
        }
        setPipSize(layout.pipSize);

        const label =
          layout.layout === 'split'
            ? `Host switched layout to Split View (${layout.splitRatio}:${100 - layout.splitRatio})`
            : `Host switched layout to Presentation View (Floating PiP Camera)`;
        setLayoutNotification(label);
        setTimeout(() => setLayoutNotification(null), 3500);
      }
    });

    // Timer for recording duration
    const timer = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);

    // Setup visual composition canvas loop (records the teaching composition without interrupting tracks)
    compositorIntervalRef.current = setInterval(() => {
      renderVisualCompositorFrame();
    }, 200); // 5fps snapshot loop for frame composition

    return () => {
      clearInterval(timer);
      if (compositorIntervalRef.current) clearInterval(compositorIntervalRef.current);
      unsubChat();
      unsubHand();
      unsubLayout();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Visual Compositor frame rendering
  const renderVisualCompositorFrame = () => {
    const canvas = compositorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1280;
    const height = 720;
    ctx.fillStyle = '#0B0F19';
    ctx.fillRect(0, 0, width, height);

    const videoEl = isScreenSharing ? screenShareRef.current : localVideoRef.current;
    const wbCanvas = document.getElementById('learnova-whiteboard-canvas') as HTMLCanvasElement | null;

    if (layoutMode === 'split') {
      // Draw Split View: Video on Left, Whiteboard/Screen on Right
      const videoWidth = (width * splitRatio) / 100;
      const presWidth = width - videoWidth;

      // Draw Left Side (Camera)
      if (videoEl && videoEl.readyState >= 2 && isCamOn) {
        ctx.drawImage(videoEl, 0, 0, videoWidth, height);
      } else {
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, videoWidth, height);
        ctx.fillStyle = '#3B82F6';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(classroom.teacher_name || 'Faculty Member', 40, height / 2);
      }

      // Draw Separator Line
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(videoWidth, 0);
      ctx.lineTo(videoWidth, height);
      ctx.stroke();

      // Draw Right Side (Presentation)
      if (presentationContent === 'screen' && screenShareRef.current && screenShareRef.current.readyState >= 2) {
        ctx.drawImage(screenShareRef.current, videoWidth, 0, presWidth, height);
      } else if (wbCanvas) {
        ctx.drawImage(wbCanvas, videoWidth, 0, presWidth, height);
      }
    } else {
      // Draw Presentation View: Main presentation 100%, Floating PiP Window
      if (presentationContent === 'screen' && screenShareRef.current && screenShareRef.current.readyState >= 2) {
        ctx.drawImage(screenShareRef.current, 0, 0, width, height);
      } else if (wbCanvas) {
        ctx.drawImage(wbCanvas, 0, 0, width, height);
      }

      // Draw PiP overlay
      const pipW = pipSize === 'sm' ? 240 : pipSize === 'lg' ? 380 : 310;
      const pipH = (pipW * 9) / 16;
      let pipX = width - pipW - 30;
      let pipY = height - pipH - 30;

      if (pipPosition === 'top-left') {
        pipX = 30;
        pipY = 30;
      } else if (pipPosition === 'top-right') {
        pipX = width - pipW - 30;
        pipY = 30;
      } else if (pipPosition === 'bottom-left') {
        pipX = 30;
        pipY = height - pipH - 30;
      }

      ctx.fillStyle = '#000000';
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 4;
      ctx.strokeRect(pipX, pipY, pipW, pipH);
      ctx.fillRect(pipX, pipY, pipW, pipH);

      if (videoEl && videoEl.readyState >= 2 && isCamOn) {
        ctx.drawImage(videoEl, pipX, pipY, pipW, pipH);
      }
    }

    // Watermark
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('LEARNOVA • Learning. Without Limits.', 30, height - 20);
  };

  // Broadcast layout updates to participants
  const broadcastLayoutUpdate = (updates: Partial<ClassroomLayoutState>) => {
    const updatedState: ClassroomLayoutState = {
      layout: updates.layout ?? layoutMode,
      splitRatio: updates.splitRatio ?? splitRatio,
      presentationContent: updates.presentationContent ?? presentationContent,
      pipPosition: updates.pipPosition ?? pipPosition,
      pipCustomCoords: updates.pipCustomCoords !== undefined ? updates.pipCustomCoords : (pipCoords || undefined),
      pipSize: updates.pipSize ?? pipSize,
      lastUpdated: Date.now(),
    };

    if (updates.layout !== undefined) setLayoutMode(updates.layout);
    if (updates.splitRatio !== undefined) setSplitRatio(updates.splitRatio);
    if (updates.presentationContent !== undefined) setPresentationContent(updates.presentationContent);
    if (updates.pipPosition !== undefined) setPipPosition(updates.pipPosition);
    if (updates.pipCustomCoords !== undefined) setPipCoords(updates.pipCustomCoords);
    if (updates.pipSize !== undefined) setPipSize(updates.pipSize);

    if (isTeacher) {
      liveKitService.broadcastLayoutChange(updatedState);
    }
  };

  // Draggable Splitter Mouse Move & Up Listeners
  useEffect(() => {
    if (!isDraggingSplitter) return;

    const onMouseMove = (e: MouseEvent) => {
      if (!workspaceContainerRef.current) return;
      const rect = workspaceContainerRef.current.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const ratio = Math.min(Math.max((relativeX / rect.width) * 100, 20), 80);
      const rounded = Math.round(ratio);
      setSplitRatio(rounded);
    };

    const onMouseUp = () => {
      setIsDraggingSplitter(false);
      if (isTeacher) {
        broadcastLayoutUpdate({ splitRatio });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDraggingSplitter, splitRatio, isTeacher]);

  // Draggable Floating PiP Window Mouse Move & Up Listeners
  useEffect(() => {
    if (!isDraggingPip) return;

    const onMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - pipDragStartRef.current.startX;
      const dy = e.clientY - pipDragStartRef.current.startY;
      const container = workspaceContainerRef.current;
      const containerRect = container ? container.getBoundingClientRect() : { width: 1000, height: 700 };

      const newX = Math.max(10, Math.min(containerRect.width - 240, pipDragStartRef.current.initialX + dx));
      const newY = Math.max(10, Math.min(containerRect.height - 160, pipDragStartRef.current.initialY + dy));

      setPipCoords({ x: newX, y: newY });
    };

    const onMouseUp = () => {
      setIsDraggingPip(false);
      if (pipCoords && isTeacher) {
        broadcastLayoutUpdate({ pipCustomCoords: pipCoords });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDraggingPip, pipCoords, isTeacher]);

  const handleSplitterMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSplitter(true);
  };

  const handlePipMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return; // ignore button clicks inside PiP header
    setIsDraggingPip(true);

    const container = workspaceContainerRef.current;
    const pipEl = e.currentTarget.getBoundingClientRect();
    const containerRect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };

    pipDragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: pipCoords ? pipCoords.x : pipEl.left - containerRect.left,
      initialY: pipCoords ? pipCoords.y : pipEl.top - containerRect.top,
    };
  };

  // Hardware Controls
  const toggleMic = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !isMicOn;
      });
    }
    setIsMicOn(!isMicOn);
  };

  const toggleCam = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = !isCamOn;
      });
    }
    setIsCamOn(!isCamOn);
  };

  const switchCamera = async (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    await startCamera(deviceId);
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
      }
      setIsScreenSharing(false);
      if (presentationContent === 'screen') {
        broadcastLayoutUpdate({ presentationContent: 'whiteboard' });
      }
    } else {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
        screenStreamRef.current = stream;
        if (screenShareRef.current) {
          screenShareRef.current.srcObject = stream;
        }
        stream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          broadcastLayoutUpdate({ presentationContent: 'whiteboard' });
        };
        setIsScreenSharing(true);
        broadcastLayoutUpdate({ presentationContent: 'screen' });
      } catch (err) {
        console.warn('Screen share cancelled/denied:', err);
      }
    }
  };

  const toggleHandRaise = () => {
    const newState = !hasHandRaised;
    setHasHandRaised(newState);
    liveKitService.broadcastHandRaise(user?.id || 'usr-student', newState);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMsg: ClassroomMessage = {
      id: `msg-${Date.now()}`,
      classroom_id: classroom.id,
      sender_id: user?.id || 'usr-user',
      sender_name: user?.full_name || 'Scholar',
      sender_role: role,
      text: messageInput.trim(),
      created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    liveKitService.broadcastChatMessage(newMsg);
    setMessageInput('');
  };

  const handleEndClassroom = () => {
    if (isTeacher) {
      const recordingSummary = liveKitService.stopServerSideRecording();
      onEndClass(recordingSummary);
    } else {
      onLeaveClass();
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // PiP Size Dimension Helper
  const getPipDimensions = () => {
    if (isPipMinimized) return { width: 140, height: 42 };
    if (pipSize === 'sm') return { width: 200, height: 130 };
    if (pipSize === 'lg') return { width: 360, height: 230 };
    return { width: 280, height: 180 }; // 'md'
  };

  // PiP Positioning style helper
  const getPipStyle = (): React.CSSProperties => {
    const dims = getPipDimensions();
    if (pipCoords) {
      return {
        position: 'absolute',
        left: `${pipCoords.x}px`,
        top: `${pipCoords.y}px`,
        width: `${dims.width}px`,
        height: `${dims.height}px`,
        zIndex: 35,
      };
    }

    const posStyles: Record<PipCornerPosition, React.CSSProperties> = {
      'top-left': { position: 'absolute', top: '16px', left: '16px', zIndex: 35 },
      'top-right': { position: 'absolute', top: '16px', right: '16px', zIndex: 35 },
      'bottom-left': { position: 'absolute', bottom: '16px', left: '16px', zIndex: 35 },
      'bottom-right': { position: 'absolute', bottom: '16px', right: '16px', zIndex: 35 },
    };

    return {
      ...posStyles[pipPosition],
      width: `${dims.width}px`,
      height: `${dims.height}px`,
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col overflow-hidden text-white animate-fadeIn font-sans select-none">
      {/* Hidden offscreen Compositor Canvas for rendering real-time composition */}
      <canvas ref={compositorCanvasRef} width={1280} height={720} className="hidden" />

      {/* TOP STATUS & LAYOUT BAR */}
      <div className="bg-learnova-navy-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between shrink-0 shadow-md">
        {/* Left: Class Identity & Live Indicators */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white">
              LIVE
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-wide truncate max-w-xs md:max-w-md">
                {classroom.title}
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {classroom.course_title || 'Course Core'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Host: <span className="text-slate-200 font-semibold">{classroom.teacher_name || 'Faculty Host'}</span> • WebRTC Encrypted
            </p>
          </div>

          {/* SIMULTANEOUS RECORDING STATUS PILL */}
          {isRecording && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-mono font-bold animate-pulse ml-2">
              <Circle className="w-3 h-3 fill-rose-500 text-rose-500" />
              <span>REC {formatTimer(recordingSeconds)}</span>
              <span className="text-[9px] text-slate-400 border-l border-rose-500/30 pl-1.5 uppercase tracking-wider">
                Egress Active
              </span>
            </div>
          )}
        </div>

        {/* Center: DYNAMIC LAYOUT SELECTOR & CONTROLS */}
        <div className="flex items-center gap-2">
          {/* Layout Mode Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs shadow-inner">
            <button
              onClick={() => broadcastLayoutUpdate({ layout: 'split' })}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
                layoutMode === 'split'
                  ? 'bg-blue-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Split View: Camera side-by-side with Whiteboard/Screen"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Layout A: Split</span>
            </button>

            <button
              onClick={() => broadcastLayoutUpdate({ layout: 'presentation' })}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
                layoutMode === 'presentation'
                  ? 'bg-blue-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Presentation View: Fullscreen Whiteboard/Screen with Floating PiP Camera"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Layout B: Presentation</span>
            </button>
          </div>

          {/* Presentation Content Selector (Whiteboard vs Screen Share) */}
          <div className="hidden md:flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => broadcastLayoutUpdate({ presentationContent: 'whiteboard' })}
              className={`px-2.5 py-1 rounded-lg font-medium transition flex items-center gap-1 ${
                presentationContent === 'whiteboard' ? 'bg-slate-800 text-blue-400 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <PenTool className="w-3 h-3" />
              <span>Whiteboard</span>
            </button>
            <button
              onClick={() => {
                if (!isScreenSharing) {
                  toggleScreenShare();
                } else {
                  broadcastLayoutUpdate({ presentationContent: 'screen' });
                }
              }}
              className={`px-2.5 py-1 rounded-lg font-medium transition flex items-center gap-1 ${
                presentationContent === 'screen' ? 'bg-slate-800 text-blue-400 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3 h-3" />
              <span>Screen Share</span>
            </button>
          </div>
        </div>

        {/* Right Controls: Camera switcher & full-screen */}
        <div className="flex items-center gap-2">
          {/* Webcam Hardware Access & Status Button */}
          <button
            onClick={() => startCamera(selectedDeviceId)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
              cameraStatus === 'live'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                : 'bg-blue-600/20 border-blue-500/40 text-blue-300 hover:bg-blue-600/30 shadow-glow-blue'
            }`}
            title={
              cameraStatus === 'live'
                ? 'Hardware Webcam Active (Click to Refresh)'
                : 'Click to Request Physical Webcam Access'
            }
          >
            <Camera className="w-3.5 h-3.5 text-blue-400" />
            <span
              className={`w-2 h-2 rounded-full ${
                cameraStatus === 'live' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span>{cameraStatus === 'live' ? 'Webcam Live' : 'Enable Webcam'}</span>
          </button>

          {videoDevices.length > 1 && isTeacher && (
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 rounded-xl px-2.5 py-1 text-xs">
              <Camera className="w-3.5 h-3.5 text-blue-400" />
              <select
                value={selectedDeviceId}
                onChange={(e) => switchCamera(e.target.value)}
                className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer max-w-[130px]"
              >
                {videoDevices.map((d, i) => (
                  <option key={d.deviceId || i} value={d.deviceId} className="bg-slate-900">
                    {d.label || `Camera ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title={isFullScreen ? 'Exit Full Screen' : 'Full Screen'}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* STUDENT REAL-TIME LAYOUT NOTIFICATION PILL */}
      {layoutNotification && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-blue-600/90 text-white text-xs font-semibold shadow-lg backdrop-blur border border-blue-400/50 flex items-center gap-2 animate-bounce">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>{layoutNotification}</span>
        </div>
      )}

      {/* MAIN WORKSPACE VIEWPORT (LAYOUT A or LAYOUT B) */}
      <div className="flex-1 flex overflow-hidden relative">
        <div
          ref={workspaceContainerRef}
          className="flex-1 flex flex-col md:flex-row overflow-hidden relative p-3 bg-learnova-navy-950"
        >
          {/* ============================================================================== */}
          {/* LAYOUT A: SPLIT VIEW (Adjustable Proportions & Responsive Stacking)            */}
          {/* ============================================================================== */}
          {layoutMode === 'split' && (
            <>
              {/* PANEL 1: TEACHER CAMERA FEED */}
              <div
                style={{
                  width: window.innerWidth > 768 ? `${splitRatio}%` : '100%',
                  height: window.innerWidth > 768 ? '100%' : `${splitRatio}%`,
                }}
                className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 flex flex-col shrink-0 transition-all duration-75"
              >
                {/* Video Container */}
                <div className="flex-1 relative flex items-center justify-center bg-black overflow-hidden">
                  <video
                    ref={(el) => {
                      splitVideoRef.current = el;
                      localVideoRef.current = el;
                      if (el && localStreamRef.current && el.srcObject !== localStreamRef.current) {
                        el.srcObject = localStreamRef.current;
                        el.play().catch(() => {});
                      }
                    }}
                    autoPlay
                    playsInline
                    muted={true}
                    className={`w-full h-full object-cover ${!isCamOn ? 'hidden' : ''}`}
                  />

                  {!isCamOn && (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-20 h-20 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-2xl font-black text-blue-400">
                        {classroom.teacher_name?.charAt(0) || 'T'}
                      </div>
                      <span className="text-xs font-semibold text-slate-400">Teacher Camera Off</span>
                    </div>
                  )}

                  {/* Overlaid Host Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-[11px] font-bold text-white border border-slate-700/80 flex items-center gap-1.5 shadow">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      {classroom.teacher_name || 'Faculty Host'} (Host)
                    </span>
                  </div>

                  {/* Hand-raise badge */}
                  {handRaiseAlerts.length > 0 && isTeacher && (
                    <div className="absolute bottom-3 left-3 p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center gap-2 animate-bounce">
                      <Hand className="w-4 h-4 text-amber-400" />
                      <span>{handRaiseAlerts.length} scholar hand(s) raised!</span>
                    </div>
                  )}
                </div>

                {/* Scholar Quick Strip */}
                <div className="h-16 bg-slate-900/90 border-t border-slate-800 px-3 flex items-center gap-2 overflow-x-auto shrink-0">
                  {!isTeacher && user?.full_name ? (
                    <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-emerald-500/30 flex items-center gap-2 shrink-0 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="font-semibold text-slate-200">{user.full_name} (You)</span>
                    </div>
                  ) : null}
                  {lmsService.getStudents().slice(0, 5).map((stu) => (
                    <div key={stu.id} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 flex items-center gap-2 shrink-0 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="font-semibold text-slate-200">{stu.full_name}</span>
                    </div>
                  ))}
                  {lmsService.getStudents().length === 0 && isTeacher && (
                    <span className="text-xs text-slate-500 italic px-2">Waiting for scholars to enter the classroom...</span>
                  )}
                </div>
              </div>

              {/* ADJUSTABLE SPLITTER DRAG DIVIDER */}
              <div
                onMouseDown={handleSplitterMouseDown}
                className="group relative flex items-center justify-center cursor-col-resize hover:bg-blue-600/30 transition-all select-none w-3 md:w-3 my-1 md:my-0 mx-0 md:mx-1 rounded-full z-20"
                title="Drag to resize camera and presentation proportions"
              >
                <div className="w-1 md:w-1.5 h-16 bg-slate-700 group-hover:bg-blue-400 rounded-full transition-all group-hover:h-24 flex items-center justify-center">
                  <div className="w-3 h-6 bg-slate-800 border border-slate-600 rounded flex items-center justify-center shadow">
                    <span className="text-[8px] text-slate-400 font-mono">⠿</span>
                  </div>
                </div>
              </div>

              {/* PANEL 2: DIGITAL WHITEBOARD OR SCREEN SHARE */}
              <div
                style={{
                  width: window.innerWidth > 768 ? `${100 - splitRatio}%` : '100%',
                  height: window.innerWidth > 768 ? '100%' : `${100 - splitRatio}%`,
                }}
                className="flex-1 flex flex-col rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative bg-slate-950 transition-all duration-75"
              >
                {/* Proportions Quick Preset Bar */}
                <div className="absolute top-2 right-4 z-30 flex items-center gap-1 bg-black/60 backdrop-blur px-2 py-1 rounded-lg border border-slate-800 text-[10px]">
                  <span className="text-slate-500 font-mono mr-1">Ratio:</span>
                  {[30, 40, 50, 60].map((r) => (
                    <button
                      key={r}
                      onClick={() => broadcastLayoutUpdate({ splitRatio: r })}
                      className={`px-1.5 py-0.5 rounded font-mono font-bold transition ${
                        splitRatio === r ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {r}:{100 - r}
                    </button>
                  ))}
                </div>

                {presentationContent === 'screen' && isScreenSharing ? (
                  <div className="flex-1 bg-black flex items-center justify-center relative">
                    <video
                      ref={screenShareRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-blue-600/80 backdrop-blur text-xs font-bold text-white">
                      Screen Share Active
                    </div>
                  </div>
                ) : (
                  <DigitalWhiteboard
                    isTeacher={isTeacher}
                    classroomId={classroom.id}
                    onSaveSnapshot={(url) => console.log('Snapshot exported:', url.slice(0, 30))}
                  />
                )}
              </div>
            </>
          )}

          {/* ============================================================================== */}
          {/* LAYOUT B: PRESENTATION VIEW (Full Presentation + Floating PiP Camera)          */}
          {/* ============================================================================== */}
          {layoutMode === 'presentation' && (
            <div className="flex-1 flex flex-col rounded-2xl overflow-hidden border border-slate-800 relative bg-slate-950 shadow-2xl">
              {/* Fullscreen Presentation Canvas (Whiteboard or Screen Share) */}
              <div className="flex-1 relative overflow-hidden flex flex-col">
                {presentationContent === 'screen' && isScreenSharing ? (
                  <div className="flex-1 bg-black flex items-center justify-center relative">
                    <video
                      ref={screenShareRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-blue-600/80 backdrop-blur text-xs font-bold text-white">
                      Screen Share Presentation
                    </div>
                  </div>
                ) : (
                  <DigitalWhiteboard
                    isTeacher={isTeacher}
                    classroomId={classroom.id}
                    onSaveSnapshot={(url) => console.log('Snapshot exported:', url.slice(0, 30))}
                  />
                )}
              </div>

              {/* FLOATING PICTURE-IN-PICTURE (PiP) TEACHER CAMERA WINDOW */}
              <div
                style={getPipStyle()}
                onMouseDown={handlePipMouseDown}
                className={`rounded-2xl overflow-hidden border-2 border-blue-500/80 bg-slate-950 shadow-2xl flex flex-col transition-all cursor-move group select-none ${
                  isDraggingPip ? 'opacity-90 scale-[1.02] shadow-glow-blue' : ''
                }`}
              >
                {/* PiP Header Toolbar */}
                <div className="px-2.5 py-1.5 bg-gradient-to-r from-blue-950 via-slate-900 to-black border-b border-slate-800 flex items-center justify-between gap-1 text-[11px]">
                  <div className="flex items-center gap-1.5 truncate">
                    <Move className="w-3 h-3 text-blue-400 shrink-0" />
                    <span className="font-bold text-white text-[10px] truncate">
                      {classroom.teacher_name || 'Prof. Vance'}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Snap corner buttons */}
                    <div className="hidden sm:flex items-center gap-0.5 bg-slate-800 p-0.5 rounded">
                      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as PipCornerPosition[]).map(
                        (corner) => (
                          <button
                            key={corner}
                            onClick={() => {
                              setPipCoords(null);
                              broadcastLayoutUpdate({ pipPosition: corner, pipCustomCoords: undefined });
                            }}
                            className={`px-1 py-0.5 rounded text-[8px] font-bold ${
                              pipPosition === corner && !pipCoords
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            title={`Snap to ${corner}`}
                          >
                            {corner === 'top-left'
                              ? 'TL'
                              : corner === 'top-right'
                              ? 'TR'
                              : corner === 'bottom-left'
                              ? 'BL'
                              : 'BR'}
                          </button>
                        )
                      )}
                    </div>

                    {/* Size Selector */}
                    <div className="flex items-center gap-0.5 bg-slate-800 p-0.5 rounded text-[8px]">
                      {(['sm', 'md', 'lg'] as PipSize[]).map((sz) => (
                        <button
                          key={sz}
                          onClick={() => broadcastLayoutUpdate({ pipSize: sz })}
                          className={`px-1 py-0.5 rounded uppercase font-bold ${
                            pipSize === sz ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    {/* Minimize / Expand Toggle */}
                    <button
                      onClick={() => setIsPipMinimized(!isPipMinimized)}
                      className="p-0.5 text-slate-400 hover:text-white rounded"
                      title={isPipMinimized ? 'Expand PiP' : 'Minimize PiP'}
                    >
                      {isPipMinimized ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* PiP Video Body */}
                {!isPipMinimized && (
                  <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
                    <video
                      ref={(el) => {
                        pipVideoRef.current = el;
                        if (el && localStreamRef.current && el.srcObject !== localStreamRef.current) {
                          el.srcObject = localStreamRef.current;
                          el.play().catch(() => {});
                        }
                      }}
                      autoPlay
                      playsInline
                      muted={true}
                      className={`w-full h-full object-cover ${!isCamOn ? 'hidden' : ''}`}
                    />

                    {!isCamOn && (
                      <div className="text-center p-2">
                        <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/40 mx-auto flex items-center justify-center text-xs font-bold text-blue-400">
                          {classroom.teacher_name?.charAt(0) || 'T'}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 block">Camera Off</span>
                      </div>
                    )}

                    {/* Overlaid Live badge */}
                    <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur text-[9px] font-mono text-emerald-400 border border-slate-700 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      1080p
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR: REAL-TIME CLASSROOM CHAT */}
        {isChatOpen && (
          <aside className="w-80 bg-learnova-navy-900 border-l border-slate-800 flex flex-col justify-between shrink-0 animate-slideLeft">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Classroom Chat</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                Live Channel
              </span>
            </div>

            {/* Message Feed */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
              {chatMessages.map((msg) => (
                <div key={msg.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-blue-400">{msg.sender_name}</span>
                    <span className="text-slate-500">{msg.created_at}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-200 leading-relaxed">
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Ask teacher a question..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-sm"
              >
                Send
              </button>
            </form>
          </aside>
        )}
      </div>

      {/* BOTTOM CONTROL DOCK */}
      <div className="bg-learnova-navy-900 px-6 py-3 border-t border-slate-800 flex items-center justify-between gap-4 shrink-0 shadow-2xl">
        {/* Left: Audio / Video / Hardware controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleMic}
            className={`p-3 rounded-2xl border transition ${
              isMicOn
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
            }`}
            title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
          >
            {isMicOn ? <Mic className="w-5 h-5 text-emerald-400" /> : <MicOff className="w-5 h-5" />}
          </button>

          <button
            onClick={toggleCam}
            className={`p-3 rounded-2xl border transition ${
              isCamOn
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
            }`}
            title={isCamOn ? 'Turn Camera Off' : 'Turn Camera On'}
          >
            {isCamOn ? <Video className="w-5 h-5 text-emerald-400" /> : <VideoOff className="w-5 h-5" />}
          </button>

          {isTeacher && (
            <button
              onClick={toggleScreenShare}
              className={`p-3 rounded-2xl border transition ${
                isScreenSharing
                  ? 'bg-blue-600 border-blue-500 text-white shadow-glow-blue'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
              }`}
              title={isScreenSharing ? 'Stop Screen Sharing' : 'Share Screen (Entire Screen or Window)'}
            >
              {isScreenSharing ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
            </button>
          )}
        </div>

        {/* Center: Quick Layout Switcher Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => broadcastLayoutUpdate({ layout: 'split' })}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
              layoutMode === 'split'
                ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Columns className="w-4 h-4" />
            <span className="hidden sm:inline">Split View</span>
          </button>

          <button
            onClick={() => broadcastLayoutUpdate({ layout: 'presentation' })}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
              layoutMode === 'presentation'
                ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="hidden sm:inline">Presentation (PiP)</span>
          </button>
        </div>

        {/* Right: Hand raise, Chat, and End/Leave Classroom */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleHandRaise}
            className={`p-3 rounded-2xl border transition ${
              hasHandRaised
                ? 'bg-amber-500/20 border-amber-500 text-amber-400 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
            }`}
            title={hasHandRaised ? 'Lower Hand' : 'Raise Hand'}
          >
            <Hand className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`p-3 rounded-2xl border transition relative ${
              isChatOpen
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
            }`}
            title="Classroom Chat"
          >
            <MessageSquare className="w-5 h-5" />
            {chatMessages.length > 1 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-500 text-[10px] font-bold flex items-center justify-center">
                {chatMessages.length - 1}
              </span>
            )}
          </button>

          <button
            onClick={handleEndClassroom}
            className={`px-5 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg transition ${
              isTeacher
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-slate-800 hover:bg-slate-700 text-rose-400 border border-rose-500/30'
            }`}
          >
            <PhoneOff className="w-4 h-4" />
            <span>{isTeacher ? 'End Classroom & Save' : 'Leave Class'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

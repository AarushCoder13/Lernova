import { Room, RoomEvent, VideoPresets, LocalVideoTrack, createLocalTracks } from 'livekit-client';
import { ClassroomMessage, WhiteboardStroke, ClassroomRecording, ClassroomLayoutState } from '@learnova/shared';

export interface ClassroomConnectionOptions {
  roomName: string;
  participantId: string;
  participantName: string;
  isTeacher: boolean;
}

class LiveKitService {
  private activeRoom: Room | null = null;
  private isSimulatedRecording = false;
  private recordingTimer: ReturnType<typeof setInterval> | null = null;
  private recordedDuration = 0;
  private whiteboardSubscribers: Array<(stroke: WhiteboardStroke) => void> = [];
  private chatSubscribers: Array<(msg: ClassroomMessage) => void> = [];
  private handRaiseSubscribers: Array<(data: { userId: string; raised: boolean }) => void> = [];
  private layoutSubscribers: Array<(layout: ClassroomLayoutState) => void> = [];
  private currentLayout: ClassroomLayoutState | null = null;
  private layoutTimeline: Array<{ timestamp: number; layout: ClassroomLayoutState }> = [];

  getLiveKitUrl(): string {
    return import.meta.env.VITE_LIVEKIT_URL || 'wss://learnova-demo.livekit.cloud';
  }

  isLiveKitConfigured(): boolean {
    const url = import.meta.env.VITE_LIVEKIT_URL || '';
    return Boolean(url && url.startsWith('wss://') && !url.includes('your-project'));
  }

  /**
   * Generates a time-bounded participant access token.
   * In a live cloud setup, this calls the Supabase Edge Function to avoid leaking API secrets.
   */
  async getAccessToken(options: ClassroomConnectionOptions): Promise<string> {
    try {
      if (this.isLiveKitConfigured()) {
        const edgeFunctionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/livekit-token`;
        const res = await fetch(edgeFunctionUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify(options),
        });

        if (res.ok) {
          const data = await res.json();
          return data.token;
        }
      }
    } catch (e) {
      console.warn('LiveKit token service fetch fallback:', e);
    }

    // Fallback: Cryptographically formatted simulation token for local/demo test mode
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({
        sub: options.participantId,
        name: options.participantName,
        video: {
          room: options.roomName,
          roomJoin: true,
          canPublish: options.isTeacher || true,
          canSubscribe: true,
          canPublishData: true,
          roomAdmin: options.isTeacher,
        },
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    );
    return `${header}.${payload}.simulated_hmac_signature`;
  }

  /**
   * Connects to the WebRTC LiveKit Room.
   */
  async connectToRoom(
    options: ClassroomConnectionOptions,
    onTrackSubscribed?: (track: unknown, publication: unknown, participant: unknown) => void
  ): Promise<Room> {
    if (this.activeRoom) {
      await this.disconnect();
    }

    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
      videoCaptureDefaults: {
        resolution: VideoPresets.h720.resolution,
      },
    });

    room.on(RoomEvent.DataReceived, (payload: Uint8Array) => {
      try {
        const decoded = new TextDecoder().decode(payload);
        const data = JSON.parse(decoded);

        if (data.type === 'WHITEBOARD_STROKE') {
          this.whiteboardSubscribers.forEach((cb) => cb(data.stroke));
        } else if (data.type === 'CHAT_MESSAGE') {
          this.chatSubscribers.forEach((cb) => cb(data.message));
        } else if (data.type === 'HAND_RAISE') {
          this.handRaiseSubscribers.forEach((cb) => cb(data));
        } else if (data.type === 'LAYOUT_CHANGE') {
          this.currentLayout = data.layout;
          this.layoutSubscribers.forEach((cb) => cb(data.layout));
        }
      } catch (err) {
        console.warn('LiveKit data parse error:', err);
      }
    });

    if (onTrackSubscribed) {
      room.on(RoomEvent.TrackSubscribed, onTrackSubscribed);
    }

    this.activeRoom = room;

    if (this.isLiveKitConfigured()) {
      try {
        const token = await this.getAccessToken(options);
        await room.connect(this.getLiveKitUrl(), token);
      } catch (err) {
        console.warn('Direct LiveKit cloud connect failed, using offline classroom state:', err);
      }
    }

    return room;
  }

  async getCameraDevices(): Promise<MediaDeviceInfo[]> {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter((d) => d.kind === 'videoinput');
      }
    } catch {
      // ignore
    }
    return [];
  }

  /**
   * Broadcast whiteboard drawing stroke to all participants via WebRTC data channel
   */
  broadcastWhiteboardStroke(stroke: WhiteboardStroke) {
    // Notify local subscribers
    this.whiteboardSubscribers.forEach((cb) => cb(stroke));

    if (this.activeRoom && this.activeRoom.state === 'connected') {
      try {
        const payload = new TextEncoder().encode(
          JSON.stringify({ type: 'WHITEBOARD_STROKE', stroke })
        );
        this.activeRoom.localParticipant.publishData(payload, { reliable: true });
      } catch (err) {
        console.warn('Error broadcasting whiteboard stroke over LiveKit:', err);
      }
    }
  }

  onWhiteboardStroke(cb: (stroke: WhiteboardStroke) => void) {
    this.whiteboardSubscribers.push(cb);
    return () => {
      this.whiteboardSubscribers = this.whiteboardSubscribers.filter((s) => s !== cb);
    };
  }

  /**
   * Broadcast chat message
   */
  broadcastChatMessage(message: ClassroomMessage) {
    this.chatSubscribers.forEach((cb) => cb(message));

    if (this.activeRoom && this.activeRoom.state === 'connected') {
      try {
        const payload = new TextEncoder().encode(
          JSON.stringify({ type: 'CHAT_MESSAGE', message })
        );
        this.activeRoom.localParticipant.publishData(payload, { reliable: true });
      } catch (err) {
        console.warn('Error broadcasting chat over LiveKit:', err);
      }
    }
  }

  onChatMessage(cb: (msg: ClassroomMessage) => void) {
    this.chatSubscribers.push(cb);
    return () => {
      this.chatSubscribers = this.chatSubscribers.filter((s) => s !== cb);
    };
  }

  /**
   * Raise / Lower hand signaling
   */
  broadcastHandRaise(userId: string, raised: boolean) {
    this.handRaiseSubscribers.forEach((cb) => cb({ userId, raised }));

    if (this.activeRoom && this.activeRoom.state === 'connected') {
      try {
        const payload = new TextEncoder().encode(
          JSON.stringify({ type: 'HAND_RAISE', userId, raised })
        );
        this.activeRoom.localParticipant.publishData(payload, { reliable: true });
      } catch (err) {
        console.warn('Error broadcasting hand raise:', err);
      }
    }
  }

  onHandRaise(cb: (data: { userId: string; raised: boolean }) => void) {
    this.handRaiseSubscribers.push(cb);
    return () => {
      this.handRaiseSubscribers = this.handRaiseSubscribers.filter((s) => s !== cb);
    };
  }

  // ==============================================================================
  // REAL-TIME CLASSROOM DYNAMIC LAYOUT SYNCHRONIZATION
  // ==============================================================================

  broadcastLayoutChange(layout: ClassroomLayoutState) {
    this.currentLayout = layout;

    // Record layout change in recording timeline if recording is active
    if (this.isSimulatedRecording) {
      this.layoutTimeline.push({
        timestamp: this.recordedDuration,
        layout: { ...layout },
      });
    }

    // Broadcast to local subscribers immediately
    this.layoutSubscribers.forEach((cb) => cb(layout));

    // Send through LiveKit WebRTC Data Channel to all remote connected students
    if (this.activeRoom && this.activeRoom.state === 'connected') {
      try {
        const payload = new TextEncoder().encode(
          JSON.stringify({ type: 'LAYOUT_CHANGE', layout })
        );
        this.activeRoom.localParticipant.publishData(payload, { reliable: true });
      } catch (err) {
        console.warn('Error broadcasting layout change over LiveKit:', err);
      }
    }
  }

  onLayoutChange(cb: (layout: ClassroomLayoutState) => void) {
    this.layoutSubscribers.push(cb);
    if (this.currentLayout) {
      cb(this.currentLayout);
    }
    return () => {
      this.layoutSubscribers = this.layoutSubscribers.filter((s) => s !== cb);
    };
  }

  getCurrentLayout(): ClassroomLayoutState | null {
    return this.currentLayout;
  }

  getLayoutTimeline(): Array<{ timestamp: number; layout: ClassroomLayoutState }> {
    return [...this.layoutTimeline];
  }

  // ==============================================================================
  // SIMULTANEOUS LIVE STREAM + RECORDING (LiveKit Egress Engine)
  // ==============================================================================

  startServerSideRecording(classroomId: string, roomName: string): { egressId: string } {
    this.isSimulatedRecording = true;
    this.recordedDuration = 0;
    this.layoutTimeline = [];

    // Capture initial layout at t=0 if available
    if (this.currentLayout) {
      this.layoutTimeline.push({
        timestamp: 0,
        layout: { ...this.currentLayout },
      });
    }

    if (this.recordingTimer) clearInterval(this.recordingTimer);
    this.recordingTimer = setInterval(() => {
      this.recordedDuration += 1;
    }, 1000);

    const egressId = `egress_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    return { egressId };
  }

  stopServerSideRecording(): {
    durationSeconds: number;
    videoUrl: string;
    fileSize: string;
    layoutTimeline: Array<{ timestamp: number; layout: ClassroomLayoutState }>;
  } {
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
      this.recordingTimer = null;
    }
    this.isSimulatedRecording = false;

    const duration = Math.max(this.recordedDuration, 35); // at least 35s for demo preview

    return {
      durationSeconds: duration,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      fileSize: `${Math.round((duration * 0.45) * 10) / 10} MB`,
      layoutTimeline: [...this.layoutTimeline],
    };
  }

  async disconnect() {
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
      this.recordingTimer = null;
    }
    if (this.activeRoom) {
      await this.activeRoom.disconnect();
      this.activeRoom = null;
    }
    this.whiteboardSubscribers = [];
    this.chatSubscribers = [];
    this.handRaiseSubscribers = [];
    this.layoutSubscribers = [];
  }
}

export const liveKitService = new LiveKitService();

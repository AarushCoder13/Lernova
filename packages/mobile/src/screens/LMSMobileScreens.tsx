import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Linking,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { ClassroomLayoutType, PipCornerPosition, PipSize } from '@learnova/shared';

// --- 1. SPLASH SCREEN ---
export const SplashScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  return (
    <View style={styles.splashContainer}>
      <View style={styles.splashGlow} />
      <Image
        source={require('../../assets/logo.png')}
        style={{ width: 104, height: 104, borderRadius: 24, marginBottom: 16 }}
        resizeMode="contain"
      />
      <Text style={styles.splashTitle}>LEARNOVA</Text>
      <Text style={styles.splashTagline}>Learning. Without Limits.</Text>
      <TouchableOpacity style={styles.splashBtn} onPress={onFinish}>
        <Text style={styles.splashBtnText}>Enter Academy</Text>
      </TouchableOpacity>
    </View>
  );
};

// --- 2. PHONE LOGIN SCREEN ---
export const LoginScreen: React.FC<{ onLoginSuccess: () => void }> = ({ onLoginSuccess }) => {
  const { signInWithPhone } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    setErrorMsg('');
    const res = await signInWithPhone(phone, password);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      onLoginSuccess();
    }
  };

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.loginContent}>
      <Image
        source={require('../../assets/logo.png')}
        style={{ width: 72, height: 72, borderRadius: 18, alignSelf: 'center', marginBottom: 16 }}
        resizeMode="contain"
      />
      <Text style={styles.loginHeading}>Sign in to LEARNOVA</Text>
      <Text style={styles.loginSub}>Enter your Indian mobile number (+91)</Text>

      {errorMsg ? <Text style={styles.errorText}>⚠ {errorMsg}</Text> : null}

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Mobile Number</Text>
        <View style={styles.phoneInputRow}>
          <Text style={styles.prefix}>+91</Text>
          <TextInput
            style={styles.phoneInput}
            value={phone.replace(/^\+91/, '')}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="9876543210"
            placeholderTextColor={colors.textMuted}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Password</Text>
        <TextInput
          style={styles.textInput}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
        <Text style={styles.primaryBtnText}>Verify & Sign In</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

// --- 3. STUDENT DASHBOARD SCREEN ---
export const StudentDashboardScreen: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <View style={styles.welcomeBanner}>
        <View>
          <Text style={styles.welcomeTitle}>Welcome, {user?.full_name || 'Scholar'}</Text>
          <Text style={styles.welcomeSub}>{user?.phone_number} • Academic Term 2026</Text>
        </View>
        <View style={styles.rankBadge}>
          <Text style={styles.rankBadgeText}>Rank #1</Text>
        </View>
      </View>

      {/* KPI Stats */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiBox}>
          <Text style={styles.kpiNum}>92%</Text>
          <Text style={styles.kpiLabel}>Attendance Rate</Text>
        </View>
        <View style={styles.kpiBox}>
          <Text style={[styles.kpiNum, { color: colors.electricBlue }]}>Active</Text>
          <Text style={styles.kpiLabel}>Pro Pass Plan</Text>
        </View>
        <View style={styles.kpiBox}>
          <Text style={styles.kpiNum}>3</Text>
          <Text style={styles.kpiLabel}>Courses</Text>
        </View>
      </View>

      {/* Quick Launch Shortcuts */}
      <Text style={styles.sectionTitle}>Learning Portals</Text>
      <View style={styles.grid2}>
        <TouchableOpacity style={styles.menuCard} onPress={() => onNavigate('lectures')}>
          <Text style={styles.menuIcon}>🎥</Text>
          <Text style={styles.menuTitle}>Recorded Lectures</Text>
          <Text style={styles.menuDesc}>Watch chapter video lessons</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuCard} onPress={() => onNavigate('live')}>
          <Text style={styles.menuIcon}>🔴</Text>
          <Text style={styles.menuTitle}>Live Classes</Text>
          <Text style={styles.menuDesc}>Join interactive masterclasses</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuCard} onPress={() => onNavigate('books')}>
          <Text style={styles.menuIcon}>📚</Text>
          <Text style={styles.menuTitle}>PDF Books & Notes</Text>
          <Text style={styles.menuDesc}>Read study compendiums</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuCard} onPress={() => onNavigate('attendance')}>
          <Text style={styles.menuIcon}>📅</Text>
          <Text style={styles.menuTitle}>Attendance History</Text>
          <Text style={styles.menuDesc}>92% monthly completion</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// --- 4. MY COURSES SCREEN ---
export const CoursesScreen: React.FC = () => {
  const courses: Array<{ id: string; title: string; code: string; price: string; hours: string }> = [];

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>My Courses</Text>
      {courses.length === 0 ? (
        <View style={styles.card}>
          <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', paddingVertical: 14 }}>
            No courses enrolled yet. Please contact your institute administrator.
          </Text>
        </View>
      ) : (
        courses.map((c) => (
          <View key={c.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.codeBadge}>{c.code}</Text>
              <Text style={styles.priceText}>{c.price}</Text>
            </View>
            <Text style={styles.cardTitle}>{c.title}</Text>
            <Text style={styles.cardSub}>Total Curriculum Duration: {c.hours}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

// --- MOBILE IN-APP VIRTUAL CLASSROOM (DUAL LAYOUT WEBRTC CLASSROOM) ---
interface MobileClassroomProps {
  classroom: {
    id: string;
    title: string;
    course: string;
    teacher: string;
    roomName: string;
  };
  onLeave: () => void;
}

export const MobileVirtualClassroom: React.FC<MobileClassroomProps> = ({
  classroom,
  onLeave,
}) => {
  const { user, role } = useAuth();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  // Dual Layout State
  const [classroomLayout, setClassroomLayout] = useState<ClassroomLayoutType>('split');
  const [splitRatio, setSplitRatio] = useState<number>(50); // 35, 50, 65
  const [presentationContent, setPresentationContent] = useState<'whiteboard' | 'screen'>('whiteboard');
  const [pipPosition, setPipPosition] = useState<PipCornerPosition>('top-right');
  const [pipSize, setPipSize] = useState<PipSize>('md');
  const [isPipMinimized, setIsPipMinimized] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Classroom Media & Session State
  const [activeTab, setActiveTab] = useState<'stage' | 'chat'>('stage');
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [hasRaisedHand, setHasRaisedHand] = useState(false);
  const [whiteboardPage, setWhiteboardPage] = useState(1);
  const [layoutBanner, setLayoutBanner] = useState<string>('');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { id: '1', sender: 'System', text: 'Live classroom session active. WebRTC encrypted channel connected.' },
  ]);

  const isTeacher = role === 'teacher' || role === 'admin';

  // Live switching layout without disconnecting participants or interrupting recording
  const switchLayout = (newLayout: ClassroomLayoutType) => {
    setClassroomLayout(newLayout);
    const msg =
      newLayout === 'split'
        ? 'Switched to Split View (Camera + Board)'
        : 'Switched to Presentation View (PiP Camera)';
    setLayoutBanner(msg);
    setTimeout(() => setLayoutBanner(''), 3000);
  };

  const cyclePipCorner = () => {
    const corners: PipCornerPosition[] = ['top-right', 'bottom-right', 'bottom-left', 'top-left'];
    const nextIdx = (corners.indexOf(pipPosition) + 1) % corners.length;
    setPipPosition(corners[nextIdx]);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), sender: user?.full_name || 'Scholar (You)', text: chatInput.trim() },
    ]);
    setChatInput('');
  };

  const toggleHandRaise = () => {
    const nextState = !hasRaisedHand;
    setHasRaisedHand(nextState);
    Alert.alert(
      nextState ? '✋ Hand Raised' : 'Hand Lowered',
      nextState
        ? 'Your instructor Prof. Vance has received your question request.'
        : 'Hand raise indicator lowered.'
    );
  };

  // PiP dimensional styling
  const getPipDimensions = () => {
    if (isPipMinimized) {
      return { width: 110, height: 34 };
    }
    switch (pipSize) {
      case 'sm':
        return { width: isLandscape ? 130 : 105, height: isLandscape ? 85 : 70 };
      case 'lg':
        return { width: isLandscape ? 200 : 160, height: isLandscape ? 130 : 110 };
      case 'md':
      default:
        return { width: isLandscape ? 165 : 130, height: isLandscape ? 105 : 88 };
    }
  };

  // Corner positioning coordinates
  const getPipCornerStyle = () => {
    const offset = 10;
    switch (pipPosition) {
      case 'top-left':
        return { top: offset, left: offset };
      case 'bottom-left':
        return { bottom: offset, left: offset };
      case 'bottom-right':
        return { bottom: offset, right: offset };
      case 'top-right':
      default:
        return { top: offset, right: offset };
    }
  };

  return (
    <View style={styles.mobileClassroomContainer}>
      {/* 1. Classroom Top Header (Concealed in Fullscreen presentation mode) */}
      {!isFullscreen && (
        <View style={[styles.mobileClassHeader, isLandscape && styles.mobileClassHeaderLandscape]}>
          <View style={styles.mobileClassHeaderLeft}>
            <View style={styles.headerPillsRow}>
              <View style={styles.liveRecPill}>
                <View style={styles.recDot} />
                <Text style={styles.recText}>REC 00:26:42</Text>
              </View>
              <View style={styles.layoutBadgePill}>
                <Text style={styles.layoutBadgeText}>
                  {classroomLayout === 'split' ? '◫ SPLIT VIEW' : '🗖 PRESENTATION VIEW'}
                </Text>
              </View>
            </View>
            <Text style={styles.mobileClassTitle} numberOfLines={1}>
              {classroom.title}
            </Text>
            <Text style={styles.mobileClassSub} numberOfLines={1}>
              {classroom.teacher} • Room: {classroom.roomName} • {isLandscape ? 'Landscape' : 'Portrait'}
            </Text>
          </View>

          <TouchableOpacity style={styles.leaveClassBtn} onPress={onLeave}>
            <Text style={styles.leaveClassBtnText}>{isTeacher ? 'End Session' : 'Leave'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Floating Exit Button when in Fullscreen presentation mode */}
      {isFullscreen && (
        <TouchableOpacity
          style={styles.exitFullscreenBtn}
          onPress={() => setIsFullscreen(false)}
        >
          <Text style={styles.exitFullscreenText}>✕ Exit Fullscreen</Text>
        </TouchableOpacity>
      )}

      {/* 2. Live Notification Banner */}
      {layoutBanner ? (
        <View style={styles.layoutAlertBanner}>
          <Text style={styles.layoutAlertText}>⚡ {layoutBanner}</Text>
        </View>
      ) : null}

      {/* 3. Hand Raise Alert Banner */}
      {hasRaisedHand && !isFullscreen && (
        <View style={styles.handRaiseBanner}>
          <Text style={styles.handRaiseBannerText}>
            ✋ Hand Raised — Prof. Vance will unmute you shortly
          </Text>
        </View>
      )}

      {/* 4. Classroom Layout & Mode Switcher Bar (Faculty & Participant control) */}
      {!isFullscreen && (
        <View style={styles.layoutSwitcherBar}>
          {/* Layout Mode Selector (Split vs Presentation) */}
          <View style={styles.layoutModeGroup}>
            <TouchableOpacity
              style={[
                styles.layoutSwitchBtn,
                classroomLayout === 'split' && styles.layoutSwitchBtnActive,
              ]}
              onPress={() => switchLayout('split')}
            >
              <Text
                style={[
                  styles.layoutSwitchBtnText,
                  classroomLayout === 'split' && styles.layoutSwitchBtnTextActive,
                ]}
              >
                ◫ Split
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.layoutSwitchBtn,
                classroomLayout === 'presentation' && styles.layoutSwitchBtnActive,
              ]}
              onPress={() => switchLayout('presentation')}
            >
              <Text
                style={[
                  styles.layoutSwitchBtnText,
                  classroomLayout === 'presentation' && styles.layoutSwitchBtnTextActive,
                ]}
              >
                🗖 PiP Presentation
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sub-controls based on Layout */}
          {classroomLayout === 'split' ? (
            <View style={styles.ratioPillsRow}>
              <Text style={styles.controlSubLabel}>Ratio:</Text>
              {[35, 50, 65].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.ratioPill, splitRatio === r && styles.ratioPillActive]}
                  onPress={() => setSplitRatio(r)}
                >
                  <Text
                    style={[
                      styles.ratioPillText,
                      splitRatio === r && styles.ratioPillTextActive,
                    ]}
                  >
                    {r}:{100 - r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.pipControlsRow}>
              <TouchableOpacity
                style={[
                  styles.contentToggleBtn,
                  presentationContent === 'whiteboard' && styles.contentToggleBtnActive,
                ]}
                onPress={() => setPresentationContent('whiteboard')}
              >
                <Text style={styles.contentToggleText}>🎨 Board</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.contentToggleBtn,
                  presentationContent === 'screen' && styles.contentToggleBtnActive,
                ]}
                onPress={() => setPresentationContent('screen')}
              >
                <Text style={styles.contentToggleText}>🖥️ Screen</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.pipCycleCornerBtn}
                onPress={cyclePipCorner}
              >
                <Text style={styles.pipCycleCornerText}>
                  📍 {pipPosition.replace('top-', 'T-').replace('bottom-', 'B-')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Fullscreen Trigger */}
          <TouchableOpacity
            style={styles.fullscreenToggleBtn}
            onPress={() => setIsFullscreen(!isFullscreen)}
          >
            <Text style={styles.fullscreenToggleText}>⛶</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 5. Main Visual Stage Area */}
      {activeTab === 'stage' ? (
        <View style={styles.classroomVisualStage}>
          {/* ======================================================== */}
          {/* LAYOUT A: SPLIT VIEW                                     */}
          {/* Responsive Desktop & Mobile: Row in Landscape, Column in Portrait */}
          {/* ======================================================== */}
          {classroomLayout === 'split' && (
            <View
              style={[
                styles.splitStageContainer,
                isLandscape ? styles.splitRow : styles.splitColumn,
              ]}
            >
              {/* Panel 1: Teacher Camera Video Feed */}
              <View
                style={[
                  styles.splitCameraPanel,
                  isLandscape
                    ? { width: `${splitRatio}%` }
                    : { height: `${splitRatio}%` },
                ]}
              >
                <View style={styles.cameraFeedOverlay}>
                  <View style={styles.teacherAvatarLg}>
                    <Text style={styles.teacherAvatarText}>
                      {classroom.teacher ? classroom.teacher.slice(0, 2).toUpperCase() : 'FC'}
                    </Text>
                  </View>
                  <Text style={styles.videoTeacherName}>{classroom.teacher || 'Faculty Instructor'}</Text>
                  <View style={styles.cameraMetaRow}>
                    <View style={styles.activeSpeakerDot} />
                    <Text style={styles.streamQualityBadge}>WebRTC 1080p60 • Egress Live</Text>
                  </View>
                </View>

                {/* Self preview thumbnail in camera panel */}
                {isCamOn && (
                  <View style={styles.selfPipCompact}>
                    <Text style={styles.selfPipText}>You (Cam On)</Text>
                  </View>
                )}
              </View>

              {/* Panel 2: Digital Whiteboard / Presentation */}
              <View
                style={[
                  styles.splitPresentationPanel,
                  isLandscape
                    ? { width: `${100 - splitRatio}%` }
                    : { flex: 1 },
                ]}
              >
                {/* Whiteboard Toolbar */}
                <View style={styles.whiteboardToolbar}>
                  <View style={styles.wbToolPill}>
                    <Text style={styles.wbToolPillText}>🖊 Pen (Navy)</Text>
                  </View>
                  <Text style={styles.wbPageIndicator}>Page {whiteboardPage} of 3</Text>
                  <View style={styles.wbPageControls}>
                    <TouchableOpacity
                      style={styles.wbPageBtn}
                      disabled={whiteboardPage <= 1}
                      onPress={() => setWhiteboardPage((p) => Math.max(1, p - 1))}
                    >
                      <Text style={styles.wbPageBtnText}>◀</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.wbPageBtn}
                      disabled={whiteboardPage >= 3}
                      onPress={() => setWhiteboardPage((p) => Math.min(3, p + 1))}
                    >
                      <Text style={styles.wbPageBtnText}>▶</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Interactive Presentation Canvas */}
                <View style={styles.whiteboardCanvas}>
                  <Text style={styles.canvasSyncBadge}>● LiveKit Synced Whiteboard Stage</Text>
                  <View style={styles.canvasSampleDrawn}>
                    <Text style={styles.mathText}>Ψ(x,t) = A·e^(i(kx - ωt))</Text>
                    <Text style={styles.mathSubText}>-ħ²/2m · d²Ψ/dx² + V(x)Ψ = EΨ</Text>
                    <View style={styles.drawnWaveLine} />
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* ======================================================== */}
          {/* LAYOUT B: PRESENTATION VIEW (Floating PiP Camera)         */}
          {/* Full whiteboard/screen presentation with draggable/snappable PiP */}
          {/* ======================================================== */}
          {classroomLayout === 'presentation' && (
            <View style={styles.presentationStageContainer}>
              {/* Fullscreen Main Stage (Whiteboard or Screen Share) */}
              <View style={styles.presentationMainArea}>
                {presentationContent === 'whiteboard' ? (
                  <View style={styles.whiteboardFullStage}>
                    <View style={styles.whiteboardToolbar}>
                      <View style={styles.wbToolPill}>
                        <Text style={styles.wbToolPillText}>🎨 Interactive Board Canvas</Text>
                      </View>
                      <Text style={styles.wbPageIndicator}>Page {whiteboardPage} of 3</Text>
                      <View style={styles.wbPageControls}>
                        <TouchableOpacity
                          style={styles.wbPageBtn}
                          disabled={whiteboardPage <= 1}
                          onPress={() => setWhiteboardPage((p) => Math.max(1, p - 1))}
                        >
                          <Text style={styles.wbPageBtnText}>◀ Prev</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.wbPageBtn}
                          disabled={whiteboardPage >= 3}
                          onPress={() => setWhiteboardPage((p) => Math.min(3, p + 1))}
                        >
                          <Text style={styles.wbPageBtnText}>Next ▶</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.whiteboardCanvas}>
                      <Text style={styles.canvasSyncBadge}>● 30fps Composited Vector Stream</Text>
                      <View style={styles.canvasSampleDrawn}>
                        <Text style={styles.mathText}>Ĥ|Ψ⟩ = E|Ψ⟩</Text>
                        <Text style={styles.mathSubText}>[x̂, p̂] = iħ · I (Canonical Commutation)</Text>
                        <View style={styles.drawnWaveLine} />
                      </View>
                    </View>
                  </View>
                ) : (
                  <View style={styles.screenShareStage}>
                    <Text style={styles.screenShareTitle}>🖥️ Prof. Vance Screen Share</Text>
                    <Text style={styles.screenShareSub}>Slide Deck: Chapter 4 — Quantum Angular Momentum</Text>
                    <View style={styles.screenShareMockCard}>
                      <Text style={styles.mathText}>L²|l, m⟩ = ħ² l(l+1)|l, m⟩</Text>
                      <Text style={styles.mathSubText}>Lz|l, m⟩ = mħ|l, m⟩  (-l ≤ m ≤ l)</Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Repositionable & Resizable Floating Teacher PiP Window */}
              <View
                style={[
                  styles.floatingPipWindow,
                  getPipCornerStyle(),
                  getPipDimensions(),
                  isPipMinimized && styles.floatingPipMinimized,
                ]}
              >
                {!isPipMinimized ? (
                  <>
                    <View style={styles.pipHeader}>
                      <Text style={styles.pipHeaderTitle} numberOfLines={1}>
                        Prof. Vance (Live)
                      </Text>
                      <View style={styles.pipHeaderActions}>
                        <TouchableOpacity
                          onPress={() => {
                            const sizes: PipSize[] = ['sm', 'md', 'lg'];
                            const next = sizes[(sizes.indexOf(pipSize) + 1) % sizes.length];
                            setPipSize(next);
                          }}
                        >
                          <Text style={styles.pipActionPill}>{pipSize.toUpperCase()}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setIsPipMinimized(true)}>
                          <Text style={styles.pipActionPill}>─</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.pipVideoContent}>
                      <View style={styles.pipAvatarSm}>
                        <Text style={styles.pipAvatarText}>MV</Text>
                      </View>
                      <View style={styles.pipAudioIndicator}>
                        <View style={styles.activeSpeakerDot} />
                        <Text style={styles.pipAudioText}>1080p</Text>
                      </View>
                    </View>

                    {/* Corner Snap Controls */}
                    <View style={styles.pipSnapBar}>
                      <TouchableOpacity
                        style={[
                          styles.pipSnapBtn,
                          pipPosition === 'top-left' && styles.pipSnapBtnActive,
                        ]}
                        onPress={() => setPipPosition('top-left')}
                      >
                        <Text style={styles.pipSnapBtnText}>TL</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.pipSnapBtn,
                          pipPosition === 'top-right' && styles.pipSnapBtnActive,
                        ]}
                        onPress={() => setPipPosition('top-right')}
                      >
                        <Text style={styles.pipSnapBtnText}>TR</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.pipSnapBtn,
                          pipPosition === 'bottom-left' && styles.pipSnapBtnActive,
                        ]}
                        onPress={() => setPipPosition('bottom-left')}
                      >
                        <Text style={styles.pipSnapBtnText}>BL</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.pipSnapBtn,
                          pipPosition === 'bottom-right' && styles.pipSnapBtnActive,
                        ]}
                        onPress={() => setPipPosition('bottom-right')}
                      >
                        <Text style={styles.pipSnapBtnText}>BR</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <TouchableOpacity
                    style={styles.pipMinimizedTouch}
                    onPress={() => setIsPipMinimized(false)}
                  >
                    <View style={styles.activeSpeakerDot} />
                    <Text style={styles.pipMinimizedText}>📹 Faculty PiP 🗖</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </View>
      ) : (
        /* In-Call Student Chat Drawer / Tab */
        <View style={styles.chatStage}>
          <View style={styles.chatDrawerHeader}>
            <Text style={styles.chatDrawerTitle}>Live In-App Chat ({messages.length})</Text>
            <TouchableOpacity onPress={() => setActiveTab('stage')}>
              <Text style={styles.chatDrawerClose}>✕ Back to Stage</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            style={styles.chatMessageList}
            contentContainerStyle={styles.chatListContent}
          >
            {messages.map((m) => (
              <View key={m.id} style={styles.chatBubble}>
                <Text style={styles.chatSender}>{m.sender}</Text>
                <Text style={styles.chatMsgText}>{m.text}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatTextInput}
              value={chatInput}
              onChangeText={setChatInput}
              placeholder="Ask teacher a question..."
              placeholderTextColor={colors.textMuted}
            />
            <TouchableOpacity style={styles.chatSendBtn} onPress={handleSendMessage}>
              <Text style={styles.chatSendBtnText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* 6. In-Call Media & Navigation Action Bar (Accessible in all orientations) */}
      {!isFullscreen && (
        <View style={[styles.classControlBar, isLandscape && styles.classControlBarLandscape]}>
          <TouchableOpacity
            style={[styles.mediaCtrlBtn, !isMicOn && styles.mediaCtrlBtnOff]}
            onPress={() => setIsMicOn(!isMicOn)}
          >
            <Text style={styles.mediaCtrlText}>{isMicOn ? '🎤 Mic' : '🔇 Muted'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mediaCtrlBtn, !isCamOn && styles.mediaCtrlBtnOff]}
            onPress={() => setIsCamOn(!isCamOn)}
          >
            <Text style={styles.mediaCtrlText}>{isCamOn ? '📹 Cam' : '🚫 Cam Off'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mediaCtrlBtn, hasRaisedHand && styles.mediaCtrlBtnHand]}
            onPress={toggleHandRaise}
          >
            <Text style={styles.mediaCtrlText}>{hasRaisedHand ? '✋ Raised' : '✋ Raise'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mediaCtrlBtn, activeTab === 'chat' && styles.mediaCtrlBtnActive]}
            onPress={() => setActiveTab(activeTab === 'chat' ? 'stage' : 'chat')}
          >
            <Text style={styles.mediaCtrlText}>💬 Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mediaCtrlBtn}
            onPress={() => setIsFullscreen(true)}
          >
            <Text style={styles.mediaCtrlText}>⛶ Full</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.endCallBtn} onPress={onLeave}>
            <Text style={styles.endCallText}>Disconnect</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

// --- 5. RECORDED LECTURES SCREEN (5-LEVEL HIERARCHY) ---
export const RecordedLecturesScreen: React.FC = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [watched, setWatched] = useState<Record<string, boolean>>({});
  const [selectedCourse, setSelectedCourse] = useState('PHY-401');

  // Hierarchy Expansion States
  const [expandedChaps, setExpandedChaps] = useState<Record<string, boolean>>({
    'ch-1': true,
    'ch-2': true,
  });
  const [expandedLessons, setExpandedLessons] = useState<Record<string, boolean>>({
    'lsn-1': true,
    'lsn-2': true,
    'lsn-3': true,
  });

  const toggleChap = (id: string) =>
    setExpandedChaps((p) => ({ ...p, [id]: !p[id] }));
  const toggleLesson = (id: string) =>
    setExpandedLessons((p) => ({ ...p, [id]: !p[id] }));

  // 5-Level Learning Library Curriculum Data
  const hierarchyData = [
    {
      chapterId: 'ch-1',
      title: 'Chapter 1: Wave-Particle Duality & Postulates',
      subject: 'Quantum Mechanics',
      lessons: [
        {
          id: 'lsn-1',
          title: 'De Broglie Hypothesis & Double Slit',
          lectures: [
            {
              id: 'l1',
              title: 'Postulates of Quantum Mechanics & Wavefunctions',
              duration: '40m',
              url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            },
            {
              id: 'l1b',
              title: 'Wavepacket Dispersion & Superposition Proofs',
              duration: '33m',
              url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            },
          ],
          documents: [
            {
              id: 'd1',
              title: 'Wave Mechanics Formula Compendium.pdf',
              size: '3.4 MB',
              url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            },
          ],
        },
        {
          id: 'lsn-2',
          title: 'Heisenberg Uncertainty & Probability Densities',
          lectures: [
            {
              id: 'l2a',
              title: 'Non-Commuting Observables & Limits',
              duration: '48m',
              url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            },
          ],
          documents: [
            {
              id: 'd2',
              title: 'Heisenberg Commutator Mathematical Proofs.pdf',
              size: '2.1 MB',
              url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            },
          ],
        },
      ],
    },
    {
      chapterId: 'ch-2',
      title: 'Chapter 2: Schrödinger Equation & Potential Wells',
      subject: 'Quantum Mechanics',
      lessons: [
        {
          id: 'lsn-3',
          title: '1D Infinite Potential Well Solutions',
          lectures: [
            {
              id: 'l2',
              title: 'Infinite Square Well & Energy Quantization',
              duration: '52m',
              url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            },
          ],
          documents: [
            {
              id: 'd3',
              title: 'Infinite Square Well Wavefunctions.pdf',
              size: '4.8 MB',
              url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            },
          ],
        },
      ],
    },
  ];

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>Hierarchical Learning Library</Text>
      <Text style={styles.librarySub}>
        Course → Subject → Chapter → Lesson Folders → Lectures & Study PDFs
      </Text>

      {/* Course Selection Bar */}
      <View style={styles.coursePillsRow}>
        <TouchableOpacity
          style={[styles.coursePill, selectedCourse === 'PHY-401' && styles.coursePillActive]}
          onPress={() => setSelectedCourse('PHY-401')}
        >
          <Text
            style={[styles.coursePillText, selectedCourse === 'PHY-401' && styles.coursePillTextActive]}
          >
            PHY-401: Quantum Mechanics
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.coursePill, selectedCourse === 'MTH-302' && styles.coursePillActive]}
          onPress={() => setSelectedCourse('MTH-302')}
        >
          <Text
            style={[styles.coursePillText, selectedCourse === 'MTH-302' && styles.coursePillTextActive]}
          >
            MTH-302: Linear Algebra
          </Text>
        </TouchableOpacity>
      </View>

      {/* Video Streaming Player Pane */}
      {playingId && (
        <View style={styles.playerCard}>
          <Text style={styles.playerTitle}>▶ Video Stream Active</Text>
          <Text style={styles.playerSub}>
            Streaming approved faculty recording with synchronized audio.
          </Text>
          <TouchableOpacity style={styles.closePlayerBtn} onPress={() => setPlayingId(null)}>
            <Text style={styles.closePlayerText}>✕ Close Player</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Chapters & Lessons Hierarchy */}
      {hierarchyData.map((chap) => {
        const isChapOpen = expandedChaps[chap.chapterId] ?? true;
        return (
          <View key={chap.chapterId} style={styles.hierarchyChapCard}>
            {/* Chapter Header */}
            <TouchableOpacity
              style={styles.hierarchyChapHeader}
              onPress={() => toggleChap(chap.chapterId)}
            >
              <View>
                <Text style={styles.hierarchySubjectBadge}>{chap.subject}</Text>
                <Text style={styles.hierarchyChapTitle}>{chap.title}</Text>
              </View>
              <Text style={styles.hierarchyChevron}>{isChapOpen ? '▼' : '▶'}</Text>
            </TouchableOpacity>

            {/* Lessons in this Chapter */}
            {isChapOpen && (
              <View style={styles.hierarchyLessonsContainer}>
                {chap.lessons.map((lsn) => {
                  const isLessonOpen = expandedLessons[lsn.id] ?? true;
                  return (
                    <View key={lsn.id} style={styles.hierarchyLessonCard}>
                      <TouchableOpacity
                        style={styles.hierarchyLessonHeader}
                        onPress={() => toggleLesson(lsn.id)}
                      >
                        <Text style={styles.hierarchyLessonTitle}>
                          📁 {lsn.title}
                        </Text>
                        <Text style={styles.hierarchyLessonMeta}>
                          {lsn.lectures.length} rec, {lsn.documents.length} pdf {isLessonOpen ? '▲' : '▼'}
                        </Text>
                      </TouchableOpacity>

                      {isLessonOpen && (
                        <View style={styles.lessonItemsList}>
                          {/* Lectures */}
                          {lsn.lectures.map((lec) => (
                            <View key={lec.id} style={styles.lectureItemRow}>
                              <View style={styles.lectureItemInfo}>
                                <Text style={styles.lectureItemTitle}>{lec.title}</Text>
                                <Text style={styles.lectureItemDur}>⏱ {lec.duration}</Text>
                              </View>
                              <View style={styles.lectureItemActions}>
                                <TouchableOpacity
                                  style={styles.miniStreamBtn}
                                  onPress={() => setPlayingId(lec.id)}
                                >
                                  <Text style={styles.miniStreamBtnText}>▶ Stream</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                  style={[styles.miniWatchBtn, watched[lec.id] && styles.miniWatchBtnDone]}
                                  onPress={() => setWatched((p) => ({ ...p, [lec.id]: true }))}
                                >
                                  <Text style={styles.miniWatchBtnText}>
                                    {watched[lec.id] ? '✓' : 'Mark'}
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}

                          {/* PDFs */}
                          {lsn.documents.map((doc) => (
                            <TouchableOpacity
                              key={doc.id}
                              style={styles.pdfItemRow}
                              onPress={() => {
                                Alert.alert('Study Handout PDF', `Opening ${doc.title} (${doc.size})`);
                                Linking.openURL(doc.url);
                              }}
                            >
                              <Text style={styles.pdfItemTitle}>📄 {doc.title}</Text>
                              <Text style={styles.pdfItemSize}>{doc.size} ↗</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

// --- 6. LIVE CLASSES SCREEN (IN-APP WEBRTC CLASSROOM) ---
export const LiveClassesScreen: React.FC = () => {
  const [activeClassroom, setActiveClassroom] = useState<null | {
    id: string;
    title: string;
    course: string;
    teacher: string;
    roomName: string;
  }>(null);

  const liveList: Array<{
    id: string;
    title: string;
    course: string;
    teacher: string;
    time: string;
    roomName: string;
    isLiveNow: boolean;
  }> = [];

  if (activeClassroom) {
    return (
      <MobileVirtualClassroom
        classroom={activeClassroom}
        onLeave={() => setActiveClassroom(null)}
      />
    );
  }

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>In-App Live Classrooms</Text>
      <Text style={styles.liveNoticeSub}>
        Zero external meeting dependencies. Native WebRTC audio/video, real-time digital whiteboard, and student chat.
      </Text>

      {liveList.length === 0 ? (
        <View style={styles.card}>
          <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', paddingVertical: 14 }}>
            No live classrooms currently in session. When an instructor launches a live class, it will appear here.
          </Text>
        </View>
      ) : (
        liveList.map((lc) => (
          <View key={lc.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.codeBadge}>{lc.course}</Text>
              {lc.isLiveNow ? (
                <View style={styles.liveBadgeRow}>
                  <View style={styles.recDot} />
                  <Text style={styles.liveBadgeText}>LIVE NOW</Text>
                </View>
              ) : (
                <Text style={styles.durationBadge}>Scheduled</Text>
              )}
            </View>

            <Text style={styles.cardTitle}>{lc.title}</Text>
            <Text style={styles.cardSub}>Instructor: {lc.teacher}</Text>
            <Text style={styles.timeHighlight}>⏱ {lc.time}</Text>

            <TouchableOpacity
              style={styles.joinInAppBtn}
              onPress={() => setActiveClassroom(lc)}
            >
              <Text style={styles.joinInAppBtnText}>
                {lc.isLiveNow ? '🎙 Enter Live Classroom' : '📅 Preview Classroom'}
              </Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
};

// --- 7. PDF BOOKS SCREEN ---
export const BooksScreen: React.FC = () => {
  const books: Array<{ id: string; title: string; size: string; subject: string; link: string }> = [];

  const handleDownload = (b: { id: string; title: string; size: string; link: string }) => {
    Alert.alert('Downloading Document', `Opening ${b.title} (${b.size})`);
    Linking.openURL(b.link);
  };

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>PDF Books & Study Material</Text>
      {books.length === 0 ? (
        <View style={styles.card}>
          <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', paddingVertical: 14 }}>
            No study material or digital books uploaded yet.
          </Text>
        </View>
      ) : (
        books.map((b) => (
          <View key={b.id} style={styles.card}>
            <Text style={styles.cardTitle}>{b.title}</Text>
            <Text style={styles.cardSub}>{b.subject} • {b.size}</Text>
            <TouchableOpacity style={styles.downloadBtn} onPress={() => handleDownload(b)}>
              <Text style={styles.downloadBtnText}>📖 View / Download PDF</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
};

// --- 8. ATTENDANCE SCREEN ---
export const AttendanceScreen: React.FC = () => {
  const records: Array<{ date: string; status: string; course: string }> = [];

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>Attendance Record</Text>

      <View style={styles.attendanceCircleCard}>
        <Text style={styles.attendanceCircleVal}>100%</Text>
        <Text style={styles.attendanceCircleLabel}>Attendance Standing</Text>
        <Text style={styles.attendanceSub}>Active Institute Enrollee</Text>
      </View>

      <Text style={styles.sectionTitle}>Recent Sessions</Text>
      {records.length === 0 ? (
        <View style={styles.card}>
          <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', paddingVertical: 14 }}>
            No attendance records logged yet. Records will be reflected after your live sessions.
          </Text>
        </View>
      ) : (
        records.map((r, i) => (
          <View key={i} style={styles.attendanceRow}>
            <View>
              <Text style={styles.attDate}>{r.date}</Text>
              <Text style={styles.attCourse}>{r.course}</Text>
            </View>
            <Text
              style={[
                styles.attStatusPill,
                r.status === 'present' ? styles.statusGreen : styles.statusAmber,
              ]}
            >
              {r.status.toUpperCase()}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

// --- 9. SUBSCRIPTIONS SCREEN ---
export const SubscriptionsScreen: React.FC = () => {
  const [activePlan, setActivePlan] = useState('Learnova Pro Pass (Monthly)');
  const [successMsg, setSuccessMsg] = useState('');

  const plans = [
    { id: 'p1', name: 'Learnova Pro Pass (Monthly)', price: '₹1,999', days: '30 Days' },
    { id: 'p2', name: 'Learnova Premier Scholar (Yearly)', price: '₹14,999', days: '365 Days' },
    { id: 'p3', name: 'Course: Quantum Mechanics Pass', price: '₹4,999', days: '180 Days' },
  ];

  const handleSubscribe = (name: string) => {
    setActivePlan(name);
    setSuccessMsg(`Subscribed to ${name} via Razorpay Test!`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>Subscriptions & Plans</Text>

      <View style={styles.activePlanCard}>
        <Text style={styles.activePlanTag}>Current Active Pass</Text>
        <Text style={styles.activePlanTitle}>{activePlan}</Text>
        <Text style={styles.activePlanSub}>Status: ACTIVE • Access to all lectures & classes</Text>
      </View>

      {successMsg ? <Text style={styles.successBanner}>{successMsg}</Text> : null}

      <Text style={styles.sectionTitle}>Available Subscription Plans</Text>
      {plans.map((p) => (
        <View key={p.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{p.name}</Text>
            <Text style={styles.priceText}>{p.price}</Text>
          </View>
          <Text style={styles.cardSub}>Duration: {p.days}</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => handleSubscribe(p.name)}>
            <Text style={styles.primaryBtnText}>Subscribe (Razorpay Test)</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
};

// --- 10. PAYMENTS SCREEN ---
export const PaymentsScreen: React.FC = () => {
  const receipts = [
    { id: 'pay_001', item: 'Learnova Pro Pass', amount: '₹1,999', date: '10 Jan 2026', status: 'Success' },
    { id: 'pay_002', item: 'Quantum Mechanics Course', amount: '₹4,999', date: '12 Jan 2026', status: 'Success' },
  ];

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>Payment Receipts</Text>
      {receipts.map((r) => (
        <View key={r.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{r.item}</Text>
            <Text style={styles.statusGreen}>{r.status}</Text>
          </View>
          <Text style={styles.cardSub}>ID: {r.id} • {r.date}</Text>
          <Text style={styles.priceText}>{r.amount}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

// --- 11. PROFILE SCREEN ---
export const ProfileScreen: React.FC = () => {
  const { user } = useAuth();

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>Student Profile</Text>
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitials}>{user?.full_name?.charAt(0) || 'U'}</Text>
        </View>
        <Text style={styles.profileName}>{user?.full_name || 'Enrolled Scholar'}</Text>
        <Text style={styles.profilePhone}>{user?.phone_number || 'N/A'}</Text>
        <Text style={styles.profileEmail}>{user?.email || 'Registered Scholar'}</Text>

        <View style={styles.profileDivider} />

        <View style={styles.profileDetailRow}>
          <Text style={styles.profileDetailLabel}>Account Status:</Text>
          <Text style={styles.statusGreen}>ACTIVE</Text>
        </View>
        <View style={styles.profileDetailRow}>
          <Text style={styles.profileDetailLabel}>Role:</Text>
          <Text style={styles.profileDetailVal}>{user?.role?.toUpperCase() || 'STUDENT'}</Text>
        </View>
        <View style={styles.profileDetailRow}>
          <Text style={styles.profileDetailLabel}>Institute:</Text>
          <Text style={styles.profileDetailVal}>Learnova Coaching Academy</Text>
        </View>
      </View>
    </ScrollView>
  );
};

// --- 12. NOTIFICATIONS SCREEN ---
export const NotificationsScreen: React.FC = () => {
  const items: Array<{ title: string; time: string; desc: string }> = [];

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>Notifications Inbox</Text>
      {items.length === 0 ? (
        <View style={styles.card}>
          <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', paddingVertical: 14 }}>
            You're all caught up! No unread notifications.
          </Text>
        </View>
      ) : (
        items.map((n, i) => (
          <View key={i} style={styles.card}>
            <Text style={styles.cardTitle}>{n.title}</Text>
            <Text style={styles.timeHighlight}>{n.time}</Text>
            <Text style={styles.cardSub}>{n.desc}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

// --- 13. SETTINGS & LOGOUT SCREEN ---
export const SettingsScreen: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { isConfigured, role } = useAuth();

  return (
    <ScrollView style={styles.screenContainer} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenHeader}>App Settings</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Cloud Database Sync</Text>
        <Text style={styles.cardSub}>
          {isConfigured ? 'Connected to Supabase PostgreSQL' : 'Interactive Offline & Test Mode'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Current Session</Text>
        <Text style={styles.cardSub}>
          Active Portal: <Text style={{ color: colors.electricBlue, fontWeight: '700' }}>{role.toUpperCase()}</Text>
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Text style={styles.logoutBtnText}>Sign Out of LEARNOVA</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  splashGlow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  splashLogo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colors.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  splashLetter: {
    color: '#FFF',
    fontSize: 42,
    fontWeight: '900',
  },
  splashTitle: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 1,
  },
  splashTagline: {
    color: colors.electricBlue,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 36,
  },
  splashBtn: {
    backgroundColor: colors.electricBlue,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
  },
  splashBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  screenContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenContent: {
    padding: 16,
    paddingBottom: 60,
  },
  loginContent: {
    padding: 24,
    paddingTop: 60,
    alignItems: 'center',
  },
  brandBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  brandBadgeText: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '900',
  },
  loginHeading: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  loginSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginBottom: 10,
  },
  inputGroup: {
    width: '100%',
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 6,
    fontWeight: '600',
  },
  phoneInputRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  prefix: {
    color: colors.electricBlue,
    fontWeight: '700',
    fontSize: 13,
    marginRight: 8,
  },
  phoneInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 13,
    paddingVertical: 10,
  },
  textInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    color: colors.textPrimary,
    fontSize: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  primaryBtn: {
    backgroundColor: colors.electricBlue,
    paddingVertical: 12,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  welcomeBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  welcomeSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  rankBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  rankBadgeText: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: '800',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  kpiNum: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.success,
  },
  kpiLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  menuCard: {
    width: '48%',
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  menuIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  menuDesc: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 3,
  },
  screenHeader: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 14,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeBadge: {
    color: colors.electricBlue,
    fontSize: 11,
    fontWeight: '800',
  },
  priceText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  durationBadge: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  playBtn: {
    flex: 1,
    backgroundColor: colors.electricBlue,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  playBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  watchBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  watchBtnDone: {
    backgroundColor: colors.successBg,
  },
  watchBtnText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '600',
  },
  playerCard: {
    backgroundColor: '#000',
    borderColor: colors.electricBlue,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  playerTitle: {
    color: colors.electricBlue,
    fontSize: 13,
    fontWeight: '800',
  },
  playerSub: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
    marginBottom: 10,
  },
  closePlayerBtn: {
    backgroundColor: colors.surface,
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  closePlayerText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  timeHighlight: {
    color: colors.warning,
    fontSize: 11,
    fontWeight: '700',
    marginVertical: 6,
  },
  joinBtn: {
    backgroundColor: colors.danger,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  joinBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  downloadBtn: {
    backgroundColor: colors.surface,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  downloadBtnText: {
    color: colors.electricBlue,
    fontSize: 11,
    fontWeight: '700',
  },
  attendanceCircleCard: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  attendanceCircleVal: {
    fontSize: 36,
    fontWeight: '900',
    color: colors.success,
  },
  attendanceCircleLabel: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  attendanceSub: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  attendanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  attDate: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  attCourse: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  attStatusPill: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusGreen: {
    color: colors.success,
    backgroundColor: colors.successBg,
  },
  statusAmber: {
    color: colors.warning,
    backgroundColor: colors.warningBg,
  },
  activePlanCard: {
    backgroundColor: colors.card,
    borderColor: colors.success,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  activePlanTag: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  activePlanTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
    marginVertical: 4,
  },
  activePlanSub: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  successBanner: {
    color: colors.success,
    backgroundColor: colors.successBg,
    padding: 10,
    borderRadius: 8,
    fontSize: 11,
    marginBottom: 12,
  },
  profileCard: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarInitials: {
    color: '#FFF',
    fontSize: 26,
    fontWeight: '800',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  profilePhone: {
    fontSize: 12,
    color: colors.electricBlue,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  profileEmail: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileDivider: {
    width: '100%',
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  profileDetailRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  profileDetailLabel: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  profileDetailVal: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  notifTime: {
    fontSize: 10,
    color: colors.electricBlue,
    marginTop: 4,
  },
  roleBtn: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  roleBtnText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  logoutBtn: {
    backgroundColor: colors.dangerBg,
    borderColor: colors.danger,
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutBtnText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '800',
  },
  // Mobile In-App Virtual Classroom Styles
  mobileClassroomContainer: {
    flex: 1,
    backgroundColor: '#030712',
  },
  mobileClassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 42,
    paddingBottom: 8,
    backgroundColor: '#0B132B',
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  mobileClassHeaderLandscape: {
    paddingTop: 10,
    paddingBottom: 6,
  },
  mobileClassHeaderLeft: {
    flex: 1,
    marginRight: 8,
  },
  headerPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  liveRecPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  recDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginRight: 4,
  },
  recText: {
    color: '#EF4444',
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  layoutBadgePill: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: 'rgba(59, 130, 246, 0.35)',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  layoutBadgeText: {
    color: '#60A5FA',
    fontSize: 8,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  mobileClassTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  mobileClassSub: {
    color: '#9CA3AF',
    fontSize: 10,
    marginTop: 1,
  },
  leaveClassBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: '#EF4444',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  leaveClassBtnText: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: '800',
  },
  exitFullscreenBtn: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    zIndex: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    borderColor: '#3B82F6',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  exitFullscreenText: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '800',
  },
  layoutAlertBanner: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#3B82F6',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  layoutAlertText: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  handRaiseBanner: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderColor: '#F59E0B',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  handRaiseBannerText: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  // Layout Switcher Toolbar
  layoutSwitcherBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    gap: 6,
  },
  layoutModeGroup: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 6,
    padding: 2,
    gap: 2,
  },
  layoutSwitchBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  layoutSwitchBtnActive: {
    backgroundColor: colors.electricBlue,
  },
  layoutSwitchBtnText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  layoutSwitchBtnTextActive: {
    color: '#FFF',
  },
  ratioPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  controlSubLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    marginRight: 2,
  },
  ratioPill: {
    paddingHorizontal: 5,
    paddingVertical: 3,
    backgroundColor: '#1E293B',
    borderRadius: 4,
  },
  ratioPillActive: {
    backgroundColor: '#2563EB',
  },
  ratioPillText: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '700',
  },
  ratioPillTextActive: {
    color: '#FFF',
  },
  pipControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contentToggleBtn: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: '#1E293B',
    borderRadius: 4,
  },
  contentToggleBtnActive: {
    backgroundColor: '#3B82F6',
  },
  contentToggleText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '700',
  },
  pipCycleCornerBtn: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: '#334155',
    borderRadius: 4,
  },
  pipCycleCornerText: {
    color: '#E2E8F0',
    fontSize: 9,
    fontWeight: '700',
  },
  fullscreenToggleBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  fullscreenToggleText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '800',
  },
  // Visual Stage Container
  classroomVisualStage: {
    flex: 1,
    backgroundColor: '#000',
  },
  // Split View Styles
  splitStageContainer: {
    flex: 1,
  },
  splitRow: {
    flexDirection: 'row',
  },
  splitColumn: {
    flexDirection: 'column',
  },
  splitCameraPanel: {
    backgroundColor: '#0B1120',
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#1E293B',
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  cameraFeedOverlay: {
    alignItems: 'center',
    padding: 10,
  },
  cameraMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  activeSpeakerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  selfPipCompact: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderColor: colors.electricBlue,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  splitPresentationPanel: {
    backgroundColor: '#0D1117',
  },
  // Presentation Stage Styles
  presentationStageContainer: {
    flex: 1,
    position: 'relative',
  },
  presentationMainArea: {
    flex: 1,
    backgroundColor: '#0D1117',
  },
  whiteboardFullStage: {
    flex: 1,
  },
  screenShareStage: {
    flex: 1,
    backgroundColor: '#020617',
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  screenShareTitle: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '800',
  },
  screenShareSub: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 2,
    marginBottom: 12,
  },
  screenShareMockCard: {
    width: '90%',
    padding: 20,
    backgroundColor: '#0F172A',
    borderColor: '#1E293B',
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
  },
  // Floating PiP Camera Styles
  floatingPipWindow: {
    position: 'absolute',
    backgroundColor: '#0B1120',
    borderColor: colors.electricBlue,
    borderWidth: 1.5,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 100,
  },
  floatingPipMinimized: {
    backgroundColor: 'rgba(11, 17, 32, 0.95)',
    borderColor: '#3B82F6',
  },
  pipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  pipHeaderTitle: {
    color: '#E2E8F0',
    fontSize: 9,
    fontWeight: '700',
    flex: 1,
  },
  pipHeaderActions: {
    flexDirection: 'row',
    gap: 4,
  },
  pipActionPill: {
    color: '#93C5FD',
    fontSize: 8,
    fontWeight: '800',
    backgroundColor: '#0F172A',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  pipVideoContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: '#000',
    minHeight: 40,
  },
  pipAvatarSm: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pipAvatarText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  pipAudioIndicator: {
    position: 'absolute',
    bottom: 2,
    left: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  pipAudioText: {
    color: '#10B981',
    fontSize: 7,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  pipSnapBar: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  pipSnapBtn: {
    flex: 1,
    paddingVertical: 2,
    alignItems: 'center',
  },
  pipSnapBtnActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
  },
  pipSnapBtnText: {
    color: '#94A3B8',
    fontSize: 7,
    fontWeight: '700',
  },
  pipMinimizedTouch: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  pipMinimizedText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
  },
  // Whiteboard Canvas Styles
  whiteboardToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#161B22',
    borderBottomWidth: 1,
    borderBottomColor: '#21262D',
  },
  wbToolPill: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  wbToolPillText: {
    color: '#60A5FA',
    fontSize: 9,
    fontWeight: '700',
  },
  wbPageIndicator: {
    color: '#E6EDF3',
    fontSize: 10,
    fontWeight: '700',
  },
  wbPageControls: {
    flexDirection: 'row',
    gap: 4,
  },
  wbPageBtn: {
    backgroundColor: '#21262D',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  wbPageBtnText: {
    color: '#58A6FF',
    fontSize: 9,
    fontWeight: '700',
  },
  whiteboardCanvas: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvasSyncBadge: {
    color: '#58A6FF',
    fontSize: 9,
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  canvasSampleDrawn: {
    width: '100%',
    padding: 14,
    backgroundColor: '#030712',
    borderColor: '#30363D',
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
  },
  mathText: {
    color: '#79C0FF',
    fontSize: 14,
    fontWeight: '800',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  mathSubText: {
    color: '#D2A8FF',
    fontSize: 11,
    fontFamily: 'monospace',
    marginBottom: 10,
  },
  drawnWaveLine: {
    width: '80%',
    height: 3,
    backgroundColor: colors.electricBlue,
    borderRadius: 2,
  },
  // Teacher Avatar / Video Info
  teacherAvatarLg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  teacherAvatarText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '900',
  },
  videoTeacherName: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  streamQualityBadge: {
    color: '#10B981',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  selfPipText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '700',
  },
  // Chat Drawer Styles
  chatStage: {
    flex: 1,
    backgroundColor: '#0B132B',
  },
  chatDrawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#111827',
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  chatDrawerTitle: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  chatDrawerClose: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '700',
  },
  chatMessageList: {
    flex: 1,
  },
  chatListContent: {
    padding: 10,
    gap: 6,
  },
  chatBubble: {
    backgroundColor: '#1C2541',
    borderColor: '#3A506B',
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    marginBottom: 4,
  },
  chatSender: {
    color: colors.electricBlue,
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 2,
  },
  chatMsgText: {
    color: '#FFF',
    fontSize: 12,
  },
  chatInputRow: {
    flexDirection: 'row',
    padding: 6,
    borderTopWidth: 1,
    borderTopColor: '#1F2937',
    backgroundColor: '#111827',
    gap: 6,
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: '#1F2937',
    color: '#FFF',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
  },
  chatSendBtn: {
    backgroundColor: colors.electricBlue,
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatSendBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
  // Control Bar Styles
  classControlBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#0B132B',
    borderTopWidth: 1,
    borderTopColor: '#1F2937',
  },
  classControlBarLandscape: {
    paddingVertical: 4,
  },
  mediaCtrlBtn: {
    backgroundColor: '#1F2937',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  mediaCtrlBtnOff: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  mediaCtrlBtnHand: {
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
  },
  mediaCtrlBtnActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
  },
  mediaCtrlText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
  },
  endCallBtn: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  endCallText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  // 5-Level Hierarchy Styles
  librarySub: {
    color: colors.textSecondary,
    fontSize: 11,
    marginBottom: 12,
  },
  coursePillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  coursePill: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  coursePillActive: {
    backgroundColor: colors.electricBlue,
    borderColor: colors.electricBlue,
  },
  coursePillText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  coursePillTextActive: {
    color: '#FFF',
  },
  hierarchyChapCard: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
  },
  hierarchyChapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#0F172A',
  },
  hierarchySubjectBadge: {
    color: colors.electricBlue,
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  hierarchyChapTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  hierarchyChevron: {
    color: colors.textMuted,
    fontSize: 12,
  },
  hierarchyLessonsContainer: {
    padding: 10,
    gap: 8,
  },
  hierarchyLessonCard: {
    backgroundColor: '#090D16',
    borderColor: '#1E293B',
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  hierarchyLessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#131C2E',
  },
  hierarchyLessonTitle: {
    color: '#F1F5F9',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  hierarchyLessonMeta: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  lessonItemsList: {
    padding: 8,
    gap: 6,
  },
  lectureItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    padding: 8,
    borderRadius: 8,
  },
  lectureItemInfo: {
    flex: 1,
    marginRight: 8,
  },
  lectureItemTitle: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  lectureItemDur: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 2,
  },
  lectureItemActions: {
    flexDirection: 'row',
    gap: 4,
  },
  miniStreamBtn: {
    backgroundColor: colors.electricBlue,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  miniStreamBtnText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
  },
  miniWatchBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  miniWatchBtnDone: {
    backgroundColor: colors.successBg,
  },
  miniWatchBtnText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  pdfItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
  },
  pdfItemTitle: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  pdfItemSize: {
    color: '#6EE7B7',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  liveNoticeSub: {
    color: colors.textSecondary,
    fontSize: 11,
    marginBottom: 12,
  },
  liveBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  liveBadgeText: {
    color: '#EF4444',
    fontSize: 9,
    fontWeight: '800',
  },
  joinInAppBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  joinInAppBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
});

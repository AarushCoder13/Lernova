import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AdminScreen } from './src/screens/AdminScreen';
import { TeacherScreen } from './src/screens/TeacherScreen';
import {
  SplashScreen,
  LoginScreen,
  StudentDashboardScreen,
  CoursesScreen,
  RecordedLecturesScreen,
  LiveClassesScreen,
  BooksScreen,
  AttendanceScreen,
  SubscriptionsScreen,
  PaymentsScreen,
  ProfileScreen,
  NotificationsScreen,
  SettingsScreen,
} from './src/screens/LMSMobileScreens';
import { colors } from './src/theme/colors';

function MainNavigator() {
  const { user, role, signOut, isConfigured } = useAuth();
  const [showSplash, setShowSplash] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!user) {
    return (
      <View style={styles.safeArea}>
        <StatusBar style="light" />
        <LoginScreen onLoginSuccess={() => setActiveTab('dashboard')} />
      </View>
    );
  }

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Top Header */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <TouchableOpacity
            style={styles.logoBadge}
            onPress={() => setShowSplash(true)}
          >
            <Text style={styles.logoLetter}>L</Text>
          </TouchableOpacity>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.brandName}>LEARNOVA</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{role.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={styles.tagline}>Learning. Without Limits.</Text>
          </View>
        </View>

        {/* Database indicator & Sign Out */}
        <View style={styles.topRightActions}>
          <View style={styles.dbIndicator}>
            <View
              style={[
                styles.dot,
                { backgroundColor: isConfigured ? colors.success : colors.electricBlue },
              ]}
            />
            <Text style={styles.dbText}>
              {isConfigured ? 'Supabase' : 'Offline'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={signOut}
            style={styles.signOutBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.signOutBtnText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Student Navigation Strip (When in Student mode) */}
      {role === 'student' && (
        <View style={styles.navStripContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.navStrip}
          >
            {[
              { id: 'dashboard', label: 'Hub' },
              { id: 'courses', label: 'Courses' },
              { id: 'lectures', label: 'Lectures' },
              { id: 'live', label: 'Live' },
              { id: 'books', label: 'Books' },
              { id: 'attendance', label: 'Attendance' },
              { id: 'subscriptions', label: 'Plans' },
              { id: 'payments', label: 'Receipts' },
              { id: 'profile', label: 'Profile' },
              { id: 'notifications', label: 'Alerts' },
              { id: 'settings', label: 'Settings' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  style={[styles.stripPill, active && styles.stripPillActive]}
                >
                  <Text style={[styles.stripPillText, active && styles.stripPillTextActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Viewport Screen Dispatcher */}
      <View style={styles.screenContainer}>
        {role === 'admin' ? (
          <AdminScreen />
        ) : role === 'teacher' ? (
          <TeacherScreen />
        ) : (
          <>
            {activeTab === 'dashboard' && <StudentDashboardScreen onNavigate={(t) => setActiveTab(t)} />}
            {activeTab === 'courses' && <CoursesScreen />}
            {activeTab === 'lectures' && <RecordedLecturesScreen />}
            {activeTab === 'live' && <LiveClassesScreen />}
            {activeTab === 'books' && <BooksScreen />}
            {activeTab === 'attendance' && <AttendanceScreen />}
            {activeTab === 'subscriptions' && <SubscriptionsScreen />}
            {activeTab === 'payments' && <PaymentsScreen />}
            {activeTab === 'profile' && <ProfileScreen />}
            {activeTab === 'notifications' && <NotificationsScreen />}
            {activeTab === 'settings' && <SettingsScreen onLogout={signOut} />}
          </>
        )}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.electricBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '900',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  badgeText: {
    color: colors.electricBlue,
    fontSize: 9,
    fontWeight: '800',
  },
  tagline: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dbIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dbText: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  signOutBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  signOutBtnText: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: '700',
  },
  navStripContainer: {
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
    paddingBottom: 6,
  },
  navStrip: {
    paddingHorizontal: 16,
    gap: 6,
  },
  stripPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  stripPillActive: {
    backgroundColor: colors.electricBlue,
  },
  stripPillText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  stripPillTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  screenContainer: {
    flex: 1,
  },
});

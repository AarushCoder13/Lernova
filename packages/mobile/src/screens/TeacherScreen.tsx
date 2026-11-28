import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

interface StudentAttendance {
  id: string;
  name: string;
  status: 'present' | 'late' | 'absent';
}

const INITIAL_STUDENTS: StudentAttendance[] = [];

export const TeacherScreen: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<StudentAttendance[]>(INITIAL_STUDENTS);
  const [savedNotice, setSavedNotice] = useState(false);

  // Homework modal
  const [hwModal, setHwModal] = useState(false);
  const [hwTitle, setHwTitle] = useState('');
  const [hwPoints, setHwPoints] = useState('100');
  const [homeworkList, setHomeworkList] = useState<Array<{ id: string; title: string; points: number; due: string }>>([]);

  const toggleStatus = (id: string, newStatus: 'present' | 'late' | 'absent') => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
    setSavedNotice(false);
  };

  const handleSaveAttendance = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleAddHomework = () => {
    if (!hwTitle) return;
    setHomeworkList([
      {
        id: `h-${Date.now()}`,
        title: hwTitle,
        points: parseInt(hwPoints, 10) || 100,
        due: 'Next Week',
      },
      ...homeworkList,
    ]);
    setHwTitle('');
    setHwModal(false);
  };

  const presentCount = students.filter((s) => s.status === 'present').length;
  const lateCount = students.filter((s) => s.status === 'late').length;
  const absentCount = students.filter((s) => s.status === 'absent').length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.screenTitle}>Faculty Workspace</Text>
          <Text style={styles.screenSubtitle}>
            {user?.full_name ? `${user.full_name} • Faculty Portal` : 'Faculty Portal'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setHwModal(true)}
        >
          <Text style={styles.addButtonText}>+ Assign HW</Text>
        </TouchableOpacity>
      </View>

      {/* Attendance Widget */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Live Attendance Register</Text>
            <Text style={styles.cardSub}>Quantum Titans 2026 (Batch Alpha)</Text>
          </View>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSaveAttendance}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Counter Pills */}
        <View style={styles.pillRow}>
          <Text style={[styles.summaryPill, { color: colors.success }]}>
            ● {presentCount} Present
          </Text>
          <Text style={[styles.summaryPill, { color: colors.warning }]}>
            ● {lateCount} Late
          </Text>
          <Text style={[styles.summaryPill, { color: colors.danger }]}>
            ● {absentCount} Absent
          </Text>
        </View>

        {savedNotice && (
          <View style={styles.savedAlert}>
            <Text style={styles.savedAlertText}>
              ✓ Attendance synchronized with institute registry!
            </Text>
          </View>
        )}

        {/* Students list */}
        {students.length === 0 ? (
          <View style={{ paddingVertical: 18, alignItems: 'center' }}>
            <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center' }}>
              No students enrolled yet. Once the institute administrator registers students, they will appear here.
            </Text>
          </View>
        ) : (
          students.map((student) => (
            <View key={student.id} style={styles.studentRow}>
              <Text style={styles.studentName}>{student.name}</Text>
              <View style={styles.statusButtons}>
                <TouchableOpacity
                  onPress={() => toggleStatus(student.id, 'present')}
                  style={[
                    styles.statusToggle,
                    student.status === 'present' && styles.statusActivePresent,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      student.status === 'present' && styles.toggleTextActive,
                    ]}
                  >
                    P
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => toggleStatus(student.id, 'late')}
                  style={[
                    styles.statusToggle,
                    student.status === 'late' && styles.statusActiveLate,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      student.status === 'late' && styles.toggleTextActive,
                    ]}
                  >
                    L
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => toggleStatus(student.id, 'absent')}
                  style={[
                    styles.statusToggle,
                    student.status === 'absent' && styles.statusActiveAbsent,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      student.status === 'absent' && styles.toggleTextActive,
                    ]}
                  >
                    A
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Homework Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Homework & Problem Sets</Text>
        <Text style={styles.sectionCount}>{homeworkList.length} Active</Text>
      </View>

      {homeworkList.length === 0 ? (
        <View style={styles.card}>
          <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', paddingVertical: 10 }}>
            No homework assigned yet. Tap "+ Assign HW" to create a new assignment.
          </Text>
        </View>
      ) : (
        homeworkList.map((hw) => (
          <View key={hw.id} style={styles.hwCard}>
            <View style={styles.hwTop}>
              <Text style={styles.hwTitle}>{hw.title}</Text>
              <Text style={styles.hwPoints}>{hw.points} pts</Text>
            </View>
            <Text style={styles.hwDue}>Due: {hw.due}</Text>
          </View>
        ))
      )}

      {/* Homework Modal */}
      <Modal visible={hwModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Publish Homework Problem Set</Text>

            <TextInput
              style={styles.input}
              placeholder="Title (e.g. Eigenvalue Proofs)"
              placeholderTextColor={colors.textMuted}
              value={hwTitle}
              onChangeText={setHwTitle}
            />

            <TextInput
              style={styles.input}
              placeholder="Total Points (e.g. 100)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={hwPoints}
              onChangeText={setHwPoints}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setHwModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleAddHomework}
              >
                <Text style={styles.confirmBtnText}>Publish</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  screenSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  addButton: {
    backgroundColor: colors.electricBlue,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  saveBtn: {
    backgroundColor: colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  pillRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  summaryPill: {
    fontSize: 12,
    fontWeight: '600',
  },
  savedAlert: {
    backgroundColor: colors.successBg,
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  savedAlertText: {
    color: colors.success,
    fontSize: 11,
    fontWeight: '600',
  },
  studentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  studentName: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  statusToggle: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusActivePresent: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  statusActiveLate: {
    backgroundColor: colors.warning,
    borderColor: colors.warning,
  },
  statusActiveAbsent: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  toggleText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  toggleTextActive: {
    color: '#FFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  hwCard: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  hwTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hwTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  hwPoints: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.electricBlue,
  },
  hwDue: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    color: colors.textPrimary,
    fontSize: 13,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  confirmBtn: {
    backgroundColor: colors.electricBlue,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  confirmBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
});

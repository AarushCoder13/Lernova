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

const INITIAL_BATCHES: Array<{
  id: string;
  name: string;
  subject: string;
  timing: string;
  room: string;
  teacher: string;
  students: number;
  max: number;
}> = [];

export const AdminScreen: React.FC = () => {
  const { user } = useAuth();
  const [batches, setBatches] = useState(INITIAL_BATCHES);
  const [modalVisible, setModalVisible] = useState(false);
  const [batchName, setBatchName] = useState('');
  const [batchTiming, setBatchTiming] = useState('');

  const handleAddBatch = () => {
    if (!batchName) return;
    const newB = {
      id: `b-${Date.now()}`,
      name: batchName,
      subject: 'Science & Math',
      timing: batchTiming || 'Mon, Wed • 03:00 PM',
      room: 'Lecture Room 1',
      teacher: 'Assigned Faculty',
      students: 0,
      max: 30,
    };
    setBatches([newB, ...batches]);
    setBatchName('');
    setBatchTiming('');
    setModalVisible(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Title */}
      <View style={styles.header}>
        <View>
          <Text style={styles.screenTitle}>Institute Admin</Text>
          <Text style={styles.screenSubtitle}>
            {user?.full_name ? `${user.full_name} • Executive Portal` : 'Executive Command Center'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ New Batch</Text>
        </TouchableOpacity>
      </View>

      {/* KPI Cards */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Enrolled Scholars</Text>
          <Text style={styles.kpiValue}>0</Text>
          <Text style={styles.kpiSub}>Registered in institute</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Active Batches</Text>
          <Text style={styles.kpiValue}>{batches.length}</Text>
          <Text style={styles.kpiSub}>Live cohorts</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Monthly Revenue</Text>
          <Text style={[styles.kpiValue, { color: colors.success }]}>₹0</Text>
          <Text style={styles.kpiSub}>Collections total</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Pending Fees</Text>
          <Text style={[styles.kpiValue, { color: colors.warning }]}>₹0</Text>
          <Text style={styles.kpiSub}>Invoices overdue</Text>
        </View>
      </View>

      {/* Batches Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Active Coaching Batches</Text>
        <Text style={styles.sectionCount}>{batches.length} cohorts</Text>
      </View>

      {batches.length === 0 ? (
        <View style={styles.card}>
          <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', paddingVertical: 12 }}>
            No batches configured yet. Tap "+ New Batch" to create your first cohort.
          </Text>
        </View>
      ) : (
        batches.map((batch) => (
        <View key={batch.id} style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{batch.subject}</Text>
            </View>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>ACTIVE</Text>
            </View>
          </View>

          <Text style={styles.cardTitle}>{batch.name}</Text>
          <Text style={styles.detailText}>⏱ {batch.timing}</Text>
          <Text style={styles.detailText}>📍 {batch.room}</Text>
          <Text style={styles.detailText}>👨‍🏫 Faculty: {batch.teacher}</Text>

          {/* Capacity bar */}
          <View style={styles.capacityContainer}>
            <View style={styles.capacityLabels}>
              <Text style={styles.capacityText}>Enrollment Roster</Text>
              <Text style={styles.capacityValue}>
                {batch.students} / {batch.max} Students
              </Text>
            </View>
            <View style={styles.barBackground}>
              <View
                style={[
                  styles.barFill,
                  { width: `${(batch.students / batch.max) * 100}%` },
                ]}
              />
            </View>
          </View>
        </View>
      )))}

      {/* Modal: Add Batch */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Create New Batch</Text>

            <TextInput
              style={styles.input}
              placeholder="Batch Name (e.g. Calculus Elite)"
              placeholderTextColor={colors.textMuted}
              value={batchName}
              onChangeText={setBatchName}
            />

            <TextInput
              style={styles.input}
              placeholder="Timing (e.g. Mon, Wed • 04:00 PM)"
              placeholderTextColor={colors.textMuted}
              value={batchTiming}
              onChangeText={setBatchTiming}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleAddBatch}
              >
                <Text style={styles.confirmBtnText}>Save Batch</Text>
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
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  kpiLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginVertical: 4,
  },
  kpiSub: {
    fontSize: 10,
    color: colors.textMuted,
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
  card: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tag: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  tagText: {
    color: colors.electricBlue,
    fontSize: 10,
    fontWeight: '700',
  },
  statusPill: {
    backgroundColor: colors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  detailText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  capacityContainer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
  },
  capacityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  capacityText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  capacityValue: {
    fontSize: 11,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  barBackground: {
    height: 6,
    backgroundColor: colors.surface,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    backgroundColor: colors.electricBlue,
    borderRadius: 3,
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

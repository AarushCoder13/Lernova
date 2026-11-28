import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export const StudentScreen: React.FC = () => {
  const { user } = useAuth();
  const [submittedHw, setSubmittedHw] = useState<Record<string, boolean>>({});
  const [feePaid, setFeePaid] = useState(false);

  const handleSubmit = (id: string) => {
    setSubmittedHw((prev) => ({ ...prev, [id]: true }));
  };

  const handlePay = () => {
    setFeePaid(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.screenTitle}>Scholar Portal</Text>
          <Text style={styles.screenSubtitle}>
            {user?.full_name || 'Scholar'} • {user?.phone_number || 'Enrolled Student'}
          </Text>
        </View>
        <View style={styles.rankPill}>
          <Text style={styles.rankText}>Active</Text>
        </View>
      </View>

      {/* Attendance & Standing Card */}
      <View style={styles.card}>
        <View style={styles.metricRow}>
          <View>
            <Text style={styles.metricLabel}>Institute Attendance</Text>
            <Text style={styles.metricVal}>92%</Text>
            <Text style={styles.metricNote}>11 of 12 sessions attended</Text>
          </View>
          <View style={styles.badgeWrap}>
            <Text style={styles.statusBadge}>Good Standing</Text>
          </View>
        </View>

        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: '92%' }]} />
        </View>
      </View>

      {/* Enrolled Batches */}
      <Text style={styles.sectionTitle}>Enrolled Batches</Text>

      <View style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle}>Batch Schedule</Text>
          <Text style={styles.tag}>Portal</Text>
        </View>
        <Text style={styles.detail}>Your institute administrator will assign you to scheduled live batches.</Text>
      </View>

      {/* Homework Section */}
      <Text style={styles.sectionTitle}>Homework & Problem Sets</Text>

      <View style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle}>Wave Mechanics Problem Set 4</Text>
          <Text style={styles.points}>100 pts</Text>
        </View>
        <Text style={styles.detail}>Derive wave function solutions for finite well</Text>
        <Text style={styles.due}>Due: Dec 05</Text>

        <View style={styles.actionRow}>
          {submittedHw['hw1'] ? (
            <Text style={styles.submittedPill}>✓ Submitted for Review</Text>
          ) : (
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={() => handleSubmit('hw1')}
            >
              <Text style={styles.submitBtnText}>Submit Homework</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Fees & Dues */}
      <Text style={styles.sectionTitle}>Tuition Fees & Invoices</Text>

      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View>
            <Text style={styles.cardTitle}>Quantum Physics Term 1</Text>
            <Text style={styles.detail}>Receipt #LNV-2026-0891</Text>
          </View>
          <Text style={[styles.feeStatus, { color: colors.success }]}>PAID</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View>
            <Text style={styles.cardTitle}>Calculus Term 2</Text>
            <Text style={styles.detail}>Due: Dec 15 • Amount: $1,250</Text>
          </View>
          <Text
            style={[
              styles.feeStatus,
              { color: feePaid ? colors.success : colors.warning },
            ]}
          >
            {feePaid ? 'PAID' : 'PENDING'}
          </Text>
        </View>

        {!feePaid && (
          <TouchableOpacity style={styles.payBtn} onPress={handlePay}>
            <Text style={styles.payBtnText}>Pay $1,250 Online</Text>
          </TouchableOpacity>
        )}
      </View>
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
  rankPill: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  rankText: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  metricVal: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.success,
    marginVertical: 2,
  },
  metricNote: {
    fontSize: 11,
    color: colors.textMuted,
  },
  badgeWrap: {
    backgroundColor: colors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadge: {
    color: colors.success,
    fontSize: 11,
    fontWeight: '700',
  },
  barBg: {
    height: 6,
    backgroundColor: colors.surface,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 6,
  },
  barFill: {
    height: 6,
    backgroundColor: colors.success,
    borderRadius: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tag: {
    color: colors.electricBlue,
    fontSize: 11,
    fontWeight: '700',
  },
  detail: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  points: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.electricBlue,
  },
  due: {
    fontSize: 11,
    color: colors.warning,
    marginTop: 4,
  },
  actionRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
  },
  submitBtn: {
    backgroundColor: colors.electricBlue,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  submittedPill: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
  feeStatus: {
    fontSize: 12,
    fontWeight: '800',
  },
  payBtn: {
    backgroundColor: colors.success,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  payBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

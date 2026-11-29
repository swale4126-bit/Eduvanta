import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface MeasurementRow {
  trial: number;
  lengthM: number;
  time10s: number;
  periodS: number;
  gravityMs2: number;
}

interface ObservationTableProps {
  measurements: MeasurementRow[];
  onAddMeasurement: () => void;
  onClearMeasurements: () => void;
  canRecord: boolean;
}

export const ObservationTable: React.FC<ObservationTableProps> = ({
  measurements,
  onAddMeasurement,
  onClearMeasurements,
  canRecord,
}) => {
  const avgGravity =
    measurements.length > 0
      ? (
          measurements.reduce((sum, m) => sum + m.gravityMs2, 0) / measurements.length
        ).toFixed(2)
      : null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="clipboard-outline" size={18} color="#2563EB" />
          <Text style={styles.title}>Laboratory Observation Table</Text>
        </View>

        {measurements.length > 0 && (
          <TouchableOpacity
            onPress={onClearMeasurements}
            accessibilityRole="button"
            accessibilityLabel="Clear recorded data"
          >
            <Text style={styles.clearBtnText}>Clear Data</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.subtitle}>
        Record your stopwatch times for 10 oscillations at different string lengths.
      </Text>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { flex: 0.8 }]}>Trial</Text>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Length L (m)</Text>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Time t₁₀ (s)</Text>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Period T (s)</Text>
        <Text style={[styles.headerCell, { flex: 1.4 }]}>g (m/s²)</Text>
      </View>

      {/* Table Rows */}
      {measurements.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No measurements recorded yet. Start the stopwatch and record your first trial!
          </Text>
        </View>
      ) : (
        measurements.map((row) => (
          <View key={row.trial} style={styles.tableRow}>
            <Text style={[styles.cell, { flex: 0.8, fontWeight: '700' }]}>#{row.trial}</Text>
            <Text style={[styles.cell, { flex: 1.2 }]}>{row.lengthM.toFixed(2)}</Text>
            <Text style={[styles.cell, { flex: 1.2 }]}>{row.time10s.toFixed(2)}</Text>
            <Text style={[styles.cell, { flex: 1.2 }]}>{row.periodS.toFixed(2)}</Text>
            <Text style={[styles.cell, styles.gravityCell, { flex: 1.4 }]}>
              {row.gravityMs2.toFixed(2)}
            </Text>
          </View>
        ))
      )}

      {/* Average result callout */}
      {avgGravity && (
        <View style={styles.summaryCallout}>
          <Text style={styles.summaryTitle}>Experiment Result:</Text>
          <Text style={styles.summaryValue}>
            Your average calculated acceleration due to gravity is{' '}
            <Text style={{ fontWeight: '800', color: '#16A34A' }}>{avgGravity} m/s²</Text>.
          </Text>
          <Text style={styles.summaryNote}>
            Ethiopian MoE textbook standard for Earth: 9.80 m/s².
          </Text>
        </View>
      )}

      {/* Action to add current live measurement */}
      <TouchableOpacity
        style={[styles.recordBtn, !canRecord && styles.recordBtnDisabled]}
        onPress={onAddMeasurement}
        disabled={!canRecord}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Record Current Measurement to Table"
      >
        <Ionicons name="add-circle" size={18} color="#FFFFFF" />
        <Text style={styles.recordBtnText}>Record Current Measurement to Table</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  clearBtnText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  headerCell: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    textAlign: 'center',
  },
  emptyState: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  cell: {
    fontSize: 12,
    color: '#1E293B',
    textAlign: 'center',
  },
  gravityCell: {
    fontWeight: '700',
    color: '#2563EB',
  },
  summaryCallout: {
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3,
    borderLeftColor: '#16A34A',
    padding: 10,
    borderRadius: 8,
    gap: 2,
    marginTop: 4,
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },
  summaryValue: {
    fontSize: 13,
    color: '#166534',
  },
  summaryNote: {
    fontSize: 11,
    color: '#4B5563',
  },
  recordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
    marginTop: 4,
  },
  recordBtnDisabled: {
    backgroundColor: '#94A3B8',
    opacity: 0.6,
  },
  recordBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

// Interactive Vernier Caliper Measurement Workbench
// Grade 9 Physics — Unit 2: Physical Quantities & Measurement
// Interactive sliding jaw, main scale reading, vernier scale coincidence, and measurement accuracy

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computeVernierCaliper } from '../../services/labs/simulationEngines';

type TargetObjectType = 'CYLINDER_DIAMETER' | 'STEEL_SPHERE' | 'INTERNAL_TUBE' | 'BEAKER_DEPTH';

interface InteractiveVernierWorkbenchProps {
  onRecordMeasurement?: (data: {
    objectName: string;
    readingMm: number;
    msrMm: number;
    vcrMm: number;
  }) => void;
  isTeacherLocked?: boolean;
}

const OBJECTS: { id: TargetObjectType; label: string; actualMm: number; icon: string }[] = [
  { id: 'CYLINDER_DIAMETER', label: 'Solid Metal Cylinder', actualMm: 24.6, icon: 'cylinder' },
  { id: 'STEEL_SPHERE', label: 'Steel Ball Bearing', actualMm: 12.4, icon: 'disc' },
  { id: 'INTERNAL_TUBE', label: 'Internal Tube Bore', actualMm: 31.8, icon: 'radio-button-off' },
  { id: 'BEAKER_DEPTH', label: 'Small Beaker Depth', actualMm: 45.2, icon: 'cube' },
];

export const InteractiveVernierWorkbench: React.FC<InteractiveVernierWorkbenchProps> = ({
  onRecordMeasurement,
  isTeacherLocked = false,
}) => {
  const [selectedObj, setSelectedObj] = useState<TargetObjectType>('CYLINDER_DIAMETER');
  const [jawPositionMm, setJawPositionMm] = useState<number>(0);

  const currentObjConfig = OBJECTS.find((o) => o.id === selectedObj) || OBJECTS[0];

  const result = computeVernierCaliper({
    targetObject: selectedObj,
    measuredValueMm: jawPositionMm,
  });

  const isObjectClamped = Math.abs(jawPositionMm - currentObjConfig.actualMm) <= 0.2;

  const handleClampObject = () => {
    if (isTeacherLocked) return;
    setJawPositionMm(currentObjConfig.actualMm);
  };

  const handleResetJaw = () => {
    if (isTeacherLocked) return;
    setJawPositionMm(0);
  };

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="speedometer-outline" size={18} color="#4F46E5" />
          <Text style={styles.title}>Vernier Caliper Precision Workbench</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Least Count: 0.1 mm</Text>
        </View>
      </View>

      {/* 2D Caliper Visual Canvas */}
      <View style={styles.canvasArea}>
        {/* Caliper Fixed Frame & Main Scale */}
        <View style={styles.caliperContainer}>
          {/* Main Fixed Jaw */}
          <View style={styles.fixedJaw}>
            <Text style={styles.jawLabel}>Fixed</Text>
          </View>

          {/* Target Object between jaws */}
          {jawPositionMm > 0 && (
            <View
              style={[
                styles.objectInJaws,
                {
                  width: Math.min(100, jawPositionMm * 2.5),
                  backgroundColor: isObjectClamped ? '#10B981' : '#94A3B8',
                },
              ]}
            >
              <Text style={styles.objectInJawsText} numberOfLines={1}>
                {currentObjConfig.label.split(' ')[0]}
              </Text>
            </View>
          )}

          {/* Sliding Vernier Jaw */}
          <View style={[styles.slidingJaw, { left: 40 + Math.min(130, jawPositionMm * 2.5) }]}>
            <Text style={styles.jawLabel}>Vernier</Text>
          </View>
        </View>

        {/* Main Scale Rule Representation */}
        <View style={styles.mainScaleBar}>
          {[0, 10, 20, 30, 40, 50].map((tick) => (
            <View key={tick} style={styles.tickContainer}>
              <View style={styles.tickMajor} />
              <Text style={styles.tickNumber}>{tick / 10}</Text>
            </View>
          ))}
        </View>

        {/* Digital Vernier Readout Screen */}
        <View style={styles.digitalReadoutBox}>
          <View style={styles.readoutItem}>
            <Text style={styles.readoutLabel}>Main Scale (MSR)</Text>
            <Text style={styles.readoutValue}>{result.mainScaleMm} mm</Text>
          </View>
          <Text style={styles.readoutOperator}>+</Text>
          <View style={styles.readoutItem}>
            <Text style={styles.readoutLabel}>Vernier (VCR × 0.1)</Text>
            <Text style={styles.readoutValue}>{result.vernierReadingMm.toFixed(1)} mm</Text>
          </View>
          <Text style={styles.readoutOperator}>=</Text>
          <View style={[styles.readoutItem, styles.readoutTotal]}>
            <Text style={[styles.readoutLabel, { color: '#38BDF8' }]}>Total Reading</Text>
            <Text style={[styles.readoutValue, { color: '#38BDF8', fontSize: 18 }]}>
              {result.totalReadingMm.toFixed(1)} mm
            </Text>
          </View>
        </View>

        {/* Status Callout */}
        <View style={[styles.statusBox, isObjectClamped ? styles.statusSuccess : styles.statusNeutral]}>
          <Ionicons
            name={isObjectClamped ? 'checkmark-circle' : 'information-circle'}
            size={16}
            color={isObjectClamped ? '#15803D' : '#4F46E5'}
          />
          <Text style={[styles.statusText, isObjectClamped && { color: '#15803D' }]}>
            {isObjectClamped
              ? `Object Firmly Clamped! True measurement is ${result.totalReadingMm.toFixed(1)} mm.`
              : 'Slide the vernier jaw to clamp the object firmly between jaws.'}
          </Text>
        </View>
      </View>

      {/* Interactive Controls */}
      <View style={styles.controlsSection}>
        {/* Object Selection */}
        <Text style={styles.controlHeading}>1. Select Object to Measure:</Text>
        <View style={styles.pillsRow}>
          {OBJECTS.map((obj) => (
            <TouchableOpacity
              key={obj.id}
              style={[styles.pill, selectedObj === obj.id && styles.pillActive]}
              onPress={() => {
                if (!isTeacherLocked) {
                  setSelectedObj(obj.id);
                  setJawPositionMm(0);
                }
              }}
            >
              <Text style={[styles.pillText, selectedObj === obj.id && styles.pillTextActive]}>
                {obj.label} ({obj.actualMm} mm)
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Jaw Slider Controls */}
        <Text style={styles.controlHeading}>2. Operate Sliding Jaw:</Text>
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={styles.stepButton}
            onPress={() => setJawPositionMm((p) => Math.max(0, parseFloat((p - 1.0).toFixed(1))))}
          >
            <Text style={styles.stepButtonText}>− 1 mm</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.stepButton}
            onPress={() => setJawPositionMm((p) => Math.max(0, parseFloat((p - 0.1).toFixed(1))))}
          >
            <Text style={styles.stepButtonText}>− 0.1 mm</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.stepButton}
            onPress={() => setJawPositionMm((p) => Math.min(60, parseFloat((p + 0.1).toFixed(1))))}
          >
            <Text style={styles.stepButtonText}>+ 0.1 mm</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.stepButton}
            onPress={() => setJawPositionMm((p) => Math.min(60, parseFloat((p + 1.0).toFixed(1))))}
          >
            <Text style={styles.stepButtonText}>+ 1 mm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.clampButton} onPress={handleClampObject}>
            <Ionicons name="contract-outline" size={15} color="#FFFFFF" />
            <Text style={styles.clampButtonText}>Auto-Clamp Object</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetButton} onPress={handleResetJaw}>
            <Ionicons name="refresh-outline" size={15} color="#475569" />
            <Text style={styles.resetButtonText}>Close Jaw (0.0 mm)</Text>
          </TouchableOpacity>
        </View>

        {onRecordMeasurement && (
          <TouchableOpacity
            style={styles.recordButton}
            onPress={() =>
              onRecordMeasurement({
                objectName: currentObjConfig.label,
                readingMm: result.totalReadingMm,
                msrMm: result.mainScaleMm,
                vcrMm: result.vernierReadingMm,
              })
            }
          >
            <Ionicons name="save-outline" size={15} color="#4F46E5" />
            <Text style={styles.recordButtonText}>Record Caliper Measurement</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  badge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4F46E5',
  },
  canvasArea: {
    backgroundColor: '#F1F5F9',
    padding: 16,
    alignItems: 'center',
  },
  caliperContainer: {
    width: '100%',
    height: 70,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
    position: 'relative',
    overflow: 'hidden',
  },
  fixedJaw: {
    width: 36,
    height: 70,
    backgroundColor: '#64748B',
    borderBottomLeftRadius: 10,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 4,
  },
  slidingJaw: {
    position: 'absolute',
    top: 0,
    width: 36,
    height: 70,
    backgroundColor: '#475569',
    borderBottomRightRadius: 10,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 4,
    zIndex: 10,
  },
  jawLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  objectInJaws: {
    position: 'absolute',
    left: 36,
    top: 10,
    height: 50,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  objectInJawsText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  mainScaleBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    marginTop: 6,
    marginBottom: 10,
  },
  tickContainer: {
    alignItems: 'center',
  },
  tickMajor: {
    width: 2,
    height: 8,
    backgroundColor: '#64748B',
  },
  tickNumber: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    marginTop: 2,
  },
  digitalReadoutBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: '100%',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  readoutItem: {
    alignItems: 'center',
  },
  readoutTotal: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  readoutLabel: {
    fontSize: 9,
    color: '#94A3B8',
    fontWeight: '700',
  },
  readoutValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '800',
    fontFamily: 'monospace',
    marginTop: 2,
  },
  readoutOperator: {
    fontSize: 14,
    fontWeight: '800',
    color: '#64748B',
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    width: '100%',
  },
  statusSuccess: {
    backgroundColor: '#F0FDF4',
  },
  statusNeutral: {
    backgroundColor: '#EEF2FF',
  },
  statusText: {
    fontSize: 12,
    color: '#4338CA',
    fontWeight: '600',
    flex: 1,
  },
  controlsSection: {
    padding: 14,
    gap: 10,
  },
  controlHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  pillText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  stepButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  stepButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  clampButton: {
    flex: 1,
    backgroundColor: '#4F46E5',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  clampButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  resetButtonText: {
    color: '#475569',
    fontWeight: '700',
    fontSize: 12,
  },
  recordButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  recordButtonText: {
    color: '#4F46E5',
    fontWeight: '700',
    fontSize: 12,
  },
});

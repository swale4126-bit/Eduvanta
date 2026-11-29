// Interactive Compound Light Microscope & Cell Biology Workbench
// Grade 9 Biology — Unit 3: Cells & Grade 10 Biology — Unit 1
// Interactive specimen viewing, focus adjustment, staining, and organelle discovery

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computeMicroscopeView } from '../../services/labs/simulationEngines';

type SpecimenType = 'ONION_EPIDERMIS' | 'HUMAN_CHEEK' | 'LEAF_STOMA' | 'AMOEBA_PROTEUS';

interface InteractiveMicroscopeWorkbenchProps {
  onRecordObservation?: (data: {
    specimen: string;
    magnification: number;
    structures: string[];
  }) => void;
  isTeacherLocked?: boolean;
}

export const InteractiveMicroscopeWorkbench: React.FC<InteractiveMicroscopeWorkbenchProps> = ({
  onRecordObservation,
  isTeacherLocked = false,
}) => {
  const [specimen, setSpecimen] = useState<SpecimenType>('ONION_EPIDERMIS');
  const [objectiveMag, setObjectiveMag] = useState<4 | 10 | 40>(10);
  const [focusLevel, setFocusLevel] = useState<number>(50); // 50 is razor sharp
  const [stain, setStain] = useState<'NONE' | 'IODINE' | 'METHYLENE_BLUE'>('IODINE');

  const result = computeMicroscopeView({
    specimen,
    objectiveMagnification: objectiveMag,
    focusLevel,
    stain,
  });

  const isSharp = result.imageSharpnessPercent >= 80;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="eye-outline" size={18} color="#059669" />
          <Text style={styles.title}>Compound Light Microscope Studio</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{result.totalMagnification}x Total Mag</Text>
        </View>
      </View>

      {/* Microscope Circular Field of View Canvas */}
      <View style={styles.canvasArea}>
        <View style={styles.eyepieceOuterRing}>
          <View style={[styles.eyepieceInnerField, !isSharp && styles.blurredField]}>
            {/* Visual representation of specimen */}
            {specimen === 'ONION_EPIDERMIS' && (
              <View style={styles.specimenGrid}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.plantCellBox,
                      stain === 'IODINE' && styles.plantCellIodine,
                      stain === 'METHYLENE_BLUE' && styles.cellBlue,
                    ]}
                  >
                    <View style={[styles.nucleusDot, stain === 'NONE' && styles.nucleusFaint]} />
                    <View style={styles.vacuoleArea} />
                  </View>
                ))}
              </View>
            )}

            {specimen === 'HUMAN_CHEEK' && (
              <View style={styles.cheekCellsContainer}>
                {[1, 2, 3, 4].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.animalCellOval,
                      stain === 'METHYLENE_BLUE' && styles.cellBlue,
                      stain === 'IODINE' && styles.plantCellIodine,
                    ]}
                  >
                    <View style={[styles.nucleusDot, stain === 'NONE' && styles.nucleusFaint]} />
                  </View>
                ))}
              </View>
            )}

            {specimen === 'LEAF_STOMA' && (
              <View style={styles.stomaContainer}>
                <View style={styles.stomaGuardPair}>
                  <View style={styles.guardLeft} />
                  <View style={styles.stomaPore} />
                  <View style={styles.guardRight} />
                </View>
              </View>
            )}

            {specimen === 'AMOEBA_PROTEUS' && (
              <View style={styles.amoebaContainer}>
                <View style={[styles.amoebaBlob, stain === 'METHYLENE_BLUE' && styles.cellBlue]}>
                  <View style={styles.nucleusDot} />
                  <View style={styles.contractileVacuole} />
                </View>
              </View>
            )}

            {/* Crosshairs & Scale watermark */}
            <View style={styles.reticleHorizontal} />
            <View style={styles.reticleVertical} />
            <Text style={styles.scaleText}>FOV: {result.fieldOfViewMm} mm</Text>
          </View>
        </View>

        {/* Focus Indicator */}
        <View style={styles.focusGaugeRow}>
          <Text style={styles.focusLabel}>Image Sharpness: {result.imageSharpnessPercent}%</Text>
          <View style={styles.focusTrack}>
            <View
              style={[
                styles.focusThumb,
                { left: `${result.imageSharpnessPercent}%`, backgroundColor: isSharp ? '#10B981' : '#F59E0B' },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Interactive Controls Section */}
      <View style={styles.controlsSection}>
        {/* Specimen Slide Selector */}
        <Text style={styles.controlHeading}>1. Select Slide Specimen:</Text>
        <View style={styles.specimenPillsRow}>
          {[
            { id: 'ONION_EPIDERMIS', label: 'Onion Epidermis (Plant)' },
            { id: 'HUMAN_CHEEK', label: 'Cheek Cells (Animal)' },
            { id: 'LEAF_STOMA', label: 'Leaf Stoma' },
            { id: 'AMOEBA_PROTEUS', label: 'Amoeba' },
          ].map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.pill, specimen === s.id && styles.pillActive]}
              onPress={() => !isTeacherLocked && setSpecimen(s.id as any)}
            >
              <Text style={[styles.pillText, specimen === s.id && styles.pillTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Objective Lens Turret & Focus Knobs */}
        <View style={styles.twoColumnRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.controlHeading}>2. Objective Lens:</Text>
            <View style={styles.buttonsRow}>
              {([4, 10, 40] as const).map((mag) => (
                <TouchableOpacity
                  key={mag}
                  style={[styles.magButton, objectiveMag === mag && styles.magButtonActive]}
                  onPress={() => !isTeacherLocked && setObjectiveMag(mag)}
                >
                  <Text style={[styles.magButtonText, objectiveMag === mag && styles.magButtonTextActive]}>
                    {mag}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.controlHeading}>3. Fine Focus Knob:</Text>
            <View style={styles.buttonsRow}>
              <TouchableOpacity
                style={styles.focusStepButton}
                onPress={() => setFocusLevel((p) => Math.max(0, p - 5))}
              >
                <Text style={styles.focusStepText}>−</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.focusStepButton}
                onPress={() => setFocusLevel((p) => Math.min(100, p + 5))}
              >
                <Text style={styles.focusStepText}>+</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.focusReset} onPress={() => setFocusLevel(50)}>
                <Text style={styles.focusResetText}>Auto-Focus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Stain Dropper */}
        <View style={styles.stainRow}>
          <Text style={styles.controlHeading}>Stain Dropper:</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[
              { id: 'NONE', label: 'Unstained', color: '#64748B' },
              { id: 'IODINE', label: 'Iodine (Yellow/Amber)', color: '#D97706' },
              { id: 'METHYLENE_BLUE', label: 'Methylene Blue', color: '#0284C7' },
            ].map((st) => (
              <TouchableOpacity
                key={st.id}
                style={[styles.stainChip, stain === st.id && { borderColor: st.color, backgroundColor: `${st.color}15` }]}
                onPress={() => !isTeacherLocked && setStain(st.id as any)}
              >
                <View style={[styles.stainDot, { backgroundColor: st.color }]} />
                <Text style={styles.stainChipText}>{st.label.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Visible Structures Checklist */}
        <View style={styles.structuresBox}>
          <Text style={styles.structuresTitle}>Identified Microscopic Structures:</Text>
          <View style={styles.structuresTagsRow}>
            {result.visibleStructures.map((struct, idx) => (
              <View key={idx} style={styles.structureTag}>
                <Ionicons name="checkmark-circle" size={12} color="#059669" />
                <Text style={styles.structureTagText}>{struct}</Text>
              </View>
            ))}
          </View>
        </View>

        {onRecordObservation && (
          <TouchableOpacity
            style={styles.recordButton}
            onPress={() =>
              onRecordObservation({
                specimen,
                magnification: result.totalMagnification,
                structures: result.visibleStructures,
              })
            }
          >
            <Ionicons name="save-outline" size={15} color="#059669" />
            <Text style={styles.recordButtonText}>Record Microscope Observation</Text>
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
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  canvasArea: {
    backgroundColor: '#0F172A',
    padding: 16,
    alignItems: 'center',
  },
  eyepieceOuterRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 6,
    borderColor: '#334155',
    backgroundColor: '#020617',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  eyepieceInnerField: {
    width: 204,
    height: 204,
    borderRadius: 102,
    backgroundColor: '#FEF9C3',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  blurredField: {
    opacity: 0.45,
  },
  specimenGrid: {
    width: 170,
    height: 170,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantCellBox: {
    width: 76,
    height: 48,
    borderWidth: 2,
    borderColor: '#65A30D',
    backgroundColor: 'rgba(236, 253, 245, 0.8)',
    borderRadius: 4,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantCellIodine: {
    backgroundColor: 'rgba(254, 240, 138, 0.85)',
    borderColor: '#B45309',
  },
  cellBlue: {
    backgroundColor: 'rgba(224, 242, 254, 0.85)',
    borderColor: '#0284C7',
  },
  nucleusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#78350F',
    position: 'absolute',
    top: 10,
    left: 14,
  },
  nucleusFaint: {
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  vacuoleArea: {
    width: 40,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(0,0,0,0.2)',
  },
  cheekCellsContainer: {
    width: 170,
    height: 170,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  animalCellOval: {
    width: 65,
    height: 50,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: 'rgba(241, 245, 249, 0.8)',
    margin: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stomaContainer: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stomaGuardPair: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guardLeft: {
    width: 32,
    height: 70,
    borderRadius: 20,
    backgroundColor: '#84CC16',
    borderWidth: 2,
    borderColor: '#4D7C0F',
  },
  stomaPore: {
    width: 14,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#0F172A',
  },
  guardRight: {
    width: 32,
    height: 70,
    borderRadius: 20,
    backgroundColor: '#84CC16',
    borderWidth: 2,
    borderColor: '#4D7C0F',
  },
  amoebaContainer: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  amoebaBlob: {
    width: 110,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(224, 242, 254, 0.85)',
    borderWidth: 2,
    borderColor: '#38BDF8',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contractileVacuole: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#0284C7',
    position: 'absolute',
    bottom: 12,
    right: 20,
  },
  reticleHorizontal: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  reticleVertical: {
    position: 'absolute',
    height: '100%',
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  scaleText: {
    position: 'absolute',
    bottom: 8,
    fontSize: 9,
    color: '#64748B',
    fontWeight: '700',
  },
  focusGaugeRow: {
    width: '100%',
    marginTop: 10,
    gap: 4,
  },
  focusLabel: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '700',
  },
  focusTrack: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    position: 'relative',
  },
  focusThumb: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'absolute',
    top: -3,
    marginLeft: -6,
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
  specimenPillsRow: {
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
    backgroundColor: '#059669',
    borderColor: '#059669',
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
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  magButton: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  magButtonActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  magButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  magButtonTextActive: {
    color: '#FFFFFF',
  },
  focusStepButton: {
    width: 34,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  focusStepText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  focusReset: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  focusResetText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  stainRow: {
    marginTop: 2,
  },
  stainChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stainDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stainChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  structuresBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  structuresTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  structuresTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  structureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  structureTagText: {
    fontSize: 11,
    color: '#065F46',
    fontWeight: '600',
  },
  recordButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginTop: 2,
  },
  recordButtonText: {
    color: '#065F46',
    fontWeight: '700',
    fontSize: 12,
  },
});

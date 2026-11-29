import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computeMarketEquilibrium } from '../../services/labs/simulationEngines';

interface InteractiveMarketWorkbenchProps {
  demandShift: number; // -50 to +50
  onDemandShiftChange: (d: number) => void;
  supplyShift: number; // -50 to +50
  onSupplyShiftChange: (s: number) => void;
  priceCeilingEnabled: boolean;
  onPriceCeilingToggle: (enabled: boolean) => void;
  priceCeilingValue: number;
  onPriceCeilingValueChange: (val: number) => void;
  onRecordObservation?: (data: {
    eqPriceEtb: number;
    eqQuantity: number;
    actualPriceEtb: number;
    outcome: string;
    shortageUnits: number;
  }) => void;
  isTeacherLocked?: boolean;
}

export const InteractiveMarketWorkbench: React.FC<InteractiveMarketWorkbenchProps> = ({
  demandShift,
  onDemandShiftChange,
  supplyShift,
  onSupplyShiftChange,
  priceCeilingEnabled,
  onPriceCeilingToggle,
  priceCeilingValue,
  onPriceCeilingValueChange,
  onRecordObservation,
  isTeacherLocked = false,
}) => {
  const [activeScenario, setActiveScenario] = useState<'normal' | 'harvest' | 'drought' | 'festival'>('normal');

  const market = computeMarketEquilibrium({
    demandShift,
    supplyShift,
    priceCeilingEnabled,
    priceCeilingValue,
  });

  const isShortage = market.marketOutcome.includes('Shortage');
  const isSurplus = market.marketOutcome.includes('Surplus');

  const handleApplyScenario = (scenario: 'normal' | 'harvest' | 'drought' | 'festival') => {
    if (isTeacherLocked) return;
    setActiveScenario(scenario);

    switch (scenario) {
      case 'harvest':
        onSupplyShiftChange(30);
        onDemandShiftChange(0);
        break;
      case 'drought':
        onSupplyShiftChange(-30);
        onDemandShiftChange(0);
        break;
      case 'festival':
        onDemandShiftChange(40);
        onSupplyShiftChange(0);
        break;
      case 'normal':
      default:
        onDemandShiftChange(0);
        onSupplyShiftChange(0);
        onPriceCeilingToggle(false);
        break;
    }
  };

  const handleLogData = () => {
    if (onRecordObservation) {
      onRecordObservation({
        eqPriceEtb: market.equilibriumPriceEtb,
        eqQuantity: market.equilibriumQuantityUnits,
        actualPriceEtb: market.actualMarketPriceEtb,
        outcome: market.marketOutcome,
        shortageUnits: market.shortageOrSurplusUnits,
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Workbench Header */}
      <View style={styles.workbenchHeader}>
        <View style={styles.headerTitleRow}>
          <Ionicons name="storefront" size={20} color="#10B981" />
          <Text style={styles.headerTitle}>Interactive Agricultural Market Workbench</Text>
        </View>
        <Text style={styles.headerSubtitle}>
          Grade 9/11 Economics • Teff & Grain Price Determination Simulation
        </Text>
      </View>

      {/* Visual Market Stall Canvas */}
      <View style={styles.marketCanvas}>
        {/* Market Stall Awning */}
        <View style={styles.awningRow}>
          {['#10B981', '#ffffff', '#10B981', '#ffffff', '#10B981', '#ffffff', '#10B981'].map((c, i) => (
            <View key={i} style={[styles.awningStripe, { backgroundColor: c }]} />
          ))}
        </View>

        <View style={styles.stallBody}>
          <Text style={styles.stallSign}>🌾 ADDIS MERKATO GRAIN STALL</Text>

          {/* Visual Goods & Pricing display */}
          <View style={styles.stallCounter}>
            <View style={styles.produceRow}>
              <View style={styles.produceItem}>
                <Text style={styles.produceEmoji}>🌾</Text>
                <Text style={styles.produceText}>Teff Sack</Text>
                <Text style={styles.produceQty}>Qty: {market.equilibriumQuantityUnits} quintals</Text>
              </View>

              <View style={styles.stallDivider} />

              <View style={styles.priceTagBoard}>
                <Text style={styles.priceTagTitle}>
                  {priceCeilingEnabled ? 'OFFICIAL CEILING' : 'MARKET PRICE'}
                </Text>
                <Text style={[styles.priceTagValue, priceCeilingEnabled && styles.priceTagCeiling]}>
                  {market.actualMarketPriceEtb} ETB
                </Text>
                {priceCeilingEnabled && (
                  <Text style={styles.ceilingNote}>Eq: {market.equilibriumPriceEtb} ETB</Text>
                )}
              </View>
            </View>

            {/* Visual Queue / Shortage / Surplus Indicator */}
            {isShortage && (
              <View style={styles.alertShortageBanner}>
                <Ionicons name="warning" size={16} color="#EF4444" />
                <Text style={styles.alertShortageText}>
                  SHORTAGE OF {market.shortageOrSurplusUnits} UNITS! Long waiting queues form.
                </Text>
              </View>
            )}

            {isSurplus && (
              <View style={styles.alertSurplusBanner}>
                <Ionicons name="cube-outline" size={16} color="#3B82F6" />
                <Text style={styles.alertSurplusText}>
                  EXCESS SURPLUS OF {market.shortageOrSurplusUnits} UNITS! Unsold grain in storage.
                </Text>
              </View>
            )}

            {!isShortage && !isSurplus && (
              <View style={styles.alertEquilibriumBanner}>
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                <Text style={styles.alertEquilibriumText}>
                  Market Clears! Every willing buyer buys, every farmer sells.
                </Text>
              </View>
            )}

            {/* Visual Buyer Crowd Representation */}
            <View style={styles.buyerCrowdContainer}>
              <Text style={styles.crowdLabel}>Market Demand & Queuing Line:</Text>
              <View style={styles.crowdAvatarsRow}>
                {Array.from({ length: Math.min(10, Math.max(3, Math.round(5 + demandShift / 10))) }).map((_, idx) => (
                  <Text key={idx} style={styles.avatarEmoji}>
                    {idx < 4 ? '🧑‍🌾' : idx < 7 ? '👩‍💼' : '👨‍👧'}
                  </Text>
                ))}
                {isShortage && (
                  <View style={styles.frustratedQueue}>
                    <Text style={styles.frustratedText}>⚠️ Queuing line extended</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Live Market Meter Stats */}
        <View style={styles.marketMeterBar}>
          <View style={styles.meterBlock}>
            <Text style={styles.meterLabel}>Equilibrium Price</Text>
            <Text style={styles.meterValue}>{market.equilibriumPriceEtb} ETB</Text>
          </View>
          <View style={styles.meterDivider} />
          <View style={styles.meterBlock}>
            <Text style={styles.meterLabel}>Traded Quantity</Text>
            <Text style={styles.meterValue}>{market.equilibriumQuantityUnits} Qtl</Text>
          </View>
          <View style={styles.meterDivider} />
          <View style={styles.meterBlock}>
            <Text style={styles.meterLabel}>Consumer Surplus</Text>
            <Text style={styles.meterValue}>{market.consumerSurplusIndex}</Text>
          </View>
        </View>
      </View>

      {/* Realistic Curriculum Scenarios */}
      <View style={styles.controlsSection}>
        <Text style={styles.controlsSectionTitle}>National Economic Shocks (Ethiopian Context)</Text>
        <View style={styles.scenarioChipsRow}>
          <TouchableOpacity
            style={[styles.scenarioChip, activeScenario === 'normal' && styles.scenarioChipActive]}
            onPress={() => handleApplyScenario('normal')}
            disabled={isTeacherLocked}
          >
            <Text style={[styles.scenarioChipText, activeScenario === 'normal' && styles.scenarioChipTextActive]}>
              ⚖️ Baseline Normal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.scenarioChip, activeScenario === 'harvest' && styles.scenarioChipActive]}
            onPress={() => handleApplyScenario('harvest')}
            disabled={isTeacherLocked}
          >
            <Text style={[styles.scenarioChipText, activeScenario === 'harvest' && styles.scenarioChipTextActive]}>
              🌧️ Good Harvest (+30%)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.scenarioChip, activeScenario === 'drought' && styles.scenarioChipActive]}
            onPress={() => handleApplyScenario('drought')}
            disabled={isTeacherLocked}
          >
            <Text style={[styles.scenarioChipText, activeScenario === 'drought' && styles.scenarioChipTextActive]}>
              ☀️ Drought (-30%)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.scenarioChip, activeScenario === 'festival' && styles.scenarioChipActive]}
            onPress={() => handleApplyScenario('festival')}
            disabled={isTeacherLocked}
          >
            <Text style={[styles.scenarioChipText, activeScenario === 'festival' && styles.scenarioChipTextActive]}>
              🎉 Holiday Demand (+40%)
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Manual Fine-Tuning Sliders & Government Controls */}
      <View style={styles.controlsSection}>
        <Text style={styles.controlsSectionTitle}>Market Variable Adjustments</Text>

        {/* Demand Shift */}
        <View style={styles.sliderControlRow}>
          <View style={styles.sliderLabelRow}>
            <Text style={styles.sliderLabel}>Consumer Demand Shift:</Text>
            <Text style={styles.sliderValText}>{demandShift > 0 ? `+${demandShift}%` : `${demandShift}%`}</Text>
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => onDemandShiftChange(Math.max(-50, demandShift - 10))}
              disabled={isTeacherLocked}
            >
              <Text style={styles.adjustBtnText}>− 10%</Text>
            </TouchableOpacity>
            <View style={styles.barVisual}>
              <View
                style={[
                  styles.barFillDemand,
                  { width: `${Math.min(100, Math.max(0, 50 + demandShift))}%` },
                ]}
              />
            </View>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => onDemandShiftChange(Math.min(50, demandShift + 10))}
              disabled={isTeacherLocked}
            >
              <Text style={styles.adjustBtnText}>+ 10%</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Supply Shift */}
        <View style={styles.sliderControlRow}>
          <View style={styles.sliderLabelRow}>
            <Text style={styles.sliderLabel}>Agricultural Harvest Supply:</Text>
            <Text style={styles.sliderValText}>{supplyShift > 0 ? `+${supplyShift}%` : `${supplyShift}%`}</Text>
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => onSupplyShiftChange(Math.max(-50, supplyShift - 10))}
              disabled={isTeacherLocked}
            >
              <Text style={styles.adjustBtnText}>− 10%</Text>
            </TouchableOpacity>
            <View style={styles.barVisual}>
              <View
                style={[
                  styles.barFillSupply,
                  { width: `${Math.min(100, Math.max(0, 50 + supplyShift))}%` },
                ]}
              />
            </View>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => onSupplyShiftChange(Math.min(50, supplyShift + 10))}
              disabled={isTeacherLocked}
            >
              <Text style={styles.adjustBtnText}>+ 10%</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Government Price Ceiling Policy */}
        <View style={styles.ceilingPolicyCard}>
          <View style={styles.ceilingTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.ceilingPolicyTitle}>Government Price Ceiling Policy</Text>
              <Text style={styles.ceilingPolicyDesc}>
                Set a legal maximum price to protect urban consumers from high prices.
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.toggleBtn, priceCeilingEnabled && styles.toggleBtnActive]}
              onPress={() => onPriceCeilingToggle(!priceCeilingEnabled)}
              disabled={isTeacherLocked}
            >
              <Text style={[styles.toggleBtnText, priceCeilingEnabled && styles.toggleBtnTextActive]}>
                {priceCeilingEnabled ? 'POLICY ON' : 'POLICY OFF'}
              </Text>
            </TouchableOpacity>
          </View>

          {priceCeilingEnabled && (
            <View style={styles.ceilingControlBox}>
              <View style={styles.ceilingValueRow}>
                <Text style={styles.ceilingLabel}>Legal Max Price Limit:</Text>
                <Text style={styles.ceilingHighlightText}>{priceCeilingValue} ETB</Text>
              </View>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => onPriceCeilingValueChange(Math.max(5, priceCeilingValue - 2))}
                  disabled={isTeacherLocked}
                >
                  <Text style={styles.stepBtnText}>− 2 ETB</Text>
                </TouchableOpacity>
                <Text style={styles.stepMidText}>
                  {priceCeilingValue < market.equilibriumPriceEtb
                    ? '⚠️ BINDING CEILING (Shortage)'
                    : 'Non-binding (Above eq)'}
                </Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => onPriceCeilingValueChange(Math.min(35, priceCeilingValue + 2))}
                  disabled={isTeacherLocked}
                >
                  <Text style={styles.stepBtnText}>+ 2 ETB</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Record Observation Button */}
        {onRecordObservation && (
          <TouchableOpacity
            style={styles.recordObservationBtn}
            onPress={handleLogData}
            disabled={isTeacherLocked}
          >
            <Ionicons name="clipboard-outline" size={18} color="#ffffff" />
            <Text style={styles.recordObservationBtnText}>Record Market Data to Lab Report</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  workbenchHeader: {
    marginBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  marketCanvas: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
    marginBottom: 14,
  },
  awningRow: {
    flexDirection: 'row',
    height: 14,
  },
  awningStripe: {
    flex: 1,
  },
  stallBody: {
    padding: 14,
  },
  stallSign: {
    fontSize: 11,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 1.2,
    textAlign: 'center',
    marginBottom: 10,
  },
  stallCounter: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  produceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 12,
  },
  produceItem: {
    alignItems: 'center',
  },
  produceEmoji: {
    fontSize: 32,
  },
  produceText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
    marginTop: 2,
  },
  produceQty: {
    fontSize: 11,
    color: '#94A3B8',
  },
  stallDivider: {
    width: 1,
    height: 48,
    backgroundColor: '#334155',
  },
  priceTagBoard: {
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#475569',
  },
  priceTagTitle: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  priceTagValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#10B981',
    marginTop: 2,
  },
  priceTagCeiling: {
    color: '#F59E0B',
  },
  ceilingNote: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  alertShortageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    marginBottom: 8,
  },
  alertShortageText: {
    fontSize: 11,
    color: '#FCA5A5',
    fontWeight: '600',
    flex: 1,
  },
  alertSurplusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.4)',
    marginBottom: 8,
  },
  alertSurplusText: {
    fontSize: 11,
    color: '#93C5FD',
    fontWeight: '600',
    flex: 1,
  },
  alertEquilibriumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    marginBottom: 8,
  },
  alertEquilibriumText: {
    fontSize: 11,
    color: '#6EE7B7',
    fontWeight: '600',
    flex: 1,
  },
  buyerCrowdContainer: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  crowdLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 4,
  },
  crowdAvatarsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  avatarEmoji: {
    fontSize: 18,
  },
  frustratedQueue: {
    marginLeft: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  frustratedText: {
    fontSize: 10,
    color: '#F87171',
    fontWeight: '600',
  },
  marketMeterBar: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  meterBlock: {
    flex: 1,
    alignItems: 'center',
  },
  meterLabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginBottom: 2,
  },
  meterValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  meterDivider: {
    width: 1,
    backgroundColor: '#334155',
  },
  controlsSection: {
    marginTop: 12,
  },
  controlsSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  scenarioChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  scenarioChip: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  scenarioChipActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  scenarioChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
  },
  scenarioChipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  sliderControlRow: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sliderLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  sliderValText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#10B981',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adjustBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  adjustBtnText: {
    fontSize: 11,
    color: '#F8FAFC',
    fontWeight: '700',
  },
  barVisual: {
    flex: 1,
    height: 8,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFillDemand: {
    height: '100%',
    backgroundColor: '#3B82F6',
  },
  barFillSupply: {
    height: '100%',
    backgroundColor: '#10B981',
  },
  ceilingPolicyCard: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 10,
  },
  ceilingTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  ceilingPolicyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  ceilingPolicyDesc: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  toggleBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#F59E0B',
  },
  toggleBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
  },
  toggleBtnTextActive: {
    color: '#0F172A',
  },
  ceilingControlBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  ceilingValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ceilingLabel: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  ceilingHighlightText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F59E0B',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  stepBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  stepMidText: {
    fontSize: 10,
    color: '#F59E0B',
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  recordObservationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  recordObservationBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
});

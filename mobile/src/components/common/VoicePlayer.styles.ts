import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  compactBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(37, 99, 235, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.15)',
  },
  compactBtnActive: {
    backgroundColor: '#EF4444',
    borderColor: '#DC2626',
  },
  rateBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
  },
  rateText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  fullContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
  },
  fullContainerActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  fullLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  playIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconBtnActive: {
    backgroundColor: '#EF4444',
  },
  fullLabelCol: {
    flex: 1,
  },
  fullTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  fullSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  fullRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  ratePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
});

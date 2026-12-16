import {
  assignSupersetLabels,
  normalizeSupersetGroups,
  toggleSupersetWithNext,
} from '@/domain/supersets';

describe('supersets domain helpers', () => {
  it('assigns A1/A2 and B1/B2 labels only when a group has >= 2 exercises', () => {
    const labels = assignSupersetLabels([
      { superset_group: 'X' },
      { superset_group: 'X' },
      { superset_group: 'SOLO' },
      { superset_group: null },
      { superset_group: 'Y' },
      { superset_group: 'Y' },
    ]);

    expect(labels).toEqual(['A1', 'A2', null, null, 'B1', 'B2']);
  });

  it('links and unlinks adjacent exercises into supersets and tri-sets cleanly', () => {
    const initial = [
      { id: '1', superset_group: null },
      { id: '2', superset_group: null },
      { id: '3', superset_group: null },
    ];

    // Pair 1 & 2 -> A1, A2
    const step1 = toggleSupersetWithNext(initial, 0);
    expect(assignSupersetLabels(step1)).toEqual(['A1', 'A2', null]);

    // Extend to tri-set (pair 2 & 3) -> A1, A2, A3
    const step2 = toggleSupersetWithNext(step1, 1);
    expect(assignSupersetLabels(step2)).toEqual(['A1', 'A2', 'A3']);

    // Unlink 3 -> A1, A2, null
    const step3 = toggleSupersetWithNext(step2, 1);
    expect(assignSupersetLabels(step3)).toEqual(['A1', 'A2', null]);

    // Unlink 1 & 2 -> all null
    const step4 = toggleSupersetWithNext(step3, 0);
    expect(assignSupersetLabels(step4)).toEqual([null, null, null]);
  });

  it('clears orphaned singletons on normalizeSupersetGroups', () => {
    const normalized = normalizeSupersetGroups([
      { superset_group: 'B' },
      { superset_group: 'C' },
      { superset_group: 'C' },
    ]);

    expect(normalized.map((x) => x.superset_group)).toEqual([null, 'A', 'A']);
  });
});

import { describe, expect, test } from 'bun:test';
import { scoreCommand } from '@/components/layout/commandScore';

describe('command palette ranking', () => {
  test('an empty query matches everything equally', () => {
    expect(scoreCommand('  ', 'Quota Management')).toBe(0);
  });

  test('a direct substring beats a scattered subsequence', () => {
    const direct = scoreCommand('quo', 'Quota Management') ?? -1;
    const scattered = scoreCommand('qm', 'Quota Management') ?? -1;
    expect(direct).toBeGreaterThan(scattered);
  });

  test('word-start letters score higher than mid-word letters', () => {
    const initials = scoreCommand('am', 'Auth Files Management') ?? -1;
    const midWord = scoreCommand('ui', 'Routing') ?? -1;
    expect(initials).toBeGreaterThan(midWord);
  });

  test('letters out of order do not match', () => {
    expect(scoreCommand('zq', 'Quota Management')).toBeNull();
  });

  test('matching ignores case', () => {
    expect(scoreCommand('LOGS', 'Logs Viewer')).not.toBeNull();
  });
});

import { useThemeColors, useThemeSpacing } from '../../theme/Colors';

describe('Theme System', () => {
  it('provides theme colors', () => {
    const colors = useThemeColors();
    expect(colors).toHaveProperty('primary');
    expect(colors).toHaveProperty('background');
    expect(colors).toHaveProperty('text');
  });

  it('provides theme spacing', () => {
    const spacing = useThemeSpacing();
    expect(spacing).toHaveProperty('xs');
    expect(spacing).toHaveProperty('sm');
    expect(spacing).toHaveProperty('md');
    expect(spacing).toHaveProperty('lg');
    expect(spacing).toHaveProperty('xl');
  });
});

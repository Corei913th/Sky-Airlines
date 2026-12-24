import { useRegisterActions } from 'kbar';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { useThemeConfig } from '@/components/themes/active-theme';
import { THEMES } from '@/components/themes/theme.config';

const useThemeSwitching = () => {
  const { theme, setTheme } = useTheme();
  const { activeTheme, setActiveTheme } = useThemeConfig();
  const t = useTranslations('shell');

  const toggleDarkLight = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const cycleTheme = () => {
    const currentIndex = THEMES.findIndex((t) => t.value === activeTheme);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    setActiveTheme(THEMES[nextIndex].value);
  };

  const themeActions = [
    {
      id: 'cycleTheme',
      name: t('nextTheme'),
      shortcut: ['t', 't'],
      section: t('theme'),
      perform: cycleTheme,
    },
    {
      id: 'toggleDarkLight',
      name: t('toggleDark'),
      shortcut: ['d', 'd'],
      section: t('theme'),
      perform: toggleDarkLight,
    },
    {
      id: 'setLightTheme',
      name: t('light'),
      section: t('theme'),
      perform: () => setTheme('light'),
    },
    {
      id: 'setDarkTheme',
      name: t('dark'),
      section: t('theme'),
      perform: () => setTheme('dark'),
    },
  ];

  useRegisterActions(themeActions, [theme, activeTheme, t]);
};

export default useThemeSwitching;

import { useRegisterActions } from 'kbar';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { ThemeMode } from '@/components/themes/theme-mode';

const useThemeSwitching = () => {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('shell');

  const toggleDarkLight = () => {
    setTheme(theme === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT);
  };

  const themeActions = [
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
      perform: () => setTheme(ThemeMode.LIGHT),
    },
    {
      id: 'setDarkTheme',
      name: t('dark'),
      section: t('theme'),
      perform: () => setTheme(ThemeMode.DARK),
    },
  ];

  useRegisterActions(themeActions, [theme, t]);
};

export default useThemeSwitching;

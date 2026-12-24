import { useRegisterActions } from 'kbar';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';

const useThemeSwitching = () => {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('shell');

  const toggleDarkLight = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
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
      perform: () => setTheme('light'),
    },
    {
      id: 'setDarkTheme',
      name: t('dark'),
      section: t('theme'),
      perform: () => setTheme('dark'),
    },
  ];

  useRegisterActions(themeActions, [theme, t]);
};

export default useThemeSwitching;

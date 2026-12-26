import { fireEvent, render, screen, within } from '@testing-library/react';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import HelpDialog from '../HelpDialog';
import { userGuideUrl } from '../../utils/userGuide';
import de from '../../i18n/locales/de/translation.json';
import en from '../../i18n/locales/en/translation.json';

const i18n = i18next.createInstance();

// The global test setup replaces `document.createElement('a')` with a plain
// mock object (for the export download tests). The dialog renders a real link,
// so these tests need the real implementation.
const mockedCreateElement = document.createElement;

afterAll(() => {
  document.createElement = mockedCreateElement;
});

beforeAll(async () => {
  document.createElement = Document.prototype.createElement;
  await i18n.use(initReactI18next).init({
    lng: 'de',
    fallbackLng: 'en',
    resources: { de: { translation: de }, en: { translation: en } },
    interpolation: { escapeValue: false },
  });
});

const renderDialog = (onClose = () => {}) =>
  render(
    <I18nextProvider i18n={i18n}>
      <HelpDialog open onClose={onClose} />
    </I18nextProvider>,
  );

/** All key paths of a translation subtree, with array lengths. */
const shape = (value: unknown, path = ''): string[] => {
  if (Array.isArray(value)) return [`${path}[${value.length}]`];
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => shape(child, path ? `${path}.${key}` : key));
  }
  return [path];
};

describe('HelpDialog', () => {
  it('is a labelled dialog with every help topic and its items', async () => {
    await i18n.changeLanguage('de');
    renderDialog();

    const dialog = screen.getByRole('dialog', { name: de.help.title });
    expect(dialog).toHaveAccessibleDescription(de.help.intro);

    for (const section of Object.values(de.help.sections)) {
      const region = within(dialog).getByRole('region', { name: section.title });
      expect(within(region).getByRole('heading', { name: section.title, level: 3 })).toBeInTheDocument();
      const items = within(region).getAllByRole('listitem').map((item) => item.textContent);
      expect(items).toEqual(section.items);
    }
  });

  it('shows the English texts when the language is English', async () => {
    await i18n.changeLanguage('en');
    renderDialog();

    expect(screen.getByRole('dialog', { name: en.help.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: en.help.sections.autoRefresh.title })).toBeInTheDocument();
  });

  it.each(['de', 'en'])('links to the user guide in the current language (%s)', async (language) => {
    await i18n.changeLanguage(language);
    renderDialog();

    const link = screen.getByRole('link', { name: new RegExp((language === 'de' ? de : en).help.guideLink) });
    expect(link).toHaveAttribute('href', expect.stringContaining(`/docs/user-guide/${language}/README.md`));
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('closes with the close button and with Escape', async () => {
    await i18n.changeLanguage('de');
    const onClose = vi.fn();
    renderDialog(onClose);

    fireEvent.click(screen.getByRole('button', { name: de.close }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('renders nothing when closed', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <HelpDialog open={false} onClose={() => {}} />
      </I18nextProvider>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('help translations', () => {
  it('have the same topics and number of items in German and English', () => {
    expect(shape(de.help)).toEqual(shape(en.help));
  });
});

describe('userGuideUrl', () => {
  it('falls back to the English guide for other languages', () => {
    expect(userGuideUrl('fr')).toContain('/docs/user-guide/en/README.md');
    expect(userGuideUrl('de')).toContain('/docs/user-guide/de/README.md');
  });

  it('uses the base language of a region variant', () => {
    expect(userGuideUrl('de-DE')).toContain('/docs/user-guide/de/README.md');
    expect(userGuideUrl('en-GB')).toContain('/docs/user-guide/en/README.md');
  });
});

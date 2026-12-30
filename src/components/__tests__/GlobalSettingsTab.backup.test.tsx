import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n/i18n';
import type { AppConfig } from '../../models';
import { useConfigStore } from '../../store/configStore';
import { createConfigExport } from '../../utils/configExportUtils';
import GlobalSettingsTab from '../GlobalSettingsTab';

const original: AppConfig = {
  stops: [{
    id: 'old', name: 'Hauptbahnhof', city: 'muc', stopId: 'de:09162:1',
    walkingTimeMinutes: 5, visible: false, position: 0,
  }],
  darkMode: true, refreshIntervalSeconds: 240, maxDeparturesShown: 7, language: 'en',
};

const incoming = createConfigExport({
  stops: [{ ...original.stops[0], id: 'new', name: 'Marienplatz', stopId: 'de:09162:2' }],
  darkMode: false, refreshIntervalSeconds: 120, maxDeparturesShown: 10, language: 'de',
});

const store = useConfigStore.getState;

afterEach(() => {
  vi.restoreAllMocks();
  useConfigStore.setState(useConfigStore.getInitialState(), true);
  useConfigStore.persist.clearStorage();
});

describe('Import backup', () => {
  it('restores the previous stops and settings after a reload, only on confirmation', async () => {
    useConfigStore.setState(original);
    const result = await store().importConfig(incoming, { overwriteExisting: true });
    expect(result.success).toBe(true);
    expect(store().exportConfig().config).toEqual(incoming.config);

    const key = 'departure-monitor-config';
    const saved = localStorage.getItem(key)!;
    useConfigStore.setState(useConfigStore.getInitialState(), true);
    localStorage.setItem(key, saved);
    await useConfigStore.persist.rehydrate();

    await i18n.changeLanguage('en');
    render(<GlobalSettingsTab
      {...incoming.config}
      onRefreshIntervalChange={vi.fn()}
      onToggleDarkMode={vi.fn()}
      onMaxDeparturesChange={vi.fn()}
    />);
    const restore = screen.getByRole('button', { name: 'Restore backup' });
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(restore);
    expect(store().exportConfig().config).toEqual(incoming.config);

    fireEvent.click(restore);
    expect(store().exportConfig().config).toEqual(original);
    expect(restore).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(key)!).state).toEqual(original);
  });

  it('does not overwrite a backup on a rejected import or when backup is disabled', async () => {
    useConfigStore.setState(original);
    const { backup } = await store().importConfig(incoming);
    expect(backup?.config).toEqual(original);
    const invalid = await store().importConfig({ ...incoming, schemaVersion: 'invalid' });
    expect(invalid.success).toBe(false);
    expect(store().lastImportBackup).toEqual(backup);
    await store().importConfig(incoming, { createBackup: false });
    expect(store().lastImportBackup).toEqual(backup);
  });

  it('restores the configuration immediately before the most recent import', async () => {
    useConfigStore.setState(original);
    await store().importConfig(incoming, { overwriteExisting: true });
    store().setRefreshIntervalSeconds(180);
    const beforeSecondImport = store().exportConfig().config;

    await store().importConfig(createConfigExport(original), { overwriteExisting: true });
    expect(store().lastImportBackup?.config).toEqual(beforeSecondImport);
    expect(store().restoreFromBackup(store().lastImportBackup!)).toBe(true);
    expect(store().exportConfig().config).toEqual(beforeSecondImport);
    expect(store().lastImportBackup).toBeUndefined();
  });

  it('keeps the current configuration if the browser cannot save the backup', async () => {
    useConfigStore.setState(original);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    const result = await store().importConfig(incoming, { overwriteExisting: true });
    expect(result.success).toBe(false);
    expect(store().exportConfig().config).toEqual(original);
    expect(store().lastImportBackup).toBeUndefined();
    expect(result.messages).toContain('import.validation.storage_unavailable');
  });

  it('keeps the backup available for another attempt if restoring it fails', async () => {
    useConfigStore.setState(original);
    const { backup } = await store().importConfig(incoming, { overwriteExisting: true });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    expect(store().restoreFromBackup(backup!)).toBe(false);
    expect(store().exportConfig().config).toEqual(incoming.config);
    expect(store().lastImportBackup).toEqual(backup);
    expect(store().restoreFromBackup(backup!)).toBe(true);
    expect(store().exportConfig().config).toEqual(original);
  });
});

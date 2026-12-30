/**
 * Import-Bestätigungsdialog-Komponente
 * Modal-Dialog mit Vorschau und Optionen für den Import-Prozess
 */

import React, { useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useConfigStore } from '../store/configStore';
import ImportPreviewComponent from './ImportPreviewComponent';
import ImportOptionsComponent from './ImportOptionsComponent';
import type { ConfigExport, ImportOptions, ImportResult } from '../types/configExport';
import { Tabs, Tab, Box } from '@mui/material';
import PreviewIcon from '@mui/icons-material/Visibility';
import SettingsIcon from '@mui/icons-material/Settings';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface ImportConfirmationDialogProps {
  /** Ob der Dialog geöffnet ist */
  isOpen: boolean;
  /** Callback zum Schließen des Dialogs */
  onClose: () => void;
  /** Zu importierende Konfiguration */
  config: ConfigExport | null;
  /** Callback wenn Import erfolgreich */
  onImportSuccess: (result: ImportResult) => void;
  /** Callback wenn Import fehlschlägt */
  onImportError: (error: string) => void;
  /** Zusätzliche CSS-Klassen */
  className?: string;
}

export const ImportConfirmationDialog: React.FC<ImportConfirmationDialogProps> = ({
  isOpen,
  onClose,
  config,
  onImportSuccess,
  onImportError,
  className = ''
}) => {
  const { t } = useTranslation();
  const { importConfig, validateConfig } = useConfigStore();
  
  // Dialog-Zustand
  const [isImporting, setIsImporting] = useState(false);
  const [currentStep, setCurrentStep] = useState<'preview' | 'options' | 'confirm'>('preview');
  const [importOptions, setImportOptions] = useState<ImportOptions>({
    overwriteExisting: false,
    importOnlyVisible: false,
    preserveStopPositions: true,
    importGlobalSettings: true,
    validateBeforeImport: true,
    createBackup: true
  });
  // Validierung, solange der Dialog mit einer Konfiguration geöffnet ist
  const validationResult = useMemo(
    () => (isOpen && config ? validateConfig(config) : null),
    [isOpen, config, validateConfig]
  );
  // Bei einer neuen, ungültigen Validierung zurück zur Vorschau. Während des
  // Renderns (nicht in einem Effect), damit kein Zwischenzustand sichtbar wird.
  const [handledValidation, setHandledValidation] = useState(validationResult);
  if (handledValidation !== validationResult) {
    setHandledValidation(validationResult);
    if (validationResult && !validationResult.isValid) {
      setCurrentStep('preview');
    }
  }

  // Dialog schließen und Zustand zurücksetzen
  const handleClose = useCallback(() => {
    if (isImporting) return;
    
    setCurrentStep('preview');
    onClose();
  }, [isImporting, onClose]);

  const handleImport = useCallback(async () => {
    if (!config || isImporting) return;
    
    setIsImporting(true);
    try {
      const result = await importConfig(config, importOptions);
      if (result.success) {
        onImportSuccess(result);
      } else {
        const error = result.validation.errors[0]?.message;
        onImportError(result.messages.map(message => t(message, { error })).join('\n'));
      }
      handleClose();
    } catch (error) {
      onImportError(error instanceof Error ? error.message : 'Unbekannter Import-Fehler');
    } finally {
      setIsImporting(false);
    }
  }, [config, importOptions, isImporting, importConfig, onImportSuccess, onImportError, handleClose, t]);

  // Schritt-Navigation
  const goToStep = useCallback((step: typeof currentStep) => {
    if (isImporting) return;
    setCurrentStep(step);
  }, [isImporting]);

  // Tab-Index zu Step Mapping
  const stepToTabIndex = useCallback((step: typeof currentStep): number => {
    switch (step) {
      case 'preview': return 0;
      case 'options': return 1;
      case 'confirm': return 2;
      default: return 0;
    }
  }, []);

  const tabIndexToStep = useCallback((index: number): typeof currentStep => {
    switch (index) {
      case 0: return 'preview';
      case 1: return 'options';
      case 2: return 'confirm';
      default: return 'preview';
    }
  }, []);

  const handleTabChange = useCallback((_event: React.SyntheticEvent, newValue: number) => {
    if (isImporting) return;
    const newStep = tabIndexToStep(newValue);
    setCurrentStep(newStep);
  }, [isImporting, tabIndexToStep]);

  const canProceed = useCallback(() => {
    if (!config || !validationResult) return false;
    
    if (validationResult.errors.some(e => e.severity === 'critical')) {
      return false;
    }
    
    return validationResult.isValid;
  }, [config, validationResult]);

  // Keyboard-Handler
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Escape' && !isImporting) {
      handleClose();
    }
  }, [isImporting, handleClose]);

  // Backdrop-Click-Handler
  const handleBackdropClick = useCallback((event: React.MouseEvent) => {
    if (event.target === event.currentTarget && !isImporting) {
      handleClose();
    }
  }, [isImporting, handleClose]);

  if (!isOpen || !config) {
    return null;
  }

  return (
    <div 
      className={`import-dialog-overlay ${className}`}
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-busy={isImporting}
      aria-labelledby="import-dialog-title"
    >
      <div className="import-dialog">
        {/* Header */}
        <div className="import-dialog__header">
          <h2 id="import-dialog-title" className="import-dialog__title">
            {t('import.dialog.title')}
          </h2>
        </div>

        {!isImporting && (
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={stepToTabIndex(currentStep)}
              onChange={handleTabChange}
              aria-label={t('import.dialog.title')}
              variant="fullWidth"
              centered
            >
              <Tab
                icon={<PreviewIcon />}
                iconPosition="start"
                label={t('import.dialog.step_preview')}
                id="import-tab-0"
                aria-controls="import-tabpanel-0"
              />
              <Tab
                icon={<SettingsIcon />}
                iconPosition="start"
                label={t('import.dialog.step_options')}
                id="import-tab-1"
                aria-controls="import-tabpanel-1"
              />
              <Tab
                icon={<CheckCircleIcon />}
                iconPosition="start"
                label={t('import.dialog.step_confirm')}
                id="import-tab-2"
                aria-controls="import-tabpanel-2"
              />
            </Tabs>
          </Box>
        )}

        {/* Inhalt */}
        <div className="import-dialog__content">
          {/* Validierungsfehler */}
          {validationResult && !validationResult.isValid && (
            <div className="import-dialog__validation-errors">
              <h3 className="import-dialog__validation-title">
                {t('import.dialog.validation_errors')}
              </h3>
              <ul className="import-dialog__validation-list">
                {validationResult.errors.map((error, index) => (
                  <li key={index} className={`import-dialog__validation-error import-dialog__validation-error--${error.severity}`}>
                    <strong>{error.code}:</strong> {error.message}
                    {error.field && <span className="import-dialog__validation-field"> ({error.field})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Validierungswarnungen */}
          {validationResult && validationResult.warnings.length > 0 && (
            <div className="import-dialog__validation-warnings">
              <h3 className="import-dialog__validation-title">
                {t('import.dialog.validation_warnings')}
              </h3>
              <ul className="import-dialog__validation-list">
                {validationResult.warnings.map((warning, index) => (
                  <li key={index} className="import-dialog__validation-warning">
                    <strong>{warning.code}:</strong> {warning.message}
                    {warning.field && <span className="import-dialog__validation-field"> ({warning.field})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Schritt-Inhalt */}
          {currentStep === 'preview' && (
            <ImportPreviewComponent config={config} />
          )}

          {currentStep === 'options' && (
            <ImportOptionsComponent
              options={importOptions}
              onOptionsChange={setImportOptions}
              showAdvanced={true}
            />
          )}

          {currentStep === 'confirm' && (
            <div className="import-dialog__confirm">
              <h3 className="import-dialog__confirm-title">
                {t('import.dialog.confirm_title')}
              </h3>
              <p className="import-dialog__confirm-message">
                {t('import.dialog.confirm_message')}
              </p>
              
              {/* Finale Zusammenfassung */}
              <div className="import-dialog__final-summary">
                <div className="import-dialog__summary-item">
                  <strong>{t('import.dialog.stops_to_import')}:</strong> {config.config.stops.length}
                </div>
                <div className="import-dialog__summary-item">
                  <strong>{t('import.dialog.merge_strategy')}:</strong> {
                    importOptions.overwriteExisting 
                      ? t('import.options.replace') 
                      : t('import.options.merge')
                  }
                </div>
                <div className="import-dialog__summary-item">
                  <strong>{t('import.dialog.backup_creation')}:</strong> {
                    importOptions.createBackup 
                      ? t('common.yes') 
                      : t('common.no')
                  }
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="import-dialog__footer">
          <div className="import-dialog__buttons">
            {/* Zurück-Button */}
            {currentStep !== 'preview' && (
              <button
                type="button"
                className="import-dialog__button import-dialog__button--secondary"
                onClick={() => goToStep(currentStep === 'confirm' ? 'options' : 'preview')}
                disabled={isImporting}
              >
                {t('common.back')}
              </button>
            )}

            {/* Abbrechen-Button */}
            <button
              type="button"
              className="import-dialog__button import-dialog__button--cancel"
              onClick={handleClose}
              disabled={isImporting}
            >
              {t('common.cancel')}
            </button>

            {/* Weiter/Import-Button */}
            {currentStep === 'preview' && (
              <button
                type="button"
                className="import-dialog__button import-dialog__button--primary"
                onClick={() => goToStep('options')}
                disabled={!canProceed()}
              >
                {t('common.next')}
              </button>
            )}

            {currentStep === 'options' && (
              <button
                type="button"
                className="import-dialog__button import-dialog__button--primary"
                onClick={() => goToStep('confirm')}
                disabled={!canProceed()}
              >
                {t('common.next')}
              </button>
            )}

            {currentStep === 'confirm' && (
              <button
                type="button"
                className="import-dialog__button import-dialog__button--primary"
                onClick={handleImport}
                disabled={!canProceed() || isImporting}
              >
                {isImporting ? (
                  <>
                    <span className="import-dialog__loading-spinner" />
                    {t('import.dialog.importing')}
                  </>
                ) : (
                  t('import.dialog.import')
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportConfirmationDialog;
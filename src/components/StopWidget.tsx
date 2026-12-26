import React, { useState, useCallback } from 'react';
import type { Departure, StopConfig } from '../models';
import StopConfigModal from './StopConfigModal';
import TruncatedText from './TruncatedText';
import DepartureMobileCard from './DepartureMobileCard';
import {
  IconButton,
  useTheme
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import SettingsIcon from '@mui/icons-material/Settings';
import RefreshIcon from '@mui/icons-material/Refresh';
import { getLineStyle } from '../utils/typeToStyles';
import { useIsMobile } from '../hooks/useMediaQuery';

interface StopWidgetProps {
  stopConfig: StopConfig;
  departures: Departure[];
  isLoading?: boolean;
  /** The stop's data provider currently blocks access (see ProviderUnavailableError). */
  providerUnavailable?: boolean;
  /** The data provider does not know the stop's ID (see StopNotFoundError). */
  stopNotFound?: boolean;
  onRefresh: () => void;
  onConfigure?: (updatedConfig: StopConfig) => void;
  maxDeparturesShown: number;
}

const StopWidget: React.FC<StopWidgetProps> = ({
  stopConfig,
  departures,
  isLoading = false,
  providerUnavailable = false,
  stopNotFound = false,
  onRefresh,
  onConfigure,
  maxDeparturesShown
}) => {
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const theme = useTheme();
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  // Generate unique IDs for table headers
  const tableId = `departure-table-${stopConfig.stopId}`;
  const lineHeaderId = `${tableId}-line-header`;
  const destHeaderId = `${tableId}-destination-header`;
  const depHeaderId = `${tableId}-departure-header`;

  const handleOpenConfigModal = () => {
    setIsConfigModalOpen(true);
  };

  const handleCloseConfigModal = () => {
    setIsConfigModalOpen(false);
  };

  const handleSaveConfig = (updatedConfig: StopConfig) => {
    // Save the updated configuration
    if (onConfigure) {
      onConfigure(updatedConfig);
    }
    setIsConfigModalOpen(false);
  };

  // Keyboard navigation for table cells
  const handleCellKeyDown = useCallback((event: React.KeyboardEvent, rowIndex: number, colIndex: number) => {
    // Find the table from the focused cell instead of keeping a ref to it.
    const table = (event.currentTarget as HTMLElement).closest('table');
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    const totalRows = rows.length;
    const totalCols = 3; // line, destination, departure
    
    let newRow = rowIndex;
    let newCol = colIndex;
    
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        newRow = Math.max(0, rowIndex - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        newRow = Math.min(totalRows - 1, rowIndex + 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        newCol = Math.max(0, colIndex - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        newCol = Math.min(totalCols - 1, colIndex + 1);
        break;
      case 'Home':
        event.preventDefault();
        newCol = 0;
        break;
      case 'End':
        event.preventDefault();
        newCol = totalCols - 1;
        break;
      default:
        return;
    }
    
    // Focus the new cell
    const targetRow = rows[newRow] as HTMLTableRowElement;
    const targetCell = targetRow?.cells[newCol] as HTMLTableCellElement;
    if (targetCell) {
      targetCell.focus();
    }
  }, []);

  // Function to get accessible time description
  const getTimeDescription = (departure: Departure): string => {
    const actualTime = departure.actualDeparture;
    const scheduledTime = departure.scheduledDeparture;
    const delay = departure.delayMinutes;
    
    if (actualTime && delay && delay > 0) {
      return t('stopWidget.departureWithDelay', {
        actualTime: actualTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        scheduledTime: scheduledTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        delay: delay
      });
    }
    
    const time = actualTime || scheduledTime;
    return t('stopWidget.departureTime', {
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  };

  // Function to get delay description
  const getDelayDescription = (delayMinutes: number | null | undefined): string => {
    if (!delayMinutes || delayMinutes <= 0) {
      return t('stopWidget.onTime');
    }
    return t('stopWidget.delayed', { minutes: delayMinutes });
  };

  // Function to get transport type accessibility description
  const getTransportTypeDescription = (transportType: string): string => {
    const typeKey = transportType.toLowerCase();
    const transportTypeKeys = ['bus', 'tram', 'sbahn', 'ubahn', 'regionalBahn'];
    
    if (transportTypeKeys.includes(typeKey)) {
      return t(`transportTypes.${typeKey}`);
    }
    return t('transportTypes.default');
  };

  // Function to get line accessibility description with transport type
  const getLineAccessibilityLabel = (line: string, transportType: string): string => {
    const transportTypeDesc = getTransportTypeDescription(transportType);
    return t('stopWidget.lineNumber', {
      line: line,
      transportType: transportTypeDesc
    });
  };

  // Filter departures based on walking time
  const filteredDepartures = departures.filter(dep => {
    const departureTime = dep.actualDeparture || dep.scheduledDeparture;
    const currentTime = new Date();
    const walkingTimeMs = stopConfig.walkingTimeMinutes * 60 * 1000; // Convert minutes to milliseconds
    const arrivalTime = new Date(currentTime.getTime() + walkingTimeMs);
    
    // Keep the departure if the user can arrive before the departure time
    return departureTime.getTime() >= arrivalTime.getTime();
  });

  // Limit the number of departures based on the global setting
  const limitedDepartures = filteredDepartures.slice(0, maxDeparturesShown);

  // Explain why there is nothing to show, most specific reason first.
  const emptyMessage = providerUnavailable
    ? t('stopWidget.providerUnavailable')
    : stopNotFound
      ? t('stopWidget.stopNotFound')
      : t('stopWidget.noDepartures');

  // Render mobile card layout
  const renderMobileLayout = () => (
    <div>
      <div style={{ 
        marginBottom: '1rem',
        fontSize: '0.9rem',
        color: theme.palette.text.secondary
      }}>
        {t('walkingTime', { minutes: stopConfig.walkingTimeMinutes })}
      </div>
      {isLoading ? (
        <div
          style={{ padding: '1rem', textAlign: 'center' }}
          aria-live="polite"
          aria-busy="true"
          role="status"
        >
          {t('stopWidget.loading')}
        </div>
      ) : filteredDepartures.length === 0 ? (
        <div
          style={{ padding: '1rem', textAlign: 'center' }}
          aria-live="polite"
          role="status"
        >
          {emptyMessage}
        </div>
      ) : (
        <div style={{ marginTop: '1rem' }}>
          {limitedDepartures.map((dep, index) => (
            <DepartureMobileCard
              key={`stop-${stopConfig.stopId}-dep-${dep.id}-${dep.scheduledDeparture.getTime()}-${index}`}
              departure={dep}
              city={stopConfig.city}
            />
          ))}
        </div>
      )}
    </div>
  );

  // Render desktop table layout
  const renderDesktopLayout = () => (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        {t('walkingTime', { minutes: stopConfig.walkingTimeMinutes })}
      </div>
      {isLoading ? (
        <div
          style={{ padding: '1rem', textAlign: 'center' }}
          aria-live="polite"
          aria-busy="true"
          role="status"
        >
          {t('stopWidget.loading')}
        </div>
      ) : filteredDepartures.length === 0 ? (
        <div
          style={{ padding: '1rem', textAlign: 'center' }}
          aria-live="polite"
          role="status"
        >
          {emptyMessage}
        </div>
      ) : (
        <table
          id={tableId}
          style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', tableLayout: 'fixed' }}
          aria-label={t('stopWidget.departureTableLabel', { stopName: stopConfig.name })}
          role="table"
        >
          <thead>
            <tr role="row">
              <th
                id={lineHeaderId}
                scope="col"
                style={{ textAlign: 'left', padding: '0.5rem', borderBottom: `1px solid ${theme.palette.divider}` }}
                role="columnheader"
              >
                {t('line')}
              </th>
              <th
                id={destHeaderId}
                scope="col"
                style={{ textAlign: 'left', padding: '0.5rem', borderBottom: `1px solid ${theme.palette.divider}` }}
                role="columnheader"
              >
                {t('destination')}
              </th>
              <th
                id={depHeaderId}
                scope="col"
                style={{ textAlign: 'left', padding: '0.5rem', borderBottom: `1px solid ${theme.palette.divider}` }}
                role="columnheader"
              >
                {t('departure')}
              </th>
            </tr>
          </thead>
          <tbody>
            {/*
              Robuste Key-Strategie: Kombiniert stopId, dep.id, scheduledDeparture timestamp und index
              für garantiert eindeutige React Keys, auch bei mehreren Stops mit identischen Abfahrten
            */}
            {limitedDepartures.map((dep, index) => (
              <tr
                key={`stop-${stopConfig.stopId}-dep-${dep.id}-${dep.scheduledDeparture.getTime()}-${index}`}
                role="row"
              >
                <td
                  className="line-number-cell"
                  style={{ padding: '0.5rem', borderBottom: `1px solid ${theme.palette.divider}`, width: '92px' }}
                  headers={lineHeaderId}
                  role="gridcell"
                  tabIndex={0}
                  onKeyDown={(e) => handleCellKeyDown(e, index, 0)}
                  aria-label={getLineAccessibilityLabel(dep.line, dep.transportType)}
                >
                  <span
                    className="line-number"
                    style={{ ...getLineStyle(dep.line, stopConfig.city, dep.transportType), maxWidth: '100%', boxSizing: 'border-box' }}
                    title={t('stopWidget.lineNumber', { line: dep.line, transportType: dep.transportType })}
                  >
                    {dep.line}
                  </span>
                </td>
                <td
                  className="direction-text-cell"
                  style={{ padding: '0.5rem', borderBottom: `1px solid ${theme.palette.divider}`, width: '58%' }}
                  headers={destHeaderId}
                  role="gridcell"
                  tabIndex={0}
                  onKeyDown={(e) => handleCellKeyDown(e, index, 1)}
                  aria-label={t('stopWidget.destination', { direction: dep.direction })}
                  title={dep.direction}
                >
                  <TruncatedText text={dep.direction} maxLength={25} className="direction-text" />
                </td>
                <td
                  style={{ padding: '0.5rem', borderBottom: `1px solid ${theme.palette.divider}`, width: '42%' }}
                  headers={depHeaderId}
                  role="gridcell"
                  tabIndex={0}
                  onKeyDown={(e) => handleCellKeyDown(e, index, 2)}
                  aria-label={getTimeDescription(dep)}
                  title={getTimeDescription(dep)}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '16px', fontWeight: '500' }}>
                      {dep.actualDeparture
                        ? dep.actualDeparture.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : dep.scheduledDeparture.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    {dep.delayMinutes && dep.delayMinutes != 0 && (
                      <div
                        style={{
                          fontSize: '12px',
                          color: theme.palette.warning.main,
                          fontWeight: '500',
                          marginTop: '2px'
                        }}
                        aria-label={getDelayDescription(dep.delayMinutes)}
                        title={getDelayDescription(dep.delayMinutes)}
                      >
                        ({dep.delayMinutes > 0 ? '+' : ''}{dep.delayMinutes}m)
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <>
      <div style={{
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 8,
        padding: isMobile ? '0.75rem' : '1rem',
        minWidth: isMobile ? '280px' : '300px',
        flex: isMobile ? '1 1 280px' : '1 1 300px',
        maxWidth: isMobile ? '100%' : '500px',
        margin: isMobile ? '0.25rem' : '0.5rem',
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: '0.5rem', 
          alignItems: 'center',
          flexWrap: isMobile ? 'wrap' : 'nowrap',
          gap: isMobile ? '0.5rem' : '0'
        }}>
          <div style={{
            minWidth: 0,
            flex: isMobile ? '1 1 100%' : 'auto'
          }}>
            <h2 style={{
              margin: 0,
              fontSize: isMobile ? '1.1rem' : '1.2rem'
            }}>
              {stopConfig.name}
            </h2>
            <div style={{
              fontSize: '0.8rem',
              color: theme.palette.text.secondary
            }}>
              {t(`cities.${stopConfig.city}`)}
            </div>
          </div>
          <div style={{ display: 'flex' }}>
            <IconButton
              size={isMobile ? "medium" : "small"}
              onClick={handleOpenConfigModal}
              aria-label={t('stopWidget.configure')}
              sx={{
                border: `1px solid ${theme.palette.divider}`,
                marginRight: '8px',
                padding: isMobile ? '8px' : '4px',
                minWidth: isMobile ? '44px' : 'auto',
                minHeight: isMobile ? '44px' : 'auto'
              }}
            >
              <SettingsIcon fontSize={isMobile ? "medium" : "small"} />
            </IconButton>
            <IconButton
              size={isMobile ? "medium" : "small"}
              onClick={onRefresh}
              aria-label={t('stopWidget.refresh')}
              sx={{
                border: `1px solid ${theme.palette.divider}`,
                padding: isMobile ? '8px' : '4px',
                minWidth: isMobile ? '44px' : 'auto',
                minHeight: isMobile ? '44px' : 'auto'
              }}
            >
              <RefreshIcon fontSize={isMobile ? "medium" : "small"} />
            </IconButton>
          </div>
        </div>
        {isMobile ? renderMobileLayout() : renderDesktopLayout()}
      </div>

      <StopConfigModal
        open={isConfigModalOpen}
        onClose={handleCloseConfigModal}
        onSave={handleSaveConfig}
        initialConfig={stopConfig}
      />
    </>
  );
};

export default StopWidget;
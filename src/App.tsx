import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  CssBaseline,
  Container,
  Alert,
  Snackbar,
  ThemeProvider,
  createTheme,
  Switch,
  Select,
  MenuItem,
  FormControl,
  Tooltip,
  Link
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { useTranslation } from 'react-i18next';
import SettingsIcon from '@mui/icons-material/Settings';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import Dashboard from './components/Dashboard';
import StopWidget from './components/StopWidget';
import ConfigModal from './components/ConfigModal';
import HelpDialog from './components/HelpDialog';
import { useConfigStore } from './store/configStore';
import type { Departure, StopConfig } from './models';
import { fetchMuenchenDepartures } from './api/muenchenApi';
import { logger } from './utils/logger';
import { fetchWuerzburgDepartures, resolveWuerzburgStopId } from './api/wuerzburgApi';
import { ProviderUnavailableError, StopNotFoundError } from './api/errors';

/** Shown next to the data source note, as the Transitous usage policy asks for contact information. */
const CONTACT_URL = 'https://github.com/ironpinguin/departure-monitor';
const TRANSITOUS_SOURCES_URL = 'https://transitous.org/sources/';

import './App.css';

const App: React.FC = () => {
  const [configOpen, setConfigOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [departuresMap, setDeparturesMap] = useState<Record<string, Departure[]>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  // Stops whose data provider currently refuses to serve us (e.g. HTTP 429).
  const [providerUnavailable, setProviderUnavailable] = useState<Record<string, boolean>>({});
  // Stops the data provider does not know (e.g. an old ID that could not be converted).
  const [stopNotFound, setStopNotFound] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [autoRefreshPaused, setAutoRefreshPaused] = useState(false);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  
  const { t, i18n } = useTranslation();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  
  const stops = useConfigStore((state) => state.stops);
  const refreshIntervalSeconds = useConfigStore((state) => state.refreshIntervalSeconds);
  const darkMode = useConfigStore((state) => state.darkMode);
  const maxDeparturesShown = useConfigStore((state) => state.maxDeparturesShown);
  const language = useConfigStore((state) => state.language);
  const setStops = useConfigStore((state) => state.setStops);
  const setDarkMode = useConfigStore((state) => state.setDarkMode);
  const setRefreshIntervalSeconds = useConfigStore((state) => state.setRefreshIntervalSeconds);
  const setMaxDeparturesShown = useConfigStore((state) => state.setMaxDeparturesShown);
  const setLanguage = useConfigStore((state) => state.setLanguage);


  useEffect(() => {
   const updateTime = lastUpdateTime;
   if (updateTime) {
    logger.debug('Last update time', { updateTime: updateTime.toLocaleTimeString() });
   }
  }, [lastUpdateTime]);
  
  const fetchDepartures = useCallback(async (stop: StopConfig) => {
    if (!stop.visible) return;
    
    try {
      setLoading(prev => ({ ...prev, [stop.id]: true }));
      
      let departures: Departure[];
      let unavailable = false;
      let notFound = false;

      if (stop.city === 'muc') {
        try {
          departures = await fetchMuenchenDepartures(stop.stopId);
        } catch (err) {
          // A blocked provider is explained in the widget; other errors still
          // surface through the global error snackbar below.
          if (!(err instanceof ProviderUnavailableError)) throw err;
          logger.error('Munich data provider unavailable', { stopName: stop.name }, err);
          departures = [];
          unavailable = true;
        }
      } else if (stop.city === 'wue') {
        try {
          // Stops saved with the previous provider have an ID Transitous does
          // not know. Convert it once and keep the new ID in the configuration.
          const stopId = await resolveWuerzburgStopId(stop.stopId);
          if (stopId !== stop.stopId) {
            const store = useConfigStore.getState();
            store.setStops(store.stops.map((s) => (
              s.id === stop.id && s.stopId === stop.stopId ? { ...s, stopId } : s
            )));
            logger.info('Converted Würzburg stop ID', { stopName: stop.name, from: stop.stopId, to: stopId });
          }
          departures = await fetchWuerzburgDepartures(stopId);
        } catch (err) {
          logger.error('Error fetching departures for Würzburg stop', { stopName: stop.name }, err as Error);
          // Set empty departures but don't treat as a global error. If the
          // provider blocks us or does not know the stop, the widget explains
          // that instead of claiming there are no departures.
          departures = [];
          unavailable = err instanceof ProviderUnavailableError;
          notFound = err instanceof StopNotFoundError;
        }
      } else {
        throw new Error(t('unsupportedCity', { city: stop.city }));
      }

      setDeparturesMap(prev => ({
        ...prev,
        [stop.id]: departures || [] // Ensure we always have an array even if undefined
      }));
      setProviderUnavailable(prev => ({ ...prev, [stop.id]: unavailable }));
      setStopNotFound(prev => ({ ...prev, [stop.id]: notFound }));

      setError(null);
    } catch (err) {
      logger.error('Error fetching departures', { stopName: stop.name }, err as Error);
      setError(t('errorFetching', { stopName: stop.name }));
    } finally {
      setLoading(prev => ({ ...prev, [stop.id]: false }));
    }
  }, [t]);

  const announceUpdate = useCallback((message: string) => {
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = message;
      // Clear after a delay to avoid cluttering screen reader
      setTimeout(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = '';
        }
      }, 1000);
    }
  }, []);

  const refreshAllDepartures = useCallback(() => {
    if (autoRefreshPaused) return;
    
    stops.forEach(stop => {
      if (stop.visible) {
        fetchDepartures(stop);
      }
    });
    
    setLastUpdateTime(new Date());
    announceUpdate(t('dataUpdated'));
  }, [stops, fetchDepartures, autoRefreshPaused, announceUpdate, t]);

  const toggleAutoRefresh = useCallback(() => {
    setAutoRefreshPaused(!autoRefreshPaused);
    announceUpdate(autoRefreshPaused ? t('autoRefreshEnabled') : t('autoRefreshDisabled'));
  }, [autoRefreshPaused, announceUpdate, t]);

  const handleRefresh = (stopId: string) => {
    const stop = stops.find(s => s.id === stopId);
    if (stop) {
      fetchDepartures(stop);
    }
  };

  const handleConfigure = (updatedConfig: StopConfig) => {
    // Update the stop configuration in the store
    setStops(stops.map((s) => (s.id === updatedConfig.id ? updatedConfig : s)));
  };

  const openConfigModal = useCallback(() => {
    setConfigOpen(true);
  }, []);

  // Initialize departures and set up refresh interval
  useEffect(() => {
    // Loading departures is what this effect is for: it synchronizes the
    // tiles with the transit APIs, and marks them as loading while it does.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshAllDepartures();
    
    // Clear existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Set up new interval
    intervalRef.current = setInterval(() => {
      if (!autoRefreshPaused) {
        refreshAllDepartures();
      }
    }, refreshIntervalSeconds * 1000);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [refreshIntervalSeconds, refreshAllDepartures, autoRefreshPaused]);

  // Keyboard event handlers
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Escape key to close config modal
      if (event.key === 'Escape' && configOpen) {
        setConfigOpen(false);
      }
      
      // Space to toggle auto-refresh when not in input fields
      if (event.key === ' ' && event.target === document.body) {
        event.preventDefault();
        toggleAutoRefresh();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [configOpen, toggleAutoRefresh]);

  // Create light and dark themes
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? 'dark' : 'light',
        },
      }),
    [darkMode]
  );
  
  // Change language effect and update HTML lang attribute
  useEffect(() => {
    i18n.changeLanguage(language);
    // Update HTML lang attribute for screen readers
    document.documentElement.lang = language;
  }, [language, i18n]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      {/* Skip to content link */}
      <a href="#main-content" className="skip-link">
        {t('skipToContent')}
      </a>
      
      {/* Live region for announcements */}
      <div
        ref={liveRegionRef}
        aria-live="polite"
        aria-atomic="true"
        className="live-region"
      />
      
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <AppBar position="static" role="banner">
          <Toolbar
            sx={{
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1, sm: 0 },
              py: { xs: 1, sm: 0.5 },
              minHeight: { xs: 'auto', sm: 64 }
            }}
          >
            {/* Top row on mobile: Controls */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                width: { xs: '100%', sm: 'auto' },
                justifyContent: { xs: 'space-between', sm: 'flex-start' }
              }}
            >
              {/* Language selector */}
              <FormControl size="small" sx={{ minWidth: 80 }}>
                <Select
                  value={language}
                  onChange={(e: SelectChangeEvent) => {
                    setLanguage(e.target.value);
                  }}
                  sx={{ color: 'white', '& .MuiSelect-icon': { color: 'white' } }}
                  SelectDisplayProps={{ 'aria-label': t('selectLanguage') }}
                >
                  <MenuItem value="en">{t('english')}</MenuItem>
                  <MenuItem value="de">{t('german')}</MenuItem>
                </Select>
              </FormControl>

              {/* Dark mode toggle */}
              <Tooltip title={t('toggleDarkMode')}>
                <Switch
                  checked={darkMode}
                  onChange={() => setDarkMode(!darkMode)}
                  color="default"
                  inputProps={{ 'aria-label': t('toggleDarkMode') }}
                />
              </Tooltip>

              {/* Auto-refresh controls */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Tooltip title={autoRefreshPaused ? t('playAutoRefresh') : t('pauseAutoRefresh')}>
                  <IconButton
                    color="inherit"
                    onClick={toggleAutoRefresh}
                    aria-label={autoRefreshPaused ? t('playAutoRefresh') : t('pauseAutoRefresh')}
                    size="small"
                  >
                    {autoRefreshPaused ? <PlayArrowIcon /> : <PauseIcon />}
                  </IconButton>
                </Tooltip>
                <Box
                  component="span"
                  aria-live="polite"
                  role="status"
                  sx={{
                    display: { xs: 'none', md: 'inline' },
                    fontSize: '0.875rem'
                  }}
                >
                  {autoRefreshPaused ? t('autoRefreshDisabled') : t('autoRefreshEnabled')}
                </Box>
              </Box>
            </Box>

            {/* Title - centered on desktop, full width on mobile */}
            <Typography
              variant="h6"
              component="h1"
              sx={{
                flexGrow: { xs: 0, sm: 1 },
                textAlign: { xs: 'center', sm: 'center' },
                width: { xs: '100%', sm: 'auto' },
                fontSize: { xs: '1.1rem', sm: '1.25rem' }
              }}
            >
              {t('appTitle')}
            </Typography>

            {/* Help and settings icons */}
            <Box sx={{ ml: { xs: 0, sm: 'auto' } }}>
              <Tooltip title={t('help.open')}>
                <IconButton
                  color="inherit"
                  onClick={() => setHelpOpen(true)}
                  aria-label={t('help.open')}
                  aria-haspopup="dialog"
                >
                  <HelpOutlineIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title={t('settings.title')}>
                <IconButton
                  color="inherit"
                  onClick={() => setConfigOpen(true)}
                  aria-label={t('settings.title')}
                  aria-describedby="settings-help"
                >
                  <SettingsIcon />
                </IconButton>
              </Tooltip>
              <span id="settings-help" className="sr-only">
                {t('escapeToClose')}
              </span>
            </Box>
          </Toolbar>
        </AppBar>
        
        <Container
          maxWidth={false}
          component="main"
          id="main-content"
          sx={{
            flexGrow: 1,
            p: 0,
            m: 0,
            width: '100%',
            height: '100%',
            overflow: 'auto',
            boxSizing: 'border-box'
          }}
          role="main"
          aria-label={t('appTitle')}
        >
          <Dashboard onOpenConfig={openConfigModal}>
            {stops
              .filter(stop => stop.visible)
              .sort((a, b) => a.position - b.position)
              .map((stop) => (
                <StopWidget
                  key={stop.id}
                  stopConfig={stop}
                  departures={departuresMap[stop.id] || []}
                  isLoading={loading[stop.id] || false}
                  providerUnavailable={providerUnavailable[stop.id] || false}
                  stopNotFound={stopNotFound[stop.id] || false}
                  onRefresh={() => handleRefresh(stop.id)}
                  onConfigure={handleConfigure}
                  maxDeparturesShown={maxDeparturesShown}
                />
              ))}
          </Dashboard>
        </Container>

        <Box
          component="footer"
          sx={{ px: 2, py: 0.5, textAlign: 'center', borderTop: 1, borderColor: 'divider' }}
        >
          <Typography variant="caption" color="text.secondary">
            {t('footer.wuerzburgData')}{' '}
            <Link href={TRANSITOUS_SOURCES_URL} target="_blank" rel="noopener noreferrer">
              {t('footer.dataSources')}
            </Link>
            {' · '}
            <Link href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
              {t('footer.contact')}
            </Link>
          </Typography>
        </Box>
      </Box>
      
      <ConfigModal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        stops={stops}
        onAddStop={(stop) => setStops([...stops, stop])}
        onUpdateStop={(updatedStop) =>
          setStops(stops.map((s) => (s.id === updatedStop.id ? updatedStop : s)))
        }
        onRemoveStop={(stopId) => setStops(stops.filter((s) => s.id !== stopId))}
        refreshIntervalSeconds={refreshIntervalSeconds}
        onRefreshIntervalChange={setRefreshIntervalSeconds}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        maxDeparturesShown={maxDeparturesShown}
        onMaxDeparturesChange={setMaxDeparturesShown}
      />
      
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />

      <Snackbar open={!!error} autoHideDuration={5000} onClose={() => setError(null)}>
        <Alert onClose={() => setError(null)} severity="error">
          {error}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
};

export default App;

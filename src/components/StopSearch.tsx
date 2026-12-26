import React, { useEffect, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Chip,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import type { BasicStop, Cities, Line } from '../models';
import { getLinesForStop, searchStops } from '../api/stopSearch';
import { ProviderUnavailableError } from '../api/errors';
import { useDebounce } from '../hooks/useDebounce';

const MIN_QUERY_LENGTH = 2;

interface StopSearchProps {
  /** City whose backend is queried. */
  city: Cities;
  /** Currently selected stop (controlled). */
  value: BasicStop | null;
  /** Called when the user selects (or clears) a stop. */
  onSelect: (stop: BasicStop | null) => void;
  /**
   * Curated stops offered as "saved" suggestions while the query is empty or
   * too short. They behave exactly like search results once selected.
   */
  savedStops?: BasicStop[];
}

type RequestError = 'providerUnavailable' | 'failed';

interface SearchResult {
  city: Cities;
  query: string;
  options: BasicStop[];
  error: RequestError | null;
}

interface LinesResult {
  city: Cities;
  stopId: string;
  lines: Line[];
  error: RequestError | null;
}

/**
 * Debounced stop search with autocomplete results and a preview of the lines
 * serving the selected stop. Provider-agnostic: it delegates to the correct
 * city API via `searchStops` / `getLinesForStop`.
 *
 * While the query is shorter than `MIN_QUERY_LENGTH`, `savedStops` are shown as
 * a "saved" group so the previously curated pre-selection stays available.
 */
const StopSearch: React.FC<StopSearchProps> = ({ city, value, onSelect, savedStops = [] }) => {
  const { t } = useTranslation();

  const [inputValue, setInputValue] = useState(value ? value.name : '');

  // Outcome of the last finished search / line lookup, with the request it
  // belongs to. Whether something is loading, and what to show, is derived
  // from comparing it with the current request.
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [linesResult, setLinesResult] = useState<LinesResult | null>(null);

  const debouncedQuery = useDebounce(inputValue.trim(), 300);

  // Keep the text field in sync with the selected value. This pre-fills the
  // input when editing an existing stop and clears it when the value is reset
  // (e.g. on a city change). It only happens when `value` changes, so it never
  // clobbers the text while the user is typing (typing does not change value).
  const [syncedValue, setSyncedValue] = useState(value);
  if (syncedValue !== value) {
    setSyncedValue(value);
    setInputValue(value ? value.name : '');
  }

  // Search once the query is long enough, but not for the label of an
  // already-selected stop.
  const queryLongEnough = debouncedQuery.length >= MIN_QUERY_LENGTH;
  const shouldSearch = queryLongEnough && !(value && debouncedQuery === value.name);

  // Run the debounced search.
  useEffect(() => {
    if (!shouldSearch) return;

    let active = true;

    searchStops(city, debouncedQuery)
      .then((results) => {
        if (active) setSearchResult({ city, query: debouncedQuery, options: results, error: null });
      })
      .catch((err: unknown) => {
        if (active) {
          setSearchResult({
            city,
            query: debouncedQuery,
            options: [],
            error: err instanceof ProviderUnavailableError ? 'providerUnavailable' : 'failed',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, city, shouldSearch]);

  // Results of another city are never shown.
  const cityResult = searchResult?.city === city ? searchResult : null;
  const loading = shouldSearch && cityResult?.query !== debouncedQuery;
  // While a new search runs, the previous results stay visible.
  const options = queryLongEnough ? cityResult?.options ?? [] : [];
  const errorKind = queryLongEnough && !loading ? cityResult?.error ?? null : null;
  const error = errorKind
    ? t(errorKind === 'providerUnavailable' ? 'stopSearch.providerUnavailable' : 'stopSearch.error')
    : null;

  // Load the line preview for the selected stop.
  const selectedStopId = value?.id ?? null;
  useEffect(() => {
    if (selectedStopId === null) return;

    let active = true;

    getLinesForStop(city, selectedStopId)
      .then((result) => {
        if (active) setLinesResult({ city, stopId: selectedStopId, lines: result, error: null });
      })
      .catch((err: unknown) => {
        if (active) {
          setLinesResult({
            city,
            stopId: selectedStopId,
            lines: [],
            error: err instanceof ProviderUnavailableError ? 'providerUnavailable' : 'failed',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [selectedStopId, city]);

  const stopLines = linesResult?.city === city && linesResult.stopId === selectedStopId ? linesResult : null;
  const linesLoading = selectedStopId !== null && stopLines === null;
  const lines = stopLines?.lines ?? [];
  const linesError = stopLines?.error
    ? t(stopLines.error === 'providerUnavailable' ? 'stopSearch.providerUnavailable' : 'stopSearch.linesError')
    : null;

  // Below the minimum query length, offer the curated "saved" stops instead of
  // hitting the API; once the user types enough, switch to live results.
  const showingSaved = inputValue.trim().length < MIN_QUERY_LENGTH;
  const displayedOptions = showingSaved ? savedStops : options;

  const noOptionsText = showingSaved ? t('stopSearch.hint') : t('stopSearch.noResults');

  return (
    <Box>
      <Autocomplete<BasicStop>
        value={value}
        onChange={(_event, newValue) => onSelect(newValue)}
        inputValue={inputValue}
        onInputChange={(_event, newInputValue) => setInputValue(newInputValue)}
        options={displayedOptions}
        loading={loading}
        openOnFocus
        // The backend already returns filtered results; keep them all.
        filterOptions={(opts) => opts}
        getOptionLabel={(option) => option.name}
        isOptionEqualToValue={(option, selected) => option.id === selected.id}
        groupBy={() => (showingSaved ? t('stopSearch.savedGroup') : t('stopSearch.resultsGroup'))}
        noOptionsText={error ?? noOptionsText}
        renderOption={(props, option) => {
          // Use the stop id as key: many stops share the same short label
          // (e.g. multiple "Marienplatz"), so MUI's default label-based key
          // would collide.
          const { key, ...optionProps } = props as React.HTMLAttributes<HTMLLIElement> & {
            key: React.Key;
          };
          return (
            <li key={option.id ?? key} {...optionProps}>
              <Box>
                <Typography variant="body1">{option.name}</Typography>
                {option.longName && option.longName !== option.name && (
                  <Typography variant="body2" color="text.secondary">
                    {option.longName}
                  </Typography>
                )}
              </Box>
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label={t('stopSearch.label')}
            placeholder={t('stopSearch.placeholder')}
            margin="normal"
            slotProps={{
              input: {
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loading ? <CircularProgress color="inherit" size={20} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              },
            }}
          />
        )}
      />

      {error && (
        <Alert severity="error" sx={{ mt: 1 }} role="alert">
          {error}
        </Alert>
      )}

      {value && (
        <Box sx={{ mt: 1 }} aria-live="polite">
          {linesLoading && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={16} />
              <Typography variant="body2" color="text.secondary">
                {t('stopSearch.linesLoading')}
              </Typography>
            </Box>
          )}

          {!linesLoading && linesError && (
            <Alert severity="warning" sx={{ mt: 1 }} role="alert">
              {linesError}
            </Alert>
          )}

          {!linesLoading && !linesError && lines.length > 0 && (
            <>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {t('stopSearch.linesLabel')}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {lines.map((line, index) => (
                  <Chip
                    key={`${line.name}-${line.direction}-${index}`}
                    label={line.name}
                    size="small"
                    title={line.direction ? `${line.name} → ${line.direction}` : line.name}
                  />
                ))}
              </Box>
            </>
          )}

          {!linesLoading && !linesError && lines.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              {t('stopSearch.noLines')}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
};

export default StopSearch;

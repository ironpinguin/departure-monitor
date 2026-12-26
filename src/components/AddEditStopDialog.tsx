import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Box
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import type { BasicStop, StopConfig } from '../models';
import { getPredefinedStops } from '../utils/predefinedStops';
import StopSearch from './StopSearch';

// Load predefined stops from configuration
const PREDEFINED_STOPS = getPredefinedStops();

interface AddEditStopDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (stop: StopConfig) => void;
  editingStop: StopConfig | null;
  existingStops: StopConfig[];
}

const AddEditStopDialog: React.FC<AddEditStopDialogProps> = ({
  open,
  onClose,
  onSave,
  editingStop,
  existingStops
}) => {
  const { t } = useTranslation();
  const [city, setCity] = useState<'wue' | 'muc'>('muc');
  const [selectedStop, setSelectedStop] = useState<BasicStop | null>(null);
  const [name, setName] = useState('');
  const [walkingTimeMinutes, setWalkingTimeMinutes] = useState(5);
  const [visible, setVisible] = useState(true);
  const [position, setPosition] = useState(0);

  // Curated stops for the selected city, offered as "saved" suggestions in the
  // search field. Deduped by transit stopId (a few predefined entries reuse the
  // same id under different names).
  const savedStops = useMemo<BasicStop[]>(() => {
    const seen = new Set<string>();
    const result: BasicStop[] = [];
    for (const stop of PREDEFINED_STOPS[city]) {
      if (seen.has(stop.stopId)) continue;
      seen.add(stop.stopId);
      result.push({ id: stop.stopId, name: stop.name, city, longName: stop.name });
    }
    return result;
  }, [city]);

  // Reset the form when the dialog opens or closes, or editingStop changes.
  // Done during render (not in an effect) so the form never shows stale values.
  const existingStopCount = existingStops.length;
  const [resetFor, setResetFor] = useState({ editingStop, existingStopCount, open });
  if (
    resetFor.editingStop !== editingStop
    || resetFor.existingStopCount !== existingStopCount
    || resetFor.open !== open
  ) {
    setResetFor({ editingStop, existingStopCount, open });
    if (editingStop) {
      setCity(editingStop.city);
      // Reconstruct a BasicStop so the search field is pre-filled when editing.
      setSelectedStop({
        id: editingStop.stopId,
        name: editingStop.name,
        city: editingStop.city,
        longName: editingStop.name
      });
      setName(editingStop.name);
      setWalkingTimeMinutes(editingStop.walkingTimeMinutes);
      setVisible(editingStop.visible);
      setPosition(editingStop.position);
    } else {
      // Default values for new stop
      setCity('muc');
      setSelectedStop(null);
      setName('');
      setWalkingTimeMinutes(5);
      setVisible(true);
      setPosition(existingStopCount);
    }
  }

  const handleSelectStop = (stop: BasicStop | null) => {
    setSelectedStop(stop);
    if (!stop) return;

    // Prefill the (editable) display name from the selected stop's fully
    // qualified name so same-named stops across cities stay distinguishable.
    // The user can still override it before saving.
    setName(stop.longName || stop.name);

    // When adding a new stop, prefill the walking time from a matching
    // predefined stop (if any) as a convenience. Don't override when editing.
    if (editingStop) return;
    const predefinedMatch = PREDEFINED_STOPS[city].find(
      predefined => predefined.stopId === stop.id
    );
    if (predefinedMatch) {
      setWalkingTimeMinutes(predefinedMatch.walkingTimeMinutes);
    }
  };

  const handleSave = () => {
    if (!selectedStop) return;

    const stopToSave: StopConfig = {
      id: editingStop?.id || `${city}-${Date.now()}`,
      // Use the (editable) display name; it is prefilled with the fully
      // qualified name (e.g. "Würzburg, Hauptbahnhof") so that stops sharing
      // the same short label across cities stay distinguishable on the
      // dashboard. Falls back to the stop's own names if left empty.
      name: name.trim() || selectedStop.longName || selectedStop.name,
      city,
      stopId: selectedStop.id,
      walkingTimeMinutes,
      visible,
      position
    };

    onSave(stopToSave);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{editingStop ? t('addEditStopDialog.editStop') : t('addEditStopDialog.addNewStop')}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <FormControl fullWidth margin="normal">
            <InputLabel id="city-select-label">{t('addEditStopDialog.city')}</InputLabel>
            <Select
              labelId="city-select-label"
              value={city}
              label={t('addEditStopDialog.city')}
              onChange={(e) => {
                setCity(e.target.value as 'wue' | 'muc');
                setSelectedStop(null);
              }}
            >
              <MenuItem value="wue">{t('cities.wue')}</MenuItem>
              <MenuItem value="muc">{t('cities.muc')}</MenuItem>
            </Select>
          </FormControl>

          <StopSearch
            city={city}
            value={selectedStop}
            onSelect={handleSelectStop}
            savedStops={savedStops}
          />

          <TextField
            margin="normal"
            label={t('addEditStopDialog.displayName')}
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={!selectedStop}
            helperText={t('addEditStopDialog.displayNameHelp')}
          />

          <TextField
            margin="normal"
            label={t('addEditStopDialog.walkingTime')}
            type="number"
            fullWidth
            value={walkingTimeMinutes}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (!isNaN(value) && value >= 0) {
                setWalkingTimeMinutes(value);
              }
            }}
            inputProps={{ min: 0 }}
          />

          <TextField
            margin="normal"
            label={t('addEditStopDialog.position')}
            type="number"
            fullWidth
            value={position}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (!isNaN(value) && value >= 0) {
                setPosition(value);
              }
            }}
            inputProps={{ min: 0 }}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                color="primary"
              />
            }
            label={t('addEditStopDialog.visible')}
            sx={{ mt: 1 }}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('addEditStopDialog.cancel')}</Button>
        <Button
          onClick={handleSave}
          variant="contained"
          color="primary"
          disabled={!selectedStop || !name.trim()}
        >
          {t('addEditStopDialog.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddEditStopDialog;

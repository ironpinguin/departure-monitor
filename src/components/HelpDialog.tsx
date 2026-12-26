import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Typography,
} from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useTranslation } from 'react-i18next';
import { userGuideUrl } from '../utils/userGuide';

/** Help topics, in display order. Each has a title and a list of items in the translations. */
const SECTIONS = ['stops', 'departures', 'transport', 'theme', 'language', 'autoRefresh', 'keyboard'] as const;

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Short in-app help: how to use the app, topic by topic, with a link to the
 * detailed user guide. All texts come from the `help.*` translations.
 *
 * MUI's Dialog provides the focus handling: focus moves into the dialog when
 * it opens, stays inside while it is open, returns to the help button when it
 * closes, and Escape closes it.
 */
const HelpDialog: React.FC<HelpDialogProps> = ({ open, onClose }) => {
  const { t, i18n } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      scroll="paper"
      aria-labelledby="help-dialog-title"
      aria-describedby="help-dialog-intro"
    >
      <DialogTitle id="help-dialog-title">{t('help.title')}</DialogTitle>
      {/* tabIndex makes the scrollable content reachable with the keyboard. */}
      <DialogContent dividers tabIndex={0}>
        <Typography id="help-dialog-intro" sx={{ mb: 2 }}>
          {t('help.intro')}
        </Typography>

        {SECTIONS.map((section) => {
          const items = t(`help.sections.${section}.items`, { returnObjects: true }) as unknown;
          const headingId = `help-section-${section}`;
          return (
            <Box component="section" key={section} aria-labelledby={headingId} sx={{ mb: 2 }}>
              <Typography id={headingId} variant="subtitle1" component="h3" sx={{ fontWeight: 'bold' }}>
                {t(`help.sections.${section}.title`)}
              </Typography>
              <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 3 }}>
                {(Array.isArray(items) ? (items as string[]) : []).map((item, index) => (
                  <Typography component="li" variant="body2" key={index} sx={{ mb: 0.5 }}>
                    {item}
                  </Typography>
                ))}
              </Box>
            </Box>
          );
        })}

        <Link
          href={userGuideUrl(i18n.language)}
          target="_blank"
          rel="noopener noreferrer"
          // position: relative keeps the visually hidden hint inside the
          // scrolling content; otherwise it makes the whole dialog scroll.
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, position: 'relative' }}
        >
          {t('help.guideLink')}
          <OpenInNewIcon fontSize="inherit" aria-hidden="true" />
          <span className="sr-only">({t('help.guideLinkHint')})</span>
        </Link>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('close')}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default HelpDialog;

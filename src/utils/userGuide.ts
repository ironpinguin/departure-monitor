/** Languages the user guide in the repository is available in. */
const GUIDE_LANGUAGES = ['de', 'en'];

const GUIDE_BASE_URL = 'https://github.com/ironpinguin/departure-monitor/blob/main/docs/user-guide';

/** URL of the detailed user guide in the given UI language (English as fallback). */
export const userGuideUrl = (language: string): string => {
  // Region variants such as "de-DE" use the guide of their base language.
  const baseLanguage = language.split('-')[0].toLowerCase();
  const guideLanguage = GUIDE_LANGUAGES.includes(baseLanguage) ? baseLanguage : 'en';
  return `${GUIDE_BASE_URL}/${guideLanguage}/README.md`;
};

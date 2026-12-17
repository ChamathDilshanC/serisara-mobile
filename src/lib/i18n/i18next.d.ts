import type en from './locales/en.json';

// Makes t() accept existing keys only.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}

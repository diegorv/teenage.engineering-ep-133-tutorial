// "@locale" is the locale file of the language being built; vite.config.ts points it at locales/<code>.json.
declare module "@locale" {
  const messages: import("./i18n/messages").Messages;
  export default messages;
}

interface ImportMetaEnv {
  readonly VITE_LOCALE?: string;
}

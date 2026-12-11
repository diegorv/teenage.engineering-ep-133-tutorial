import { loadLocale, pageOf } from "./i18n/locales";

location.replace(pageOf(loadLocale(localStorage, navigator.languages), location.hash, "."));

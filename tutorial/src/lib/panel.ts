import type { PanelId } from "../content/schema";

/** Every physical element drawn on the panel; content/controls.json must describe each one. */
export const PANEL_IDS: PanelId[] = [
  "OUTPUT", "INPUT", "SYNC", "MIDI", "USB", "POWER", "SPEAKER", "MIC", "SCREEN",
  "VOLUME", "SOUND", "MAIN", "TEMPO", "KNOB_X", "KNOB_Y",
  "KEYS", "FADER", "FADER_SLIDER", "SHIFT",
  "GROUP_A", "GROUP_B", "GROUP_C", "GROUP_D",
  "PAD_7", "PAD_8", "PAD_9", "PAD_4", "PAD_5", "PAD_6", "PAD_1", "PAD_2", "PAD_3", "PAD_DOT", "PAD_0", "PAD_ENTER",
  "SAMPLE", "TIMING", "FX", "ERASE", "MINUS", "PLUS", "RECORD", "PLAY",
];

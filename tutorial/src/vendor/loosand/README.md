# Vendored EP-133 panel

Copied from loosand/ep133-studio (`packages/hardware/src`, plus `packages/core/src/device.ts`),
MIT license, see `LICENSE` in this folder.

Local changes:
- `@ep133/core/device` imports point to `./device`.
- `HardwareControlId` adds POWER, SPEAKER, MIC and SCREEN, and the unit makes those clickable
  and highlightable (POWER tab, speaker grille, a mic dot at the grille's lower left, the screen).
- `Ep133Screen` takes `litLayers` (light exactly these icon layers), `litPaths` (light exactly
  these paths; the tutorial maps each of the 66 icons to its paths in `content/screen.json`,
  since several icons share a layer or sit in `ambient`) and `segmentText`
  (draw the 3-character display with the TenSegTeen font instead of 7-segment digits, which
  cannot show strings such as FMT or DEL).
- Each drawn screen path carries `data-path` with its id, and `Ep133Screen` takes `onPathClick`
  (the Visor tab uses it to select the icon that was clicked).

`ep133-screen-data.ts` says it was generated from Teenage Engineering's screen artwork.
Keep this tutorial local; do not publish it.

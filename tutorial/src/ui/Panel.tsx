import type { ScreenLayerId } from "../vendor/loosand/ep133-screen-data";
import { Ep133HardwareUnit } from "../vendor/loosand/ep133-unit";
import type { ControlHighlight, HardwareControlId } from "../vendor/loosand/tutorial-types";

export interface PanelState {
  highlights: ControlHighlight[];
  /** undefined = all icons dim. */
  litLayers?: ScreenLayerId[];
  /** Screen paths to light; when set, litLayers is ignored. */
  litPaths?: string[];
  segmentText?: string;
  /** Click on a drawn screen path; return true when it was handled, so it does not count as a SCREEN click. */
  onScreenPathClick?: (pathId: string) => boolean;
}

const noop = () => {};

/** The drawn K.O. II. It never simulates the device: clicks only report which control was hit. */
export function Panel({ state, onControlClick }: { state: PanelState; onControlClick: (id: HardwareControlId) => void }) {
  return (
    <Ep133HardwareUnit
      group="A"
      bpm={120}
      swing={50}
      volume={70}
      fader={50}
      faderTargetLegend="LEVEL"
      loop={false}
      playing={false}
      recordArmed={false}
      shiftLatched={false}
      keysMode={false}
      keyboardPads={false}
      highlightedPad={null}
      pads={[]}
      screen={{
        activeGroup: "A",
        playing: false,
        loop: false,
        connected: false,
        browserSound: false,
        activeMode: null,
        swingActive: false,
        faderActive: false,
        dialXActive: false,
        dialYActive: false,
        defaultStatus: "",
        litLayers: state.litLayers ?? [],
        litPaths: state.litPaths,
        segmentText: state.segmentText ?? "",
        onPathClick: state.onScreenPathClick,
      }}
      tutorialHighlights={state.highlights}
      reverseLookupActive
      onTutorialControlClick={onControlClick}
      onSelectGroup={noop}
      onPadPointerDown={noop}
      onVolumePointerDown={noop}
      onKnobXPointerDown={noop}
      onKnobYPointerDown={noop}
      onFaderPointerDown={noop}
      onSoundClick={noop}
      onMainClick={noop}
      onTempoClick={noop}
      onKeysClick={noop}
      onFaderTargetClick={noop}
      onShiftClick={noop}
      onSampleClick={noop}
      onTimingClick={noop}
      onFxClick={noop}
      onEraseClick={noop}
      onMinusClick={noop}
      onPlusClick={noop}
      onRecordClick={noop}
      onPlayClick={noop}
    />
  );
}

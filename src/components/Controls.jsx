import { algorithmKeys } from '../utils/sortAlgorithms';
import { algorithmContent } from '../config/algorithms';
import {
  ARRAY_MIN,
  ARRAY_MAX,
  createRandomArray,
  presetOptions,
  VALUE_MIN,
  VALUE_MAX
} from '../config/datasets';
const SPEED_MIN = 20;
const SPEED_MAX = 300;
const getAlgorithmLabel = (key) => algorithmContent[key]?.title ?? key;
export const AlgorithmSelect = ({ id, label, value, onChange, disabled = false }) => (
  <label className="field" htmlFor={id}>
    <span>{label}</span>
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    >
      {algorithmKeys.map((key) => (
        <option key={key} value={key}>
          {getAlgorithmLabel(key)}
        </option>
      ))}
    </select>
  </label>
);

export const RangeField = ({
  id,
  label,
  value,
  displayValue = value,
  min,
  max,
  onChange,
  disabled = false
}) => (
  <label className="field" htmlFor={id}>
    <span>
      <span id={id + '-label'}>{label}</span>: <span aria-hidden="true">{displayValue}</span>
    </span>
    <input
      id={id}
      type="range"
      aria-labelledby={id + '-label'}
      aria-valuetext={String(displayValue)}
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      disabled={disabled}
    />
  </label>
);

export const PresetButtons = ({ size, onApply, disabled = false, includeRandom = false }) => (
  <>
    {includeRandom && (
      <button
        type="button"
        className="secondary"
        onClick={() => onApply(createRandomArray(size))}
        disabled={disabled}
      >
        Zufällige Werte
      </button>
    )}
    {presetOptions.map((preset) => (
      <button
        key={preset.id}
        type="button"
        className="secondary"
        onClick={() => onApply(preset.create(size))}
        disabled={disabled}
      >
        {preset.label}
      </button>
    ))}
  </>
);

export const MetricCards = ({ metrics, values, className }) => (
  <>
    {metrics.map(([key, label]) => (
      <article className={className} key={key}>
        <span>{label}</span>
        <strong>{values[key]}</strong>
      </article>
    ))}
  </>
);

export function DatasetInput({ id, value, error, onChange, onApply, disabled }) {
  return (
    <form
      className="field"
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      <label htmlFor={id}>Eigene Werte</label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={id + '-help'}
      />
      <p id={id + '-help'} className={error ? 'field-error' : 'field-hint'} aria-live="polite">
        {error ||
          `Bis zu ${ARRAY_MAX} ganze Zahlen zwischen ${VALUE_MIN} und ${VALUE_MAX}. Komma, Leerzeichen, Semikolon oder Zeilenumbruch trennen die Werte.`}
      </p>
      <button type="submit" className="secondary" disabled={disabled}>
        Werte übernehmen
      </button>
    </form>
  );
}

export function Controls({
  algorithm,
  setAlgorithm,
  playback,
  arraySize,
  applyArray,
  speed,
  setSpeed,
  arrayInput,
  setArrayInput,
  arrayInputError,
  setArrayInputError,
  handleApplyInput,
  handleStart,
  primaryActionLabel
}) {
  return (
    <section className="panel controls-panel" aria-labelledby="controls-title">
      <div className="panel-head">
        <p className="section-kicker">Konfiguration</p>
        <h2 id="controls-title">Steuerung</h2>
        <p>Datensatz und Algorithmus festlegen, danach die Animation kontrollieren.</p>
      </div>

      <AlgorithmSelect
        id="algorithm-select"
        label="Algorithmus"
        value={algorithm}
        disabled={playback.isPlaying}
        onChange={(nextAlgorithm) => {
          setAlgorithm(nextAlgorithm);
          playback.reset();
        }}
      />

      <RangeField
        id="array-size"
        label="Array-Grösse"
        value={arraySize}
        min={ARRAY_MIN}
        max={ARRAY_MAX}
        disabled={playback.isPlaying}
        onChange={(size) => applyArray(createRandomArray(size))}
      />

      <RangeField
        id="speed"
        label="Schrittdauer"
        value={speed}
        displayValue={`${speed} ms`}
        min={SPEED_MIN}
        max={SPEED_MAX}
        onChange={setSpeed}
      />

      <DatasetInput
        id="array-input"
        value={arrayInput}
        error={arrayInputError}
        onChange={(value) => {
          setArrayInput(value);
          setArrayInputError('');
        }}
        onApply={handleApplyInput}
        disabled={playback.isPlaying}
      />

      <div className="preset-grid" aria-label="Datensatz-Presets">
        <PresetButtons size={arraySize} onApply={applyArray} disabled={playback.isPlaying} />
      </div>

      <div className="button-grid">
        <button
          type="button"
          className="primary"
          onClick={handleStart}
          disabled={playback.isPlaying}
        >
          {primaryActionLabel}
        </button>
        <button
          type="button"
          className="secondary"
          onClick={playback.pause}
          disabled={!playback.isPlaying}
        >
          Pausieren
        </button>
        <button
          type="button"
          className="secondary"
          onClick={playback.stepBack}
          disabled={playback.isPlaying || playback.currentIndex === 0}
        >
          Vorheriger Schritt
        </button>
        <button
          type="button"
          className="secondary"
          onClick={playback.step}
          disabled={!playback.isPaused}
        >
          Nächster Schritt
        </button>
        <button
          type="button"
          className="secondary"
          onClick={playback.reset}
          disabled={!playback.frames.length}
        >
          Zurücksetzen
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => applyArray(createRandomArray(arraySize))}
          disabled={playback.isPlaying}
        >
          Neue Zufallswerte
        </button>
      </div>
      {playback.isPlaying && (
        <p className="lock-note">Datensatz und Algorithmus sind während der Animation gesperrt.</p>
      )}
    </section>
  );
}

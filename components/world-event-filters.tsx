import { useId, useState } from "react";
import {
  countActiveFilters,
  NO_FILTERS,
  type EventFilters,
} from "@/lib/filters";
import { formatLabel } from "@/lib/format";
import type { WorldEventFilterOptions } from "@/types/world-events";

const inputStyles =
  "w-full border-2 border-muted/60 bg-background px-3 py-2 text-foreground lining-nums placeholder:text-muted";

export function WorldEventFilters({
  filters,
  options,
  onChange,
}: {
  filters: EventFilters;
  options: WorldEventFilterOptions;
  onChange: (filters: EventFilters) => void;
}) {
  // Only matters on small screens. On large ones the panel is always open.
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const activeCount = countActiveFilters(filters);
  const isRangeReversed =
    filters.minLevel !== "" &&
    filters.maxLevel !== "" &&
    Number(filters.minLevel) > Number(filters.maxLevel);

  return (
    <aside aria-label="Filters" className="lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:[scrollbar-width:none]">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full cursor-pointer items-center justify-between border-2 border-line bg-panel px-4 py-3 font-bold lg:hidden"
      >
        <span className="lining-nums">
          Filters{activeCount > 0 && ` (${activeCount} active)`}
        </span>
        <span aria-hidden="true" className="text-sm text-accent">
          {isOpen ? "▲" : "▼"}
        </span>
      </button>

      <div
        id={panelId}
        className={`notice mt-3 space-y-5 p-5 lg:mt-0 lg:block ${
          isOpen ? "" : "hidden"
        }`}
      >
        <h2 className="hidden font-heading text-2xl leading-tight font-semibold lg:block">
          Filters
        </h2>

        <label className="block">
          <span className="mb-1.5 block font-bold">Event name</span>
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search"
            className={inputStyles}
          />
        </label>

        <fieldset>
          <legend className="mb-1.5 font-bold">Level</legend>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              aria-label="Minimum level"
              placeholder="Min"
              value={filters.minLevel}
              onChange={(e) =>
                onChange({ ...filters, minLevel: e.target.value })
              }
              className={inputStyles}
            />
            <span className="text-muted">to</span>
            <input
              type="number"
              min={0}
              aria-label="Maximum level"
              placeholder="Max"
              value={filters.maxLevel}
              onChange={(e) =>
                onChange({ ...filters, maxLevel: e.target.value })
              }
              className={inputStyles}
            />
          </div>
          {isRangeReversed && (
            <p role="status" className="mt-1.5 text-base">
              The minimum is higher than the maximum.
            </p>
          )}
        </fieldset>

        <CheckboxGroup
          legend="Difficulty"
          options={options.difficulties}
          chosen={filters.difficulties}
          onChange={(difficulties) => onChange({ ...filters, difficulties })}
        />
        <CheckboxGroup
          legend="Length"
          options={options.lengths}
          chosen={filters.lengths}
          onChange={(lengths) => onChange({ ...filters, lengths })}
        />

        <button
          type="button"
          disabled={activeCount === 0}
          onClick={() => onChange(NO_FILTERS)}
          className="w-full cursor-pointer border-2 border-accent px-4 py-2 font-bold text-accent hover:bg-accent hover:text-background disabled:pointer-events-none disabled:border-line disabled:text-muted"
        >
          Clear filters
        </button>
      </div>
    </aside>
  );
}

function CheckboxGroup({
  legend,
  options,
  chosen,
  onChange,
}: {
  legend: string;
  options: string[];
  chosen: string[];
  onChange: (chosen: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-bold">{legend}</legend>
      {options.map((option) => (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-3 py-1.5"
        >
          <input
            type="checkbox"
            checked={chosen.includes(option)}
            onChange={(e) =>
              onChange(
                e.target.checked
                  ? [...chosen, option]
                  : chosen.filter((value) => value !== option),
              )
            }
            className="size-5 cursor-pointer appearance-none border-2 border-muted/60 bg-background checked:border-accent checked:bg-accent checked:shadow-[inset_0_0_0_3px_var(--background)]"
          />
          {formatLabel(option)}
        </label>
      ))}
    </fieldset>
  );
}

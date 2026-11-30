import type { KeyboardEvent } from 'react';
import { PROFILE_IDS, profileById, type ProfileId } from '@emprendedor/core';
import { PROFILE_COLORS } from '../lib/profileColors';

interface Props {
  selected: ProfileId;
  onSelect: (id: ProfileId) => void;
}

export const tabId = (id: ProfileId) => `tab-${id}`;
export const panelId = (id: ProfileId) => `panel-${id}`;

export function ProfileTabs({ selected, onSelect }: Props) {
  function onKey(e: KeyboardEvent, index: number) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const target =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? PROFILE_IDS.length - 1
          : move !== undefined
            ? (index + move + PROFILE_IDS.length) % PROFILE_IDS.length
            : null;
    if (target === null) return;
    e.preventDefault();
    const id = PROFILE_IDS[target]!;
    onSelect(id);
    document.getElementById(tabId(id))?.focus();
  }

  return (
    <div role="tablist" aria-label="Perfiles emprendedores" className="flex gap-2 overflow-x-auto border-b border-line pb-3">
      {PROFILE_IDS.map((id, i) => {
        const isSelected = selected === id;
        const { pastel, dot, accent } = PROFILE_COLORS[id];
        return (
          <button
            key={id}
            id={tabId(id)}
            role="tab"
            type="button"
            aria-selected={isSelected}
            aria-controls={isSelected ? panelId(id) : undefined}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(id)}
            onKeyDown={(e) => onKey(e, i)}
            style={
              isSelected
                ? { backgroundColor: pastel, borderColor: accent, color: accent }
                : { borderColor: pastel, color: accent }
            }
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
              isSelected ? 'shadow-xs' : 'bg-white hover:bg-page'
            }`}
          >
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: isSelected ? accent : dot }}
            />
            {profileById(id)!.name}
          </button>
        );
      })}
    </div>
  );
}

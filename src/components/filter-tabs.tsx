'use client'

interface FilterTabsProps {
  options: { value: string; label: string }[]
  selected: string
  onChange: (value: string) => void
}

export function FilterTabs({ options, selected, onChange }: FilterTabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto scrollbar-hide">
      {options.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={`px-2.5 py-1 rounded-full text-xs whitespace-nowrap font-medium transition-all ${
            selected === value
              ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-200'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

"use client";

const categories = [
  "Всі",
  "MacBook Air",
  "MacBook Pro",
  "Другие ноутбуки",
];

interface CategoryFilterProps {
  selected: string;
  onSelect: (category: string) => void;
}

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`px-4 py-2 text-sm font-medium rounded-full border transition-all duration-200 ${
            selected === cat
              ? "bg-black text-white border-black"
              : "bg-white text-gray-600 border-gray-300 hover:border-black hover:text-black"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}

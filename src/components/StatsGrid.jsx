import React from "react";
import { Layers, CircleDot, Clock, CheckCircle2 } from "lucide-react";

export default function StatsGrid({ stats, activeFilter, onSelectFilter }) {
  const cards = [
    {
      label: "Total Tasks",
      filterKey: "All",
      value: stats.total,
      icon: Layers,
      accent: "border-forest-800",
      iconBg: "bg-forest-50 text-forest-800",
    },
    {
      label: "To Do",
      filterKey: "To Do",
      value: stats.todo,
      icon: CircleDot,
      accent: "border-slate-400",
      iconBg: "bg-slate-100 text-slate-700",
    },
    {
      label: "In Progress",
      filterKey: "In Progress",
      value: stats.in_progress,
      icon: Clock,
      accent: "border-gold-500",
      iconBg: "bg-gold-100 text-gold-600",
    },
    {
      label: "Completed",
      filterKey: "Done",
      value: stats.done,
      icon: CheckCircle2,
      accent: "border-emerald-600",
      iconBg: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.filterKey;
        return (
          <button
            key={card.label}
            onClick={() => onSelectFilter(card.filterKey)}
            className={`text-left bg-white p-5 rounded-2xl border-b-4 ${
              card.accent
            } shadow-xs hover:shadow-md transition-all duration-200 flex items-center justify-between ${
              isSelected ? "ring-2 ring-forest-800/30" : "border border-cream-200"
            }`}
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {card.label}
              </p>
              <p className="text-3xl font-bold text-forest-900 mt-1">
                {card.value}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${card.iconBg}`}>
              <Icon className="w-6 h-6" />
            </div>
          </button>
        );
      })}
    </div>
  );
}

import React from "react";
import {
  Calendar,
  Pencil,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Circle,
  User,
} from "lucide-react";

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, isAdmin }) {
  const priorityStyles = {
    High: "bg-rose-50 text-rose-700 border-rose-200",
    Medium: "bg-gold-100 text-gold-600 border-gold-400/40",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  const statusStyles = {
    "To Do": "bg-slate-100 text-slate-700 border-slate-200",
    "In Progress": "bg-amber-50 text-amber-800 border-amber-200",
    Done: "bg-forest-50 text-forest-800 border-forest-200",
  };

  const isDone = task.status === "Done";

  const isOverdue = (() => {
    if (!task.due_date || isDone) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.due_date + "T00:00:00");
    return due < today;
  })();

  return (
    <div
      className={`bg-white rounded-2xl p-5 border transition-all duration-200 hover:shadow-md flex flex-col justify-between ${
        isDone
          ? "border-cream-200 opacity-85"
          : isOverdue
          ? "border-rose-300 shadow-xs"
          : "border-cream-200 shadow-xs"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                priorityStyles[task.priority]
              }`}
            >
              {task.priority}
            </span>
            {isAdmin && task.owner && (
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 border border-forest-200">
                <User className="w-3 h-3 text-gold-600" />
                {task.owner.full_name}
              </span>
            )}
            {isOverdue && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                <AlertCircle className="w-3 h-3" />
                Overdue
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-slate-400">#{task.id}</span>
        </div>

        <div className="flex items-start gap-2.5">
          <button
            onClick={() => onStatusChange(task.id, isDone ? "To Do" : "Done")}
            className="mt-0.5 text-forest-800 hover:text-gold-600 shrink-0"
          >
            {isDone ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <Circle className="w-5 h-5 text-slate-400 hover:text-forest-800" />
            )}
          </button>
          <h3
            className={`font-semibold text-base leading-snug ${
              isDone ? "line-through text-slate-400" : "text-forest-900"
            }`}
          >
            {task.title}
          </h3>
        </div>

        {task.description && (
          <p className="text-sm text-slate-600 mt-2 line-clamp-2 pl-7">
            {task.description}
          </p>
        )}
      </div>

      <div className="mt-5 pt-3.5 border-t border-cream-200 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
            className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer focus:outline-none ${
              statusStyles[task.status]
            }`}
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          {task.due_date && (
            <span
              className={`inline-flex items-center gap-1 text-xs ${
                isOverdue ? "text-rose-600 font-semibold" : "text-slate-500"
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {new Date(task.due_date + "T00:00:00").toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-forest-800 hover:bg-forest-50"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

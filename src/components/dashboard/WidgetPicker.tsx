"use client";
import { motion } from "framer-motion";
import { X, Plus } from "lucide-react";
import { useT } from "@/lib/i18n/dictionary";
import { WIDGET_LIST, type WidgetType } from "./WidgetRegistry";

export default function WidgetPicker({
  onAdd,
  onClose,
}: {
  onAdd: (t: WidgetType) => void;
  onClose: () => void;
}) {
  const { t } = useT();
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/70 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-lg rounded-2xl border border-line bg-ink-700 p-5 shadow-panel"
        initial={{ y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 14, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-white">{t.picker.title}</h2>
          <button onClick={onClose} title={t.picker.close} className="text-muted hover:text-white">
            <X size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {WIDGET_LIST.map((def) => {
            const Icon = def.icon;
            return (
              <button
                key={def.type}
                onClick={() => onAdd(def.type)}
                className="group flex items-center gap-3 rounded-xl border border-line bg-ink-800/60 p-3 text-left transition-colors hover:border-signal/50 hover:bg-ink-600/60"
              >
                <span className="rounded-lg bg-signal/10 p-2 text-signal">
                  <Icon size={16} />
                </span>
                <span className="flex-1 text-sm text-white/90">{t.widgets[def.type]}</span>
                <Plus size={14} className="text-muted group-hover:text-signal" />
              </button>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}

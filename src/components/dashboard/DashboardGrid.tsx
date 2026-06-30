"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Responsive, WidthProvider, type Layout } from "react-grid-layout";
import { AnimatePresence, motion } from "framer-motion";
import WidgetShell from "./WidgetShell";
import WidgetPicker from "./WidgetPicker";
import { WIDGETS, type WidgetType } from "./WidgetRegistry";

const ResponsiveGrid = WidthProvider(Responsive);
const STORAGE_KEY = "quant-terminal:dashboard:v3";

interface Instance {
  id: string;
  type: WidgetType;
}
interface Persisted {
  instances: Instance[];
  layout: Layout[];
}

const DEFAULT: Persisted = {
  instances: [
    { id: "w-watchlist", type: "watchlist" },
    { id: "w-portfolio", type: "portfolio" },
    { id: "w-market", type: "market" },
    { id: "w-quant", type: "quant" },
    { id: "w-holdings", type: "holdings" },
    { id: "w-screener", type: "screener" },
    { id: "w-coach", type: "coach" },
    { id: "w-company", type: "company" },
    { id: "w-trade", type: "trade" },
  ],
  layout: [
    { i: "w-watchlist", x: 0, y: 0, w: 3, h: 6, minW: 3, minH: 4 },
    { i: "w-portfolio", x: 3, y: 0, w: 6, h: 5, minW: 4, minH: 4 },
    { i: "w-quant", x: 9, y: 0, w: 3, h: 6, minW: 3, minH: 4 },
    { i: "w-market", x: 3, y: 5, w: 6, h: 6, minW: 4, minH: 4 },
    { i: "w-holdings", x: 0, y: 6, w: 3, h: 5, minW: 3, minH: 4 },
    { i: "w-screener", x: 9, y: 6, w: 3, h: 5, minW: 3, minH: 4 },
    { i: "w-coach", x: 9, y: 11, w: 3, h: 7, minW: 3, minH: 5 },
    { i: "w-company", x: 0, y: 11, w: 5, h: 6, minW: 3, minH: 5 },
    { i: "w-trade", x: 5, y: 11, w: 4, h: 6, minW: 3, minH: 5 },
  ],
};

export default function DashboardGrid({
  editing,
  pickerOpen,
  setPickerOpen,
}: {
  editing: boolean;
  pickerOpen: boolean;
  setPickerOpen: (b: boolean) => void;
}) {
  const [state, setState] = useState<Persisted>(DEFAULT);
  const [mounted, setMounted] = useState(false);

  // Load persisted layout (localStorage; swap for Supabase fetch when authed).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setMounted(true);
  }, []);

  const persist = useCallback((next: Persisted) => {
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const onLayoutChange = (layout: Layout[]) => {
    if (!mounted) return;
    persist({ ...state, layout });
  };

  const addWidget = (type: WidgetType) => {
    const def = WIDGETS[type];
    const id = `${type}-${Date.now()}`;
    const maxY = state.layout.reduce((m, l) => Math.max(m, l.y + l.h), 0);
    persist({
      instances: [...state.instances, { id, type }],
      layout: [
        ...state.layout,
        { i: id, x: 0, y: maxY, w: def.w, h: def.h, minW: def.minW, minH: def.minH },
      ],
    });
    setPickerOpen(false);
  };

  const removeWidget = (id: string) => {
    persist({
      instances: state.instances.filter((w) => w.id !== id),
      layout: state.layout.filter((l) => l.i !== id),
    });
  };

  const layouts = useMemo(() => ({ lg: state.layout }), [state.layout]);

  if (!mounted) {
    return <div className="h-64 animate-pulse rounded-xl border border-line bg-ink-700/40" />;
  }

  return (
    <>
      <ResponsiveGrid
        className="layout"
        layouts={layouts}
        breakpoints={{ lg: 1024, md: 768, sm: 0 }}
        cols={{ lg: 12, md: 8, sm: 1 }}
        rowHeight={60}
        margin={[14, 14]}
        containerPadding={[0, 0]}
        isDraggable={editing}
        isResizable={editing}
        draggableHandle=".drag-handle"
        onLayoutChange={onLayoutChange}
      >
        {state.instances.map((inst) => {
          const def = WIDGETS[inst.type];
          const Comp = def.Component;
          return (
            <div key={inst.id}>
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                <WidgetShell def={def} editing={editing} onRemove={() => removeWidget(inst.id)}>
                  <Comp />
                </WidgetShell>
              </motion.div>
            </div>
          );
        })}
      </ResponsiveGrid>

      <AnimatePresence>
        {pickerOpen && (
          <WidgetPicker onAdd={addWidget} onClose={() => setPickerOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

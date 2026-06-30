"use client";
import { X, GripVertical } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { useT } from "@/lib/i18n/dictionary";
import type { WidgetDef } from "./WidgetRegistry";

export default function WidgetShell({
  def,
  editing,
  onRemove,
  children,
}: {
  def: WidgetDef;
  editing: boolean;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  const Icon = def.icon;
  const { t } = useT();
  return (
    <Panel>
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <div className="flex items-center gap-2">
          {editing && (
            <span className="drag-handle text-muted hover:text-signal" title={t.common.dragMove}>
              <GripVertical size={14} />
            </span>
          )}
          <Icon size={14} className="text-signal" />
          <span className="text-xs font-medium tracking-wide text-white/90">{t.widgets[def.type]}</span>
        </div>
        {editing && (
          <button
            onClick={onRemove}
            className="rounded-md p-1 text-muted transition-colors hover:bg-down/15 hover:text-down"
            title={t.common.removeWidget}
          >
            <X size={14} />
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </Panel>
  );
}

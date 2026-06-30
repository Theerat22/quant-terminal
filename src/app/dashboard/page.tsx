"use client";
import { useState } from "react";
import { Activity, Plus, Lock, Pencil, GraduationCap, Gauge, FlaskConical, Radio, Languages } from "lucide-react";
import dynamic from "next/dynamic";
import { useMode, useTradingMode, useLang } from "@/components/providers/AppProviders";
import { useT } from "@/lib/i18n/dictionary";
import { TickerSearch } from "@/components/ui/TickerSearch";
import { cn } from "@/lib/utils";

const DashboardGrid = dynamic(() => import("@/components/dashboard/DashboardGrid"), { ssr: false });

function LangToggle() {
  const { lang, setLang } = useLang();
  const { t } = useT();
  return (
    <div className="flex items-center rounded-lg border border-line bg-ink-800 p-0.5" title={t.header.langTip}>
      <Languages size={12} className="mx-1 text-muted" />
      {(["th", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={cn(
            "rounded-md px-1.5 py-1 text-[11px] font-semibold uppercase transition-colors",
            lang === l ? "bg-signal/15 text-signal" : "text-muted hover:text-white"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function ModeToggle() {
  const { mode, setMode } = useMode();
  const { t } = useT();
  return (
    <div className="flex items-center rounded-lg border border-line bg-ink-800 p-0.5">
      {(["beginner", "pro"] as const).map((m) => (
        <button
          key={m}
          onClick={() => setMode(m)}
          title={m === "beginner" ? t.header.modeBeginnerTip : t.header.modeProTip}
          className={cn(
            "flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
            mode === m ? "bg-signal/15 text-signal" : "text-muted hover:text-white"
          )}
        >
          {m === "beginner" ? <GraduationCap size={12} /> : <Gauge size={12} />}
          <span className="hidden sm:inline">{m === "beginner" ? t.header.modeBeginner : t.header.modePro}</span>
        </button>
      ))}
    </div>
  );
}

function TradingBadge() {
  const { paper } = useTradingMode();
  const { t } = useT();
  return (
    <span
      className={cn(
        "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide md:flex",
        paper ? "border-signal/40 bg-signal/10 text-signal" : "border-down/40 bg-down/10 text-down"
      )}
      title={paper ? t.header.paperTip : t.header.liveTip}
    >
      {paper ? <FlaskConical size={11} /> : <Radio size={11} />}
      {paper ? t.header.paper : t.header.live}
    </span>
  );
}

export default function DashboardPage() {
  const [editing, setEditing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const { t } = useT();

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-ink-900/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-signal/15">
              <Activity size={17} className="text-signal" />
              <span className="absolute inset-0 animate-pulseLine rounded-lg ring-1 ring-signal/40" />
            </span>
            <div className="leading-tight">
              <h1 className="font-mono text-sm font-semibold tracking-tight text-white">
                QUANT<span className="text-signal">·</span>TERMINAL
              </h1>
              <p className="hidden text-[10px] uppercase tracking-widest text-muted sm:block">
                {t.header.workspace}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <TickerSearch />
            <TradingBadge />
            <LangToggle />
            <ModeToggle />

            {editing && (
              <button
                onClick={() => setPickerOpen(true)}
                className="flex items-center gap-1.5 rounded-lg bg-signal/90 px-3 py-1.5 text-xs font-semibold text-ink-900 transition-colors hover:bg-signal"
              >
                <Plus size={14} /> <span className="hidden sm:inline">{t.header.addWidget}</span>
              </button>
            )}

            <button
              onClick={() => setEditing((e) => !e)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                editing ? "border-signal/50 bg-signal/10 text-signal" : "border-line text-muted hover:text-white"
              )}
            >
              {editing ? <Pencil size={14} /> : <Lock size={14} />}
              <span className="hidden sm:inline">{editing ? t.header.editing : t.header.locked}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Edit hint */}
      {editing && (
        <div className="mx-auto max-w-[1600px] px-4 pt-3 sm:px-6">
          <p className="rounded-lg border border-signal/20 bg-signal/5 px-3 py-2 text-xs text-signal/90">
            {t.header.editHint}
          </p>
        </div>
      )}

      <main className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6">
        <DashboardGrid editing={editing} pickerOpen={pickerOpen} setPickerOpen={setPickerOpen} />
      </main>
    </div>
  );
}

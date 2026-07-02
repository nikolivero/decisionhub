"use client";

import type { ComponentType, CSSProperties } from "react";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Gauge,
  MoveUpRight,
  ShieldCheck,
  SlidersHorizontal,
  Waves
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SectionTitle } from "@/components/ui/section-title";

type RiskLevel = "Alto" | "Medio" | "Bajo";
type ViewMode = "clase" | "ratio" | "capacidad";

type RawCell = {
  id: string;
  A: number;
  V: number;
  C: number;
};

type DerivedCell = RawCell & {
  rb: number;
  ird: number;
  limBajo: number;
  cls: RiskLevel;
  ratio: number;
  gapIrd: number;
  rbGap: number;
  rbRedPct: number;
  capStar: number;
  vStar: number;
};

const RMXT = 0.2126131881;
const RAW: RawCell[] = [
  { id: "A1", A: 0.5741, V: 0.4993, C: 0.6711 },
  { id: "A2", A: 0.474, V: 0.5323, C: 0.6711 },
  { id: "A3", A: 0.4513, V: 0.5323, C: 0.6711 },
  { id: "A4", A: 0.4938, V: 0.549, C: 0.6088 },
  { id: "A5", A: 0.4938, V: 0.6281, C: 0.6643 },
  { id: "A6", A: 0.369, V: 0.374, C: 0.5817 },
  { id: "A7", A: 0.3961, V: 0.374, C: 0.549 },
  { id: "B1", A: 0.5899, V: 0.7322, C: 0.5241 },
  { id: "B2", A: 0.5899, V: 0.7105, C: 0.5797 },
  { id: "B3", A: 0.6012, V: 0.5768, C: 0.6995 },
  { id: "B4", A: 0.5814, V: 0.6047, C: 0.6113 },
  { id: "B5", A: 0.5316, V: 0.5936, C: 0.6113 },
  { id: "B6", A: 0.501, V: 0.5503, C: 0.6113 },
  { id: "C1", A: 0.5439, V: 0.3705, C: 0.6421 },
  { id: "C2", A: 0.5686, V: 0.5844, C: 0.6045 },
  { id: "C3", A: 0.5686, V: 0.5725, C: 0.6045 },
  { id: "C4", A: 0.5686, V: 0.439, C: 0.8005 },
  { id: "D1", A: 0.6161, V: 0.5986, C: 0.6045 },
  { id: "D2", A: 0.6539, V: 0.549, C: 0.6045 },
  { id: "D3", A: 0.6539, V: 0.5844, C: 0.6045 },
  { id: "D4", A: 0.6539, V: 0.5872, C: 0.6916 },
  { id: "E1", A: 0.7384, V: 0.4876, C: 0.5971 },
  { id: "E2", A: 0.6811, V: 0.5888, C: 0.623 },
  { id: "E3", A: 0.7081, V: 0.4756, C: 0.623 },
  { id: "E4", A: 0.7384, V: 0.4266, C: 0.6842 },
  { id: "F1", A: 0.7384, V: 0.5844, C: 0.6842 },
  { id: "F2", A: 0.6974, V: 0.5729, C: 0.6219 },
  { id: "F3", A: 0.6883, V: 0.4879, C: 0.5348 },
  { id: "F4", A: 0.7655, V: 0.4152, C: 0.8259 },
  { id: "G1", A: 0.8347, V: 0.7824, C: 0.5348 },
  { id: "G2", A: 0.8454, V: 0.6059, C: 0.6219 },
  { id: "G3", A: 0.819, V: 0.6089, C: 0.6219 },
  { id: "G4", A: 0.7387, V: 0.469, C: 0.5675 },
  { id: "G5", A: 0.8262, V: 0.4672, C: 0.8259 },
  { id: "G6", A: 0.8461, V: 0.4672, C: 0.8259 },
  { id: "G7", A: 0.7322, V: 0.4527, C: 0.8259 },
  { id: "H1", A: 0.7081, V: 0.6385, C: 0.5213 },
  { id: "H2", A: 0.6311, V: 0.6587, C: 0.5675 },
  { id: "H3", A: 0.5885, V: 0.5305, C: 0.8259 },
  { id: "H4", A: 0.6245, V: 0.4925, C: 0.8259 },
  { id: "I1", A: 0.6811, V: 0.4905, C: 0.5213 },
  { id: "I2", A: 0.6671, V: 0.6818, C: 0.6084 },
  { id: "I3", A: 0.7189, V: 0.6644, C: 0.6219 },
  { id: "I4", A: 0.6161, V: 0.6923, C: 0.5675 },
  { id: "I5", A: 0.6811, V: 0.4602, C: 0.5675 },
  { id: "I6", A: 0.7384, V: 0.4459, C: 0.5675 },
  { id: "I7", A: 0.7384, V: 0.4459, C: 0.5213 }
];

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
const COLS = [1, 2, 3, 4, 5, 6, 7];
const COLOR_BY_LEVEL: Record<RiskLevel, string> = {
  Alto: "var(--app-danger)",
  Medio: "var(--app-warning)",
  Bajo: "var(--app-success)"
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const fmt = (value: number, decimals = 3) =>
  value.toLocaleString("es-CL", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

function derive(cell: RawCell, deltaCapacity = 0, deltaVulnerability = 0): DerivedCell {
  const V = clamp(cell.V * (1 + deltaVulnerability), 0, 1);
  const C = clamp(cell.C + deltaCapacity, 0, 1);
  const rb = cell.A * V;
  const ird = rb * (1 - C);
  const limBajo = RMXT * (1 - C);
  const cls: RiskLevel = ird >= RMXT ? "Alto" : rb < RMXT ? "Bajo" : "Medio";
  const ratio = ird / RMXT;

  return {
    ...cell,
    V,
    C,
    rb,
    ird,
    limBajo,
    cls,
    ratio,
    gapIrd: ird - RMXT,
    rbGap: rb - RMXT,
    rbRedPct: rb > RMXT ? 1 - RMXT / rb : 0,
    capStar: rb > RMXT ? 1 - RMXT / rb : 0,
    vStar: RMXT / (cell.A * (1 - C))
  };
}

function toneForLevel(level: RiskLevel) {
  if (level === "Alto") return "danger" as const;
  if (level === "Medio") return "warning" as const;
  return "success" as const;
}

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  tone
}: {
  icon: ComponentType<{ className?: string; style?: CSSProperties }>;
  label: string;
  value: string | number;
  sub: string;
  tone?: RiskLevel;
}) {
  return (
    <div className="themed-card rounded-[24px] p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
          {label}
        </p>
        <Icon className="h-4 w-4" style={{ color: tone ? COLOR_BY_LEVEL[tone] : "var(--app-primary)" }} />
      </div>
      <p
        className="mt-3 text-3xl font-semibold"
        style={{ color: tone ? COLOR_BY_LEVEL[tone] : "var(--app-card-foreground)" }}
      >
        {value}
      </p>
      <p className="mt-2 text-sm leading-6" style={{ color: "var(--app-muted-foreground)" }}>
        {sub}
      </p>
    </div>
  );
}

export function LaIslitaRiskDashboard() {
  const [selected, setSelected] = useState("G1");
  const [mode, setMode] = useState<ViewMode>("clase");
  const [deltaCapacity, setDeltaCapacity] = useState(0);
  const [deltaVulnerability, setDeltaVulnerability] = useState(0);

  const base = useMemo(() => RAW.map((cell) => derive(cell)), []);
  const simulated = useMemo(
    () => RAW.map((cell) => derive(cell, deltaCapacity / 100, deltaVulnerability / 100)),
    [deltaCapacity, deltaVulnerability]
  );

  const selectedCell = base.find((cell) => cell.id === selected) ?? base[0];
  const selectedScenario = simulated.find((cell) => cell.id === selected) ?? simulated[0];

  const counts = useMemo(
    () => ({
      Alto: base.filter((cell) => cell.cls === "Alto").length,
      Medio: base.filter((cell) => cell.cls === "Medio").length,
      Bajo: base.filter((cell) => cell.cls === "Bajo").length
    }),
    [base]
  );

  const simulatedCounts = useMemo(
    () => ({
      Alto: simulated.filter((cell) => cell.cls === "Alto").length,
      Medio: simulated.filter((cell) => cell.cls === "Medio").length,
      Bajo: simulated.filter((cell) => cell.cls === "Bajo").length
    }),
    [simulated]
  );

  const watchList = useMemo(
    () =>
      base
        .filter((cell) => cell.cls === "Medio" && cell.ratio >= 0.8)
        .sort((left, right) => right.ratio - left.ratio),
    [base]
  );

  const ranking = useMemo(() => [...base].sort((left, right) => right.ratio - left.ratio), [base]);

  const changed = useMemo(
    () => simulated.filter((cell, index) => cell.cls !== base[index]?.cls),
    [base, simulated]
  );

  const avgIrd = base.reduce((sum, cell) => sum + cell.ird, 0) / base.length;
  const correlationSummary = "Vulnerabilidad 0,74 · Capacidad -0,71 · Amenaza 0,41";

  const findings = [
    `H1 es la salida más barata del Riesgo Alto: necesita aproximadamente +${fmt((selectedCell.id === "H1" ? selectedCell.capStar : (base.find((cell) => cell.id === "H1")?.capStar ?? 0)) * 100, 2)} pp de capacidad para quedar bajo el Rmxt.`,
    `Hay ${watchList.length} celdas en franja de vigilancia entre 80 % y 97 % del Rmxt: ${watchList.map((cell) => cell.id).join(", ")}.`,
    "La amenaza pesa en el modelo, pero el orden territorial del riesgo lo explican principalmente la vulnerabilidad y la capacidad.",
    "El Riesgo Bajo tiene techo estructural: aumentar capacidad no crea nuevas celdas bajas si Rb = A×V sigue sobre el umbral.",
    "La fila G muestra la paradoja central del análisis: amenazas muy altas pueden mantenerse en IRD bajos si la capacidad territorial también es alta."
  ];

  return (
    <div className="space-y-4">
      <Panel className="p-6">
        <SectionTitle
          eyebrow="Análisis territorial"
          title="Riesgo La Islita"
          description="Visualización interactiva del análisis de riesgo territorial frente al Riesgo Máximo Tolerable (Rmxt), basada en amenaza, vulnerabilidad y capacidad por celda."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <MetricCard
            icon={Gauge}
            label="Rmxt"
            value={fmt(RMXT, 4)}
            sub="Umbral de referencia usado para clasificar Riesgo Alto."
          />
          <MetricCard
            icon={MoveUpRight}
            label="IRD promedio"
            value={fmt(avgIrd, 4)}
            sub={`${Math.round((avgIrd / RMXT) * 100)} % del Rmxt promedio territorial.`}
          />
          <MetricCard
            icon={AlertTriangle}
            label="Riesgo Alto"
            value={counts.Alto}
            sub="Celdas con IRD igual o superior al Rmxt."
            tone="Alto"
          />
          <MetricCard
            icon={SlidersHorizontal}
            label="Riesgo Medio"
            value={counts.Medio}
            sub={`${watchList.length} celdas están en vigilancia >= 80 % del Rmxt.`}
            tone="Medio"
          />
          <MetricCard
            icon={ShieldCheck}
            label="Riesgo Bajo"
            value={counts.Bajo}
            sub="Celdas cuyo riesgo base ya cae bajo el Rmxt."
            tone="Bajo"
          />
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_380px]">
        <Panel className="p-6">
          <SectionTitle
            eyebrow="Mapa esquemático"
            title="Carta de celdas"
            description="Selecciona una celda para revisar su comportamiento frente al Rmxt."
            action={
              <div className="flex flex-wrap gap-2">
                {(["clase", "ratio", "capacidad"] as ViewMode[]).map((entry) => (
                  <Button key={entry} variant={mode === entry ? "primary" : "outline"} onClick={() => setMode(entry)}>
                    {entry === "clase" ? "Clasificación" : entry === "ratio" ? "IRD / Rmxt" : "Capacidad"}
                  </Button>
                ))}
              </div>
            }
          />
          <div className="mt-6 overflow-x-auto">
            <div className="grid min-w-[720px] grid-cols-[26px_repeat(7,minmax(0,1fr))] gap-2">
              <div />
              {COLS.map((column) => (
                <div
                  key={column}
                  className="flex items-center justify-center text-xs font-medium"
                  style={{ color: "var(--app-muted-foreground)" }}
                >
                  {column}
                </div>
              ))}
              {ROWS.map((row) => (
                <div key={row} className="contents">
                  <div className="flex items-center justify-center text-xs font-medium" style={{ color: "var(--app-muted-foreground)" }}>
                    {row}
                  </div>
                  {COLS.map((column) => {
                    const id = `${row}${column}`;
                    const cell = base.find((item) => item.id === id);

                    if (!cell) {
                      return (
                        <div
                          key={id}
                          className="rounded-[18px] border border-dashed border-[var(--app-border)] bg-[var(--app-muted)]/50"
                        />
                      );
                    }

                    const active = selected === id;
                    const background =
                      mode === "clase"
                        ? `color-mix(in srgb, ${COLOR_BY_LEVEL[cell.cls]} 88%, white)`
                        : mode === "ratio"
                          ? `color-mix(in srgb, ${cell.ratio >= 1 ? "var(--app-danger)" : "var(--app-primary)"} ${Math.min(94, 25 + cell.ratio * 40)}%, white)`
                          : `color-mix(in srgb, var(--app-primary) ${Math.min(88, 18 + cell.C * 68)}%, white)`;

                    return (
                      <button
                        key={id}
                        className="aspect-[1.35] rounded-[18px] border p-2 text-left transition hover:-translate-y-0.5"
                        style={{
                          borderColor: active ? "var(--app-card-foreground)" : "color-mix(in srgb, var(--app-border) 88%, transparent)",
                          background
                        }}
                        onClick={() => setSelected(id)}
                      >
                        <div className="flex h-full flex-col justify-between">
                          <span className="text-sm font-semibold" style={{ color: "var(--app-card-foreground)" }}>
                            {id}
                          </span>
                          <span className="text-xs" style={{ color: "color-mix(in srgb, var(--app-card-foreground) 70%, transparent)" }}>
                            {mode === "capacidad" ? fmt(cell.C, 2) : `${Math.round(cell.ratio * 100)} %`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs" style={{ color: "var(--app-muted-foreground)" }}>
            <Badge tone="danger">Alto</Badge>
            <Badge tone="warning">Medio</Badge>
            <Badge tone="success">Bajo</Badge>
            <span>Selección actual: {selectedCell.id}</span>
          </div>
        </Panel>

        <Panel className="p-6">
          <SectionTitle
            eyebrow="Detalle"
            title={`Celda ${selectedCell.id}`}
            description="Resumen técnico de la celda seleccionada y su distancia respecto del umbral."
          />
          <div className="mt-5 flex items-center gap-3">
            <Badge tone={toneForLevel(selectedCell.cls)}>{selectedCell.cls}</Badge>
            <span className="text-sm" style={{ color: "var(--app-muted-foreground)" }}>
              IRD {fmt(selectedCell.ird, 4)} · {Math.round(selectedCell.ratio * 100)} % del Rmxt
            </span>
          </div>
          <div className="mt-6 space-y-4">
            {[
              { label: "Amenaza", value: selectedCell.A, color: "var(--app-primary)" },
              { label: "Vulnerabilidad", value: selectedCell.V, color: "var(--app-warning)" },
              { label: "Capacidad", value: selectedCell.C, color: "var(--app-success)" }
            ].map((metric) => (
              <div key={metric.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span style={{ color: "var(--app-muted-foreground)" }}>{metric.label}</span>
                  <span className="font-medium" style={{ color: "var(--app-card-foreground)" }}>
                    {fmt(metric.value, 4)}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[var(--app-muted)]">
                  <div className="h-3 rounded-full" style={{ width: `${metric.value * 100}%`, backgroundColor: metric.color }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 text-sm">
            <div className="themed-muted-surface rounded-[18px] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span style={{ color: "var(--app-muted-foreground)" }}>Riesgo base (A×V)</span>
                <span className="font-medium" style={{ color: "var(--app-card-foreground)" }}>
                  {fmt(selectedCell.rb, 4)}
                </span>
              </div>
            </div>
            <div className="themed-muted-surface rounded-[18px] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span style={{ color: "var(--app-muted-foreground)" }}>Distancia del IRD al Rmxt</span>
                <span
                  className="font-medium"
                  style={{ color: selectedCell.gapIrd >= 0 ? "var(--app-danger)" : "var(--app-success)" }}
                >
                  {selectedCell.gapIrd >= 0 ? "+" : ""}
                  {fmt(selectedCell.gapIrd, 4)}
                </span>
              </div>
            </div>
            <div className="themed-muted-surface rounded-[18px] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span style={{ color: "var(--app-muted-foreground)" }}>Capacidad mínima para bajar a Medio</span>
                <span className="font-medium" style={{ color: "var(--app-card-foreground)" }}>
                  {fmt(selectedCell.capStar, 4)}
                </span>
              </div>
            </div>
            <div className="themed-muted-surface rounded-[18px] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span style={{ color: "var(--app-muted-foreground)" }}>Vulnerabilidad objetivo para tocar Rmxt</span>
                <span className="font-medium" style={{ color: "var(--app-card-foreground)" }}>
                  {fmt(selectedCell.vStar, 4)}
                </span>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Panel className="p-6">
          <SectionTitle
            eyebrow="Ranking"
            title="Celdas frente al Rmxt"
            description="Orden descendente por cercanía o superación del umbral crítico."
          />
          <div className="mt-6 h-[420px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ranking.slice(0, 20)} layout="vertical" margin={{ top: 4, right: 22, left: 12, bottom: 4 }}>
                <CartesianGrid stroke="color-mix(in srgb, var(--app-border) 82%, transparent)" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(value) => `${Math.round(value * 100)}%`}
                  tick={{ fill: "var(--app-muted-foreground)", fontSize: 12 }}
                />
                <YAxis type="category" dataKey="id" tick={{ fill: "var(--app-muted-foreground)", fontSize: 12 }} width={34} />
                <ReferenceLine x={1} stroke="var(--app-danger)" strokeDasharray="4 4" />
                <Tooltip
                  formatter={(value: number) => `${Math.round(value * 100)} % del Rmxt`}
                  contentStyle={{
                    borderRadius: "16px",
                    border: "1px solid var(--app-border)",
                    backgroundColor: "var(--app-card)",
                    color: "var(--app-card-foreground)"
                  }}
                />
                <Bar dataKey="ratio" radius={[0, 10, 10, 0]}>
                  {ranking.slice(0, 20).map((cell) => (
                    <Cell key={cell.id} fill={COLOR_BY_LEVEL[cell.cls]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-6">
          <SectionTitle
            eyebrow="Simulación"
            title="Intervención territorial"
            description="Ajusta capacidad y vulnerabilidad globales para observar reclasificaciones."
          />
          <div className="mt-6 space-y-5">
            <div className="themed-muted-surface rounded-[22px] p-4">
              <div className="flex items-center justify-between text-sm">
                <span style={{ color: "var(--app-muted-foreground)" }}>Δ Capacidad</span>
                <span className="font-medium" style={{ color: "var(--app-card-foreground)" }}>
                  {deltaCapacity >= 0 ? "+" : ""}
                  {fmt(deltaCapacity, 1)} pp
                </span>
              </div>
              <input
                className="themed-range mt-4 w-full"
                type="range"
                min={-10}
                max={25}
                step={0.5}
                value={deltaCapacity}
                onChange={(event) => setDeltaCapacity(Number(event.target.value))}
              />
            </div>
            <div className="themed-muted-surface rounded-[22px] p-4">
              <div className="flex items-center justify-between text-sm">
                <span style={{ color: "var(--app-muted-foreground)" }}>Δ Vulnerabilidad</span>
                <span className="font-medium" style={{ color: "var(--app-card-foreground)" }}>
                  {deltaVulnerability >= 0 ? "+" : ""}
                  {fmt(deltaVulnerability, 0)} %
                </span>
              </div>
              <input
                className="themed-range mt-4 w-full"
                type="range"
                min={-35}
                max={15}
                step={1}
                value={deltaVulnerability}
                onChange={(event) => setDeltaVulnerability(Number(event.target.value))}
              />
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                setDeltaCapacity(0);
                setDeltaVulnerability(0);
              }}
            >
              Restablecer escenario
            </Button>
            <div className="grid gap-3 md:grid-cols-3">
              {(["Alto", "Medio", "Bajo"] as RiskLevel[]).map((level) => (
                <div key={level} className="themed-card rounded-[22px] p-4">
                  <p className="text-xs uppercase tracking-[0.18em]" style={{ color: COLOR_BY_LEVEL[level] }}>
                    {level}
                  </p>
                  <p className="mt-2 text-2xl font-semibold" style={{ color: "var(--app-card-foreground)" }}>
                    {counts[level]} → <span style={{ color: COLOR_BY_LEVEL[level] }}>{simulatedCounts[level]}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="themed-card rounded-[22px] p-4">
              <p className="text-sm leading-7" style={{ color: "var(--app-card-foreground)" }}>
                Celda {selected}: IRD <b>{fmt(selectedCell.ird, 4)}</b> → <b style={{ color: COLOR_BY_LEVEL[selectedScenario.cls] }}>{fmt(selectedScenario.ird, 4)}</b> · {selectedScenario.cls}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {changed.length === 0 ? (
                <Badge tone="muted">Sin reclasificaciones en este escenario</Badge>
              ) : (
                changed.map((cell) => {
                  const previous = base.find((item) => item.id === cell.id);
                  return (
                    <span
                      key={cell.id}
                      className="rounded-full border px-3 py-1 text-xs"
                      style={{ borderColor: COLOR_BY_LEVEL[cell.cls], color: "var(--app-card-foreground)" }}
                    >
                      {cell.id}: {previous?.cls} → <b style={{ color: COLOR_BY_LEVEL[cell.cls] }}>{cell.cls}</b>
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Panel className="p-6">
          <SectionTitle
            eyebrow="Cruce de datos"
            title="Vulnerabilidad × Capacidad"
            description="La distribución muestra que varias celdas críticas combinan alta vulnerabilidad con baja capacidad territorial."
          />
          <div className="mt-4 flex flex-wrap gap-3 text-xs" style={{ color: "var(--app-muted-foreground)" }}>
            <Badge tone="primary">{correlationSummary}</Badge>
            <span>Haz clic sobre un punto para sincronizar la selección con la ficha técnica.</span>
          </div>
          <div className="mt-6 h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 24, bottom: 12, left: 4 }}>
                <CartesianGrid stroke="color-mix(in srgb, var(--app-border) 82%, transparent)" />
                <XAxis
                  type="number"
                  dataKey="V"
                  domain={[0.35, 0.82]}
                  tick={{ fill: "var(--app-muted-foreground)", fontSize: 12 }}
                  tickFormatter={(value) => fmt(value, 2)}
                  name="Vulnerabilidad"
                />
                <YAxis
                  type="number"
                  dataKey="C"
                  domain={[0.5, 0.86]}
                  tick={{ fill: "var(--app-muted-foreground)", fontSize: 12 }}
                  tickFormatter={(value) => fmt(value, 2)}
                  name="Capacidad"
                />
                <Tooltip
                  cursor={{ stroke: "var(--app-border)" }}
                  formatter={(value: number, name: string) => [fmt(value, 4), name]}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.id ?? "Celda"}
                  contentStyle={{
                    borderRadius: "16px",
                    border: "1px solid var(--app-border)",
                    backgroundColor: "var(--app-card)",
                    color: "var(--app-card-foreground)"
                  }}
                />
                <ReferenceLine x={0.62} stroke="color-mix(in srgb, var(--app-border) 80%, transparent)" strokeDasharray="4 4" />
                <ReferenceLine y={0.62} stroke="color-mix(in srgb, var(--app-border) 80%, transparent)" strokeDasharray="4 4" />
                <Scatter
                  data={base}
                  shape={(rawProps: unknown) => {
                    const props = rawProps as { cx?: number; cy?: number; payload?: DerivedCell };
                    const cell = props.payload;
                    if (!cell || props.cx === undefined || props.cy === undefined) return <g />;
                    const active = cell.id === selected;
                    return (
                      <g onClick={() => setSelected(cell.id)} style={{ cursor: "pointer" }}>
                        <circle
                          cx={props.cx}
                          cy={props.cy}
                          r={active ? 10 : 7}
                          fill={COLOR_BY_LEVEL[cell.cls]}
                          opacity={0.9}
                          stroke={active ? "var(--app-card-foreground)" : "white"}
                          strokeWidth={active ? 2.5 : 1.5}
                        />
                        <text
                          x={props.cx + 10}
                          y={props.cy - 8}
                          fontSize={11}
                          fontWeight={700}
                          fill="var(--app-card-foreground)"
                        >
                          {cell.id}
                        </text>
                      </g>
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-6">
          <SectionTitle
            eyebrow="Lectura analítica"
            title="Hallazgos del análisis"
            description="Síntesis operacional del archivo original para apoyar la conversación metodológica y la toma de decisiones."
          />
          <div className="mt-6 space-y-3">
            {findings.map((finding, index) => (
              <div key={finding} className="themed-muted-surface rounded-[20px] px-4 py-4">
                <div className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    style={{ backgroundColor: "color-mix(in srgb, var(--app-primary) 14%, white)", color: "var(--app-primary)" }}
                  >
                    {index + 1}
                  </span>
                  <p className="text-sm leading-7" style={{ color: "var(--app-card-foreground)" }}>
                    {finding}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-[20px] border px-4 py-4 text-sm leading-7" style={{ borderColor: "var(--app-border)", color: "var(--app-muted-foreground)" }}>
            Fuente interpretada desde el archivo de análisis entregado por el usuario. La vista quedó preparada como dashboard navegable dentro de Decision Hub.
          </div>
        </Panel>
      </div>

      <Panel className="p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
              Contexto metodológico
            </p>
            <h3 className="mt-2 text-2xl font-semibold" style={{ color: "var(--app-card-foreground)" }}>
              Lectura rápida para comité técnico
            </h3>
          </div>
          <Badge tone="primary">
            <Waves className="mr-2 h-3.5 w-3.5" />
            47 celdas evaluadas
          </Badge>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="themed-muted-surface rounded-[20px] px-4 py-4 text-sm leading-7" style={{ color: "var(--app-card-foreground)" }}>
            El modelo muestra pocos puntos realmente bajos y una franja amplia de casos medios muy cerca del umbral. Esa es la zona donde pequeñas pérdidas de capacidad disparan cambios de clase.
          </div>
          <div className="themed-muted-surface rounded-[20px] px-4 py-4 text-sm leading-7" style={{ color: "var(--app-card-foreground)" }}>
            El simulador deja ver que la estrategia no es solo bajar amenaza, sino intervenir capacidad y vulnerabilidad de manera localizada, especialmente en los corredores B-G e I.
          </div>
          <div className="themed-muted-surface rounded-[20px] px-4 py-4 text-sm leading-7" style={{ color: "var(--app-card-foreground)" }}>
            La vista puede servir como tablero de presentación, insumo para talleres o base para una siguiente fase con carga dinámica desde Excel o base de datos.
          </div>
        </div>
      </Panel>
    </div>
  );
}

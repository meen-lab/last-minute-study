"use client";

import { CheckCircle2, FileSpreadsheet, Image as ImageIcon, XCircle } from "lucide-react";
import { MathText } from "@/components/MathText";
import type {
  LpmBilingualText,
  LpmDeterministicCheck,
  LpmMathOptionValue,
  LpmMathRajah,
  LpmPernyataanItem,
} from "@/lib/lpm-types";

export type LangMode = "both" | "bm" | "en";

export function BilingualMathBlock({
  value,
  langMode,
  className = "",
  enClassName = "mt-1 text-slate-600 italic",
}: {
  value?: LpmBilingualText;
  langMode: LangMode;
  className?: string;
  enClassName?: string;
}) {
  if (!value) return null;
  if (typeof value === "string") {
    return (
      <div className={`whitespace-pre-line ${className}`}>
        <MathText text={value} />
      </div>
    );
  }
  const sameText = value.bm.trim() === value.en.trim();
  if (langMode === "bm" || (langMode === "both" && sameText)) {
    return (
      <div className={`whitespace-pre-line ${className}`}>
        <MathText text={value.bm} />
      </div>
    );
  }
  if (langMode === "en") {
    return (
      <div className={`whitespace-pre-line ${className}`}>
        <MathText text={value.en} />
      </div>
    );
  }
  return (
    <div className={className}>
      <div className="whitespace-pre-line font-semibold text-slate-950">
        <MathText text={value.bm} />
      </div>
      <div className={`whitespace-pre-line ${enClassName}`}>
        <MathText text={value.en} />
      </div>
    </div>
  );
}

function SvgCartesianPlot({
  koordinat,
}: {
  koordinat: Record<string, [number, number]>;
}) {
  const entries = Object.entries(koordinat);
  const xs = entries.map(([, [x]]) => x);
  const ys = entries.map(([, [, y]]) => y);
  const minX = Math.min(0, ...xs) - 1;
  const maxX = Math.max(12, ...xs) + 1;
  const minY = Math.min(0, ...ys) - 1;
  const maxY = Math.max(8, ...ys) + 1;

  const width = 320;
  const height = 210;
  const pad = 28;
  const toSvgX = (x: number) =>
    pad + ((x - minX) / (maxX - minX)) * (width - pad * 2);
  const toSvgY = (y: number) =>
    height - pad - ((y - minY) / (maxY - minY)) * (height - pad * 2);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto mt-3 w-full max-w-sm rounded-xl border border-slate-200 bg-white"
      role="img"
      aria-label="Cartesian Plane Plot"
    >
      {/* Grid */}
      {Array.from({ length: maxX - minX + 1 }, (_, i) => minX + i).map((gx) => (
        <line
          key={`gx-${gx}`}
          x1={toSvgX(gx)}
          y1={pad}
          x2={toSvgX(gx)}
          y2={height - pad}
          stroke={gx === 0 ? "#334155" : "#e2e8f0"}
          strokeWidth={gx === 0 ? 1.5 : 1}
        />
      ))}
      {Array.from({ length: maxY - minY + 1 }, (_, i) => minY + i).map((gy) => (
        <line
          key={`gy-${gy}`}
          x1={pad}
          y1={toSvgY(gy)}
          x2={width - pad}
          y2={toSvgY(gy)}
          stroke={gy === 0 ? "#334155" : "#e2e8f0"}
          strokeWidth={gy === 0 ? 1.5 : 1}
        />
      ))}
      {entries.map(([label, [x, y]]) => {
        const cx = toSvgX(x);
        const cy = toSvgY(y);
        const isP = label === "P";
        return (
          <g key={label}>
            <circle
              cx={cx}
              cy={cy}
              r={5}
              fill={isP ? "#4f46e5" : "#0f172a"}
            />
            <text
              x={cx + 7}
              y={cy - 6}
              fontSize="10"
              fontWeight="700"
              fill={isP ? "#4338ca" : "#0f172a"}
            >
              {label}({x}, {y})
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function SvgNetworkGraph({
  bucu,
  sisi,
}: {
  bucu: string[];
  sisi: Array<{ dari: string; ke: string; jarak_km?: number; pemberat?: number }>;
}) {
  const pos: Record<string, [number, number]> = {
    S: [70, 50],
    T: [175, 42],
    U: [275, 58],
    P: [82, 145],
    R: [185, 165],
    Q: [290, 140],
  };

  const fallbackCoords: Array<[number, number]> = [
    [60, 50],
    [180, 45],
    [290, 60],
    [65, 155],
    [180, 165],
    [285, 150],
  ];

  const coords: Record<string, [number, number]> = {};
  bucu.forEach((v, i) => {
    coords[v] = pos[v] ?? fallbackCoords[i % fallbackCoords.length];
  });

  return (
    <svg
      viewBox="0 0 360 205"
      className="mx-auto mt-3 w-full max-w-md rounded-xl border border-slate-200 bg-white"
      role="img"
      aria-label="Network Graph Diagram"
    >
      {sisi.map((edge, idx) => {
        const from = coords[edge.dari];
        const to = coords[edge.ke];
        if (!from || !to) return null;
        const mx = (from[0] + to[0]) / 2;
        const my = (from[1] + to[1]) / 2;
        const w = edge.jarak_km ?? edge.pemberat;
        return (
          <g key={`${edge.dari}-${edge.ke}-${idx}`}>
            <line
              x1={from[0]}
              y1={from[1]}
              x2={to[0]}
              y2={to[1]}
              stroke="#64748b"
              strokeWidth="2"
            />
            {w !== undefined ? (
              <>
                <rect
                  x={mx - 15}
                  y={my - 9}
                  width="30"
                  height="16"
                  rx="4"
                  fill="#ffffff"
                  stroke="#cbd5e1"
                />
                <text
                  x={mx}
                  y={my + 3}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {w} km
                </text>
              </>
            ) : null}
          </g>
        );
      })}
      {bucu.map((v) => {
        const pt = coords[v];
        return (
          <g key={v}>
            <circle
              cx={pt[0]}
              cy={pt[1]}
              r={14}
              fill="#4f46e5"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={pt[0]}
              y={pt[1] + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#ffffff"
            >
              {v}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function SvgPolylinePoints({
  titik,
  paksiX,
  paksiY,
}: {
  titik: Array<[number, number]>;
  paksiX?: string;
  paksiY?: string;
}) {
  const width = 340;
  const height = 200;
  const pad = 38;
  const maxX = Math.max(...titik.map((t) => t[0]), 1);
  const maxY = Math.max(...titik.map((t) => t[1]), 1);
  const toX = (x: number) => pad + (x / maxX) * (width - pad * 1.6);
  const toY = (y: number) => height - pad - (y / maxY) * (height - pad * 1.5);
  const pts = titik.map(([x, y]) => `${toX(x)},${toY(y)}`).join(" ");

  return (
    <div className="mt-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white"
        role="img"
        aria-label="Speed-Time Graph"
      >
        <line
          x1={pad}
          y1={16}
          x2={pad}
          y2={height - pad}
          stroke="#334155"
          strokeWidth="1.5"
        />
        <line
          x1={pad}
          y1={height - pad}
          x2={width - 16}
          y2={height - pad}
          stroke="#334155"
          strokeWidth="1.5"
        />
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.5"
          points={pts}
        />
        {titik.map(([x, y], idx) => (
          <g key={idx}>
            <circle cx={toX(x)} cy={toY(y)} r={4} fill="#1d4ed8" />
            <text
              x={toX(x) + 5}
              y={toY(y) - 6}
              fontSize="9"
              fontWeight="700"
              fill="#0f172a"
            >
              ({x}, {y})
            </text>
          </g>
        ))}
        {paksiX ? (
          <text
            x={width / 2}
            y={height - 10}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="600"
            fill="#475569"
          >
            {paksiX}
          </text>
        ) : null}
        {paksiY ? (
          <text
            x={10}
            y={14}
            fontSize="9.5"
            fontWeight="600"
            fill="#475569"
          >
            {paksiY}
          </text>
        ) : null}
      </svg>
    </div>
  );
}

export function LpmMathRajahCard({
  rajah,
  langMode,
}: {
  rajah: LpmMathRajah;
  langMode: LangMode;
}) {
  return (
    <section className="mt-4 rounded-2xl border-2 border-sky-200 bg-sky-50/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-sky-900">
          <ImageIcon className="h-4 w-4 text-sky-700" aria-hidden="true" />
          <span>{rajah.label || "Rajah / Diagram"}</span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold uppercase text-sky-800 ring-1 ring-sky-200">
          {rajah.jenis.replace(/_/g, " ")}
        </span>
      </div>

      {rajah.penerangan ? (
        <div className="mt-3 rounded-xl border border-sky-200 bg-white p-3.5 text-sm leading-relaxed text-slate-800">
          <BilingualMathBlock value={rajah.penerangan} langMode={langMode} />
        </div>
      ) : null}

      {rajah.jenis === "carta_hierarki" && rajah.tajuk && rajah.cabang ? (
        <div className="mt-3 flex flex-col items-center gap-3 rounded-xl border border-sky-200 bg-white p-4">
          <div className="rounded-xl border-2 border-slate-900 bg-slate-900 px-4 py-2 text-xs font-extrabold text-white">
            {rajah.tajuk}
          </div>
          <div className="grid w-full max-w-md grid-cols-1 gap-2.5 sm:grid-cols-2">
            {rajah.cabang.map((c) => (
              <div
                key={c}
                className="rounded-xl border-2 border-indigo-200 bg-indigo-50/70 px-3 py-2.5 text-center text-xs font-extrabold text-indigo-950"
              >
                {c}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {rajah.elemen && rajah.elemen.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {rajah.elemen.map((el, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="rounded-xl border-2 border-indigo-200 bg-white px-4 py-2 font-mono text-sm font-extrabold text-slate-950 shadow-xs">
                {el}
              </span>
              {i < rajah.elemen!.length - 1 ? (
                <span className="font-bold text-slate-400">→</span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {rajah.pernyataan ? (
        <div className="mt-3 rounded-xl border-2 border-indigo-200 bg-white p-4">
          <BilingualMathBlock value={rajah.pernyataan} langMode={langMode} />
        </div>
      ) : null}

      {rajah.data && Array.isArray(rajah.data) ? (
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2">
          <table className="w-full text-center text-sm font-semibold text-slate-900">
            <tbody>
              {rajah.data.map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-slate-100 last:border-0">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-3 py-2 ${
                        typeof cell === "string"
                          ? "bg-amber-50 font-extrabold text-indigo-700"
                          : ""
                      }`}
                    >
                      {String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {rajah.skim && rajah.skim.length > 0 ? (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rajah.skim.map((s, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
            >
              <BilingualMathBlock
                value={{ bm: s.nama_bm, en: s.nama_en }}
                langMode={langMode}
                className="border-b border-slate-100 pb-2 text-xs font-extrabold uppercase text-indigo-950"
              />
              <ul className="mt-2 space-y-1 text-xs text-slate-700">
                {s.butiran.map((b, bIdx) => (
                  <li key={bIdx}>
                    <BilingualMathBlock value={b} langMode={langMode} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      {rajah.koordinat ? <SvgCartesianPlot koordinat={rajah.koordinat} /> : null}

      {rajah.bucu && rajah.sisi ? (
        <SvgNetworkGraph bucu={rajah.bucu} sisi={rajah.sisi} />
      ) : null}

      {rajah.titik && rajah.titik.length > 0 ? (
        <SvgPolylinePoints
          titik={rajah.titik}
          paksiX={rajah.paksi_x}
          paksiY={rajah.paksi_y}
        />
      ) : null}

      {rajah.laluan && typeof rajah.laluan === "object" ? (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.entries(
            rajah.laluan as Record<
              string,
              Array<{ titik?: string; masa_minit: number | string; jarak_km: number }>
            >
          ).map(([rider, pts]) => (
            <div
              key={rider}
              className="rounded-xl border border-slate-200 bg-white p-3 text-xs"
            >
              <p className="font-extrabold text-slate-900">{rider}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {pts.map((pt, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-slate-100 px-2 py-1 font-mono font-semibold text-slate-800"
                  >
                    {pt.titik ? `${pt.titik}: ` : ""}({pt.masa_minit} min, {pt.jarak_km} km)
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {rajah.siri && rajah.siri.length > 0 ? (
        <div className="mt-3 space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700">
          {rajah.paksi_x ? (
            <p>
              <strong>Paksi-x:</strong> {rajah.paksi_x}
            </p>
          ) : null}
          {rajah.paksi_y ? (
            <p>
              <strong>Paksi-y:</strong> {rajah.paksi_y}
            </p>
          ) : null}
          {rajah.siri.map((sr, i) => (
            <p key={i}>
              <strong>{sr.nama}:</strong> {sr.penerangan}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function LpmMathJadualCard({
  jadual,
  langMode,
}: {
  jadual: unknown;
  langMode: LangMode;
}) {
  if (!jadual) return null;
  const items = Array.isArray(jadual)
    ? jadual.length > 0 &&
      typeof jadual[0] === "object" &&
      jadual[0] !== null &&
      !("baris" in jadual[0]) &&
      !("data" in jadual[0]) &&
      !("peserta" in jadual[0])
      ? [{ label: "Jadual Maklumat", baris: jadual }]
      : jadual
    : [jadual];

  return (
    <div className="mt-4 space-y-3">
      {items.map((tbl, idx) => {
        if (!tbl || typeof tbl !== "object") return null;
        const obj = tbl as Record<string, unknown>;
        const label =
          typeof obj.label === "string"
            ? obj.label
            : typeof obj.tajuk === "string"
            ? obj.tajuk
            : `Jadual ${idx + 1}`;
        const keterangan = obj.keterangan as LpmBilingualText | undefined;
        const baris = Array.isArray(obj.baris)
          ? (obj.baris as Array<Record<string, unknown>>)
          : null;
        const inferredCols =
          baris && baris.length > 0 && !("item_bm" in baris[0])
            ? Object.keys(baris[0])
            : null;
        const lajur = Array.isArray(obj.lajur)
          ? (obj.lajur as string[])
          : inferredCols;
        const dataObj =
          obj.data && typeof obj.data === "object"
            ? (obj.data as Record<string, unknown>)
            : null;
        const kandungan =
          obj.kandungan && typeof obj.kandungan === "object"
            ? (obj.kandungan as Record<
                string,
                Array<{ item_bm: string; item_en: string; amaun_rm: number | string }>
              >)
            : null;

        return (
          <section
            key={idx}
            className="rounded-xl border-2 border-slate-200 bg-slate-50/70 p-4"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-800">
              <FileSpreadsheet
                className="h-4 w-4 text-indigo-700"
                aria-hidden="true"
              />
              <span>{label}</span>
            </div>

            {keterangan ? (
              <BilingualMathBlock
                value={keterangan}
                langMode={langMode}
                className="mt-2 text-xs text-slate-700"
              />
            ) : null}

            {/* Standalone column chips (e.g. Sejarah Q28 Yang di-Pertuan Agong) */}
            {!baris && lajur && lajur.length > 0 ? (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {lajur.map((col) => (
                  <div
                    key={col}
                    className={`rounded-lg border px-3 py-2 text-center text-xs font-extrabold ${
                      col === "X"
                        ? "border-amber-300 bg-amber-50 text-amber-900"
                        : "border-slate-200 bg-white text-slate-900"
                    }`}
                  >
                    {col}
                  </div>
                ))}
              </div>
            ) : null}

            {/* Generic column + row table */}
            {baris ? (
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  {lajur ? (
                    <thead className="bg-slate-100 text-[11px] font-bold text-slate-700">
                      <tr>
                        {lajur.map((col) => (
                          <th key={col} className="px-3 py-2">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  ) : null}
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {baris.map((row, rIdx) => {
                      if ("item_bm" in row && "item_en" in row) {
                        return (
                          <tr key={rIdx}>
                            <td className="px-3 py-2 font-medium">
                              <BilingualMathBlock
                                value={{
                                  bm: String(row.item_bm),
                                  en: String(row.item_en),
                                }}
                                langMode={langMode}
                              />
                            </td>
                            <td className="px-3 py-2 font-bold">
                              {String(row.bilangan_pek ?? "")}
                            </td>
                          </tr>
                        );
                      }
                      const vals = Object.values(row);
                      return (
                        <tr key={rIdx}>
                          {vals.map((v, vIdx) => (
                            <td key={vIdx} className="px-3 py-2 font-medium">
                              {v === null ? (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                  ?
                                </span>
                              ) : typeof v === "object" &&
                                "bm" in v &&
                                "en" in v ? (
                                <BilingualMathBlock
                                  value={v as { bm: string; en: string }}
                                  langMode={langMode}
                                />
                              ) : (
                                <MathText text={String(v)} />
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}

            {/* Table 9.1 / 9.2 participant speed array */}
            {typeof obj.peserta === "string" &&
            Array.isArray(obj.masa_jam) &&
            Array.isArray(obj.jarak_km) ? (
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <p className="border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900">
                  Peserta: {obj.peserta}
                </p>
                <table className="w-full text-center text-xs">
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <th className="bg-slate-50 px-3 py-1.5 text-left font-bold text-slate-700">
                        Masa (jam) / Time (hour)
                      </th>
                      {(obj.masa_jam as number[]).map((m, i) => (
                        <td key={i} className="px-2.5 py-1.5 font-semibold">
                          {m}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-3 py-1.5 text-left font-bold text-slate-700">
                        Jarak (km) / Distance (km)
                      </th>
                      {(obj.jarak_km as number[]).map((d, i) => (
                        <td key={i} className="px-2.5 py-1.5 font-semibold">
                          {d}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : null}

            {/* Nested Key-Value Object Data (Jadual 1 & Jadual 3) */}
            {dataObj ? (
              <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
                {Object.entries(dataObj).map(([k, v]) => (
                  <div
                    key={k}
                    className="border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                  >
                    <p className="font-extrabold text-slate-900">{k}</p>
                    {v && typeof v === "object" && "bm" in v && "en" in v ? (
                      <BilingualMathBlock
                        value={v as { bm: string; en: string }}
                        langMode={langMode}
                        className="mt-1 text-slate-700"
                      />
                    ) : v && typeof v === "object" ? (
                      <div className="mt-1 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {Object.entries(v as Record<string, string[]>).map(
                          ([subK, list]) => (
                            <div
                              key={subK}
                              className="rounded bg-slate-50 px-2.5 py-1.5"
                            >
                              <p className="font-bold text-slate-800">{subK}</p>
                              <p className="text-slate-600">
                                {Array.isArray(list) ? list.join(", ") : String(list)}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-700">{String(v)}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : null}

            {/* Cashflow Jadual 6 kandungan */}
            {kandungan ? (
              <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
                {Object.entries(kandungan).map(([group, rows]) => (
                  <div key={group} className="space-y-1">
                    <p className="rounded bg-slate-100 px-2 py-1 text-[11px] font-extrabold uppercase text-slate-700">
                      {group.replace(/_/g, " ")}
                    </p>
                    {rows.map((r, rIdx) => (
                      <div
                        key={rIdx}
                        className="flex items-center justify-between gap-2 border-b border-slate-100 px-2 py-1 last:border-0"
                      >
                        <BilingualMathBlock
                          value={{ bm: r.item_bm, en: r.item_en }}
                          langMode={langMode}
                        />
                        <span className="shrink-0 font-mono font-bold text-slate-900">
                          RM{String(r.amaun_rm)}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

export function LpmMaklumatCard({
  maklumat,
}: {
  maklumat: string | string[] | Record<string, string>;
}) {
  if (typeof maklumat === "string") {
    return (
      <div className="mt-4 rounded-xl border-2 border-amber-200 bg-amber-50/60 px-4 py-3 text-sm font-bold text-slate-900">
        {maklumat}
      </div>
    );
  }
  if (Array.isArray(maklumat)) {
    return (
      <div className="mt-4 rounded-xl border-2 border-amber-200 bg-amber-50/50 p-4">
        <ul className="space-y-1.5 text-sm font-semibold text-slate-900">
          {maklumat.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="mt-4 space-y-2 rounded-xl border-2 border-amber-200 bg-amber-50/50 p-4 text-sm">
      {Object.entries(maklumat).map(([k, v]) => (
        <div key={k} className="flex items-start gap-2.5">
          <span className="inline-flex shrink-0 rounded bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white">
            {k}
          </span>
          <span className="font-medium text-slate-900">{v}</span>
        </div>
      ))}
    </div>
  );
}

export function LpmMathPernyataanList({
  pernyataan,
  langMode,
}: {
  pernyataan: LpmPernyataanItem[] | Record<string, string>;
  langMode: LangMode;
}) {
  if (!Array.isArray(pernyataan)) {
    return (
      <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        {Object.entries(pernyataan).map(([label, text]) => (
          <div key={label} className="flex items-start gap-2.5">
            <span className="inline-flex shrink-0 rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
              {label}
            </span>
            <span className="font-medium text-slate-900">{text}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
      {pernyataan.map((p) => (
        <div key={p.label} className="flex items-start gap-2.5">
          <span className="inline-flex shrink-0 rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
            {p.label}
          </span>
          <BilingualMathBlock
            value={{ bm: p.bm, en: p.en }}
            langMode={langMode}
          />
        </div>
      ))}
    </div>
  );
}

function MathOptionBody({
  val,
  langMode,
}: {
  val: LpmMathOptionValue;
  langMode: LangMode;
}) {
  if (typeof val === "string") {
    return <MathText text={val} />;
  }
  if (val && typeof val === "object") {
    if ("bm" in val && "en" in val) {
      return (
        <BilingualMathBlock
          value={val as { bm: string; en: string }}
          langMode={langMode}
          className="text-sm"
        />
      );
    }
    if ("w" in val && "p" in val) {
      const tbl = val as { w: number[]; p: number[] };
      return (
        <table className="mt-0.5 border border-slate-200 bg-white text-center text-xs">
          <tbody>
            <tr className="border-b border-slate-200">
              <th className="bg-slate-100 px-2 py-1 font-bold">w</th>
              {tbl.w.map((x, i) => (
                <td key={i} className="px-2.5 py-1">
                  {x}
                </td>
              ))}
            </tr>
            <tr>
              <th className="bg-slate-100 px-2 py-1 font-bold">p</th>
              {tbl.p.map((x, i) => (
                <td key={i} className="px-2.5 py-1">
                  {x}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      );
    }
    return (
      <div className="flex flex-wrap gap-3 text-xs font-semibold">
        {Object.entries(val).map(([k, v]) => (
          <span key={k}>
            <span className="capitalize text-slate-500">
              {k.replace(/_/g, " ")}:
            </span>{" "}
            {v && typeof v === "object" && "bm" in v && "en" in v ? (
              <BilingualMathBlock
                value={v as { bm: string; en: string }}
                langMode={langMode}
                className="inline"
              />
            ) : (
              <MathText text={String(v)} />
            )}
          </span>
        ))}
      </div>
    );
  }
  return <span>{String(val)}</span>;
}

export function LpmMathMcqOptions({
  nombor,
  pilihan,
  selectedOption,
  objectiveScore,
  langMode,
  onSelect,
}: {
  nombor: number;
  pilihan: Record<string, LpmMathOptionValue>;
  selectedOption: string;
  objectiveScore?: LpmDeterministicCheck["objectiveScore"];
  langMode: LangMode;
  onSelect: (opt: string) => void;
}) {
  const checkedItem = objectiveScore?.perItem[nombor];

  return (
    <div
      className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
      role="radiogroup"
      aria-label={`Pilihan jawapan soalan ${nombor}`}
    >
      {Object.entries(pilihan).map(([label, val]) => {
        const isSelected = selectedOption === label;
        const isCorrectKey = checkedItem?.correctAnswer === label;
        const isWrongPicked =
          checkedItem && isSelected && !checkedItem.isCorrect;

        return (
          <button
            key={label}
            type="button"
            onClick={() => onSelect(label)}
            className={`flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition ${
              isCorrectKey
                ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                : isWrongPicked
                ? "border-rose-500 bg-rose-50 text-rose-950"
                : isSelected
                ? "border-indigo-600 bg-indigo-50 text-indigo-950 shadow-xs"
                : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                isCorrectKey
                  ? "bg-emerald-600 text-white"
                  : isWrongPicked
                  ? "bg-rose-600 text-white"
                  : isSelected
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {label}
            </span>
            <div className="min-w-0 flex-1 pt-0.5 font-medium">
              <MathOptionBody val={val} langMode={langMode} />
            </div>
            {isCorrectKey ? (
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
            ) : isWrongPicked ? (
              <XCircle className="mt-1 h-4 w-4 shrink-0 text-rose-600" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import {
  BookOpenText,
  FileUser,
  Image as ImageIcon,
  Mail,
  Megaphone,
  MessageSquare,
  ScrollText,
  Star,
  Theater,
} from "lucide-react";
import type {
  LpmBahan,
  LpmBahanRangsanganGrafik,
  LpmBilingualText,
  LpmBiStimulus,
  LpmNovelOption,
  LpmPosterKandungan,
  LpmResumeButiran,
} from "@/lib/lpm-types";

interface PassageProps {
  title?: string;
  text: string | string[];
  source?: string;
  underlinedQuotes?: string[];
}

function renderParagraphWithHighlights(
  paragraph: string,
  quotes?: string[]
) {
  if (!quotes || quotes.length === 0) {
    return paragraph;
  }

  for (const quote of quotes) {
    const idx = paragraph.indexOf(quote);
    if (idx !== -1) {
      const before = paragraph.slice(0, idx);
      const after = paragraph.slice(idx + quote.length);
      return (
        <>
          {before}
          <span className="rounded bg-amber-100 px-1 font-medium underline decoration-indigo-600 decoration-2 underline-offset-4">
            {quote}
          </span>
          {after}
        </>
      );
    }
  }
  return paragraph;
}

export function LpmPassageCard({
  title,
  text,
  source,
  underlinedQuotes,
}: PassageProps) {
  const paragraphs = Array.isArray(text) ? text : [text];

  return (
    <section className="mt-4 rounded-xl border-2 border-amber-200 bg-amber-50/50 p-4 sm:p-5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
        <BookOpenText className="h-4 w-4 text-amber-700" aria-hidden="true" />
        <span>{title || "Petikan"}</span>
      </div>
      <div className="mt-2.5 space-y-3 border-l-4 border-amber-400 pl-4 text-sm leading-relaxed text-slate-900 sm:text-base">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{renderParagraphWithHighlights(para, underlinedQuotes)}</p>
        ))}
      </div>
      {source ? (
        <p className="mt-3 text-right text-xs font-medium italic text-slate-600">
          — {source}
        </p>
      ) : null}
    </section>
  );
}

export function LpmGraphicStimulus({
  stimulus,
}: {
  stimulus: LpmBahanRangsanganGrafik;
}) {
  const top = stimulus.elemen.filter((e) => e.posisi === "atas");
  const bottom = stimulus.elemen.filter((e) => e.posisi !== "atas");

  return (
    <section
      aria-label="Bahan Rangsangan Grafik"
      className="mt-4 space-y-3 rounded-2xl border-2 border-sky-200 bg-sky-50/40 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-900">
        <ImageIcon className="h-4 w-4 text-sky-700" aria-hidden="true" />
        <span>Bahan Rangsangan Grafik</span>
      </div>

      {top.map((item, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-sky-200 bg-white p-3.5 text-sm text-slate-800"
        >
          <span className="inline-block rounded bg-sky-100 px-2 py-0.5 text-[11px] font-bold uppercase text-sky-900">
            Ilustrasi Utama
          </span>
          <p className="mt-1.5 leading-relaxed">{item.penerangan}</p>
        </div>
      ))}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {bottom.map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between rounded-xl border-2 border-indigo-200 bg-white p-4 shadow-xs"
          >
            <div>
              <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-indigo-900">
                {item.jenis.replace(/_/g, " ")}
              </span>
              {item.teks && item.teks.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.teks.map((line, lineIdx) => (
                    <span
                      key={lineIdx}
                      className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                        lineIdx === 0
                          ? "bg-slate-950 text-white"
                          : "border border-indigo-200 bg-indigo-50 text-indigo-950"
                      }`}
                    >
                      {line}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              {item.penerangan}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function isResumeContent(
  kandungan: LpmBahan["kandungan"]
): kandungan is {
  pemohon?: { nama: string; alamat: string };
  butiran?: LpmResumeButiran[];
} {
  return Boolean(kandungan && "butiran" in kandungan);
}

function isPosterContent(
  kandungan: LpmBahan["kandungan"]
): kandungan is LpmPosterKandungan {
  return Boolean(
    kandungan &&
      ("soalan_promosi" in kandungan || "syarat_kelayakan" in kandungan)
  );
}

export function LpmBahanCard({ bahan }: { bahan: LpmBahan }) {
  const headerBadge = [
    bahan.label,
    bahan.markah ? `[${bahan.markah} Markah]` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  if (bahan.jenis === "petikan" && bahan.teks) {
    return (
      <LpmPassageCard
        title={headerBadge || "Petikan"}
        text={bahan.teks}
        source={bahan.sumber}
      />
    );
  }

  if (bahan.jenis === "grafik") {
    return (
      <section className="mt-4 rounded-xl border-2 border-sky-200 bg-sky-50/40 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide text-sky-900">
          <span className="inline-flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-sky-700" aria-hidden="true" />
            {headerBadge} {bahan.tajuk ? `— ${bahan.tajuk}` : ""}
          </span>
        </div>
        {bahan.elemen_teks && bahan.elemen_teks.length > 0 ? (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {bahan.elemen_teks.map((box, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-sky-200 bg-white p-3.5 text-xs leading-relaxed text-slate-900 sm:text-sm"
              >
                {box}
              </div>
            ))}
          </div>
        ) : null}
        {bahan.penerangan_visual ? (
          <p className="mt-3 text-xs italic text-slate-600">
            Visual: {bahan.penerangan_visual}
          </p>
        ) : null}
        {bahan.sumber ? (
          <p className="mt-1.5 text-right text-xs font-medium italic text-slate-600">
            — {bahan.sumber}
          </p>
        ) : null}
      </section>
    );
  }

  if (bahan.jenis === "resume" && isResumeContent(bahan.kandungan)) {
    const { pemohon, butiran } = bahan.kandungan;
    return (
      <section className="mt-4 rounded-xl border-2 border-slate-300 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-800">
            <FileUser className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <span>
              {headerBadge} — {bahan.tajuk || "RESUME"}
            </span>
          </div>
        </div>
        {pemohon ? (
          <div className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm">
            <p className="font-bold text-slate-950">{pemohon.nama}</p>
            <p className="text-xs text-slate-600">{pemohon.alamat}</p>
          </div>
        ) : null}
        <div className="mt-3 space-y-2.5">
          {butiran?.map((item) => (
            <div
              key={item.nombor}
              className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-900">
                {item.nombor}. {item.tajuk}
              </p>
              {Array.isArray(item.teks) ? (
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-800">
                  {item.teks.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-slate-800">{item.teks}</p>
              )}
            </div>
          ))}
        </div>
        {bahan.sumber ? (
          <p className="mt-3 text-right text-xs font-medium italic text-slate-600">
            — {bahan.sumber}
          </p>
        ) : null}
      </section>
    );
  }

  if (bahan.jenis === "drama") {
    return (
      <section className="mt-4 rounded-xl border-2 border-purple-200 bg-purple-50/40 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-purple-900">
          <Theater className="h-4 w-4 text-purple-700" aria-hidden="true" />
          <span>{headerBadge || "Drama"}</span>
        </div>
        {bahan.korus && bahan.korus.length > 0 ? (
          <div className="mt-3 rounded-lg border border-purple-200 bg-white p-3 text-sm italic text-purple-950">
            <span className="mb-1 block text-[11px] font-bold uppercase not-italic text-purple-700">
              Korus
            </span>
            {bahan.korus.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        ) : null}
        {bahan.latar_dan_arahan && bahan.latar_dan_arahan.length > 0 ? (
          <div className="mt-2.5 space-y-1 text-xs italic text-slate-600">
            {bahan.latar_dan_arahan.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        ) : null}
        {bahan.dialog && bahan.dialog.length > 0 ? (
          <div className="mt-3 space-y-2">
            {bahan.dialog.map((d, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-purple-100 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              >
                <span className="font-extrabold text-purple-900">
                  {d.watak}:{" "}
                </span>
                <span>{d.teks}</span>
              </div>
            ))}
          </div>
        ) : null}
        {bahan.sumber ? (
          <p className="mt-3 text-right text-xs font-medium italic text-slate-600">
            — {bahan.sumber}
          </p>
        ) : null}
      </section>
    );
  }

  if (bahan.jenis === "sajak") {
    return (
      <section className="mt-4 rounded-xl border-2 border-rose-200 bg-rose-50/40 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-900">
          <ScrollText className="h-4 w-4 text-rose-700" aria-hidden="true" />
          <span>{headerBadge || "Sajak"}</span>
        </div>
        {bahan.tajuk ? (
          <h3 className="mt-3 text-base font-extrabold text-slate-950">
            {bahan.tajuk}
          </h3>
        ) : null}
        <div className="mt-3 space-y-4 rounded-xl border border-rose-200 bg-white p-4 text-sm leading-relaxed text-slate-900">
          {bahan.rangkap?.map((stanza, idx) => (
            <div key={idx}>
              {stanza.map((line, lineIdx) => (
                <p key={lineIdx}>{line}</p>
              ))}
            </div>
          ))}
        </div>
        {bahan.pengarang ? (
          <p className="mt-2.5 text-right text-xs font-medium italic text-slate-600">
            — {bahan.pengarang}
            {bahan.lokasi ? `, ${bahan.lokasi}` : ""}
          </p>
        ) : null}
      </section>
    );
  }

  if (bahan.jenis === "poster" && isPosterContent(bahan.kandungan)) {
    const p = bahan.kandungan;
    return (
      <section className="mt-4 rounded-xl border-2 border-indigo-200 bg-indigo-50/40 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-900">
          <Megaphone className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          <span>{headerBadge || "Poster"}</span>
        </div>
        <div className="mt-3 rounded-xl border-2 border-indigo-300 bg-white p-4 text-center sm:p-5">
          <h3 className="text-base font-extrabold text-indigo-950">
            {bahan.tajuk}
          </h3>
          {p.soalan_promosi ? (
            <div className="mt-2 space-y-0.5 text-sm font-semibold text-slate-800">
              {p.soalan_promosi.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          ) : null}
          {p.syarat_kelayakan ? (
            <ul className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-left text-xs text-slate-800">
              {p.syarat_kelayakan.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
          ) : null}
          {p.kelebihan ? (
            <div className="mt-3 inline-block rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-extrabold text-white">
              {p.kelebihan}
            </div>
          ) : null}
          {p.seruan ? (
            <div className="mt-3 space-y-0.5 text-xs font-bold text-indigo-900">
              {p.seruan.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          ) : null}
          {p.maklumat_hubungan ? (
            <p className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-600">
              Hubungi: {p.maklumat_hubungan.pegawai} ·{" "}
              {p.maklumat_hubungan.nombor_telefon} ·{" "}
              {p.maklumat_hubungan.laman_sesawang}
            </p>
          ) : null}
        </div>
        {bahan.penerangan_visual ? (
          <p className="mt-2 text-xs italic text-slate-600">
            Visual: {bahan.penerangan_visual}
          </p>
        ) : null}
      </section>
    );
  }

  if (bahan.jenis === "dialog" && bahan.dialog) {
    return (
      <section className="mt-4 rounded-xl border-2 border-emerald-200 bg-emerald-50/40 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-900">
          <MessageSquare
            className="h-4 w-4 text-emerald-700"
            aria-hidden="true"
          />
          <span>{headerBadge || "Dialog"}</span>
        </div>
        <div className="mt-3 space-y-2">
          {bahan.dialog.map((line, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <span className="font-extrabold text-emerald-900">
                {line.watak}:{" "}
              </span>
              <span>{line.teks}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return null;
}

export function LpmNovelList({ novels }: { novels: LpmNovelOption[] }) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {novels.map((novel) => (
        <div
          key={novel.kod}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
        >
          <span className="font-extrabold text-indigo-900">({novel.kod}) </span>
          <span className="font-bold text-slate-900">{novel.judul}</span>
          <span className="text-slate-600"> — {novel.pengarang}</span>
        </div>
      ))}
    </div>
  );
}

function renderStimulusText(value: LpmBilingualText) {
  if (typeof value === "string") {
    return value;
  }
  if (value.bm.trim() === value.en.trim()) {
    return value.bm;
  }
  return (
    <>
      <span className="block font-semibold text-slate-950">{value.bm}</span>
      <span className="mt-1 block text-slate-600">{value.en}</span>
    </>
  );
}

export function LpmBiStimulusCard({ stimulus }: { stimulus: LpmBiStimulus }) {
  const paragraphs: LpmBilingualText[] = stimulus.teks
    ? Array.isArray(stimulus.teks)
      ? stimulus.teks
      : [stimulus.teks]
    : stimulus.ringkasan
    ? [stimulus.ringkasan]
    : stimulus.penerangan
    ? [stimulus.penerangan]
    : [];

  if (
    stimulus.jenis === "keratan_akhbar" ||
    stimulus.jenis === "poster_gambar" ||
    stimulus.jenis === "kolaj_poster"
  ) {
    return (
      <section className="mt-4 rounded-xl border-2 border-amber-200 bg-amber-50/40 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wide text-amber-950">
          <span>{stimulus.jenis.replace(/_/g, " ")}</span>
        </div>
        {stimulus.tajuk_utama ? (
          <div className="mt-2.5 rounded-lg border border-amber-300 bg-white px-3.5 py-2.5 text-center text-sm font-black tracking-wide text-slate-950">
            {stimulus.tajuk_utama}
          </div>
        ) : null}
        {stimulus.teks_dalam_gambar && stimulus.teks_dalam_gambar.length > 0 ? (
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {stimulus.teks_dalam_gambar.map((txt, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              >
                {txt}
              </div>
            ))}
          </div>
        ) : null}
        {stimulus.penerangan ? (
          <p className="mt-2.5 rounded-lg border border-amber-200 bg-white p-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
            {renderStimulusText(stimulus.penerangan)}
          </p>
        ) : null}
        {stimulus.sumber ? (
          <p className="mt-2 text-right text-xs font-medium italic text-slate-600">
            — {stimulus.sumber}
          </p>
        ) : null}
      </section>
    );
  }

  if (stimulus.jenis === "emel") {
    return (
      <section className="mt-4 rounded-xl border-2 border-indigo-200 bg-indigo-50/40 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-900">
          <Mail className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          <span>Email from {stimulus.pengirim || "Friend"}</span>
        </div>
        <div className="mt-3 space-y-2.5 rounded-xl border border-indigo-200 bg-white p-4 text-sm leading-relaxed text-slate-900">
          {paragraphs.map((line, i) => (
            <p key={i}>{renderStimulusText(line)}</p>
          ))}
        </div>
      </section>
    );
  }

  if (stimulus.jenis === "notis") {
    return (
      <section className="mt-4 rounded-xl border-2 border-amber-200 bg-amber-50/50 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
          <Megaphone className="h-4 w-4 text-amber-700" aria-hidden="true" />
          <span>Bulletin Board Notice</span>
        </div>
        <div className="mt-3 rounded-xl border border-amber-300 bg-white p-4 text-sm text-slate-900">
          {stimulus.tajuk ? (
            <h3 className="text-base font-extrabold text-slate-950">
              {stimulus.tajuk}
            </h3>
          ) : null}
          {paragraphs.map((line, i) => (
            <p key={i} className="mt-1.5">
              {renderStimulusText(line)}
            </p>
          ))}
          {stimulus.soalan_panduan ? (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs font-medium text-slate-700 sm:text-sm">
              {stimulus.soalan_panduan.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="mt-4 rounded-xl border-2 border-sky-200 bg-sky-50/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide text-sky-950">
        <span>{stimulus.tajuk || stimulus.jenis.replace(/_/g, " ")}</span>
        {stimulus.penarafan_bintang ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            {stimulus.penarafan_bintang}
          </span>
        ) : null}
      </div>

      {stimulus.produk || stimulus.pengulas ? (
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-700">
          {stimulus.produk ? (
            <span className="rounded bg-white px-2 py-0.5 font-semibold border border-slate-200">
              Product: {stimulus.produk}
              {stimulus.saiz ? ` (Size ${stimulus.saiz})` : ""}
            </span>
          ) : null}
          {stimulus.pengulas ? (
            <span className="rounded bg-white px-2 py-0.5 font-semibold border border-slate-200">
              Reviewer: {stimulus.pengulas}
              {stimulus.jumlah_ulasan ? ` (${stimulus.jumlah_ulasan} reviews)` : ""}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3 space-y-2 rounded-xl border border-sky-200 bg-white p-4 text-sm leading-relaxed text-slate-900 sm:text-base">
        {paragraphs.map((line, i) => (
          <p key={i}>{renderStimulusText(line)}</p>
        ))}
      </div>

      {stimulus.watak || stimulus.sumber ? (
        <p className="mt-2 text-right text-xs font-medium italic text-slate-600">
          — {stimulus.watak || stimulus.sumber}
        </p>
      ) : null}
    </section>
  );
}

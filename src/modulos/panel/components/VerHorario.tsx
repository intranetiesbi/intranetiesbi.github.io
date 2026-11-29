import { useState } from 'react';
import { Printer } from 'lucide-react';
import TablaHorario, { type HoraHorario } from '../../../nucleo/horario/TablaHorario';
import type { FilaHorario, Sustitucion } from '../api';

interface Props {
  docentes: { email: string; nombre: string }[];
  horarios: FilaHorario[];
  sustituciones: Sustitucion[];
}

/** Horario semanal de cualquier docente, con lo guardado desde el PDF de Séneca (y el prestado si es sustituto). */
export default function VerHorario({ docentes, horarios, sustituciones }: Props) {
  const [email, setEmail] = useState('');
  const nombreDe = (e: string) => docentes.find((d) => d.email === e)?.nombre || e;
  const activa = (f: (s: Sustitucion) => boolean) => sustituciones.find((s) => s.estado === 'ACTIVA' && f(s));
  const sustituyeA = email ? activa((s) => s.sustituto === email) : undefined;
  const deBaja = email ? activa((s) => s.titular === email) : undefined;
  const propias = horarios.filter((f) => String(f[0]).toLowerCase() === email);
  // El sustituto sin horario propio usa el del titular
  const filas = !propias.length && sustituyeA ? horarios.filter((f) => String(f[0]).toLowerCase() === sustituyeA.titular) : propias;
  const horas: HoraHorario[] = filas.map((f) => ({ dia: f[1], desde: f[2], hasta: f[3], grupo: f[4], aula: f[5] || '' }));
  const clases = horas.filter((h) => !h.grupo.startsWith('GUARDIA')).length;

  return (
    <section id="horario-docente" className="bg-white border border-slate-200 rounded-2xl p-4 text-sm space-y-3 print:border-0 print:p-0">
      {/* Al imprimir sale solo este horario, no el resto del panel */}
      <style>{'@page { size: A4 portrait; margin: 12mm; } @media print { body * { visibility: hidden; } #horario-docente, #horario-docente * { visibility: visible; } #horario-docente { position: absolute; left: 0; top: 0; width: 100%; } }'}</style>
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <h2 className="text-sm font-bold mr-auto">Ver el horario de un docente</h2>
        <select value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Docente"
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm bg-white max-w-xs">
          <option value="">Elija un docente…</option>
          {docentes.map((d) => <option key={d.email} value={d.email}>{d.nombre}</option>)}
        </select>
        <button onClick={() => window.print()} disabled={!horas.length}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold hover:bg-slate-50 disabled:opacity-50">
          <Printer className="w-4 h-4" /> Imprimir
        </button>
      </div>
      {email && (
        <>
          <div>
            <h3 className="text-sm font-bold">Horario de {nombreDe(email)}</h3>
            {horas.length > 0 && (
              <p className="text-xs text-slate-500">{clases} horas de clase y {horas.length - clases} de guardia a la semana.</p>
            )}
            {filas !== propias && sustituyeA && (
              <p className="text-xs text-slate-600">Es el horario de <strong>{nombreDe(sustituyeA.titular)}</strong>, a quien sustituye.</p>
            )}
            {deBaja && (
              <p className="text-xs text-slate-600">Está de baja: este horario lo cubre <strong>{nombreDe(deBaja.sustituto)}</strong>.</p>
            )}
          </div>
          {horas.length ? <TablaHorario horas={horas} /> : (
            <p className="text-slate-500">No tiene horario guardado. Se carga subiendo el PDF de Séneca aquí arriba.</p>
          )}
        </>
      )}
    </section>
  );
}

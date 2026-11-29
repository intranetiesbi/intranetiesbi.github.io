import { useState } from 'react';
import { ahoraIntranet } from '../RelojPruebas';
import { etiquetaGrupo } from '../../modulos/panel/api';

export interface HoraHorario { dia: number; desde: string; hasta: string; grupo: string; aula: string }

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

/**
 * Horario semanal de un docente: tabla de lunes a viernes (también al imprimir) y, en el móvil, un día cada vez.
 * Lo usan «Mi horario» (Guardias) y Panel → Horarios.
 */
export default function TablaHorario({ horas }: { horas: HoraHorario[] }) {
  // En el móvil se ve un día cada vez: hoy (o el lunes en fin de semana)
  const [diaMovil, setDiaMovil] = useState(() => { const d = new Date(ahoraIntranet()).getDay(); return d >= 1 && d <= 5 ? d : 1; });
  const franjas = Array.from(new Set(horas.map((h) => h.desde + '-' + h.hasta))).sort();
  const delDia = horas.filter((h) => h.dia === diaMovil).sort((a, b) => a.desde.localeCompare(b.desde));

  return (
    <>
      <div className="sm:hidden print:hidden space-y-2">
        <div className="grid grid-cols-5 gap-1" role="tablist" aria-label="Día de la semana">
          {DIAS.map((d, i) => (
            <button key={d} role="tab" aria-selected={diaMovil === i + 1} onClick={() => setDiaMovil(i + 1)}
              className={'min-h-[44px] rounded-xl text-sm font-semibold border ' + (diaMovil === i + 1 ? 'bg-sky-700 text-white border-sky-700' : 'bg-white text-slate-700 border-slate-200')}>
              {d.slice(0, 2)}
            </button>
          ))}
        </div>
        <div className="text-sm font-semibold text-slate-700">{DIAS[diaMovil - 1]}</div>
        {delDia.length === 0 ? (
          <p className="text-sm text-slate-500">Sin clases este día.</p>
        ) : (
          <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {delDia.map((h, k) => (
              <li key={k} className={'flex items-center gap-3 px-3 py-2.5 text-sm ' + (/^GUARDIA/.test(h.grupo) ? 'bg-amber-50' : '')}>
                <span className="tabular-nums font-semibold w-28 shrink-0">{h.desde}–{h.hasta}</span>
                <span className="font-semibold">{etiquetaGrupo(h.grupo)}</span>
                {h.aula && <span className="text-slate-500">· {h.aula}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="hidden sm:block print:block overflow-x-auto">
        <table className="w-full border-collapse text-xs min-w-[640px] print:min-w-0">
          <thead>
            <tr>
              <th className="border border-slate-200 bg-slate-50 px-2 py-1.5 w-24 text-left">Hora</th>
              {DIAS.map((d) => <th key={d} className="border border-slate-200 bg-slate-50 px-2 py-1.5 text-left">{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {franjas.map((f) => {
              const [desde, hasta] = f.split('-');
              return (
                <tr key={f}>
                  <td className="border border-slate-200 px-2 py-1.5 tabular-nums font-semibold whitespace-nowrap">{desde}–{hasta}</td>
                  {DIAS.map((_, i) => {
                    const aqui = horas.filter((h) => h.dia === i + 1 && h.desde === desde && h.hasta === hasta);
                    const guardia = aqui.some((h) => /^GUARDIA/.test(h.grupo));
                    return (
                      <td key={i} className={'border border-slate-200 px-2 py-1.5 align-top ' + (guardia ? 'bg-amber-50' : '')}>
                        {aqui.map((h, k) => (
                          <div key={k}>
                            <span className="font-semibold">{etiquetaGrupo(h.grupo)}</span>
                            {h.aula && <span className="text-slate-500"> · {h.aula}</span>}
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

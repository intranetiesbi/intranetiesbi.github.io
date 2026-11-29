import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { llamarApi } from '../api';
import TablaHorario, { type HoraHorario } from '../../../nucleo/horario/TablaHorario';
import type { Avisar, UsuarioGuardias } from '../tipos';

type Hora = HoraHorario;
interface Props { usuario: UsuarioGuardias; avisar: Avisar }

/** Horario semanal del docente (el de Séneca, con las horas prestadas si es sustituto). Jefatura puede ver el de cualquiera. */
export default function MiHorario({ usuario, avisar }: Props) {
  const [email, setEmail] = useState(usuario.email);
  const [horas, setHoras] = useState<Hora[] | null>(null);
  const [sustituyeA, setSustituyeA] = useState('');
  const [profesorado, setProfesorado] = useState<{ email: string; nombre: string }[]>([]);

  useEffect(() => {
    if (!usuario.jefatura) return;
    llamarApi<{ profesorado: { email: string; nombre: string }[] }>('profesorado').then((r) => { if (r.ok) setProfesorado(r.profesorado); });
  }, [usuario.jefatura]);

  useEffect(() => {
    let vigente = true;
    setHoras(null);
    llamarApi<{ horas: Hora[]; sustituyeA?: string }>('miHorario', email !== usuario.email ? { email } : {}).then((r) => {
      if (!vigente) return;
      if (!r.ok) { avisar(r.mensaje || 'No se ha podido cargar el horario.', true); setHoras([]); return; }
      setHoras(r.horas);
      setSustituyeA(r.sustituyeA || '');
    });
    return () => { vigente = false; };
  }, [email, usuario.email, avisar]);

  const nombre = email === usuario.email ? usuario.nombre : profesorado.find((p) => p.email === email)?.nombre || email;

  return (
    <div className="space-y-4">
      <style>{'@page { size: A4 portrait; margin: 12mm; }'}</style>
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {usuario.jefatura && profesorado.length > 0 && (
          <select value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Docente"
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm bg-white max-w-xs">
            <option value={usuario.email}>Mi horario</option>
            {profesorado.filter((p) => p.email !== usuario.email).map((p) => <option key={p.email} value={p.email}>{p.nombre}</option>)}
          </select>
        )}
        <button onClick={() => window.print()} disabled={!horas || !horas.length}
          className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold hover:bg-slate-50 disabled:opacity-50">
          <Printer className="w-4 h-4" /> Imprimir
        </button>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 print:border-0 print:p-0">
        <h2 className="text-sm font-bold">Horario de {nombre}</h2>
        {sustituyeA && (
          <p className="text-xs text-slate-600 -mt-2">
            Es el horario de <strong>{sustituyeA}</strong>: lo cubre usted mientras dure la sustitución.
          </p>
        )}
        {horas === null ? (
          <p className="text-sm text-slate-500">Cargando…</p>
        ) : !horas.length ? (
          <p className="text-sm text-slate-500">No hay horario cargado. Se carga desde el PDF de Séneca en el Panel del centro.</p>
        ) : (
          <TablaHorario horas={horas} />
        )}
      </section>
    </div>
  );
}

/**
 * Módulos de la intranet. Cada uno vive en src/modulos/<id> y se carga solo cuando se entra en él.
 * Para añadir uno: crear su carpeta, ponerlo aquí y en CARGADORES de src/App.tsx.
 */
import type { LucideIcon } from 'lucide-react';
import { ShieldCheck, DoorOpen, CalendarClock, Settings2 } from 'lucide-react';
import { ES_ENTORNO_PRUEBAS } from '../config/entorno';

/**
 * Módulos que aún no se usan en el centro se ven en PRODUCCIÓN apagados con «Próximamente» y no se puede entrar.
 * Guardias sigue apagado (decisión de Miguel Ángel, 28/11/2026); Salidas se activó un momento el 29/11/2026 y se volvió a apagar.
 * Para abrir uno en el centro, poner aquí true.
 */
const SALIDAS_EN_EL_CENTRO = false;
const GUARDIAS_EN_EL_CENTRO = false;

export type IdModulo = 'convivencia' | 'salidas' | 'guardias' | 'panel';

export interface Modulo {
  id: IdModulo;
  nombre: string;
  descripcion: string;
  icono: LucideIcon;
  disponible: boolean;
  /** Solo para los administradores del panel */
  soloPanel?: boolean;
}

export const MODULOS: Modulo[] = [
  {
    id: 'convivencia',
    nombre: 'Convivencia',
    descripcion: 'Partes, carnet de puntos, sanciones, Aula PAC y tutoría.',
    icono: ShieldCheck,
    disponible: true,
  },
  {
    id: 'salidas',
    nombre: 'Salidas al baño',
    descripcion: 'Autorizar y registrar las salidas del alumnado durante las clases.',
    icono: DoorOpen,
    disponible: ES_ENTORNO_PRUEBAS || SALIDAS_EN_EL_CENTRO,
  },
  {
    id: 'guardias',
    nombre: 'Guardias',
    descripcion: 'Ausencias del profesorado y cobertura de guardias.',
    icono: CalendarClock,
    disponible: ES_ENTORNO_PRUEBAS || GUARDIAS_EN_EL_CENTRO,
  },
  {
    id: 'panel',
    nombre: 'Panel del centro',
    descripcion: 'Profesorado, permisos de cada módulo y horarios.',
    icono: Settings2,
    disponible: true,
    soloPanel: true,
  },
];

import { FolderOpen, Image as ImageIcon, Sparkles, Zap, Layers } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { cn } from '../utils/cn';

export function HomeView() {
  const setView = useAppStore((s) => s.setView);

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <div className="text-center mb-10 animate-slide-up">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-medium mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          Optimización profesional para web
        </div>
        <h2 className="text-3xl font-bold tracking-tight">¿Cómo quieres optimizar hoy?</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Reduce el peso de tus imágenes hasta un 80% sin pérdida visible de calidad. Convierte
          a WebP o AVIF para los formatos web modernos más eficientes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ModeCard
          icon={<Layers className="h-7 w-7" />}
          title="Modo Lote"
          subtitle="Optimizar carpeta completa"
          description="Selecciona una carpeta y optimiza decenas o cientos de imágenes en paralelo con la misma configuración."
          bullets={['Escaneo recursivo', 'Procesamiento en paralelo', 'Reporte detallado de ahorros']}
          accent="from-brand-500 to-brand-700"
          onClick={() => setView('batch')}
        />
        <ModeCard
          icon={<ImageIcon className="h-7 w-7" />}
          title="Modo Individual"
          subtitle="Drag & drop"
          description="Arrastra una imagen, ajusta los parámetros y compara el resultado antes/después con un slider interactivo."
          bullets={['Vista previa en vivo', 'Slider before/after', 'Guardar donde quieras']}
          accent="from-emerald-500 to-teal-700"
          onClick={() => setView('single')}
        />
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
        <FeatureRow
          icon={<Zap className="h-5 w-5" />}
          title="Rápido"
          text="Procesamiento nativo con Sharp + concurrencia controlada."
        />
        <FeatureRow
          icon={<FolderOpen className="h-5 w-5" />}
          title="Sin enviar nada"
          text="100% local. Tus imágenes nunca salen de tu computadora."
        />
        <FeatureRow
          icon={<Sparkles className="h-5 w-5" />}
          title="Calidad cuidada"
          text="Lanczos3, MozJPEG y configuraciones óptimas por formato."
        />
      </div>
    </div>
  );
}

interface ModeCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
  bullets: string[];
  accent: string;
  onClick: () => void;
}

function ModeCard({ icon, title, subtitle, description, bullets, accent, onClick }: ModeCardProps) {
  return (
    <button
      onClick={onClick}
      className="group card text-left p-6 transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-500"
    >
      <div
        className={cn(
          'inline-flex h-14 w-14 items-center justify-center rounded-xl text-white bg-gradient-to-br shadow-sm',
          accent,
        )}
      >
        {icon}
      </div>
      <h3 className="mt-4 text-xl font-semibold">{title}</h3>
      <div className="text-sm text-brand-600 dark:text-brand-400 font-medium">{subtitle}</div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
      <ul className="mt-4 space-y-1.5 text-sm">
        {bullets.map((b) => (
          <li key={b} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            {b}
          </li>
        ))}
      </ul>
      <div className="mt-5 text-sm font-medium text-brand-600 dark:text-brand-400 group-hover:translate-x-0.5 transition-transform">
        Empezar →
      </div>
    </button>
  );
}

function FeatureRow({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="card p-4 flex gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 shrink-0">
        {icon}
      </div>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-slate-600 dark:text-slate-400">{text}</div>
      </div>
    </div>
  );
}

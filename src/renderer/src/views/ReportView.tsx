import { useMemo, useState } from 'react';
import {
  FolderOpen,
  Download,
  CheckCircle2,
  XCircle,
  TrendingDown,
  Hash,
  Clock,
  ArrowUpDown,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useAppStore } from '../stores/appStore';
import { StatCard } from '../components/Shared/StatCard';
import { FormatBadge } from '../components/Shared/FormatBadge';
import {
  formatBytes,
  formatDimensions,
  formatDuration,
  formatPercent,
} from '../utils/format';
import { cn } from '../utils/cn';
import type { OptimizationResult } from '../../../shared/types';
import { basename } from '../utils/path';

type SortKey = 'name' | 'savingsPercent' | 'originalSizeBytes' | 'outputSizeBytes' | 'status';

export function ReportView() {
  const report = useAppStore((s) => s.batch.report);
  const folderPath = useAppStore((s) => s.batch.folderPath);
  const setView = useAppStore((s) => s.setView);
  const resetBatch = useAppStore((s) => s.resetBatch);

  const [sortKey, setSortKey] = useState<SortKey>('savingsPercent');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'error'>('all');
  const [filterFormat, setFilterFormat] = useState<string>('all');

  const formats = useMemo(() => {
    if (!report) return [] as string[];
    const set = new Set<string>();
    report.results.forEach((r) => set.add(r.outputFormat || r.originalFormat));
    return Array.from(set);
  }, [report]);

  const filteredResults = useMemo(() => {
    if (!report) return [];
    let rows = report.results;
    if (filterStatus !== 'all') rows = rows.filter((r) => r.status === filterStatus);
    if (filterFormat !== 'all')
      rows = rows.filter((r) => (r.outputFormat || r.originalFormat) === filterFormat);
    const sorted = [...rows].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'name':
          cmp = basename(a.originalPath).localeCompare(basename(b.originalPath));
          break;
        case 'savingsPercent':
          cmp = a.savingsPercent - b.savingsPercent;
          break;
        case 'originalSizeBytes':
          cmp = a.originalSizeBytes - b.originalSizeBytes;
          break;
        case 'outputSizeBytes':
          cmp = a.outputSizeBytes - b.outputSizeBytes;
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [report, sortKey, sortDir, filterStatus, filterFormat]);

  const topSavings = useMemo(() => {
    if (!report) return [];
    return [...report.results]
      .filter((r) => r.status === 'success')
      .sort((a, b) => b.savingsBytes - a.savingsBytes)
      .slice(0, 10)
      .map((r) => ({
        name: truncate(basename(r.originalPath), 18),
        Original: Math.round(r.originalSizeBytes / 1024),
        Optimizada: Math.round(r.outputSizeBytes / 1024),
      }));
  }, [report]);

  const formatDistribution = useMemo(() => {
    if (!report) return [];
    const counts: Record<string, number> = {};
    report.results
      .filter((r) => r.status === 'success')
      .forEach((r) => {
        const k = r.outputFormat || r.originalFormat;
        counts[k] = (counts[k] ?? 0) + 1;
      });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [report]);

  if (!report) {
    return (
      <div className="px-8 py-10">
        <div className="card p-6 text-sm text-slate-600 dark:text-slate-400">
          No hay reporte disponible. Optimiza una carpeta primero.
        </div>
      </div>
    );
  }

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  const exportCsv = async () => {
    const ts = new Date(report.timestamp).toISOString().replace(/[:.]/g, '-');
    await window.api.exportReportCsv(report, `reporte-optimizacion-${ts}.csv`);
  };

  const openDestination = async () => {
    const first = report.results.find((r) => r.status === 'success' && r.outputPath);
    if (first?.outputPath) await window.api.showInFolder(first.outputPath);
  };

  const optimizeAnother = () => {
    resetBatch();
    setView('batch');
  };

  const { summary } = report;

  return (
    <div className="px-8 py-6 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Reporte de Optimización</h2>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {new Date(report.timestamp).toLocaleString('es-ES')}
            {folderPath && ` · ${folderPath}`}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={openDestination} className="btn-secondary text-sm">
            <FolderOpen className="h-4 w-4" />
            Abrir carpeta destino
          </button>
          <button onClick={exportCsv} className="btn-secondary text-sm">
            <Download className="h-4 w-4" />
            Exportar CSV
          </button>
          <button onClick={optimizeAnother} className="btn-primary text-sm">
            Optimizar otra carpeta
          </button>
        </div>
      </header>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard
          label="Imágenes procesadas"
          value={`${summary.successCount} / ${summary.totalImages}`}
          icon={<Hash className="h-4 w-4" />}
        />
        <StatCard
          label="Peso original"
          value={formatBytes(summary.totalOriginalSize)}
        />
        <StatCard
          label="Peso optimizado"
          value={formatBytes(summary.totalOptimizedSize)}
          variant="success"
        />
        <StatCard
          label="Ahorro total"
          value={`${formatBytes(summary.totalSavings)} (${formatPercent(summary.totalSavingsPercent)})`}
          variant="success"
          icon={<TrendingDown className="h-4 w-4" />}
        />
        <StatCard
          label="Tiempo total"
          value={formatDuration(summary.processingTimeMs)}
          hint={summary.errorCount > 0 ? `${summary.errorCount} con error` : undefined}
          variant={summary.errorCount > 0 ? 'warning' : 'default'}
          icon={<Clock className="h-4 w-4" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-4 lg:col-span-2">
          <h3 className="text-sm font-semibold mb-3">
            Top 10 con mayor ahorro (KB)
          </h3>
          {topSavings.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topSavings} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Original" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Optimizada" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>
        <div className="card p-4">
          <h3 className="text-sm font-semibold mb-3">
            Distribución de formatos de salida
          </h3>
          {formatDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={formatDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={(d: { name: string }) => d.name}
                  labelLine={false}
                >
                  {formatDistribution.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[i % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Filtros:
        </div>
        <select
          className="input w-auto py-1 text-sm"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
        >
          <option value="all">Todos los estados</option>
          <option value="success">Éxito</option>
          <option value="error">Error</option>
        </select>
        <select
          className="input w-auto py-1 text-sm"
          value={filterFormat}
          onChange={(e) => setFilterFormat(e.target.value)}
        >
          <option value="all">Todos los formatos</option>
          {formats.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <div className="text-xs text-slate-500 dark:text-slate-400 ml-auto">
          {filteredResults.length} de {report.results.length} resultados
        </div>
      </div>

      {/* Detailed table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto scroll-area">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-medium text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2 text-left">
                  <SortBtn label="Nombre" col="name" current={sortKey} dir={sortDir} onClick={toggleSort} />
                </th>
                <th className="px-3 py-2 text-left">Formato</th>
                <th className="px-3 py-2 text-left">Dimensiones</th>
                <th className="px-3 py-2 text-right">
                  <SortBtn label="Original" col="originalSizeBytes" current={sortKey} dir={sortDir} onClick={toggleSort} />
                </th>
                <th className="px-3 py-2 text-right">
                  <SortBtn label="Optimizada" col="outputSizeBytes" current={sortKey} dir={sortDir} onClick={toggleSort} />
                </th>
                <th className="px-3 py-2 text-right">
                  <SortBtn label="Ahorro" col="savingsPercent" current={sortKey} dir={sortDir} onClick={toggleSort} />
                </th>
                <th className="px-3 py-2 text-center">
                  <SortBtn label="Estado" col="status" current={sortKey} dir={sortDir} onClick={toggleSort} />
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((r) => (
                <ResultRow key={r.imageId} result={r} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

function EmptyChart() {
  return (
    <div className="h-[260px] flex items-center justify-center text-sm text-slate-400">
      Sin datos para mostrar
    </div>
  );
}

function ResultRow({ result }: { result: OptimizationResult }) {
  const rowTint =
    result.status === 'error'
      ? 'bg-red-50/50 dark:bg-red-900/10'
      : result.savingsPercent > 50
        ? 'bg-emerald-50/40 dark:bg-emerald-900/10'
        : result.savingsPercent >= 20
          ? 'bg-amber-50/40 dark:bg-amber-900/10'
          : '';

  return (
    <tr className={cn('border-t border-slate-100 dark:border-slate-800', rowTint)}>
      <td className="px-3 py-2 max-w-[220px]">
        <div className="truncate text-sm font-medium" title={result.originalPath}>
          {basename(result.originalPath)}
        </div>
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-1.5 text-xs">
          <FormatBadge format={result.originalFormat} className="text-[10px]" />
          <span className="text-slate-400">→</span>
          <FormatBadge format={result.outputFormat || result.originalFormat} className="text-[10px]" />
        </div>
      </td>
      <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
        {formatDimensions(result.originalWidth, result.originalHeight)}
        {(result.outputWidth !== result.originalWidth ||
          result.outputHeight !== result.originalHeight) && (
          <span className="block text-slate-500">
            → {formatDimensions(result.outputWidth, result.outputHeight)}
          </span>
        )}
      </td>
      <td className="px-3 py-2 text-right text-xs tabular-nums">
        {formatBytes(result.originalSizeBytes)}
      </td>
      <td className="px-3 py-2 text-right text-xs tabular-nums">
        {result.status === 'success' ? formatBytes(result.outputSizeBytes) : '—'}
      </td>
      <td
        className={cn(
          'px-3 py-2 text-right text-xs font-semibold tabular-nums',
          result.savingsPercent > 50
            ? 'text-emerald-600 dark:text-emerald-400'
            : result.savingsPercent >= 20
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-slate-500 dark:text-slate-400',
        )}
      >
        {result.status === 'success'
          ? `${formatBytes(result.savingsBytes)} (${formatPercent(result.savingsPercent)})`
          : '—'}
      </td>
      <td className="px-3 py-2 text-center">
        {result.status === 'success' ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
        ) : result.status === 'error' ? (
          <span title={result.error} className="inline-flex">
            <XCircle className="h-4 w-4 text-red-500" />
          </span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>
    </tr>
  );
}

function SortBtn({
  label,
  col,
  current,
  dir,
  onClick,
}: {
  label: string;
  col: SortKey;
  current: SortKey;
  dir: 'asc' | 'desc';
  onClick: (col: SortKey) => void;
}) {
  const active = current === col;
  return (
    <button
      onClick={() => onClick(col)}
      className={cn(
        'inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200',
        active && 'text-brand-600 dark:text-brand-400',
      )}
    >
      {label}
      <ArrowUpDown className={cn('h-3 w-3', active && dir === 'asc' && 'rotate-180')} />
    </button>
  );
}

function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max - 1) + '…' : str;
}

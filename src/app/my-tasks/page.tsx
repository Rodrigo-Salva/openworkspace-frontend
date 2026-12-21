'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, AlertCircle, LogOut, Calendar, Tag, ListChecks, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { container } from '@/infrastructure/container';
import { MyTask } from '@/domain/entities/workspace.entity';
import { Avatar, Spinner } from '@/presentation/components/ui/avatar';

const GRID_LAYOUT = 1;

const GRID_STATUS_OPTIONS = ['Pendiente', 'En progreso', 'En revisión', 'Completado'];
const BOARD_STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'todo', label: 'Por hacer' },
  { value: 'in_progress', label: 'En progreso' },
  { value: 'done', label: 'Completado' },
];

function isDone(task: MyTask): boolean {
  return task.layout === GRID_LAYOUT ? task.statusValue === 'Completado' : task.statusValue === 'done';
}

export default function MyTasksPage() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const [tasks, setTasks] = useState<MyTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = () => {
    setIsLoading(true);
    container.workspace
      .getMyTasks()
      .then(setTasks)
      .catch(() => toast.error('No se pudieron cargar tus tareas'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (task: MyTask, value: string) => {
    const key = `${task.viewId}:${task.itemId}`;
    setUpdatingId(key);
    try {
      const updated = await container.workspace.updateMyTaskStatus(task.viewId, task.itemId, value);
      setTasks((prev) =>
        prev.map((t) => (t.viewId === task.viewId && t.itemId === task.itemId ? updated : t)),
      );
      toast.success('Tarea actualizada');
    } catch {
      toast.error('No se pudo actualizar la tarea');
    } finally {
      setUpdatingId(null);
    }
  };

  const pending = tasks.filter((t) => !isDone(t));
  const done = tasks.filter(isDone);

  return (
    <>
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-[#1F232914] dark:border-[#373737] bg-white dark:bg-[#202020]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/app')}
            title="Volver"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <img src="/worksabero-icon.png" alt="WorkSabero" className="w-7 h-7 rounded-lg" />
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">Mis Tareas</p>
            <p className="text-[11px] text-gray-400">Todo lo que te asignaron, en un solo lugar</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Avatar name={user?.name || user?.email || 'U'} size="sm" />
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">{user?.name || 'Usuario'}</p>
              <p className="text-[10px] text-gray-400">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            title="Cerrar sesión"
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="w-8 h-8 text-[#144ac7]" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-2">
            <ListChecks className="w-10 h-10 text-gray-300" />
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">No tienes tareas asignadas</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm">
              Cuando alguien te asigne una tarjeta o fila con tu correo en un tablero o tabla, aparecerá aquí.
            </p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-6">
            {pending.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Pendientes ({pending.length})
                </h3>
                <div className="space-y-2">
                  {pending.map((task) => (
                    <TaskCard
                      key={`${task.viewId}:${task.itemId}`}
                      task={task}
                      isUpdating={updatingId === `${task.viewId}:${task.itemId}`}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              </div>
            )}

            {done.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Completadas ({done.length})
                </h3>
                <div className="space-y-2">
                  {done.map((task) => (
                    <TaskCard
                      key={`${task.viewId}:${task.itemId}`}
                      task={task}
                      isUpdating={updatingId === `${task.viewId}:${task.itemId}`}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function TaskCard({
  task,
  isUpdating,
  onStatusChange,
}: {
  task: MyTask;
  isUpdating: boolean;
  onStatusChange: (task: MyTask, value: string) => void;
}) {
  const done = isDone(task);

  return (
    <div
      className={`bg-white dark:bg-[#191919] p-4 rounded-xl border shadow-xs transition-colors ${
        done
          ? 'border-emerald-200 dark:border-emerald-900/40 opacity-70'
          : 'border-[#1F232914] dark:border-[#373737]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4
            className={`text-sm font-semibold text-gray-900 dark:text-gray-100 ${done ? 'line-through text-gray-400' : ''}`}
          >
            {task.title}
          </h4>
          <p className="text-[11px] text-gray-400 mt-0.5 truncate">
            {task.workspaceName} · {task.viewName}
          </p>
          {task.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2">{task.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-400">
            {task.tag && (
              <span className="flex items-center gap-1">
                <Tag className="w-3 h-3" /> {task.tag}
              </span>
            )}
            {task.dueDate && (
              <span className="flex items-center gap-1 font-mono">
                <Calendar className="w-3 h-3" /> {task.dueDate}
              </span>
            )}
          </div>
        </div>

        <select
          value={task.statusValue}
          disabled={isUpdating}
          onChange={(e) => onStatusChange(task, e.target.value)}
          className="shrink-0 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#202020] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#144ac7] disabled:opacity-50"
        >
          {task.layout === GRID_LAYOUT
            ? GRID_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))
            : BOARD_STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
        </select>
      </div>
    </div>
  );
}

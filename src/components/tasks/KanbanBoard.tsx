import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import { TaskCard } from './TaskCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Inbox } from 'lucide-react';
import { TASK_STATUSES } from '@/types';
import type { Task } from '@/types';
import { STATUS_LABEL, STATUS_COLOR } from '@/lib/constants';
import { sortByUrgency } from '@/utils/priority';
import { useTasks } from '@/hooks/useTasks';
import { useToast } from '@/contexts/ToastContext';

export function KanbanBoard({ tasks, onTaskClick }: { tasks: Task[]; onTaskClick: (task: Task) => void }) {
  const { updateStatus } = useTasks();
  const { push } = useToast();

  const columns = TASK_STATUSES.map((status) => ({
    status,
    tasks: sortByUrgency(tasks.filter((t) => t.status === status)),
  }));

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId as Task['status'];
    try {
      await updateStatus(draggableId, newStatus);
    } catch (err) {
      push({ type: 'error', title: 'Could not move task', description: (err as Error).message });
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {columns.map((col) => (
          <Droppable droppableId={col.status} key={col.status}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex min-h-[200px] flex-col gap-3 rounded-2xl border border-white/5 p-3 transition-colors ${
                  snapshot.isDraggingOver ? 'bg-white/[0.03]' : ''
                }`}
              >
                <div className="flex items-center gap-2 px-1 pb-1">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLOR[col.status] }} />
                  <h3 className="text-sm font-semibold text-slate-200">{STATUS_LABEL[col.status]}</h3>
                  <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-xs text-slate-500">{col.tasks.length}</span>
                </div>

                {col.tasks.length === 0 && !snapshot.isDraggingOver && (
                  <div className="py-8">
                    <EmptyState icon={Inbox} title="Nothing here" />
                  </div>
                )}

                {col.tasks.map((task, index) => (
                  <Draggable draggableId={task.id} index={index} key={task.id}>
                    {(dragProvided, dragSnapshot) => (
                      <div
                        ref={dragProvided.innerRef}
                        {...dragProvided.draggableProps}
                        {...dragProvided.dragHandleProps}
                        style={{
                          ...dragProvided.draggableProps.style,
                          opacity: dragSnapshot.isDragging ? 0.9 : 1,
                        }}
                      >
                        <motion.div layout>
                          <TaskCard task={task} onClick={() => onTaskClick(task)} />
                        </motion.div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}

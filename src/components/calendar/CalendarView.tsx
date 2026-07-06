import { useMemo, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg } from '@fullcalendar/core';
import { CATEGORY_COLOR } from '@/lib/constants';
import type { Task } from '@/types';

export function CalendarView({ tasks, onTaskClick }: { tasks: Task[]; onTaskClick: (task: Task) => void }) {
  const calendarRef = useRef<FullCalendar>(null);

  const events = useMemo(
    () =>
      tasks
        .filter((t) => t.deadline_date)
        .map((t) => ({
          id: t.id,
          title: t.title,
          start: t.deadline_time ? `${t.deadline_date}T${t.deadline_time}` : t.deadline_date!,
          allDay: !t.deadline_time,
          backgroundColor: CATEGORY_COLOR[t.category],
          borderColor: CATEGORY_COLOR[t.category],
          textColor: '#0a0a18',
          extendedProps: { task: t },
        })),
    [tasks]
  );

  const handleEventClick = (arg: EventClickArg) => {
    const task = arg.event.extendedProps.task as Task;
    onTaskClick(task);
  };

  return (
    <div className="glass cf-calendar rounded-2xl p-4 md:p-6">
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        events={events}
        eventClick={handleEventClick}
        height="auto"
        dayMaxEvents={3}
        eventDisplay="block"
      />
    </div>
  );
}

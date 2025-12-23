import React, { useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './VacationCalendar.css';

// Настройка локализации для moment.js
moment.locale('ru');
const localizer = momentLocalizer(moment);

const VacationCalendar = ({ onSelectRange, remainingDays }) => {
  const [selectedRange, setSelectedRange] = useState({
    start: null,
    end: null,
  });

  // Обработка выбора диапазона дат
  const handleSelectSlot = (slotInfo) => {
    const { start, end } = slotInfo;
    const daysCount = moment(end).diff(moment(start), 'days') + 1;
    
    const newRange = {
      start: start,
      end: end,
      daysCount: daysCount
    };
    
    setSelectedRange(newRange);
    
    if (onSelectRange) {
      onSelectRange(newRange);
    }
  };

  // Обработка двойного клика для быстрого выбора одного дня
  const handleSelectEvent = (event) => {
    const newRange = {
      start: event.start,
      end: event.end || event.start,
      daysCount: 1
    };
    
    setSelectedRange(newRange);
    
    if (onSelectRange) {
      onSelectRange(newRange);
    }
  };

  // Форматирование даты для отображения
  const formatDate = (date) => {
    if (!date) return 'Не выбрано';
    return moment(date).format('DD.MM.YYYY');
  };

  return (
    <div className="vacation-calendar">
      <div className="calendar-header">
        <div className="header-top">
          <h2>Календарь отпусков</h2>
          {remainingDays !== undefined && (
            <div className="remaining-days">
              <span className="remaining-label">Осталось распределить:</span>
              <span className={`remaining-value ${remainingDays < 0 ? 'negative' : ''}`}>
                {remainingDays} дней
              </span>
            </div>
          )}
        </div>
        
        <div className="selected-range">
          <h3>Выбранный период:</h3>
          <div className="range-details">
            <p>
              <strong>Начало:</strong> {formatDate(selectedRange.start)}
            </p>
            <p>
              <strong>Конец:</strong> {formatDate(selectedRange.end)}
            </p>
            <p>
              <strong>Дней:</strong> {selectedRange.daysCount || 0}
            </p>
          </div>
          {selectedRange.start && selectedRange.end && (
            <button 
              className="clear-button"
              onClick={() => {
                setSelectedRange({ start: null, end: null });
                if (onSelectRange) onSelectRange({ start: null, end: null });
              }}
            >
              Очистить выбор
            </button>
          )}
        </div>
      </div>

      <div className="calendar-container">
        <Calendar
          localizer={localizer}
          events={[]}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          selectable
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          onView={() => {}}
          views={['month', 'week', 'day']}
          defaultView="month"
          messages={{
            next: "Вперед",
            previous: "Назад",
            today: "Сегодня",
            month: "Месяц",
            week: "Неделя",
            day: "День",
            agenda: "Повестка",
            date: "Дата",
            time: "Время",
            event: "Событие",
            noEventsInRange: "Нет событий в этом диапазоне.",
            showMore: (count) => `+${count} еще`
          }}
        />
      </div>
    </div>
  );
};

export default VacationCalendar;
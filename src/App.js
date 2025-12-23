// App.js
import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [totalDaysToDistribute, setTotalDaysToDistribute] = useState(0);
  const [distributedDays, setDistributedDays] = useState([]);
  const [remainingDays, setRemainingDays] = useState(0);
  const [savedRanges, setSavedRanges] = useState([]);
  const [saveName, setSaveName] = useState('');

  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const daysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  useEffect(() => {
    // Пересчитываем оставшиеся дни при изменении распределенных дней или общего количества
    const usedDays = distributedDays.reduce((sum, day) => sum + day.count, 0);
    setRemainingDays(totalDaysToDistribute - usedDays);
  }, [distributedDays, totalDaysToDistribute]);



  const handleDateClick = (date) => {
    if (!isSelecting) {
      // Начинаем новый выбор
      setSelectionStart(date);
      setSelectionEnd(null);
      setIsSelecting(true);
    } else {
      // Завершаем выбор
      let start = selectionStart;
      let end = date;

      if (date < selectionStart) {
        start = date;
        end = selectionStart;
      }

      setSelectionEnd(end);
      setIsSelecting(false);

      // Рассчитываем количество дней в выбранном диапазоне
      const daysCount = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;

      // Если есть дни для распределения, предлагаем распределить
      if (daysCount > remainingDays) {
        alert('Недостаточно дней для распределения');
      } else {
        distributeDaysToRange(start, end, daysCount);
      }

      return;
    }
  };

  const distributeDaysToRange = (start, end, maxDays) => {
    const daysAvailable = Math.min(remainingDays, maxDays);
    if (daysAvailable <= 0) return;

    // Запрашиваем количество дней для распределения
    const daysToDistribute = daysAvailable;

    const daysCount = parseInt(daysToDistribute);
    if (!isNaN(daysCount) && daysCount > 0 && daysCount <= daysAvailable && daysCount <= maxDays) {
      // Добавляем распределение
      const newDistribution = {
        id: Date.now(),
        start: new Date(start),
        end: new Date(end),
        count: daysCount,
        maxDays: maxDays
      };

      setDistributedDays(prev => [...prev, newDistribution]);
    } else if (daysToDistribute !== null) {
      alert(`Введите число от 1 до ${Math.min(daysAvailable, maxDays)}`);
    }
  };

  const isDateInRange = (date) => {
    if (!selectionStart || !selectionEnd) return false;
    return date >= selectionStart && date <= selectionEnd;
  };

  const isDateSelected = (date) => {
    return (selectionStart && date.getTime() === selectionStart.getTime()) ||
      (selectionEnd && date.getTime() === selectionEnd.getTime());
  };

  const isDateDistributed = (date) => {
    return distributedDays.some(distribution =>
      date >= distribution.start && date <= distribution.end
    );
  };

  const getDistributionCountForDate = (date) => {
    const distribution = distributedDays.find(d =>
      date >= d.start && date <= d.end
    );
    return distribution ? distribution.count : 0;
  };

  const formatDate = (date) => {
    if (!date) return '';
    return date.toLocaleDateString('ru-RU');
  };

  const clearSelection = () => {
    setSelectionStart(null);
    setSelectionEnd(null);
    setIsSelecting(false);
  };

  const clearAllDistributions = () => {
    setDistributedDays([]);
  };

  const removeDistribution = (id) => {
    setDistributedDays(prev => prev.filter(d => d.id !== id));
  };

  const renderMonth = (monthIndex) => {
    const days = [];
    const totalDays = daysInMonth(monthIndex, selectedYear);
    const firstDay = getFirstDayOfMonth(monthIndex, selectedYear);

    // Пустые ячейки для первых дней
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Дни месяца
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(selectedYear, monthIndex, day);
      const isInRange = isDateInRange(date);
      const isSelected = isDateSelected(date);
      const isDistributed = isDateDistributed(date);
      const distributionCount = getDistributionCountForDate(date);

      let dayClass = 'calendar-day';
      if (isSelected) dayClass += ' selected';
      if (isInRange) dayClass += ' in-range';
      if (isDistributed) dayClass += ' distributed';
      if (date.getDay() === 0 || date.getDay() === 6) dayClass += ' weekend';
      let cursor = '';
      if (totalDaysToDistribute > 0) cursor = 'pointer';

      days.push(
        <div
          style={{ cursor: cursor }}
          key={`${monthIndex}-${day}`}
          className={dayClass}
          onClick={() => handleDateClick(date)}
          title={date.toLocaleDateString('ru-RU') + (distributionCount > 0 ? `\nРаспределено: ${distributionCount} дней` : '')}
        >
          {day}
        </div>
      );
    }

    return days;
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Календарь {selectedYear}</h1>
        <div className="year-selector">
          <button onClick={() => setSelectedYear(selectedYear - 1)}>←</button>
          <span>{selectedYear}</span>
          <button onClick={() => setSelectedYear(selectedYear + 1)}>→</button>
        </div>
      </header>

      <div className="distribution-controls">
        <div className="distribution-input">
          <label htmlFor="totalDays">Количество дней для распределения:</label>
          <input
            id="totalDays"
            type="number"
            min="0"
            value={totalDaysToDistribute || ''}
            onChange={(e) => {
              const value = parseInt(e.target.value);
              if (value < 0) {
                setTotalDaysToDistribute(0);
                // Очищаем поле
                e.target.value = '0';
              } else {
                setTotalDaysToDistribute(value || 0);
              }
            }}
            placeholder="Введите количество дней"
          />
          <button
            onClick={() => setTotalDaysToDistribute(0)}
            className="clear-btn small"
          >
            Сбросить
          </button>
        </div>

        <div className="distribution-stats">
          <div className="stat-box">
            <span className="stat-label">Всего дней:</span>
            <span className="stat-value total">{totalDaysToDistribute}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Распределено:</span>
            <span className="stat-value distributed">
              {totalDaysToDistribute - remainingDays}
            </span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Осталось:</span>
            <span className={`stat-value remaining ${remainingDays < 0 ? 'negative' : ''}`}>
              {remainingDays}
            </span>
          </div>
        </div>

        {distributedDays.length > 0 && (
          <div className="distribution-list">
            <h3>Распределенные диапазоны:</h3>
            {distributedDays.map(dist => (
              <div key={dist.id} className="distribution-item">
                <span className="distribution-range">
                  {formatDate(dist.start)} - {formatDate(dist.end)}
                  ({dist.count} дн.)
                </span>
                <button
                  onClick={() => removeDistribution(dist.id)}
                  className="remove-btn"
                  title="Удалить распределение"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={clearAllDistributions}
              className="clear-btn"
            >
              Очистить все распределения
            </button>
          </div>
        )}
      </div>

      <div className="selection-info">
        <h3>            {totalDaysToDistribute === 0
          ? `Введите количество дней для распределения`
          : 'Кликните на дату начала, затем на дату окончания'}</h3>
        {selectionStart && selectionEnd ? (
          <div className="period-display">
            <p>
              <strong>{formatDate(selectionStart)} - {formatDate(selectionEnd)}</strong>
            </p>
            <p>
              Всего дней в диапазоне: {Math.round((selectionEnd - selectionStart) / (1000 * 60 * 60 * 24)) + 1}
            </p>
            {remainingDays > 0 && (
              <p className="distribution-hint">
                ⓘ Кликните еще раз на этом диапазоне, чтобы распределить дни
              </p>
            )}
            <button onClick={clearSelection} className="clear-btn">
              Очистить выбор
            </button>
          </div>
        ) : selectionStart ? (
          <div className="period-display">
            <p>
              <strong>{formatDate(selectionStart)}</strong> (кликните на дату окончания)
            </p>
            <button onClick={clearSelection} className="clear-btn">
              Отменить выбор
            </button>
          </div>
        ) : (
          <span></span>
        )}
      </div>

      <div className="calendar-grid">
        {months.map((month, index) => (
          <div key={index} className="month-container">
            <h2 className="month-title">{month}</h2>
            <div className="weekdays">
              <div>Пн</div>
              <div>Вт</div>
              <div>Ср</div>
              <div>Чт</div>
              <div>Пт</div>
              <div className="weekend">Сб</div>
              <div className="weekend">Вс</div>
            </div>
            <div className="month-grid">
              {renderMonth(index)}
            </div>
          </div>
        ))}
      </div>


    </div>
  );
};

export default App;
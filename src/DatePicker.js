import moment from 'moment';

export default class DatePicker {
  constructor(container, options = {}) {
    this._container = container;
    this._today = moment().startOf('day');
    this._currentMonth = moment().startOf('month');
    this._selectedDate = options.selectedDate ? moment(options.selectedDate) : null;
    this._minDate = options.minDate ? moment(options.minDate).startOf('day') : this._today;
    this._onSelect = options.onSelect || null;
    this._rendered = false;

    this._render();
  }

  setMinDate(date) {
    this._minDate = moment(date).startOf('day');
    if (this._selectedDate && this._selectedDate.isBefore(this._minDate)) {
      this._selectedDate = null;
    }
    this._renderCalendar();
  }

  setSelectedDate(date) {
    this._selectedDate = date ? moment(date).startOf('day') : null;
    this._renderCalendar();
  }

  getSelectedDate() {
    return this._selectedDate ? this._selectedDate.format('YYYY-MM-DD') : null;
  }

  _render() {
    this._container.innerHTML = '';

    const panel = document.createElement('div');
    panel.className = 'calendar-panel';

    const header = document.createElement('div');
    header.className = 'calendar-header';

    const prevBtn = document.createElement('button');
    prevBtn.className = 'calendar-nav';
    prevBtn.textContent = '←';
    prevBtn.addEventListener('click', () => {
      this._currentMonth = this._currentMonth.clone().subtract(1, 'month');
      this._renderCalendar();
    });

    const title = document.createElement('div');
    title.className = 'calendar-title';

    const nextBtn = document.createElement('button');
    nextBtn.className = 'calendar-nav';
    nextBtn.textContent = '→';
    nextBtn.addEventListener('click', () => {
      this._currentMonth = this._currentMonth.clone().add(1, 'month');
      this._renderCalendar();
    });

    header.append(prevBtn);
    header.append(title);
    header.append(nextBtn);

    const weekdays = document.createElement('div');
    weekdays.className = 'calendar-weekdays';
    const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    dayNames.forEach(name => {
      const span = document.createElement('span');
      span.textContent = name;
      weekdays.append(span);
    });

    const daysGrid = document.createElement('div');
    daysGrid.className = 'calendar-days';
    daysGrid.id = 'calendar-days';

    const footer = document.createElement('div');
    footer.className = 'calendar-footer';

    const applyBtn = document.createElement('button');
    applyBtn.className = 'btn-apply';
    applyBtn.textContent = 'Изменить';
    applyBtn.addEventListener('click', () => {
      if (this._onSelect && this._selectedDate) {
        this._onSelect(this._selectedDate.format('YYYY-MM-DD'));
      }
    });

    footer.append(applyBtn);

    panel.append(header);
    panel.append(weekdays);
    panel.append(daysGrid);
    panel.append(footer);

    this._container.append(panel);

    this._titleElement = title;
    this._daysGrid = daysGrid;

    this._renderCalendar();
    this._rendered = true;
  }

  _renderCalendar() {
    if (!this._daysGrid) return;

    this._titleElement.textContent = this._currentMonth.format('MMMM YYYY');
    this._daysGrid.innerHTML = '';

    const startOfMonth = this._currentMonth.clone().startOf('month');
    const endOfMonth = this._currentMonth.clone().endOf('month');

    const startDay = (startOfMonth.isoWeekday() - 1);

    for (let i = 0; i < startDay; i++) {
      const empty = document.createElement('div');
      empty.className = 'calendar-day empty';
      this._daysGrid.append(empty);
    }

    const daysInMonth = endOfMonth.date();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = moment(this._currentMonth).date(day);
      const dayEl = document.createElement('button');
      dayEl.className = 'calendar-day';
      dayEl.textContent = day;

      const isToday = date.isSame(this._today, 'day');
      const isSelected = this._selectedDate && date.isSame(this._selectedDate, 'day');
      const isPast = date.isBefore(this._minDate, 'day');

      if (isToday) dayEl.classList.add('today');
      if (isSelected) dayEl.classList.add('selected');
      if (isPast) {
        dayEl.classList.add('disabled');
        dayEl.disabled = true;
      }

      if (!isPast) {
        dayEl.addEventListener('click', () => {
          this._selectedDate = date.clone();
          this._renderCalendar();
          if (this._onSelect) {
            this._onSelect(this._selectedDate.format('YYYY-MM-DD'));
          }
        });
      }

      this._daysGrid.append(dayEl);
    }
  }
}
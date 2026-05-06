import moment from 'moment';
import DatePicker from '../src/DatePicker';

describe('DatePicker', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
  });

  afterEach(() => {
    container.remove();
  });

  test('должен создавать календарь с заголовком месяца', () => {
    new DatePicker(container, { minDate: moment().format('YYYY-MM-DD') });
    const title = container.querySelector('.calendar-title');
    expect(title).not.toBeNull();
    expect(title.textContent).toContain(moment().format('MMMM'));
  });

  test('должен отображать дни недели', () => {
    new DatePicker(container, { minDate: moment().format('YYYY-MM-DD') });
    const weekdays = container.querySelectorAll('.calendar-weekdays span');
    expect(weekdays.length).toBe(7);
  });

  test('сегодняшняя дата должна иметь класс today', () => {
    new DatePicker(container, { minDate: moment().format('YYYY-MM-DD') });
    const todayEl = container.querySelector('.calendar-day.today');
    expect(todayEl).not.toBeNull();
  });

  test('прошедшие даты должны быть неактивны', () => {
    new DatePicker(container, { minDate: moment().add(5, 'days').format('YYYY-MM-DD') });
    const days = container.querySelectorAll('.calendar-day:not(.empty)');
    const pastDays = container.querySelectorAll('.calendar-day.disabled');
    expect(pastDays.length).toBeGreaterThan(0);
  });

  test('должен переключать месяц вперёд', () => {
    new DatePicker(container, { minDate: moment().format('YYYY-MM-DD') });
    const nextBtn = container.querySelector('.calendar-nav:last-child');
    nextBtn.click();
    const title = container.querySelector('.calendar-title');
    expect(title.textContent).toContain(moment().add(1, 'month').format('MMMM'));
  });

  test('должен переключать месяц назад', () => {
    new DatePicker(container, { minDate: moment().subtract(2, 'months').format('YYYY-MM-DD') });
    const prevBtn = container.querySelector('.calendar-nav:first-child');
    prevBtn.click();
    const title = container.querySelector('.calendar-title');
    expect(title.textContent).toContain(moment().subtract(1, 'month').format('MMMM'));
  });

  test('должен вызывать onSelect при клике на день', () => {
    const onSelect = jest.fn();
    new DatePicker(container, {
      minDate: moment().subtract(1, 'days').format('YYYY-MM-DD'),
      selectedDate: null,
      onSelect,
    });
    const activeDay = container.querySelector('.calendar-day:not(.disabled):not(.empty)');
    if (activeDay) {
      activeDay.click();
      expect(onSelect).toHaveBeenCalled();
    }
  });

  test('setMinDate должен обновлять минимальную дату', () => {
    const picker = new DatePicker(container, { minDate: moment().format('YYYY-MM-DD') });
    picker.setMinDate(moment().add(10, 'days').format('YYYY-MM-DD'));
    const disabledDays = container.querySelectorAll('.calendar-day.disabled');
    expect(disabledDays.length).toBeGreaterThan(5);
  });
});

import './style.css';
import moment from 'moment';
import DatePicker from './DatePicker';

const app = document.getElementById('app');
app.innerHTML = `
  <div class="search-form">
    <h1>Поиск билетов</h1>
    <div class="form-group">
      <label>Откуда:</label>
      <input type="text" class="text-input" placeholder="Город отправления">
    </div>
    <div class="form-group">
      <label>Куда:</label>
      <input type="text" class="text-input" placeholder="Город прибытия">
    </div>
    <div class="counter-group">
      <label>Взрослые:</label>
      <div class="counter">
        <button class="counter-btn minus">-</button>
        <span class="counter-value">1</span>
        <button class="counter-btn plus">+</button>
      </div>
    </div>
    <div class="counter-group">
      <label>Дети до 5 лет:</label>
      <div class="counter">
        <button class="counter-btn minus">-</button>
        <span class="counter-value">0</span>
        <button class="counter-btn plus">+</button>
      </div>
    </div>
    <div class="checkbox-group">
      <input type="checkbox" id="round-trip">
      <label for="round-trip">Туда и обратно</label>
    </div>
    <div class="form-group" id="departure-group">
      <label id="date-label">Туда:</label>
      <input type="text" class="date-input" id="departure-date" placeholder="ДД.ММ.ГГГГ" readonly>
    </div>
    <div class="form-group hidden" id="return-group">
      <label>Обратно:</label>
      <input type="text" class="date-input" id="return-date" placeholder="ДД.ММ.ГГГГ" readonly>
    </div>
    <button class="search-btn">Найти билеты</button>
  </div>
  <div id="calendar-popup" class="calendar-popup hidden"></div>
`;

const roundTripCheckbox = document.getElementById('round-trip');
const returnGroup = document.getElementById('return-group');
const dateLabel = document.getElementById('date-label');
const departureInput = document.getElementById('departure-date');
const returnInput = document.getElementById('return-date');
const calendarPopup = document.getElementById('calendar-popup');

let activeField = 'departure';
let departureDate = null;
let returnDate = null;

function positionPopup(input) {
  const rect = input.getBoundingClientRect();
  const popupHeight = 350;
  const windowHeight = window.innerHeight;

  calendarPopup.style.position = 'fixed';
  calendarPopup.style.left = `${rect.left}px`;

  if (rect.bottom + popupHeight > windowHeight) {
    calendarPopup.style.top = `${rect.top - popupHeight - 4}px`;
  } else {
    calendarPopup.style.top = `${rect.bottom + 4}px`;
  }
}

const datePicker = new DatePicker(calendarPopup, {
  minDate: moment().format('YYYY-MM-DD'),
  onSelect: (date) => {
    if (activeField === 'departure') {
      departureDate = date;
      departureInput.value = moment(date).format('DD.MM.YYYY');
      if (returnDate && moment(returnDate).isBefore(date, 'day')) {
        returnDate = null;
        returnInput.value = '';
      }
    } else {
      returnDate = date;
      returnInput.value = moment(date).format('DD.MM.YYYY');
    }
    calendarPopup.classList.add('hidden');
  },
});

function showCalendar(field, minDate, selectedDate, input) {
  activeField = field;
  datePicker.setMinDate(minDate);
  datePicker.setSelectedDate(selectedDate);
  positionPopup(input);
  calendarPopup.classList.remove('hidden');
}

departureInput.addEventListener('click', (e) => {
  e.stopPropagation();
  showCalendar('departure', moment().format('YYYY-MM-DD'), departureDate, departureInput);
});

returnInput.addEventListener('click', (e) => {
  e.stopPropagation();
  const minDate = departureDate || moment().format('YYYY-MM-DD');
  showCalendar('return', minDate, returnDate, returnInput);
});

roundTripCheckbox.addEventListener('change', () => {
  if (roundTripCheckbox.checked) {
    returnGroup.classList.remove('hidden');
    dateLabel.textContent = 'Туда:';
  } else {
    returnGroup.classList.add('hidden');
    dateLabel.textContent = 'Дата:';
    returnDate = null;
    returnInput.value = '';
  }
});

document.querySelectorAll('.counter').forEach(counter => {
  const minusBtn = counter.querySelector('.minus');
  const plusBtn = counter.querySelector('.plus');
  const valueSpan = counter.querySelector('.counter-value');

  minusBtn.addEventListener('click', () => {
    let value = parseInt(valueSpan.textContent, 10);
    if (value > 0) {
      value--;
      valueSpan.textContent = value;
    }
  });

  plusBtn.addEventListener('click', () => {
    let value = parseInt(valueSpan.textContent, 10);
    value++;
    valueSpan.textContent = value;
  });
});

document.querySelectorAll('.text-input').forEach(input => {
  input.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^а-яёА-ЯЁa-zA-Z\s-]/g, '');
  });
});

document.querySelector('.search-btn').addEventListener('click', () => {
  const from = document.querySelectorAll('.text-input')[0].value || 'не указано';
  const to = document.querySelectorAll('.text-input')[1].value || 'не указано';
  const adults = document.querySelectorAll('.counter-value')[0].textContent;
  const children = document.querySelectorAll('.counter-value')[1].textContent;
  const roundTrip = roundTripCheckbox.checked ? 'туда и обратно' : 'в одну сторону';
  const depDate = departureInput.value || 'не выбрана';
  const retDate = returnInput.value || 'не выбрана';

  const message = `
    <p><strong>Откуда:</strong> ${from}</p>
    <p><strong>Куда:</strong> ${to}</p>
    <p><strong>Взрослые:</strong> ${adults}</p>
    <p><strong>Дети:</strong> ${children}</p>
    <p><strong>Тип:</strong> ${roundTrip}</p>
    <p><strong>Туда:</strong> ${depDate}</p>
    <p><strong>Обратно:</strong> ${retDate}</p>
  `;

  const existing = document.querySelector('.notification-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.className = 'notification-overlay';

  const modal = document.createElement('div');
  modal.className = 'notification-modal';
  modal.innerHTML = `
    <h2>Поиск билетов</h2>
    ${message}
    <button class="btn-apply close-notification">Закрыть</button>
  `;

  overlay.append(modal);
  document.body.append(overlay);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });

  modal.querySelector('.close-notification').addEventListener('click', () => {
    overlay.remove();
  });
});

document.addEventListener('click', (e) => {
  if (!calendarPopup.contains(e.target) && e.target !== departureInput && e.target !== returnInput) {
    calendarPopup.classList.add('hidden');
  }
});
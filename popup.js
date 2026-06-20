const daysContainer = document.getElementById('days-container');
const monthYear = document.getElementById('month-year');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const eventModal = document.getElementById('event-modal');
const closeModal = document.querySelector('.close');
const saveEventBtn = document.getElementById('save-event');
const eventNameInput = document.getElementById('event-name');
const eventDateInput = document.getElementById('event-date');
const eventDeleteDropdown = document.getElementById('event-delete-dropdown');

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let events = {}; // Object to store events
let eventList = []; // Array of stored events

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

document.getElementById('pexitButton').addEventListener('click', () => {
    window.close();
});

function generateCalendar(month, year) {
    daysContainer.innerHTML = '';
    monthYear.innerText = `${months[month]} ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Add empty divs for days before the first of the month
    for (let i = 0; i < firstDay; i++) {
        const emptyDiv = document.createElement('div');
        daysContainer.appendChild(emptyDiv);
    }

    // Add day divs with click functionality to open the modal
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.classList.add('day');
        dayDiv.innerText = day;

        // If there's an event for this day, display it
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (events[dateKey]) {
            const eventDiv = document.createElement('div');
            eventDiv.classList.add('event');
            eventDiv.innerText = events[dateKey];
            dayDiv.appendChild(eventDiv);
        }

        dayDiv.addEventListener('click', () => openEventModal(day));
        daysContainer.appendChild(dayDiv);
    }
}

function openEventModal(day) {
    const selectedDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    eventModal.style.display = 'flex';
    eventDateInput.value = selectedDate;
    eventNameInput.value = '';
    renderEventDeleteDropdown(selectedDate);
}

closeModal.addEventListener('click', () => {
    eventModal.style.display = 'none';
    eventDeleteDropdown.classList.add('hidden');
});

function updateEventsFromArray(storedEvents) {
    events = {};
    if (!Array.isArray(storedEvents)) return;

    storedEvents.forEach(({ date, event_name }) => {
        if (!date || !event_name) return;

        if (events[date]) {
            events[date] = `${events[date]}, ${event_name}`;
        } else {
            events[date] = event_name;
        }
    });
}

async function loadStoredEvents() {
    try {
        eventList = await window.electronAPI.loadEvents();
        updateEventsFromArray(eventList);
    } catch (error) {
        console.error("Error loading stored events:", error);
    }
    generateCalendar(currentMonth, currentYear);
}

function renderEventDeleteDropdown(selectedDate) {
    eventDeleteDropdown.innerHTML = '';
    eventDeleteDropdown.classList.remove('hidden');

    const title = document.createElement('div');
    title.className = 'event-delete-dropdown-title';
    title.textContent = 'Delete an event:';
    eventDeleteDropdown.appendChild(title);

    if (!eventList || eventList.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'event-delete-empty';
        empty.textContent = 'No events stored yet.';
        eventDeleteDropdown.appendChild(empty);
        return;
    }

    const select = document.createElement('select');
    select.className = 'event-delete-select';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Select an event to delete';
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);

    eventList.forEach((event, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = event.event_name;
        select.appendChild(option);
    });

    select.addEventListener('change', async (e) => {
        const selectedIndex = Number(e.target.value);
        if (Number.isNaN(selectedIndex)) return;

        const updatedEvents = await window.electronAPI.deleteEvent(selectedIndex);
        eventList = updatedEvents;
        updateEventsFromArray(eventList);
        generateCalendar(currentMonth, currentYear);
        renderEventDeleteDropdown(selectedDate);
    });

    eventDeleteDropdown.appendChild(select);
}

saveEventBtn.addEventListener('click', async () => {
    const eventName = eventNameInput.value.trim();
    const eventDate = eventDateInput.value;

    if (eventName && eventDate) {
        const savedEvents = await window.electronAPI.saveEvent({
            date: eventDate,
            event_name: eventName
        });

        eventList = savedEvents;
        updateEventsFromArray(savedEvents);
        generateCalendar(currentMonth, currentYear);
        eventModal.style.display = 'none';
        eventNameInput.value = '';
    }
});

prevBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    generateCalendar(currentMonth, currentYear);
});

nextBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    generateCalendar(currentMonth, currentYear);
});

// Load persisted events then generate the calendar
loadStoredEvents();

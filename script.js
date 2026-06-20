document.getElementById('exitButton').addEventListener('click', () => {
    window.close();
});

document.getElementById('eventButton').addEventListener('click', () => {
    window.electronAPI.openEventsPopup();
});

const welcomeMessages = [
    'You can do this!!',
    '"You and your bullshit" -golf',
    'ALWAYS SERVE CUNT!!!',
    'You are eternally loved !',
    'Stay positive and enjoy your day!',
    'You are capable of amazing things!',
    'Even gods tremble before you <3',
    'The world is brighter with you',
    'BE FERAL TODAY'
];

function getRandomWelcomeMessage() {
    const index = Math.floor(Math.random() * welcomeMessages.length);
    return welcomeMessages[index];
}

function updateWelcomeMessage() {
    const msgElement = document.querySelector('.msg');
    if (msgElement) {
        msgElement.textContent = getRandomWelcomeMessage();
    }
}

function formatTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function updateCalendar() {
    const now = new Date();
    const day = now.getDate();
    const monthNames = ["january", "february", "march", "april", "may",
        "june", "july", "august", "september", "october", "november", "december"];
    
    const month = monthNames[now.getMonth()];

    document.getElementById('day').textContent = day;
    document.getElementById('month').textContent = month;
}

async function updateTodayEventMessage() {
    const events = await window.electronAPI.loadEvents();
    const todayKey = formatTodayDate();
    const todayEntries = Array.isArray(events)
        ? events.filter((event) => event.date === todayKey)
        : [];

    const eventText = todayEntries.length > 0
        ? todayEntries.map((entry) => entry.event_name).join(' - ')
        : 'Nothing today! <3';

    const eventContainer = document.querySelector('.event');
    eventContainer.textContent = '';

    const eventTextSpan = document.createElement('span');
    eventTextSpan.className = 'event-text';
    eventTextSpan.textContent = eventText;
    eventContainer.appendChild(eventTextSpan);

    const needsScroll = eventTextSpan.scrollWidth > eventContainer.clientWidth;
    if (needsScroll) {
        const scrollDistance = eventTextSpan.scrollWidth - eventContainer.clientWidth;
        eventTextSpan.style.setProperty('--scroll-offset', `-${scrollDistance}px`);
        eventContainer.classList.add('scrolling');
        eventTextSpan.classList.add('scrolling');
    } else {
        eventContainer.classList.remove('scrolling');
        eventTextSpan.style.removeProperty('--scroll-offset');
    }
}

updateCalendar();
updateWelcomeMessage();
updateTodayEventMessage();
setInterval(updateTodayEventMessage, 10000);
setInterval(updateCalendar, 60000);
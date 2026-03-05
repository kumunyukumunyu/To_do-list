const taskInput = document.getElementById('taskInput');
const timerInput = document.getElementById('timerInput');
const prioritySelect = document.getElementById('prioritySelect');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const clearCompleted = document.getElementById('clearCompleted');
const darkModeToggle = document.getElementById('darkModeToggle');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Dark Mode Logic (unchanged)
if (localStorage.getItem('theme') === 'dark' || 
    (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.body.setAttribute('data-theme', 'dark');
    darkModeToggle.checked = true;
}

darkModeToggle.addEventListener('change', () => {
    if (darkModeToggle.checked) {
        document.body.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
    }
});

// Helper to format time
function formatTime(seconds) {
    if (seconds <= 0) return '0:00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) +
           ' at ' + date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

// Render
function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.classList.toggle('completed', task.completed);
        li.classList.toggle('overdue', task.remainingTime <= 0 && task.timerDuration > 0 && !task.completed);

        let timerHtml = '';
        if (task.timerDuration > 0) {
            if (task.completed) {
                const plannedH = (task.timerDuration / 3600).toFixed(1);
                const actualSec = Math.round((new Date(task.completionDate) - new Date(task.startDate)) / 1000);
                timerHtml = `<span class="time-taken">Completed in ${formatTime(actualSec)} (planned ${plannedH}h)</span>`;
            } else {
                timerHtml = `<span class="timer">${formatTime(task.remainingTime)}</span>`;
            }
        }

        const priorityClass = `priority-${task.priority}`;

        li.innerHTML = `
            <span class="priority-badge ${priorityClass}">${task.priority}</span>
            <span class="task-text" onclick="toggleComplete(${index})">${task.text}</span>
            ${timerHtml}
            <span class="start-date">Started: ${formatDate(task.startDate)}</span>
            <button class="delete-btn" onclick="deleteTask(${index})">✕</button>
        `;
        taskList.appendChild(li);
    });
}

function addTask() {
    const text = taskInput.value.trim();
    if (text) {
        const hours = parseFloat(timerInput.value) || 0;
        const timerSec = Math.round(hours * 3600);
        const priority = prioritySelect.value;

        tasks.push({
            text,
            priority,
            completed: false,
            startDate: new Date().toISOString(),
            completionDate: null,
            timerDuration: timerSec,
            remainingTime: timerSec,
            isTiming: timerSec > 0
        });
        taskInput.value = '';
        timerInput.value = '';
        saveAndRender();
    }
}

// toggleComplete, deleteTask, clearCompletedTasks unchanged
function toggleComplete(index) {
    const task = tasks[index];
    task.completed = !task.completed;
    if (task.completed) {
        task.completionDate = new Date().toISOString();
        task.isTiming = false;
    } else {
        task.completionDate = null;
        task.isTiming = task.remainingTime > 0;
    }
    saveAndRender();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveAndRender();
}

function clearCompletedTasks() {
    tasks = tasks.filter(task => !task.completed);
    saveAndRender();
}

function updateTimers() {
    let updated = false;
    tasks.forEach(task => {
        if (task.isTiming && !task.completed && task.remainingTime > 0) {
            task.remainingTime--;
            updated = true;
        }
        if (task.remainingTime <= 0 && task.isTiming) {
            task.isTiming = false;
        }
    });
    if (updated) renderTasks();
}

function saveAndRender() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

// Events
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', e => { if (e.key === 'Enter') addTask(); });
clearCompleted.addEventListener('click', clearCompletedTasks);

setInterval(updateTimers, 1000);
renderTasks();
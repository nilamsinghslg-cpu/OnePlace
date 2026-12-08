// ===============================
// ONEPLACE - MAIN JAVASCRIPT
// ===============================

// Save and load data
function getData(key, fallback = []) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// ===============================
// PROFILE
// ===============================

let username = localStorage.getItem("oneplaceUsername") || "User";

document.getElementById("username").value = username;
document.getElementById("settingsUsername").value = username;
document.getElementById("welcomeMessage").textContent = `Welcome back, ${username}!`;

document.getElementById("saveProfile").addEventListener("click", () => {
    username = document.getElementById("username").value.trim() || "User";
    localStorage.setItem("oneplaceUsername", username);
    document.getElementById("settingsUsername").value = username;
    document.getElementById("welcomeMessage").textContent = `Welcome back, ${username}!`;
});

document.getElementById("profileUpload").addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        localStorage.setItem("oneplacePhoto", reader.result);
        showProfilePhoto(reader.result);
    };
    reader.readAsDataURL(file);
});

function showProfilePhoto(photo) {
    const preview = document.getElementById("profilePreview");
    preview.src = photo;
    preview.style.display = "block";
}

const savedPhoto = localStorage.getItem("oneplacePhoto");
if (savedPhoto) showProfilePhoto(savedPhoto);

// ===============================
// THEME
// ===============================

const themeToggle = document.getElementById("themeToggle");
const settingsTheme = document.getElementById("settingsTheme");

function applyTheme(theme) {
    document.body.classList.toggle("light-mode", theme === "light");
    localStorage.setItem("oneplaceTheme", theme);

    if (settingsTheme) settingsTheme.value = theme;
}

applyTheme(localStorage.getItem("oneplaceTheme") || "dark");

themeToggle.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("light-mode") ? "dark" : "light";
    applyTheme(newTheme);
});

settingsTheme.addEventListener("change", () => {
    applyTheme(settingsTheme.value);
});

// ===============================
// NOTES
// ===============================

let notes = getData("oneplaceNotes");

function renderNotes() {
    const list = document.getElementById("notesList");
    list.innerHTML = "";

    notes.forEach((note, index) => {
        const item = document.createElement("div");
        item.className = "note-item";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.content;

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            notes.splice(index, 1);
            saveData("oneplaceNotes", notes);
            renderNotes();
            updateStats();
        });

        item.append(title, content, remove);
        list.appendChild(item);
    });
}

document.getElementById("addNote").addEventListener("click", () => {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteInput").value.trim();

    if (!title || !content) return alert("Please enter a title and note.");

    notes.push({ title, content });
    saveData("oneplaceNotes", notes);

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteInput").value = "";

    renderNotes();
    updateStats();
});

// ===============================
// TO-DO LIST
// ===============================

let tasks = getData("oneplaceTasks");

function renderTasks() {
    const list = document.getElementById("todoList");
    list.innerHTML = "";

    tasks.forEach((task, index) => {
        const item = document.createElement("div");
        item.className = "todo-item";

        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            tasks[index].done = checkbox.checked;
            saveData("oneplaceTasks", tasks);
            renderTasks();
            updateStats();
        });

        const text = document.createElement("span");
        text.textContent = task.text;
        if (task.done) text.style.textDecoration = "line-through";

        label.append(checkbox, text);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            tasks.splice(index, 1);
            saveData("oneplaceTasks", tasks);
            renderTasks();
            updateStats();
        });

        item.append(label, remove);
        list.appendChild(item);
    });
}

document.getElementById("addTodo").addEventListener("click", () => {
    const input = document.getElementById("todoInput");
    const value = input.value.trim();

    if (!value) return;

    tasks.push({ text: value, done: false });
    saveData("oneplaceTasks", tasks);

    input.value = "";
    renderTasks();
    updateStats();
});

// ===============================
// CALCULATOR
// ===============================

function appendCalculator(value) {
    document.getElementById("calculatorDisplay").value += value;
}

function clearCalculator() {
    document.getElementById("calculatorDisplay").value = "";
}

function deleteCalculator() {
    const display = document.getElementById("calculatorDisplay");
    display.value = display.value.slice(0, -1);
}

function calculateResult() {
    const display = document.getElementById("calculatorDisplay");

    try {
        const expression = display.value;

        if (!/^[0-9+\-*/().% ]+$/.test(expression)) {
            throw new Error("Invalid");
        }

        const result = Function('"use strict"; return (' + expression + ')')();

        if (!Number.isFinite(result)) throw new Error("Invalid");

        display.value = result;
    } catch {
        display.value = "Error";
    }
}

// ===============================
// FOCUS TIMER
// ===============================

let timerSeconds = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    document.getElementById("timerDisplay").textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

document.getElementById("startTimer").addEventListener("click", () => {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        if (timerSeconds > 0) {
            timerSeconds--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;
            alert("Focus session completed!");
        }
    }, 1000);
});

document.getElementById("pauseTimer").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
});

document.getElementById("resetTimer").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 25 * 60;
    updateTimerDisplay();
});

// ===============================
// LEARNING HUB
// ===============================

const courses = {
    python: {
        title: "Python Learning",
        lessons: [
            "Lesson 1: Introduction to Python",
            "Lesson 2: Variables and Data Types",
            "Lesson 3: Input and Output",
            "Lesson 4: If-Else Conditions",
            "Lesson 5: Loops"
        ]
    },
    html: {
        title: "HTML Learning",
        lessons: [
            "Lesson 1: Introduction to HTML",
            "Lesson 2: Headings and Paragraphs",
            "Lesson 3: Links and Images",
            "Lesson 4: Lists and Tables",
            "Lesson 5: Forms"
        ]
    },
    css: {
        title: "CSS Learning",
        lessons: [
            "Lesson 1: Introduction to CSS",
            "Lesson 2: Colors and Backgrounds",
            "Lesson 3: Margins and Padding",
            "Lesson 4: Flexbox",
            "Lesson 5: Responsive Design"
        ]
    },
    javascript: {
        title: "JavaScript Learning",
        lessons: [
            "Lesson 1: Introduction to JavaScript",
            "Lesson 2: Variables",
            "Lesson 3: Functions",
            "Lesson 4: Events",
            "Lesson 5: DOM Manipulation"
        ]
    }
};

function openCourse(course) {
    const content = document.getElementById("courseContent");
    const selected = courses[course];

    if (!selected) return;

    content.innerHTML = `<h3>${selected.title}</h3>`;

    selected.lessons.forEach(lesson => {
        const item = document.createElement("p");
        item.textContent = lesson;
        content.appendChild(item);
    });
}

// ===============================
// EXPENSE TRACKER
// ===============================

let expenses = getData("oneplaceExpenses");

function renderExpenses() {
    const list = document.getElementById("expenseList");
    list.innerHTML = "";

    let total = 0;

    expenses.forEach((expense, index) => {
        total += expense.amount;

        const item = document.createElement("div");
        item.className = "expense-item";

        const info = document.createElement("span");
        info.textContent = `${expense.name} - ₹${expense.amount}`;

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            expenses.splice(index, 1);
            saveData("oneplaceExpenses", expenses);
            renderExpenses();
            updateStats();
        });

        item.append(info, remove);
        list.appendChild(item);
    });

    document.getElementById("totalExpenses").textContent = `₹${total}`;
}

document.getElementById("addExpense").addEventListener("click", () => {
    const name = document.getElementById("expenseName").value.trim();
    const amount = Number(document.getElementById("expenseAmount").value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        return alert("Enter a valid expense.");
    }

    expenses.push({ name, amount });
    saveData("oneplaceExpenses", expenses);

    document.getElementById("expenseName").value = "";
    document.getElementById("expenseAmount").value = "";

    renderExpenses();
    updateStats();
});

// ===============================
// CALENDAR
// ===============================

let calendarDate = new Date();
let events = getData("oneplaceEvents");

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    document.getElementById("calendarMonth").textContent =
        calendarDate.toLocaleString("default", { month: "long", year: "numeric" });

    const days = document.getElementById("calendarDays");
    days.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        days.appendChild(empty);
    }

    for (let day = 1; day <= totalDays; day++) {
        const cell = document.createElement("div");
        cell.className = "calendar-day";
        cell.textContent = day;

        if (
            day === new Date().getDate() &&
            month === new Date().getMonth() &&
            year === new Date().getFullYear()
        ) {
            cell.classList.add("today");
        }

        days.appendChild(cell);
    }
}

document.getElementById("prevMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

function renderEvents() {
    const list = document.getElementById("eventList");
    list.innerHTML = "";

    events.forEach((event, index) => {
        const item = document.createElement("div");
        item.className = "event-item";

        const info = document.createElement("span");
        info.textContent = `${event.date} - ${event.name}`;

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            events.splice(index, 1);
            saveData("oneplaceEvents", events);
            renderEvents();
        });

        item.append(info, remove);
        list.appendChild(item);
    });
}

document.getElementById("addEvent").addEventListener("click", () => {
    const date = document.getElementById("eventDate").value;
    const name = document.getElementById("eventName").value.trim();

    if (!date || !name) return alert("Enter an event name and date.");

    events.push({ date, name });
    saveData("oneplaceEvents", events);

    document.getElementById("eventDate").value = "";
    document.getElementById("eventName").value = "";

    renderEvents();
});

// ===============================
// NOTIFICATIONS
// ===============================

function updateNotificationStatus() {
    const status = document.getElementById("notificationStatus");

    if (!("Notification" in window)) {
        status.textContent = "Notifications are not supported.";
        return;
    }

    status.textContent = `Notification status: ${Notification.permission}`;
}

document.getElementById("enableNotifications").addEventListener("click", async () => {
    if (!("Notification" in window)) {
        return alert("Notifications are not supported in this browser.");
    }

    await Notification.requestPermission();
    updateNotificationStatus();
});

document.getElementById("testNotification").addEventListener("click", () => {
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification("ONEPLACE", { body: "Your notifications are working!" });
    } else {
        alert("Please enable notifications first.");
    }
});

// ===============================
// BACKUP & RESTORE
// ===============================

document.getElementById("exportBackup").addEventListener("click", () => {
    const backup = {
        notes,
        tasks,
        expenses,
        events,
        username,
        theme: localStorage.getItem("oneplaceTheme")
    };

    const file = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "ONEPLACE-Backup.json";
    link.click();
    URL.revokeObjectURL(link.href);
});

document.getElementById("importBackup").addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);

            if (!backup || typeof backup !== "object" || Array.isArray(backup)) {
                throw new Error("Invalid backup");
            }

            if (Array.isArray(backup.notes)) {
                notes = backup.notes;
                saveData("oneplaceNotes", notes);
            }

            if (Array.isArray(backup.tasks)) {
                tasks = backup.tasks;
                saveData("oneplaceTasks", tasks);
            }

            if (Array.isArray(backup.expenses)) {
                expenses = backup.expenses;
                saveData("oneplaceExpenses", expenses);
            }

            if (Array.isArray(backup.events)) {
                events = backup.events;
                saveData("oneplaceEvents", events);
            }

            if (typeof backup.username === "string") {
                username = backup.username;
                localStorage.setItem("oneplaceUsername", username);
            }

            renderAll();
            alert("Backup restored successfully!");
        } catch {
            alert("Invalid backup file.");
        }
    };

    reader.readAsText(file);
});

// ===============================
// SEARCH
// ===============================

document.getElementById("toolSearch").addEventListener("input", function () {
    const search = this.value.toLowerCase();

    document.querySelectorAll(".app-card").forEach(card => {
        card.style.display = card.textContent.toLowerCase().includes(search)
            ? ""
            : "none";
    });
});

// ===============================
// NAVIGATION
// ===============================

function navigateTo(section) {
    const target = document.getElementById(section);
    if (target) target.scrollIntoView({ behavior: "smooth" });
}

document.querySelectorAll(".sidebar-nav a").forEach(link => {
    link.addEventListener("click", function () {
        document.querySelectorAll(".sidebar-nav a").forEach(item => {
            item.classList.remove("active");
        });
        this.classList.add("active");
    });
});

// ===============================
// DASHBOARD STATS
// ===============================

function updateStats() {
    document.getElementById("notesCount").textContent = notes.length;
    document.getElementById("tasksCount").textContent =
        tasks.filter(task => !task.done).length;

    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    document.getElementById("expensesTotal").textContent = `₹${total}`;

    document.getElementById("coursesCount").textContent =
        Object.keys(courses).length;
}

// ===============================
// INITIALIZE EVERYTHING
// ===============================

function renderAll() {
    renderNotes();
    renderTasks();
    renderExpenses();
    renderCalendar();
    renderEvents();
    updateStats();

    document.getElementById("welcomeMessage").textContent =
        `Welcome back, ${username}!`;

    document.getElementById("settingsUsername").value = username;
}

renderAll();
updateTimerDisplay();
updateNotificationStatus();

if (window.lucide) {
    lucide.createIcons();
}
// ===============================
// ONEPLACE LOADING ANIMATION
// ===============================

window.addEventListener("load", () => {
    const loader = document.getElementById("oneplaceLoader");

    setTimeout(() => {
        loader.classList.add("loader-hidden");
    }, 2400);
});
// ONEPLACE LOADING ANIMATION

window.addEventListener("load", () => {
    const loader = document.getElementById("oneplaceLoader");

    if (loader) {
        setTimeout(() => {
            loader.classList.add("loader-hidden");
        }, 2400);
    }
});
// ONEPLACE BUTTON SOUND EFFECT

const clickSound = new Audio(
    "https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3"
);

clickSound.volume = 0.15;

document.addEventListener("click", function (e) {
    const button = e.target.closest("button");

    if (button) {
        clickSound.currentTime = 0;
        clickSound.play().catch(() => {});
    }
});
// ONEPLACE CLICK SOUND

const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playClickSound() {
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(700, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
        400,
        audioContext.currentTime + 0.06
    );

    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.08
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.08);
}

document.addEventListener("click", function (e) {
    if (e.target.closest("button")) {
        playClickSound();
    }
});
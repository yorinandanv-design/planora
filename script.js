// KONEKSI DATABASE SUPABASE
const supabaseUrl = "https://lnbpcznxygekeqpufeqq.supabase.co";

const supabaseKey = "sb_publishable_ygrOCNPWc0KNg398IT9rbQ_j1wQn5Su";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);
// Mengambil elemen halaman
const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");

// Berpindah ke halaman registrasi
document.getElementById("showRegister").addEventListener("click", function(event) {
    event.preventDefault();

    loginSection.hidden = true;
    registerSection.hidden = false;
});

// Kembali ke halaman login
document.getElementById("showLogin").addEventListener("click", function(event) {
    event.preventDefault();

    registerSection.hidden = true;
    loginSection.hidden = false;
});

// Mengambil data akun dari LocalStorage
function getAccounts() {
    return JSON.parse(localStorage.getItem("planoraAccounts")) || [];
}

// PROSES REGISTRASI
// PROSES REGISTRASI DENGAN SUPABASE
document.getElementById("registerForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("registerMessage");

    if (password.length < 6) {
        message.textContent = "Password minimal 6 karakter!";
        message.style.color = "red";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Konfirmasi password tidak cocok!";
        message.style.color = "red";
        return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                full_name: name
            }
        }
    });

    if (error) {
        message.textContent = error.message;
        message.style.color = "red";
        return;
    }

    message.textContent = "Registrasi berhasil! Silakan periksa email untuk verifikasi.";
    message.style.color = "green";

    document.getElementById("registerForm").reset();
});

// PROSES LOGIN DENGAN SUPABASE
document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        message.textContent = error.message;
        message.style.color = "red";
        return;
    }

    document.querySelector(".auth-container").hidden = true;
    document.getElementById("dashboard").hidden = false;

    const nama = data.user.user_metadata.full_name || data.user.email;
    document.getElementById("welcomeName").textContent = "Halo, " + nama + "!";

    message.textContent = "";
    document.getElementById("loginForm").reset();
});


document.getElementById("logoutButton").addEventListener("click", function() {

    document.getElementById("dashboard").hidden = true;

    document.querySelector(".auth-container").hidden = false;

    document.getElementById("loginForm").reset();

    document.getElementById("loginMessage").textContent = "";

});


// FUNGSI MENU NAVIGASI PLANORA

const menuItems = document.querySelectorAll(".menu-item");

menuItems.forEach(function(item) {

    item.addEventListener("click", function() {

        // Menghapus status aktif dari semua menu
        menuItems.forEach(function(menu) {
            menu.classList.remove("active");
        });

        // Mengaktifkan menu yang diklik
        item.classList.add("active");

        // Menyembunyikan semua halaman
        document.querySelectorAll(".page-content").forEach(function(page) {
            page.hidden = true;
        });

        // Menampilkan halaman yang dipilih
        const targetPage = item.getAttribute("data-page");

        document.getElementById(targetPage).hidden = false;

    });

});

// FITUR TAMBAH JADWAL KULIAH


let schedules = JSON.parse(
    localStorage.getItem("planoraSchedules") || "[]"
);

let editingScheduleIndex = -1;

const scheduleForm = document.getElementById("scheduleForm");
const scheduleList = document.getElementById("scheduleList");

function displaySchedules() {

    scheduleList.innerHTML = "";

    if (schedules.length === 0) {
        scheduleList.innerHTML = "<p>Belum ada jadwal kuliah.</p>";
        return;
    }

    schedules.forEach(function(schedule, index) {

        const item = document.createElement("div");

        item.className = "schedule-item";

        
item.innerHTML = `
    <h3>${schedule.name}</h3>
    <p>Hari: ${schedule.day}</p>
    <p>Waktu: ${schedule.start} - ${schedule.end}</p>
    <p>Ruangan: ${schedule.room}</p>

    <button onclick="editSchedule(${index})">
        Edit
    </button>

    <button onclick="deleteSchedule(${index})">
        Hapus
    </button>
`;


        scheduleList.appendChild(item);

    });

    document.getElementById("totalSchedules").textContent =
        schedules.length;
}


scheduleForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newSchedule = {
        name: document.getElementById("courseName").value,
        day: document.getElementById("courseDay").value,
        start: document.getElementById("startTime").value,
        end: document.getElementById("endTime").value,
        room: document.getElementById("courseRoom").value
    };

    if (newSchedule.end <= newSchedule.start) {
        alert("Jam selesai harus setelah jam mulai!");
        return;
    }

    if (editingScheduleIndex === -1) {
        schedules.push(newSchedule);
    } else {
        schedules[editingScheduleIndex] = newSchedule;
        editingScheduleIndex = -1;
    }

    // Simpan jadwal ke LocalStorage
    localStorage.setItem(
        "planoraSchedules",
        JSON.stringify(schedules)
    );

    // Perbarui daftar jadwal
    displaySchedules();

    // Kosongkan formulir
    scheduleForm.reset();

    // Kembalikan judul dan tombol
    document.querySelector(".schedule-form-card h2").textContent =
        "Tambah Jadwal Baru";

    document.querySelector("#scheduleForm button").textContent =
        "Simpan Jadwal";
});

// FUNGSI EDIT JADWAL

function editSchedule(index) {

    const schedule = schedules[index];

    document.getElementById("courseName").value = schedule.name;
    document.getElementById("courseDay").value = schedule.day;
    document.getElementById("startTime").value = schedule.start;
    document.getElementById("endTime").value = schedule.end;
    document.getElementById("courseRoom").value = schedule.room;

    editingScheduleIndex = index;

    document.querySelector(".schedule-form-card h2").textContent =
        "Edit Jadwal Kuliah";

    document.querySelector("#scheduleForm button").textContent =
        "Update Jadwal";

    document.querySelector(".schedule-form-card").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteSchedule(index) {

    schedules.splice(index, 1);

    localStorage.setItem(
        "planoraSchedules",
        JSON.stringify(schedules)
    );

    displaySchedules();

}

displaySchedules();
// =================================
// FITUR MANAJEMEN TUGAS
// =================================

let tasks = JSON.parse(
    localStorage.getItem("planoraTasks") || "[]"
);

let editingTaskIndex = -1;

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

// Menampilkan daftar tugas
function displayTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = "<p>Belum ada tugas.</p>";
        return;
    }

    tasks.forEach(function(task, index) {
        const item = document.createElement("div");

        item.className = "schedule-item";

        item.innerHTML = `
            <h3>${task.name}</h3>
            <p>Mata Kuliah: ${task.course}</p>
            <p>Deadline: ${task.deadline}</p>
            <p>Prioritas: ${task.priority}</p>
            <p>Status: ${task.status}</p>

           <button onclick="editTask(${index})">
    Edit
</button>

<button onclick="deleteTask(${index})">
    Hapus
</button>
        `;

        taskList.appendChild(item);
    });
}
// Mengedit tugas
function editTask(index) {
    const task = tasks[index];

    document.getElementById("taskName").value = task.name;
    document.getElementById("taskCourse").value = task.course;
    document.getElementById("taskDeadline").value = task.deadline;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskStatus").value = task.status;

    editingTaskIndex = index;

    document.querySelector("#taskForm button").textContent = "Perbarui Tugas";

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}
// MENAMPILKAN TUGAS DI KANBAN BOARD
function displayKanban() {
    document.getElementById("kanbanTodo").innerHTML = "";
    document.getElementById("kanbanProgress").innerHTML = "";
    document.getElementById("kanbanDone").innerHTML = "";
// Menghitung jumlah tugas berdasarkan status
document.getElementById("countTodo").textContent =
    tasks.filter(task => task.status === "Belum Dikerjakan").length;

document.getElementById("countProgress").textContent =
    tasks.filter(task => task.status === "Sedang Dikerjakan").length;

document.getElementById("countDone").textContent =
    tasks.filter(task => task.status === "Selesai").length;
    tasks.forEach(function(task, index) {
        const card = document.createElement("div");
        card.className = "kanban-card";

        card.innerHTML = `
            <h4>${task.name}</h4>
            <p>Mata Kuliah: ${task.course}</p>
            <p>Deadline: ${task.deadline}</p>
            <p>
    Prioritas:
    <span class="priority-label priority-${task.priority.toLowerCase()}">
        ${task.priority}
    </span>
</p>

            <label>Ubah Status:</label>
            <select onchange="updateTaskStatus(${index}, this.value)">
                <option value="Belum Dikerjakan"
                    ${task.status === "Belum Dikerjakan" ? "selected" : ""}>
                    Belum Dikerjakan
                </option>

                <option value="Sedang Dikerjakan"
                    ${task.status === "Sedang Dikerjakan" ? "selected" : ""}>
                    Sedang Dikerjakan
                </option>

                <option value="Selesai"
                    ${task.status === "Selesai" ? "selected" : ""}>
                    Selesai
                </option>
            </select>
        `;

        if (task.status === "Belum Dikerjakan") {
            document.getElementById("kanbanTodo").appendChild(card);
        } else if (task.status === "Sedang Dikerjakan") {
            document.getElementById("kanbanProgress").appendChild(card);
        } else if (task.status === "Selesai") {
            document.getElementById("kanbanDone").appendChild(card);
        }
    });
}
// Mengubah status tugas dari Kanban
function updateTaskStatus(index, newStatus) {
    tasks[index].status = newStatus;

    localStorage.setItem(
        "planoraTasks",
        JSON.stringify(tasks)
    );

    displayTasks();
    displayKanban();
    displayAnalytics();
}
// Menyimpan tugas
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newTask = {
        name: document.getElementById("taskName").value,
        course: document.getElementById("taskCourse").value,
        deadline: document.getElementById("taskDeadline").value,
        priority: document.getElementById("taskPriority").value,
        status: document.getElementById("taskStatus").value
    };

   if (editingTaskIndex === -1) {
    tasks.push(newTask);
} else {
    tasks[editingTaskIndex] = newTask;
    editingTaskIndex = -1;

    document.querySelector("#taskForm button").textContent = "Simpan Tugas";document.querySelector("#taskForm button").textContent = "Simpan Tugas";
}

    localStorage.setItem(
        "planoraTasks",
        JSON.stringify(tasks)
    );

   displayTasks();
displayKanban();
displayAnalytics();
taskForm.reset();
    

    alert("Tugas berhasil disimpan!");
});

// Menghapus tugas
function deleteTask(index) {
    tasks.splice(index, 1);

    localStorage.setItem(
        "planoraTasks",
        JSON.stringify(tasks)
    );

    displayTasks();
    displayKanban();
    displayAnalytics();
}

// Menampilkan tugas saat halaman dibuka
displayTasks();
displayKanban();
// KALENDER AKADEMIK
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

function displayCalendar() {
    const calendarGrid = document.getElementById("calendarGrid");
    const calendarMonth = document.getElementById("calendarMonth");

    if (!calendarGrid || !calendarMonth) return;

    calendarGrid.innerHTML = "";

    const monthNames = [
        "Januari", "Februari", "Maret", "April",
        "Mei", "Juni", "Juli", "Agustus",
        "September", "Oktober", "November", "Desember"
    ];

    calendarMonth.textContent =
        monthNames[currentMonth] + " " + currentYear;

    const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

    days.forEach(function(day) {
        const dayElement = document.createElement("div");
        dayElement.className = "calendar-day";
        dayElement.textContent = day;
        calendarGrid.appendChild(dayElement);
    });

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        calendarGrid.appendChild(document.createElement("div"));
    }

    for (let date = 1; date <= totalDays; date++) {
        const dayElement = document.createElement("div");
        dayElement.className = "calendar-day";
        dayElement.textContent = date;
const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;

if (tasks.some(task => String(task.deadline).slice(0, 10) === dateKey)) {
    dayElement.classList.add("has-deadline");
}
dayElement.addEventListener("click", function() {
    const selectedTasks = tasks.filter(function(task) {
        return String(task.deadline).slice(0, 10) === dateKey;
    });

    const details = document.getElementById("calendarDeadlineDetails");

    if (selectedTasks.length === 0) {
        details.innerHTML = `
            <h3>Detail Deadline</h3>
            <p>Tidak ada tugas pada tanggal ini.</p>
        `;
        return;
    }

    details.innerHTML = `
        <h3>Detail Deadline - ${dateKey}</h3>
        ${selectedTasks.map(function(task) {
            return `
                <div class="deadline-item">
                    <h4>${task.name}</h4>
                    <p>Mata Kuliah: ${task.course}</p>
                    <p>Prioritas: ${task.priority}</p>
                    <p>Status: ${task.status}</p>
                </div>
            `;
        }).join("")}
    `;
});
        const today = new Date();

        if (
            date === today.getDate() &&
            currentMonth === today.getMonth() &&
            currentYear === today.getFullYear()
        ) {
            dayElement.classList.add("today");
        }

        calendarGrid.appendChild(dayElement);
    }
}

document.getElementById("prevMonth").addEventListener("click", function() {
    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    displayCalendar();
});

document.getElementById("nextMonth").addEventListener("click", function() {
    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    displayCalendar();
});

displayCalendar();
// FITUR POMODORO TIMER

let pomodoroSeconds = 25 * 60;
let pomodoroInterval = null;

const pomodoroDisplay = document.getElementById("pomodoroDisplay");
const startPomodoro = document.getElementById("startPomodoro");
const pausePomodoro = document.getElementById("pausePomodoro");
const resetPomodoro = document.getElementById("resetPomodoro");
const pomodoroMessage = document.getElementById("pomodoroMessage");

function updatePomodoroDisplay() {
    const minutes = Math.floor(pomodoroSeconds / 60);
    const seconds = pomodoroSeconds % 60;

    pomodoroDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

startPomodoro.addEventListener("click", function() {
    if (pomodoroInterval !== null) return;

    pomodoroMessage.textContent = "Tetap fokus belajar!";

    pomodoroInterval = setInterval(function() {
        pomodoroSeconds--;
        updatePomodoroDisplay();

        if (pomodoroSeconds <= 0) {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;
            pomodoroMessage.textContent = "Waktu fokus selesai! Saatnya istirahat.";
        }
    }, 1000);
});

pausePomodoro.addEventListener("click", function() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    pomodoroMessage.textContent = "Timer dijeda.";
});

resetPomodoro.addEventListener("click", function() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    pomodoroSeconds = 25 * 60;
    updatePomodoroDisplay();
    pomodoroMessage.textContent = "Siap untuk mulai belajar!";
});

updatePomodoroDisplay();
// MENGHITUNG STATISTIK ANALYTICS
function displayAnalytics() {
    const total = tasks.length;

    const done = tasks.filter(function(task) {
        return task.status === "Selesai";
    }).length;

    const pending = total - done;

    const progress = total === 0
        ? 0
        : Math.round((done / total) * 100);

    document.getElementById("analyticsTotal").textContent = total;
    document.getElementById("analyticsDone").textContent = done;
    document.getElementById("analyticsPending").textContent = pending;
    document.getElementById("analyticsProgress").textContent = progress + "%";
// Memperbarui statistik Dashboard
document.getElementById("totalTasks").textContent = total;
document.getElementById("completedTasks").textContent = done;
document.getElementById("pendingTasks").textContent = pending;
document.getElementById("totalSchedules").textContent = schedules.length;
}
displayAnalytics();

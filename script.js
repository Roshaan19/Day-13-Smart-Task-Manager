"use strict";

/*==========================================
    DOM ELEMENTS
==========================================*/

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const category = document.getElementById("category");
const priority = document.getElementById("priority");
const dueDate = document.getElementById("dueDate");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressValue = document.getElementById("progressValue");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

/*==========================================
    APPLICATION STATE
==========================================*/

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";

let searchKeyword = "";

/*==========================================
    SAVE TASKS
==========================================*/

function saveTasks(){

    localStorage.setItem(

        "tasks",

        JSON.stringify(tasks)

    );

}

/*==========================================
    SHOW TOAST
==========================================*/

function showToast(message){

    toastMessage.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    },2500);

}

/*==========================================
    UPDATE STATISTICS
==========================================*/

function updateStats(){

    const total = tasks.length;

    const completed = tasks.filter(

        task => task.completed

    ).length;

    const pending = total - completed;

    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

    let progress = 0;

    if(total > 0){

        progress = Math.round(

            (completed / total) * 100

        );

    }

    progressValue.textContent = progress + "%";

    progressPercent.textContent = progress + "%";

    progressFill.style.width = progress + "%";

}

/*==========================================
    EMPTY STATE
==========================================*/

function toggleEmptyState(){

    if(tasks.length === 0){

        emptyState.style.display = "flex";

    }

    else{

        emptyState.style.display = "none";

    }

}

/*==========================================
    CREATE TASK
==========================================*/

function createTask(){

    const title = taskInput.value.trim();

    if(title === ""){

        showToast("Please enter a task.");

        return;

    }

    const task = {

        id: Date.now(),

        title: title,

        category: category.value,

        priority: priority.value,

        dueDate: dueDate.value,

        completed: false

    };

    tasks.unshift(task);

    saveTasks();

    updateStats();

    toggleEmptyState();

    renderTasks();

    taskForm.reset();

    showToast("Task added successfully.");

}

/*==========================================
    FORM SUBMIT
==========================================*/

taskForm.addEventListener("submit",(event)=>{

    event.preventDefault();

    createTask();

});

/*==========================================
    INITIAL LOAD
==========================================*/

updateStats();

toggleEmptyState();

/*==========================================
    RENDER TASKS
==========================================*/

function renderTasks() {

    let filteredTasks = [...tasks];

    /* Search */

    if (searchKeyword !== "") {

        filteredTasks = filteredTasks.filter(task =>

            task.title.toLowerCase().includes(

                searchKeyword.toLowerCase()

            )

        );

    }

    /* Filter */

    if (currentFilter === "completed") {

        filteredTasks = filteredTasks.filter(

            task => task.completed

        );

    }

    else if (currentFilter === "pending") {

        filteredTasks = filteredTasks.filter(

            task => !task.completed

        );

    }

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {

        emptyState.style.display = "flex";

        return;

    }

    emptyState.style.display = "none";

    filteredTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = `task-card ${task.completed ? "task-completed" : ""}`;

        card.dataset.id = task.id;

        card.innerHTML = `

            <div class="task-left">

                <input
                    type="checkbox"
                    class="task-check"
                    ${task.completed ? "checked" : ""}>

                <div class="task-content">

                    <h3 class="task-title">

                        ${task.title}

                    </h3>

                    <div class="task-meta">

                        <span class="badge category-${task.category.toLowerCase()}">

                            ${task.category}

                        </span>

                        <span class="badge priority-${task.priority.toLowerCase()}">

                            ${task.priority}

                        </span>

                        <span class="badge">

                            📅 ${task.dueDate || "No Date"}

                        </span>

                    </div>

                </div>

            </div>

            <div class="task-actions">

                <button
                    class="action-btn edit-btn">

                    <i class="fa-solid fa-pen"></i>

                </button>

                <button
                    class="action-btn delete-btn">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </div>

        `;

        taskList.appendChild(card);

    });

}

/*==========================================
    SEARCH TASKS
==========================================*/

searchInput.addEventListener("input", () => {

    searchKeyword = searchInput.value.trim();

    renderTasks();

});

/*==========================================
    FILTER TASKS
==========================================*/

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn =>

            btn.classList.remove("active")

        );

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();

    });

});

/*==========================================
    INITIAL RENDER
==========================================*/

renderTasks();

/*==========================================
    TASK ACTIONS
==========================================*/

taskList.addEventListener("click", (event) => {

    const taskCard = event.target.closest(".task-card");

    if (!taskCard) return;

    const taskId = Number(taskCard.dataset.id);

    const task = tasks.find(item => item.id === taskId);

    if (!task) return;

    /* Complete Task */

    if (event.target.closest(".task-check")) {

        task.completed = !task.completed;

        saveTasks();

        updateStats();

        renderTasks();

        showToast(

            task.completed

                ? "Task completed."

                : "Task marked as pending."

        );

    }

    /* Delete Task */

    if (event.target.closest(".delete-btn")) {

        if (!confirm("Delete this task?")) return;

        tasks = tasks.filter(item => item.id !== taskId);

        saveTasks();

        updateStats();

        renderTasks();

        toggleEmptyState();

        showToast("Task deleted.");

    }

    /* Edit Task */

    if (event.target.closest(".edit-btn")) {

        const newTitle = prompt(

            "Edit Task",

            task.title

        );

        if (!newTitle) return;

        task.title = newTitle.trim();

        saveTasks();

        renderTasks();

        showToast("Task updated.");

    }

});

/*==========================================
    BACK TO TOP BUTTON
==========================================*/

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {

    if (window.scrollY > 400) {

        backToTop.classList.add("show");

    }

    else {

        backToTop.classList.remove("show");

    }

});

backToTop.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

});

/*==========================================
    THEME TOGGLE
==========================================*/

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-theme");

    const icon = themeToggle.querySelector("i");

    if (document.body.classList.contains("light-theme")) {

        icon.classList.remove("fa-moon");

        icon.classList.add("fa-sun");

    }

    else {

        icon.classList.remove("fa-sun");

        icon.classList.add("fa-moon");

    }

});

/*==========================================
    MOBILE MENU
==========================================*/

const menuButton = document.querySelector(".menu-btn");

const navbar = document.querySelector(".navbar");

menuButton.addEventListener("click", () => {

    navbar.classList.toggle("active");

});

document.querySelectorAll(".navbar a").forEach(link => {

    link.addEventListener("click", () => {

        navbar.classList.remove("active");

    });

});

/*==========================================
    APP START
==========================================*/

renderTasks();

updateStats();

toggleEmptyState();

console.log("TaskFlow Loaded Successfully");
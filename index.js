const board = document.querySelector("#board");
const taskInp = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const tasksDiv = document.querySelector(".tasks");
const noTasksP = document.querySelector(".noTasks");
let errorSpan = document.querySelector("#error-span");
const counters = document.getElementsByClassName("counter");
const form = document.getElementsByTagName("form")[0];

//* Initialize team members
Swal.fire({
  html: `
    <h3 style="text-align:left">👥 Set Up Your Team</h3>
    <p style="margin-bottom:10px;color:#555; text-align:left">
      Enter team member names separated by commas:
    </p>
  `,
  input: "text",
  inputPlaceholder: "e.g., John, Sarah, Mike, Emma",
  confirmButtonText: "Create Board",
  showCancelButton: false,
  customClass: { confirmButton: "create-btn" },
  inputValidator: (value) => {
    if (!value || !value.trim()) {
      return "Please enter at least one team member name!";
    }

    // Check for valid characters (letters, commas, spaces)
    const validPattern = /^[a-zA-Z,\s]+$/;
    if (!validPattern.test(value)) {
      return "Please enter names separated with commas only (letters allowed)";
    }

    // Check if there's at least one valid name
    const names = value
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    if (names.length === 0) {
      return "Please enter at least one valid name";
    }
  },
}).then((result) => {
  if (result.isConfirmed) {
    let names = result.value
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    names.forEach((name) => {
      let div = document.createElement("div");
      div.classList.add("card");
      div.classList.add("team-card");
      div.id = name.replace(/\s+/g, "-"); // Replace spaces with hyphens for ID
      div.innerHTML = `
        <div class="cardTitle">
            <h4>👤 ${name}</h4>
            <span class="counter">0</span>
        </div>
        <div class="tasks">
            <p class="noTasks">No Tasks assigned</p>
        </div>
      `;
      board.appendChild(div);
    });
  }
});

//* Add new task
addBtn.addEventListener("click", (e) => {
  e.preventDefault();

  if (!taskInp.value.trim()) {
    taskInp.classList.add("error");
    errorSpan.style.display = "inline-block";
  } else {
    errorSpan.style.display = "none";
    taskInp.classList.remove("error");

    noTasksP.style.display = "none";
    let element = document.createElement("div");
    element.classList.add("task");
    element.id = `task${Date.now()}`; // Use timestamp for unique ID
    element.innerHTML = `
      <p>${taskInp.value}</p>
      <span class="delete">x</span>
    `;
    element.draggable = true;
    tasksDiv.appendChild(element);
    updateCounters();
  }
  taskInp.value = "";
});

//* Handle delete
document.addEventListener("click", function (e) {
  if (e.target.classList.contains("delete")) {
    const task = e.target.parentElement;
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        task.remove();
        updateCounters();
        Swal.fire("Deleted!", "Your task has been deleted.", "success");
      }
    });
  }
});

//* Drag and drop handlers
document.addEventListener("dragstart", function (e) {
  if (e.target.classList.contains("task")) {
    e.dataTransfer.setData("id", e.target.id);
    e.target.style.opacity = "0.5";
  }
});

document.addEventListener("dragend", function (e) {
  if (e.target.classList.contains("task")) {
    e.target.style.opacity = "1";
  }
});

document.addEventListener("dragover", function (e) {
  const tasksContainer = e.target.closest(".tasks");
  if (tasksContainer) {
    e.preventDefault();
    tasksContainer.style.cssText = `
  background: rgb(211, 234, 254);
  border: 2px dashed lightblue;
  border-radius: 5px;
`;
  }
});


document.addEventListener("dragleave", function (e) {
  const tasksContainer = e.target.closest(".tasks");
  if (tasksContainer) {
    e.preventDefault();
    tasksContainer.style.background = "aliceblue";
    tasksContainer.style.border = "none";
  }
});

document.addEventListener("drop", function (e) {
  const tasksContainer = e.target.closest(".tasks");

  if (tasksContainer) {
    e.preventDefault();
    console.log(tasksContainer.parentElement.tagName === "ASIDE");

    tasksContainer.style.background = "aliceblue";
    tasksContainer.style.border = "none";

    const taskId = e.dataTransfer.getData("id");
    const draggedTask = document.getElementById(taskId);

    if (draggedTask) {
      const noTasksMsg = tasksContainer.querySelector(".noTasks");
      if (noTasksMsg) {
        noTasksMsg.style.display = "none";
      }

      if (tasksContainer.parentElement.tagName === "ASIDE") {
        const existingSelect = draggedTask.querySelector("select");
        if (existingSelect) {
          existingSelect.remove();
        }

        draggedTask.style.cssText = `
          background-color: white;
          box-shadow: 1px 2px 3px lightblue;
          cursor: grabbing;
        `;
        draggedTask.draggable = true;
      } else {
        let existingSelect = draggedTask.querySelector("select");
        if (!existingSelect) {
          let select = document.createElement("select");
          select.name = "status";
          select.id = "status";

          select.innerHTML = `
        <option value="notStarted">Not Started</option>
        <option value="ongoing">Ongoing</option>
        <option value="finished">Finished</option>
      `;
          draggedTask.style.cssText = `
          background-color: rgb(239, 192, 192);
          box-shadow: -5px 0px rgb(247, 105, 105)
        `;
          draggedTask.appendChild(select);

          select.addEventListener("change", function () {
            if (this.value === "notStarted") {
              draggedTask.style.cssText = `
            background-color: rgb(239, 192, 192);
            box-shadow: -5px 0px rgb(247, 105, 105)
          `;
              draggedTask.draggable = true;
            } else if (this.value === "ongoing") {
              draggedTask.style.cssText = `
            background-color: rgb(166, 195, 245);
            box-shadow: -5px 0px rgb(95, 140, 219)
          `;
              draggedTask.draggable = true;
            } else if (this.value === "finished") {
              draggedTask.style.cssText = `
            background-color: rgb(176, 243, 191);
            box-shadow: -5px 0px rgb(72, 239, 108);
            cursor: auto;
          `;
              draggedTask.draggable = false;
            }
          });
        }
      }

      // Append the task to the new container
      tasksContainer.appendChild(draggedTask);

      // Update counters for all cards
      updateCounters();
    }
  }
});

// Update all counters and show/hide "No Tasks" messages
function updateCounters() {
  const cards = document.querySelectorAll(".card");

  cards.forEach((card) => {
    const tasksContainer = card.querySelector(".tasks");
    const tasks = tasksContainer
      ? tasksContainer.querySelectorAll(".task")
      : [];
    const counter = card.querySelector(".counter");
    const noTasksMsg = card.querySelector(".noTasks");

    if (counter) {
      counter.innerText = tasks.length;
    }

    if (noTasksMsg) {
      if (tasks.length === 0) {
        noTasksMsg.style.display = "block";
      } else {
        noTasksMsg.style.display = "none";
      }
    }
  });
}

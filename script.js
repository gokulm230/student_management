let books = JSON.parse(localStorage.getItem("books")) || [];
let students = JSON.parse(localStorage.getItem("students")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

const bookList = document.getElementById("bookList");
const studentList = document.getElementById("studentList");
const studentBookList = document.getElementById("studentBookList");


function save() {
  localStorage.setItem("books", JSON.stringify(books));
  localStorage.setItem("students", JSON.stringify(students));
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
}

/* LOGIN */
function login() {
  const role = roleSelect = document.getElementById("role").value;
  const username = document.getElementById("username").value.trim();
  if (!username) return alert("Enter name");

  currentUser = { role, username };
  save();

  loginBox.classList.add("hidden");
  libraryApp.classList.remove("hidden");
if (role === "admin") {
  document.querySelectorAll(".admin-only").forEach(e => e.classList.remove("hidden"));
  document.querySelectorAll(".student-only").forEach(e => e.classList.add("hidden"));
} else {
  document.querySelectorAll(".student-only").forEach(e => e.classList.remove("hidden"));
  document.querySelectorAll(".admin-only").forEach(e => e.classList.add("hidden"));
}


  renderBooks();
  renderStudents();
}

/* LOGOUT */
function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

function renderStudentBooks() {
  studentBookList.innerHTML = "";

  books.forEach((b, i) => {
    if (b.status === "Issued" && b.issuedTo !== currentUser.username) return;

    studentBookList.innerHTML += `
      <tr>
        <td>${b.name}</td>
        <td>${b.author}</td>
        <td class="${b.status === "Available" ? "status-available" : "status-issued"}">${b.status}</td>
        <td>${b.dueDate || "-"}</td>
        <td>₹${calculateFine(b.dueDate)}</td>
        <td>
          ${b.status === "Available" 
            ? `<button onclick="issueBook(${i})">Issue</button>` 
            : "—"}
        </td>
      </tr>
    `;
  });
}


/* BOOKS */
function addBook() {
  if (!bookName.value || !authorName.value) return alert("Fill all fields");
  books.push({ name: bookName.value, author: authorName.value, status: "Available", issuedTo: "", dueDate: "" });
  save();
  renderBooks();
}

function issueBook(i) {
  const student = students.find(s => s.name === currentUser.username);
  if (!student) return alert("Student not registered");

  const due = new Date();
  due.setDate(due.getDate() + 7);

  books[i].status = "Issued";
  books[i].issuedTo = student.name;
  books[i].dueDate = due.toISOString().split("T")[0];
  student.issuedBooks.push(books[i].name);

  save();
  renderBooks();
  renderStudents();
}

function renderBooks() {
  if (currentUser.role === "admin") {
    renderAdminBooks();
  } else {
    renderStudentBooks();
  }
}

function renderAdminBooks() {
  bookList.innerHTML = "";

  books.forEach((b, i) => {
    bookList.innerHTML += `
      <tr>
        <td>${b.name}</td>
        <td>${b.author}</td>
        <td class="${b.status === "Available" ? "status-available" : "status-issued"}">${b.status}</td>
        <td>${b.issuedTo || "-"}</td>
        <td>${b.dueDate || "-"}</td>
        <td>₹${calculateFine(b.dueDate)}</td>
        <td>
          ${b.status === "Issued" ? `<button onclick="returnBook(${i})">Return</button>` : ""}
        </td>
      </tr>
    `;
  });

  updateDashboard();
  renderOverdue();
}


/* STUDENTS */
function addStudent() {
  students.push({ name: studentName.value, id: studentId.value, issuedBooks: [] });
  save();
  renderStudents();
}

function renderStudents() {
  studentList.innerHTML = "";
  students.forEach((s, i) => {
    studentList.innerHTML += `
      <tr>
        <td>${s.name}</td>
        <td>${s.id}</td>
        <td>${s.issuedBooks.join(", ") || "-"}</td>
        <td><button onclick="students.splice(${i},1);save();renderStudents()">Delete</button></td>
      </tr>`;
  });
}

/* FINE */
function calculateFine(due) {
  if (!due) return 0;
  const d = Math.floor((new Date() - new Date(due)) / 86400000);
  return d > 0 ? d * 10 : 0;
}

/* RENDER */
function renderBooks() {
  bookList.innerHTML = "";
  books.forEach((b, i) => {
    bookList.innerHTML += `
      <tr>
        <td>${b.name}</td>
        <td>${b.author}</td>
        <td class="${b.status === "Available" ? "status-available" : "status-issued"}">${b.status}</td>
        <td>${b.issuedTo || "-"}</td>
        <td>${b.dueDate || "-"}</td>
        <td>₹${calculateFine(b.dueDate)}</td>
        <td>
          ${b.status === "Available" && currentUser.role === "student" ? `<button onclick="issueBook(${i})">Issue</button>` : ""}
          ${b.status === "Issued" && currentUser.role === "admin" ? `<button onclick="returnBook(${i})">Return</button>` : ""}
        </td>
      </tr>`;
  });

  updateDashboard();
  renderOverdue();
}

/* DASHBOARD */
function updateDashboard() {
  totalBooks.innerText = books.length;
  issuedBooks.innerText = books.filter(b => b.status === "Issued").length;
  totalStudents.innerText = students.length;
  overdueCount.innerText = books.filter(b => calculateFine(b.dueDate) > 0).length;
}

/* OVERDUE */
function renderOverdue() {
  overdueList.innerHTML = "";
  books.forEach(b => {
    if (calculateFine(b.dueDate) > 0)
      overdueList.innerHTML += `<li>${b.issuedTo} → ${b.name}</li>`;
  });
}

/* EXPORT */
function exportBooks() {
  downloadCSV("books.csv", [["Book","Author","Status"], ...books.map(b=>[b.name,b.author,b.status])]);
}
function exportStudents() {
  downloadCSV("students.csv", [["Name","ID"], ...students.map(s=>[s.name,s.id])]);
}
function downloadCSV(name, rows) {
  const csv = rows.map(r=>r.join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
  a.download = name;
  a.click();
}

/* AUTO LOGIN */
if (currentUser) {
  loginBox.classList.add("hidden");
  libraryApp.classList.remove("hidden");
  if (currentUser.role === "admin") {
    document.querySelectorAll(".admin-only").forEach(e => e.classList.remove("hidden"));
  }
 renderBooks();
if (currentUser.role === "admin") {
  renderStudents();
}

}

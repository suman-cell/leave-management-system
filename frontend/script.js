// ================= LOGIN =================
function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  console.log("Login clicked");

  fetch("http://localhost:3000/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    console.log(data);

    if (data.message && data.message.includes("success")) {
      alert("Login successful ✅");

      // save user in browser
      localStorage.setItem("user", JSON.stringify(data.user));

      // go to dashboard
      window.location.href = "dashboard.html";
    } else {
      alert("Login failed ❌");
    }
  })
  .catch(err => {
    console.log(err);
    alert("Error connecting to server ❌");
  });
}


// ================= REGISTER =================
function register() {
  console.log("Register clicked");

  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    role: document.getElementById("role").value
  };

  fetch("http://localhost:3000/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  })
  .then(res => res.text())
  .then(msg => {
    console.log(msg);
    alert(msg);

    // redirect to login page
    window.location.href = "index.html";
  })
  .catch(err => {
    console.log(err);
    alert("Error registering ❌");
  });
}


// ================= APPLY LEAVE =================
function applyLeave() {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    alert("Please login first ❌");
    return;
  }

  const data = {
    user_id: user.id,
    leave_type: document.getElementById("type").value,
    start_date: document.getElementById("start").value,
    end_date: document.getElementById("end").value,
    reason: document.getElementById("reason").value
  };

  fetch("http://localhost:3000/apply-leave", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  })
  .then(res => res.text())
  .then(msg => {
    console.log(msg);
    alert(msg);
  })
  .catch(err => {
    console.log(err);
    alert("Error applying leave ❌");
  });
}


// ================= LOAD LEAVES =================
function loadLeaves() {
  const user = JSON.parse(localStorage.getItem("user"));

  fetch("http://localhost:3000/leaves")
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById("leaveList");
      list.innerHTML = "";

      data.forEach(leave => {
        const li = document.createElement("li");

        li.innerHTML = `
          Type: ${leave.leave_type} |
          Status: ${leave.status} |
          User ID: ${leave.user_id}
        `;

        // 🔥 Only manager sees buttons
        if (user.role === "manager" && leave.status === "pending") {
          const approveBtn = document.createElement("button");
          approveBtn.innerText = "Approve";
          approveBtn.onclick = () => updateLeave(leave.id, "approved");

          const rejectBtn = document.createElement("button");
          rejectBtn.innerText = "Reject";
          rejectBtn.onclick = () => updateLeave(leave.id, "rejected");

          li.appendChild(approveBtn);
          li.appendChild(rejectBtn);
        }

        list.appendChild(li);
      });
    });
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

function updateLeave(leaveId, status) {
  fetch("http://localhost:3000/update-leave", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      leave_id: leaveId,
      status: status,
      manager_comment: "Updated by manager"
    })
  })
  .then(res => res.text())
  .then(msg => {
    alert(msg);
    loadLeaves(); // refresh list
  });
}
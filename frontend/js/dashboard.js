if(sessionStorage.getItem("adminLoggedIn") !== "true") {
    window.location.href = "login.html";
}

function fetchAttendance() {
    const date = document.getElementById('dateFilter').value;
    const url = date ? `http://localhost:8080/api/attendance/date/${date}` : 'http://localhost:8080/api/attendance/all';
    
    fetch(url)
      .then(res => res.json())
      .then(data => populateTable(data))
      .catch(err => console.error("Error fetching attendance: ", err));
}

function populateTable(records) {
    const tbody = document.querySelector('#attendanceTable tbody');
    tbody.innerHTML = "";
    records.forEach(record => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${record.student.id}</td>
            <td>${record.student.name}</td>
            <td>${record.student.department}</td>
            <td>${record.date}</td>
            <td>${record.time}</td>
            <td style="color:green; font-weight:bold;">${record.status}</td>
        `;
        tbody.appendChild(tr);
    });
}

function exportCSV() {
    alert("CSV Export functionality to be implemented!");
}

function logout() {
    sessionStorage.removeItem("adminLoggedIn");
    window.location.href = "login.html";
}

fetchAttendance();

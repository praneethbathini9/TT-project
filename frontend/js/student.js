document.getElementById('studentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const studentData = {
        name: document.getElementById('name').value,
        department: document.getElementById('department').value,
        email: document.getElementById('email').value
    };

    fetch('http://localhost:8080/api/students/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData)
    })
    .then(response => response.json())
    .then(data => {
        const studentId = data.id;
        document.getElementById('message').innerHTML = '<p style="color:green">Student saved. Redirecting to Face Capture...</p>';
        setTimeout(() => {
            window.location.href = `face_capture.html?studentId=${studentId}`;
        }, 1500);
    })
    .catch(error => {
        console.error('Error:', error);
        document.getElementById('message').innerHTML = '<p style="color:red">Failed to register student.</p>';
    });
});

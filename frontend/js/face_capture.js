const video = document.getElementById('camera');
const captureBtn = document.getElementById('captureBtn');
const messageDiv = document.getElementById('message');

const urlParams = new URLSearchParams(window.location.search);
const studentId = urlParams.get('studentId');

if (!studentId) {
    messageDiv.innerHTML = '<p style="color:red">No Student ID provided.</p>';
    captureBtn.disabled = true;
}

navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => { video.srcObject = stream; })
    .catch(err => {
        console.error("Error accessing webcam: ", err);
        messageDiv.innerHTML = '<p style="color:red">Failed to access webcam.</p>';
    });

captureBtn.addEventListener('click', () => {
    messageDiv.innerHTML = '<p>Processing...</p>';
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    const base64Image = canvas.toDataURL('image/jpeg');

    fetch(`http://localhost:8080/api/faces/register?studentId=${studentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image })
    })
    .then(response => response.text())
    .then(data => {
        messageDiv.innerHTML = `<p style="color:green">${data}</p>`;
    })
    .catch(error => {
        console.error('Error:', error);
        messageDiv.innerHTML = '<p style="color:red">Failed to register face.</p>';
    });
});

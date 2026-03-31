const video = document.getElementById('camera');
const markBtn = document.getElementById('markBtn');
const messageDiv = document.getElementById('message');

navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => { video.srcObject = stream; })
    .catch(err => {
        console.error("Error accessing webcam: ", err);
        messageDiv.innerHTML = '<p style="color:red">Failed to access webcam.</p>';
    });

markBtn.addEventListener('click', () => {
    messageDiv.innerHTML = '<p>Processing face...</p>';
    markBtn.disabled = true;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    const base64Image = canvas.toDataURL('image/jpeg');

    fetch('http://localhost:8080/api/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image })
    })
    .then(response => {
        if (!response.ok) throw new Error("Face not recognized or error occurred.");
        return response.text();
    })
    .then(data => {
        messageDiv.innerHTML = `<p style="color:green">${data}</p>`;
    })
    .catch(error => {
        console.error('Error:', error);
        messageDiv.innerHTML = '<p style="color:red">Recognition Failed. Please try again.</p>';
    })
    .finally(() => {
        markBtn.disabled = false;
        setTimeout(() => { messageDiv.innerHTML = ''; }, 3000);
    });
});

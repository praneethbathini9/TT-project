import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Camera, CheckCircle, AlertTriangle, UserCheck } from 'lucide-react';

function FaceCapture() {
  const { id } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function setupCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Webcam error:", err);
        setStatus('error');
        setMessage('Failed to access webcam. Please ensure permissions are granted.');
      }
    }
    setupCamera();

    return () => {
      // Cleanup stream on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureAndRegister = async () => {
    if (!videoRef.current) return;
    setStatus('processing');
    setMessage('Processing face mapping...');
    
    // Draw current frame to canvas
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    const base64Image = canvas.toDataURL('image/jpeg');

    try {
      const response = await axios.post(`http://localhost:8080/api/faces/register?studentId=${id}`, {
        image: base64Image
      });
      setStatus('success');
      setMessage(response.data);
      if (stream) {
         stream.getTracks().forEach(track => track.stop()); // Turn off camera
      }
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(err.response?.data || 'Failed to register face. Ensure clear lighting.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center">
          <Camera className="mr-3 w-8 h-8 text-brand-600" />
          Capture Facial Data
        </h1>
        <p className="mt-2 text-slate-600">
          Position the student's face within the frame. Ensure good lighting and a neutral expression.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
        <div className="relative w-full max-w-lg mb-8 bg-slate-900 rounded-xl overflow-hidden shadow-inner aspect-[4/3] flex items-center justify-center border-4 border-slate-800">
          {status !== 'success' && (
             <video 
               ref={videoRef} 
               autoPlay 
               playsInline 
               className="object-cover w-full h-full transform -scale-x-100" 
             />
          )}
          
          {/* Overlay Guide Target */}
          {status !== 'success' && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-48 h-56 border-2 border-dashed border-white/50 rounded-3xl opacity-50"></div>
            </div>
          )}

          {status === 'success' && (
            <div className="text-emerald-400 flex flex-col items-center animate-pulse">
              <UserCheck className="w-24 h-24 mb-4" />
              <h2 className="text-xl font-bold">Face Registered!</h2>
            </div>
          )}
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl flex items-center max-w-md w-full font-medium ${
            status === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
            status === 'error' ? 'bg-red-50 text-red-700 border border-red-100' :
            'bg-blue-50 text-blue-700 border border-blue-100'
          }`}>
            {status === 'success' && <CheckCircle className="w-5 h-5 mr-3 flex-shrink-0" />}
            {status === 'error' && <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0" />}
            {message}
          </div>
        )}

        {status !== 'success' && (
          <button
            onClick={captureAndRegister}
            disabled={status === 'processing' || status === 'error'}
            className="w-full max-w-md py-4 text-lg bg-brand-600 hover:bg-brand-500 text-white rounded-xl shadow-lg shadow-brand-500/30 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {status === 'processing' ? 'Processing Image...' : 'Capture & Save Face'}
            <Camera className="w-6 h-6 ml-3" />
          </button>
        )}
      </div>
    </div>
  );
}

export default FaceCapture;

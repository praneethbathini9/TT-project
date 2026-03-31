import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { Camera, CheckCircle, XCircle } from 'lucide-react';

function LiveAttendance() {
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
        setMessage('Failed to access webcam. Please check your browser permissions.');
      }
    }
    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const markAttendance = async () => {
    if (!videoRef.current) return;
    setStatus('processing');
    setMessage('Identifying face...');
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    const base64Image = canvas.toDataURL('image/jpeg');

    try {
      const response = await axios.post('http://localhost:8080/api/attendance/mark', {
        image: base64Image
      });
      setStatus('success');
      setMessage(response.data);
      // Reset after 3 seconds for the next student
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(err.response?.data || 'Recognition failed. Try again.');
      // Auto reset error state
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center">
          <Camera className="mr-3 w-8 h-8 text-brand-600" />
          Live Attendance Check
        </h1>
        <p className="mt-2 text-slate-600">
          Students must look directly at the camera to automatically record attendance.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center relative overflow-hidden">
        
        {/* Dynamic scanning bar effect */}
        {status === 'processing' && (
          <div className="absolute top-0 left-0 w-full h-1 bg-brand-500 animate-[scan_1s_ease-in-out_infinite_alternate] shadow-[0_0_15px_3px_rgba(20,184,166,0.5)] z-10" />
        )}

        <div className="relative w-full max-w-lg mb-8 bg-slate-900 rounded-xl overflow-hidden shadow-inner aspect-[4/3] flex items-center justify-center border-4 border-slate-800">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="object-cover w-full h-full transform -scale-x-100" 
          />
          {/* Facial bounds guide box */}
          <div className={`absolute inset-0 pointer-events-none border-2 border-dashed flex items-center justify-center transition-colors duration-300 ${status === 'success' ? 'border-emerald-500/80 bg-emerald-500/10' : status === 'error' ? 'border-red-500/80 bg-red-500/10' : 'border-white/30'}`}>
            <div className="w-48 h-56 rounded-[2rem] border-4 border-white/20"></div>
          </div>

          {/* Overlays for status */}
          {status === 'success' && (
             <div className="absolute inset-0 bg-emerald-900/40 flex items-center justify-center backdrop-blur-sm z-20 transition-all duration-300">
                <CheckCircle className="w-32 h-32 text-emerald-400 drop-shadow-2xl animate-bounce" />
             </div>
          )}
          
          {status === 'error' && (
             <div className="absolute inset-0 bg-red-900/40 flex items-center justify-center backdrop-blur-sm z-20 transition-all duration-300">
                <XCircle className="w-32 h-32 text-red-500 drop-shadow-2xl" />
             </div>
          )}
        </div>

        {message && (
          <div className={`mb-6 py-3 px-6 rounded-full font-bold text-center animate-fade-in-up shadow-sm border ${
            status === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            status === 'error' ? 'bg-red-50 text-red-700 border-red-200' :
            'bg-slate-100 text-slate-700 border-slate-200'
          }`}>
            {message}
          </div>
        )}

        <button
          onClick={markAttendance}
          disabled={status !== 'idle'}
          className="w-full max-w-md py-4 text-xl bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {status === 'processing' ? 'Scanning...' : 'Check Face'}
          <Camera className="w-6 h-6 ml-3" />
        </button>
      </div>

      <style jsx>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>

    </div>
  );
}

export default LiveAttendance;

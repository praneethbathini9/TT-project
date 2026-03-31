import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Download, Search, Users, CheckCircle } from 'lucide-react';

function Dashboard() {
  const [dateStr, setDateStr] = useState('');
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({ present: 0, total: 0 });

  useEffect(() => {
    fetchAttendance();
  }, [dateStr]);

  const fetchAttendance = async () => {
    try {
      const url = dateStr 
        ? `http://localhost:8080/api/attendance/date/${dateStr}` 
        : `http://localhost:8080/api/attendance/all`;
      const response = await axios.get(url);
      setRecords(response.data);
      // Mock stats
      setStats({
        present: response.data.length,
        total: response.data.length + 5 // Example calculation
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Admin Dashboard</h1>
        <div className="flex space-x-3">
          <div className="relative">
            <input 
              type="date" 
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:ring-brand-500 text-sm border-slate-300" 
            />
            <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          </div>
          <button className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg shadow hover:bg-slate-700 transition">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col justify-center">
          <div className="flex items-center text-brand-600 mb-4">
            <CheckCircle className="w-6 h-6 mr-2" />
            <h2 className="text-lg font-semibold text-slate-700">Present Today</h2>
          </div>
          <span className="text-4xl font-extrabold text-slate-900">{stats.present}</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="font-semibold text-slate-800">Attendance Log</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-64 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Student ID</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Time</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {records.length > 0 ? records.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-slate-500 font-mono">#{record.student.id}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{record.student.name}</td>
                  <td className="px-6 py-4 text-slate-500">{record.student.department}</td>
                  <td className="px-6 py-4 text-slate-700">{record.date}</td>
                  <td className="px-6 py-4 text-slate-700">{record.time}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      {record.status}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    No attendance records found for this date.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

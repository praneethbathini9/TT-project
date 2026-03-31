import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, UserPlus, Camera, LogOut } from 'lucide-react';

function Sidebar() {
  const location = useLocation();

  const handleLogout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    window.location.href = "/login";
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Register Student', path: '/register-student', icon: UserPlus },
    { name: 'Live Attendance', path: '/attendance', icon: Camera },
  ];

  return (
    <div className="flex flex-col w-64 bg-slate-900 border-r border-slate-800 h-screen transition-all duration-300">
      <div className="flex items-center justify-center h-16 bg-slate-800 text-white font-bold text-lg tracking-wider border-b border-slate-700">
        Smart Attendance
      </div>
      
      <div className="flex flex-col flex-1 overflow-y-auto">
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.includes(item.path);
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-lg transition-colors group ${
                  isActive 
                  ? 'bg-brand-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="p-4 border-t border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer" onClick={handleLogout}>
        <div className="flex items-center px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg">
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-medium">Sign Out</span>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;

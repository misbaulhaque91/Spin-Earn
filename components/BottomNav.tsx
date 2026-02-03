import React from 'react';
import { Home, Wallet, User } from 'lucide-react';
import { Page } from '../types';

interface BottomNavProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    { page: Page.SPIN, label: 'Spin', icon: Home },
    { page: Page.WALLET, label: 'Wallet', icon: Wallet },
    { page: Page.PROFILE, label: 'Profile', icon: User },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 z-40">
      {/* Gradient fade to make content scrolling behind look nice */}
      <div className="h-12 bg-gradient-to-t from-gray-100/100 to-transparent pointer-events-none" />
      
      <div className="bg-white/90 backdrop-blur-xl border-t border-gray-200/50 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] pb-safe">
        <div className="flex justify-around items-center h-20 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.page;
            return (
              <button
                key={item.page}
                onClick={() => onNavigate(item.page)}
                className={`group relative flex flex-col items-center justify-center w-full h-full space-y-1.5 transition-all duration-300 ${
                  isActive ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {/* Active Indicator Dot */}
                {isActive && (
                  <span className="absolute -top-0.5 w-1 h-1 bg-indigo-600 rounded-full" />
                )}
                
                <div className={`p-1.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-indigo-50 transform -translate-y-1' : ''}`}>
                  <Icon className={`w-6 h-6 ${isActive ? 'fill-current stroke-[2.5px]' : 'stroke-2'}`} />
                </div>
                <span className={`text-[10px] font-medium tracking-wide transition-all ${isActive ? 'font-bold' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
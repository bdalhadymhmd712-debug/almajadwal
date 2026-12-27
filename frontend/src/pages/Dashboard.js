import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { HiPlus, HiSearch, HiChartBar, HiCalendar } from 'react-icons/hi';

const Dashboard = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const history = useHistory();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      history.push(`/my-schedules?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-20">
      <Sidebar />
      
      <div className="p-6 pt-24 max-w-4xl mx-auto">
        {/* شريط البحث */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-center">👋 مرحباً بك</h1>
          <p className="text-slate-400 text-center mb-6">لوحة التحكم</p>
          
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 ابحث عن صنف بالاسم..."
              className="w-full bg-slate-800/50 backdrop-blur-lg border border-purple-500/30 text-white rounded-2xl py-4 px-6 pr-12 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all placeholder-slate-500"
            />
            <button
              type="submit"
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-purple-600 hover:bg-purple-500 p-2 rounded-xl transition-colors"
            >
              <HiSearch size={20} color="white" />
            </button>
          </form>
        </div>

        {/* زر إضافة صنف جديد */}
        <button
          onClick={() => history.push('/add-item')}
          className="w-full bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl p-8 mb-6 hover:scale-[1.02] transition-transform shadow-lg shadow-purple-500/30"
        >
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <HiPlus size={40} color="white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">إضافة صنف جديد</h2>
          <p className="text-slate-200">اضغط هنا لبدء إضافة صنفك التجاري</p>
        </button>

        {/* إحصائيات سريعة */}
        <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <HiChartBar size={28} className="text-green-400" />
            <h3 className="text-xl font-bold">إحصائيات سريعة</h3>
          </div>
          <p className="text-slate-400">سيتم عرض الإحصائيات هنا قريباً...</p>
        </div>

        {/* الأصناف المحفوظة */}
        <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <HiCalendar size={28} className="text-blue-400" />
            <h3 className="text-xl font-bold">الأصناف المحفوظة</h3>
          </div>
          <button
            onClick={() => history.push('/my-schedules')}
            className="text-purple-400 hover:text-purple-300 mt-2"
          >
            عرض جميع الأصناف ←
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
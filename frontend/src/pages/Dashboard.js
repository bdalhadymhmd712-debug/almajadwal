import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { 
  HiPlus, 
  HiCube, 
  HiChartBar, 
  HiCalendar, 
  HiClock, 
  HiExclamation, 
  HiCurrencyDollar,
  HiArrowRight
} from 'react-icons/hi';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    expired: 0,
    expiringSoon: 0,
    totalValue: 0,
    recentItems: []
  });
  const [loading, setLoading] = useState(true);
  const history = useHistory();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user) {
      history.push('/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get(`/users/schedules/${user.id}`);
      if (response.data.success) {
        const items = response.data.schedules;
        const today = new Date();
        
        let expired = 0;
        let expiringSoon = 0;
        let totalValue = 0;

        items.forEach(item => {
          // حساب القيمة الإجمالية
          const price = parseFloat(item.data?.price) || 0;
          totalValue += price;

          // حساب الأصناف المنتهية والقريبة من الانتهاء
          if (item.data?.expiry) {
            const expiry = new Date(item.data.expiry);
            const diffTime = expiry - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays < 0) expired++;
            else if (diffDays <= 7) expiringSoon++;
          }
        });

        // آخر 5 أصناف مضافة
        const recentItems = items.slice(0, 5);

        setStats({
          total: items.length,
          expired,
          expiringSoon,
          totalValue,
          recentItems
        });
      }
    } catch (error) {
      console.error('خطأ في جلب البيانات:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('ar-EG');
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return { color: 'text-slate-400', bg: 'bg-slate-500/10', text: 'غير محدد' };
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { color: 'text-red-400', bg: 'bg-red-500/10', text: `منتهي` };
    if (diffDays <= 7) return { color: 'text-yellow-400', bg: 'bg-yellow-500/10', text: `ينتهي قريباً` };
    return { color: 'text-green-400', bg: 'bg-green-500/10', text: `صالح` };
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-20">
      <Sidebar />
      
      <div className="p-6 pt-24 max-w-6xl mx-auto">
        {/* الترحيب */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            مرحباً، <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">{user?.username || 'مستخدم'}</span> 👋
          </h1>
          <p className="text-slate-400">إليك نظرة عامة على مخزونك التجاري</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg animate-pulse">جاري التحميل...</p>
          </div>
        ) : (
          <>
            {/* بطاقات الإحصائيات */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {/* إجمالي الأصناف */}
              <div className="bg-gradient-to-br from-purple-600/20 to-purple-900/20 backdrop-blur-lg border border-purple-500/30 rounded-2xl p-5 hover:scale-105 transition-transform cursor-pointer"
                   onClick={() => history.push('/my-schedules')}>
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-3">
                  <HiCube size={24} className="text-purple-400" />
                </div>
                <p className="text-2xl font-bold text-white mb-1">{stats.total}</p>
                <p className="text-xs text-slate-400">إجمالي الأصناف</p>
              </div>

              {/* القيمة الإجمالية */}
              <div className="bg-gradient-to-br from-green-600/20 to-green-900/20 backdrop-blur-lg border border-green-500/30 rounded-2xl p-5 hover:scale-105 transition-transform">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-3">
                  <HiCurrencyDollar size={24} className="text-green-400" />
                </div>
                <p className="text-2xl font-bold text-white mb-1">{stats.totalValue.toLocaleString()}</p>
                <p className="text-xs text-slate-400">القيمة الإجمالية</p>
              </div>

              {/* منتهية الصلاحية */}
              <div className="bg-gradient-to-br from-red-600/20 to-red-900/20 backdrop-blur-lg border border-red-500/30 rounded-2xl p-5 hover:scale-105 transition-transform cursor-pointer"
                   onClick={() => history.push('/my-schedules')}>
                <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center mb-3">
                  <HiExclamation size={24} className="text-red-400" />
                </div>
                <p className="text-2xl font-bold text-white mb-1">{stats.expired}</p>
                <p className="text-xs text-slate-400">منتهية الصلاحية</p>
              </div>

              {/* تنتهي قريباً */}
              <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-900/20 backdrop-blur-lg border border-yellow-500/30 rounded-2xl p-5 hover:scale-105 transition-transform cursor-pointer"
                   onClick={() => history.push('/my-schedules')}>
                <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center mb-3">
                  <HiClock size={24} className="text-yellow-400" />
                </div>
                <p className="text-2xl font-bold text-white mb-1">{stats.expiringSoon}</p>
                <p className="text-xs text-slate-400">تنتهي خلال 7 أيام</p>
              </div>
            </div>

            {/* الإجراءات السريعة */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <button
                onClick={() => history.push('/add-item')}
                className="group bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-6 hover:scale-[1.02] transition-all shadow-lg shadow-purple-500/30 text-right"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-2">إضافة صنف جديد</h3>
                    <p className="text-sm text-slate-200">اضغط هنا لإضافة صنف إلى مخزونك</p>
                  </div>
                  <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center group-hover:rotate-90 transition-transform">
                    <HiPlus size={28} color="white" />
                  </div>
                </div>
              </button>

              <button
                onClick={() => history.push('/my-schedules')}
                className="group bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-6 hover:border-purple-500/50 hover:scale-[1.02] transition-all text-right"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-2">عرض جميع الأصناف</h3>
                    <p className="text-sm text-slate-400">إدارة وتعديل وحذف الأصناف</p>
                  </div>
                  <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
                    <HiArrowRight size={28} className="text-purple-400" />
                  </div>
                </div>
              </button>
            </div>

            {/* آخر الأصناف المضافة */}
            <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <HiCalendar size={24} className="text-blue-400" />
                  <h3 className="text-xl font-bold">آخر الأصناف المضافة</h3>
                </div>
                <button
                  onClick={() => history.push('/my-schedules')}
                  className="text-sm text-purple-400 hover:text-purple-300"
                >
                  عرض الكل ←
                </button>
              </div>

              {stats.recentItems.length === 0 ? (
                <div className="text-center py-8">
                  <HiCube className="mx-auto text-slate-500 mb-3" size={40} />
                  <p className="text-slate-400">لا توجد أصناف مضافة بعد</p>
                  <button
                    onClick={() => history.push('/add-item')}
                    className="mt-4 bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-2 rounded-xl text-sm font-semibold hover:scale-105 transition-transform"
                  >
                    إضافة أول صنف
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {stats.recentItems.map((item) => {
                    const expiryStatus = getExpiryStatus(item.data?.expiry);
                    return (
                      <div 
                        key={item._id}
                        className="flex items-center justify-between bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 hover:border-purple-500/30 transition-colors"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                            <HiCube size={20} className="text-purple-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-white truncate">{item.data?.name || 'بدون اسم'}</h4>
                            <p className="text-xs text-slate-500">
                              أضيف في {formatDate(item.createdAt)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="text-left">
                            <p className="text-green-400 font-bold">{item.data?.price || '-'}</p>
                            <p className="text-xs text-slate-500">السعر</p>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${expiryStatus.bg} ${expiryStatus.color}`}>
                            {expiryStatus.text}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
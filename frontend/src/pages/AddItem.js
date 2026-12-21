import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { HiPlus, HiArrowRight } from 'react-icons/hi';

const AddItem = () => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    production: '',
    expiry: ''
  });
  const [loading, setLoading] = useState(false);
  const history = useHistory();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return alert('يرجى تسجيل الدخول أولاً');

    if (!formData.name || !formData.price || !formData.production || !formData.expiry) {
      return alert('يرجى ملء جميع الحقول');
    }

    setLoading(true);
    try {
      await api.post('/users/schedules', {
        userId: user.id,
        type: 'commercial',
        data: formData
      });
      
      alert('تم إضافة الصنف بنجاح ✅');
      history.push('/my-schedules');
    } catch (error) {
      alert('خطأ في الحفظ: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-20">
      <Sidebar />
      
      <div className="p-6 pt-24 max-w-2xl mx-auto">
        {/* زر العودة */}
        <button 
          onClick={() => history.goBack()}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
        >
          <HiArrowRight size={20} />
          <span>العودة</span>
        </button>

        {/* العنوان */}
        <div className="mb-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-tr from-green-600 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/50">
            <HiPlus size={40} color="white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">إضافة صنف جديد 📦</h1>
          <p className="text-slate-400">أدخل بيانات الصنف التجاري</p>
        </div>

        {/* النموذج */}
        <form onSubmit={handleSubmit} className="bg-slate-800/50 backdrop-blur-lg border border-purple-500/30 rounded-3xl p-8 space-y-6">
          
          {/* حقل اسم الصنف */}
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-2">
              اسم الصنف
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="مثال: حليب طازج"
              className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl py-4 px-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all placeholder-slate-500"
              required
            />
          </div>

          {/* حقل السعر */}
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-2">
              السعر (بالعملة المحلية)
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="مثال: 5.50"
              step="0.01"
              min="0"
              className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl py-4 px-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all placeholder-slate-500"
              required
            />
          </div>

          {/* حقل تاريخ الإنتاج */}
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-2">
              تاريخ الإنتاج
            </label>
            <input
              type="date"
              name="production"
              value={formData.production}
              onChange={handleChange}
              className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl py-4 px-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
              required
            />
          </div>

          {/* حقل تاريخ الانتهاء */}
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-2">
              تاريخ الانتهاء
            </label>
            <input
              type="date"
              name="expiry"
              value={formData.expiry}
              onChange={handleChange}
              className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl py-4 px-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
              required
            />
          </div>

          {/* زر الحفظ */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-500/30 transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'جاري الحفظ...' : 'حفظ الصنف'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddItem;
import React, { useEffect, useState, useCallback } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { HiTrash, HiPencil, HiCube } from 'react-icons/hi';

const MySchedules = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [searchFilter, setSearchFilter] = useState('');
  const history = useHistory();
  const location = useLocation();

  // استقبال البحث من الرابط
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    if (search) {
      setSearchFilter(search.toLowerCase());
    }
  }, [location]);

  // دالة جلب الأصناف مع useCallback
  const fetchItems = useCallback(async (userId) => {
    try {
      const response = await api.get(`/users/schedules/${userId}`);
      if (response.data.success) {
        let allItems = response.data.schedules;
        
        if (searchFilter) {
          allItems = allItems.filter(item => 
            item.data?.name && 
            item.data.name.toLowerCase().includes(searchFilter)
          );
        }
        
        setItems(allItems);
      }
    } catch (error) {
      console.error('خطأ في جلب الأصناف:', error);
    } finally {
      setLoading(false);
    }
  }, [searchFilter]);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      history.push('/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      fetchItems(user.id);
    } catch (error) {
      history.push('/login');
    }
  }, [history, fetchItems]);

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الصنف؟')) return;
    
    try {
      await api.delete(`/users/schedules/${id}`);
      setItems(items.filter(item => item._id !== id));
      alert('تم حذف الصنف بنجاح ✅');
    } catch (error) {
      alert('فشل في حذف الصنف');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setEditData(item.data);
  };

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = async (id) => {
    try {
      await api.put(`/users/schedules/${id}`, { data: editData });
      setItems(items.map(item => 
        item._id === id ? { ...item, data: editData } : item
      ));
      setEditingId(null);
      alert('تم تحديث الصنف بنجاح ✅');
    } catch (error) {
      alert('فشل في تحديث الصنف');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('ar-EG');
  };

  const checkExpiry = (expiryDate) => {
    if (!expiryDate) return { status: 'unknown', color: 'text-slate-400', text: 'غير محدد' };
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'expired', color: 'text-red-400', text: `منتهي منذ ${Math.abs(diffDays)} يوم` };
    if (diffDays <= 7) return { status: 'warning', color: 'text-yellow-400', text: `ينتهي خلال ${diffDays} يوم` };
    return { status: 'valid', color: 'text-green-400', text: `صالح لـ ${diffDays} يوم` };
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-20">
      <Sidebar />
      
      <div className="p-6 pt-24 max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">الأصناف 📦</h1>
          <p className="text-slate-400">جميع الأصناف المضافة</p>
        </div>

        {searchFilter && (
          <div className="mb-6 bg-purple-600/20 border border-purple-500/30 rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-purple-300">نتائج البحث عن: </span>
              <span className="font-bold text-white">"{searchFilter}"</span>
            </div>
            <button
              onClick={() => {
                setSearchFilter('');
                history.push('/my-schedules');
              }}
              className="text-slate-400 hover:text-white"
            >
              ✕ مسح
            </button>
          </div>
        )}

        {loading && (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg animate-pulse">جاري تحميل الأصناف...</p>
          </div>
        )}

        {!loading && items.length === 0 && (
          <div className="bg-slate-800/50 backdrop-blur-lg border border-purple-500/30 rounded-3xl p-12 text-center">
            <HiCube className="mx-auto text-slate-500 mb-4" size={60} />
            <h3 className="text-xl font-bold text-slate-300 mb-2">
              {searchFilter ? 'لا توجد نتائج مطابقة' : 'لا توجد أصناف مضافة'}
            </h3>
            <p className="text-slate-500 mb-6">
              {searchFilter ? 'جرب البحث بكلمة أخرى' : 'ابدأ بإضافة صنفك الأول الآن!'}
            </p>
            {!searchFilter && (
              <button
                onClick={() => history.push('/add-item')}
                className="bg-gradient-to-r from-green-600 to-blue-600 px-6 py-3 rounded-xl font-semibold hover:scale-105 transition-transform"
              >
                إضافة صنف جديد
              </button>
            )}
          </div>
        )}

        {!loading && items.length > 0 && (
          <div className="space-y-4">
            {items.map((item) => {
              const expiryInfo = checkExpiry(item.data?.expiry);
              const isEditing = editingId === item._id;
              
              return (
                <div 
                  key={item._id}
                  className="bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition-all"
                >
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">اسم الصنف</label>
                          <input
                            type="text"
                            name="name"
                            value={editData.name || ''}
                            onChange={handleEditChange}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">السعر</label>
                          <input
                            type="number"
                            name="price"
                            value={editData.price || ''}
                            onChange={handleEditChange}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">تاريخ الإنتاج</label>
                          <input
                            type="date"
                            name="production"
                            value={editData.production || ''}
                            onChange={handleEditChange}
                            dir="ltr"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-left"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">تاريخ الانتهاء</label>
                          <input
                            type="date"
                            name="expiry"
                            value={editData.expiry || ''}
                            onChange={handleEditChange}
                            dir="ltr"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-left"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={handleCancelEdit}
                          className="px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                        >
                          إلغاء
                        </button>
                        <button
                          onClick={() => handleSaveEdit(item._id)}
                          className="px-4 py-2 bg-green-600 rounded-lg hover:bg-green-500 transition-colors"
                        >
                          حفظ
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-2">{item.data?.name || 'بدون اسم'}</h3>
                          <div className="flex flex-wrap gap-4 text-sm">
                            <div>
                              <span className="text-slate-500">السعر: </span>
                              <span className="text-green-400 font-bold">{item.data?.price}</span>
                            </div>
                            <div>
                              <span className="text-slate-500">الإنتاج: </span>
                              <span className="text-slate-300">{formatDate(item.data?.production)}</span>
                            </div>
                            <div>
                              <span className="text-slate-500">الانتهاء: </span>
                              <span className={`${expiryInfo.color} font-semibold`}>
                                {formatDate(item.data?.expiry)}
                              </span>
                            </div>
                          </div>
                          <p className={`text-xs mt-2 ${expiryInfo.color}`}>
                            {expiryInfo.text}
                          </p>
                        </div>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                            title="تعديل"
                          >
                            <HiPencil size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                            title="حذف"
                          >
                            <HiTrash size={18} />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MySchedules;
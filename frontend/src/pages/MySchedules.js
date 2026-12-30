import React, { useEffect, useState, useCallback } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { HiTrash, HiPencil, HiCube, HiSearch } from 'react-icons/hi';

const MySchedules = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [searchFilter, setSearchFilter] = useState('');
  const history = useHistory();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    if (search) {
      setSearchFilter(search.toLowerCase());
    }
  }, [location]);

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
    if (!expiryDate) return { status: 'unknown', color: 'text-slate-400', bg: 'bg-slate-700/30' };
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'expired', color: 'text-red-400', bg: 'bg-red-500/10' };
    if (diffDays <= 7) return { status: 'warning', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
    return { status: 'valid', color: 'text-green-400', bg: 'bg-green-500/10' };
  };

  const highlightText = (text, query) => {
    if (!query || !text) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <span key={index} className="bg-yellow-400 text-slate-900 px-1 rounded font-bold">
          {part}
        </span>
      ) : (
        <span key={index}>{part}</span>
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-20">
      <Sidebar />
      
      <div className="p-6 pt-24 max-w-6xl mx-auto">
        {/* العنوان */}
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold mb-2">الأصناف 📦</h1>
          <p className="text-slate-400">إدارة ومتابعة المخزون التجاري</p>
        </div>

        {/* شريط البحث المحسّن */}
        <div className="mb-8 max-w-2xl mx-auto">
          <form onSubmit={(e) => { e.preventDefault(); if(searchFilter) history.push(`/my-schedules?search=${encodeURIComponent(searchFilter)}`); }} className="relative group">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="🔍 ابحث عن صنف بالاسم..."
              className="w-full bg-slate-800/80 backdrop-blur-lg border border-purple-500/30 text-white rounded-2xl py-3 px-5 pr-12 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all placeholder-slate-500 shadow-lg shadow-purple-900/20"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-purple-600 hover:bg-purple-500 p-2 rounded-xl transition-colors shadow-md"
            >
              <HiSearch size={20} color="white" />
            </button>
          </form>
          
          {searchFilter && (
            <div className="mt-3 flex items-center justify-center gap-2 text-sm">
              <span className="text-purple-300">جاري البحث عن:</span>
              <span className="font-bold text-white bg-purple-600/20 px-3 py-1 rounded-full">"{searchFilter}"</span>
              <button
                onClick={() => {
                  setSearchFilter('');
                  history.push('/my-schedules');
                }}
                className="text-slate-400 hover:text-white ml-2 underline"
              >
                إلغاء البحث
              </button>
            </div>
          )}
        </div>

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
          <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl overflow-hidden shadow-xl">
            {/* الجدول للشاشات الكبيرة */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-purple-600/20 border-b border-purple-500/30">
                    <th className="px-6 py-4 text-right text-sm font-bold text-purple-300 w-[40%]">الصنف</th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-purple-300 w-[15%]">السعر</th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-purple-300 w-[20%]">الإنتاج</th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-purple-300 w-[20%]">الانتهاء</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-purple-300 w-[5%]">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => {
                    const expiryInfo = checkExpiry(item.data?.expiry);
                    const isEditing = editingId === item._id;
                    
                    return (
                      <tr 
                        key={item._id}
                        className={`border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors ${
                          expiryInfo.status === 'expired' ? 'bg-red-500/5' : 
                          expiryInfo.status === 'warning' ? 'bg-yellow-500/5' : 
                          index % 2 === 0 ? 'bg-slate-800/30' : ''
                        }`}
                      >
                        {isEditing ? (
                          <>
                            <td className="px-6 py-3">
                              <input
                                type="text"
                                name="name"
                                value={editData.name || ''}
                                onChange={handleEditChange}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                              />
                            </td>
                            <td className="px-6 py-3">
                              <input
                                type="number"
                                name="price"
                                value={editData.price || ''}
                                onChange={handleEditChange}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                              />
                            </td>
                            <td className="px-6 py-3">
                              <input
                                type="date"
                                name="production"
                                value={editData.production || ''}
                                onChange={handleEditChange}
                                dir="ltr"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm text-left"
                              />
                            </td>
                            <td className="px-6 py-3">
                              <input
                                type="date"
                                name="expiry"
                                value={editData.expiry || ''}
                                onChange={handleEditChange}
                                dir="ltr"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm text-left"
                              />
                            </td>
                            <td className="px-6 py-3">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => handleSaveEdit(item._id)}
                                  className="px-3 py-1 bg-green-600 rounded-lg hover:bg-green-500 text-white text-xs"
                                >
                                  حفظ
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="px-3 py-1 bg-slate-700 rounded-lg hover:bg-slate-600 text-white text-xs"
                                >
                                  إلغاء
                                </button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-6 py-4">
                              <div className="group relative">
                                <span className="font-bold text-white text-base block truncate" title={item.data?.name}>
                                  {highlightText(item.data?.name || '-', searchFilter)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-green-400 font-semibold">{item.data?.price || '-'}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-slate-300 text-sm" dir="ltr">{formatDate(item.data?.production)}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`${expiryInfo.color} font-semibold text-sm`} dir="ltr">
                                {formatDate(item.data?.expiry)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => handleEdit(item)}
                                  className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                                  title="تعديل"
                                >
                                  <HiPencil size={16} />
                                </button>
                                <button
                                  onClick={() => handleDelete(item._id)}
                                  className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                                  title="حذف"
                                >
                                  <HiTrash size={16} />
                                </button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* عرض البطاقات للشاشات الصغيرة (الجوال) */}
            <div className="md:hidden divide-y divide-slate-700/50">
              {items.map((item) => {
                const expiryInfo = checkExpiry(item.data?.expiry);
                const isEditing = editingId === item._id;
                
                return (
                  <div key={item._id} className="p-4">
                    {isEditing ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          name="name"
                          value={editData.name || ''}
                          onChange={handleEditChange}
                          placeholder="اسم الصنف"
                          className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                        />
                        <input
                          type="number"
                          name="price"
                          value={editData.price || ''}
                          onChange={handleEditChange}
                          placeholder="السعر"
                          className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white"
                        />
                        <input
                          type="date"
                          name="production"
                          value={editData.production || ''}
                          onChange={handleEditChange}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-left"
                        />
                        <input
                          type="date"
                          name="expiry"
                          value={editData.expiry || ''}
                          onChange={handleEditChange}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-left"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveEdit(item._id)}
                            className="flex-1 py-2 bg-green-600 rounded-lg text-white"
                          >
                            حفظ
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="flex-1 py-2 bg-slate-700 rounded-lg text-white"
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-lg font-bold text-white truncate max-w-[70%]" title={item.data?.name}>
                            {highlightText(item.data?.name || '-', searchFilter)}
                          </h3>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(item)}
                              className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                            >
                              <HiPencil size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(item._id)}
                              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                            >
                              <HiTrash size={16} />
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div className="bg-slate-900/50 rounded-lg p-2 text-center">
                            <p className="text-xs text-slate-500">السعر</p>
                            <p className="text-green-400 font-semibold">{item.data?.price}</p>
                          </div>
                          <div className="bg-slate-900/50 rounded-lg p-2 text-center">
                            <p className="text-xs text-slate-500">الإنتاج</p>
                            <p className="text-slate-300 text-xs" dir="ltr">{formatDate(item.data?.production)}</p>
                          </div>
                          <div className="bg-slate-900/50 rounded-lg p-2 text-center">
                            <p className="text-xs text-slate-500">الانتهاء</p>
                            <p className={`${expiryInfo.color} font-semibold text-xs`} dir="ltr">{formatDate(item.data?.expiry)}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MySchedules;
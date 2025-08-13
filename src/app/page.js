'use client';
import { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, Filter, Home, LogOut, User } from 'lucide-react';

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [loading, setLoading] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({});

  // Tambahkan state untuk filter input
  const [localFilters, setLocalFilters] = useState({});

  const tabs = [
    { id: 0, title: 'Master Barang', endpoint: '/api/master-barang' },
    { id: 1, title: 'Master Kategori Barang', endpoint: '/api/master-kategori' },
    { id: 2, title: 'Stock Barang', endpoint: '/api/stock-barang' }
  ];

  const columns = {
    0: [
      { key: 'kode_barang', label: 'Kode Barang', sortable: true },
      { key: 'nama_barang', label: 'Nama Barang', sortable: true },
      { key: 'tanggal_pembuatan', label: 'Tanggal Pembuatan', sortable: true },
      { key: 'nama_kategori', label: 'Kategori', sortable: true },
      { key: 'satuan', label: 'Satuan', sortable: true },
      { key: 'ada_stock', label: 'Ada Stock', sortable: true },
      { key: 'keterangan', label: 'Keterangan', sortable: false }
    ],
    1: [
      { key: 'kode_kategori', label: 'Kode Kategori Barang', sortable: true, width: '130px' },
      { key: 'nama_kategori', label: 'Nama Kategori Barang', sortable: true, width: '200px' },
      { key: 'keterangan', label: 'Keterangan', sortable: false, width: '220px' }
    ],
    2: [
      { key: 'nama_barang', label: 'Nama Barang', sortable: true, width: '180px' },
      { key: 'kategori_barang', label: 'Kategori Barang', sortable: true, width: '150px' },
      { key: 'stock', label: 'Stock', sortable: true, width: '100px' },
      { key: 'satuan', label: 'Satuan', sortable: true, width: '100px' }
    ]
  };

  const filterConfigs = {
    0: [
      { key: 'kode_barang', label: 'Kode Barang', type: 'text', placeholder: 'Cari kode barang...' },
      { key: 'nama_barang', label: 'Nama Barang', type: 'text', placeholder: 'Cari nama barang...' },
      { key: 'nama_kategori', label: 'Kategori', type: 'text', placeholder: 'Cari kategori...' },
      { key: 'ada_stock', label: 'Stock', type: 'select', options: [
        { value: '', label: 'Pilih status stock...' },
        { value: 'true', label: 'Ada' },
        { value: 'false', label: 'Tidak' }
      ]}
    ],
    1: [
      { key: 'kodeKategori', label: 'Kode Kategori', type: 'text', placeholder: 'Cari kode kategori...' },
      { key: 'namaKategori', label: 'Nama Kategori', type: 'text', placeholder: 'Cari nama kategori...' }
    ],
    2: [
      { key: 'namaBarang', label: 'Nama Barang', type: 'text', placeholder: 'Cari nama barang...' },
      { key: 'kategoriBarang', label: 'Kategori Barang', type: 'text', placeholder: 'Cari kategori barang...' }
    ]
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, currentPage, sortBy, sortOrder, filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        sortBy: sortBy || getDefaultSort(),
        sortOrder,
        ...filters
      });

      const response = await fetch(`${tabs[activeTab].endpoint}?${params}`);
      const result = await response.json();

      if (result.error) {
        throw new Error(result.error);
      }

      setData(result.data || []);
      setPagination(result.pagination || {});
    } catch (error) {
      console.error('Error fetching data:', error);
      setData([]);
      setPagination({});
    }
    setLoading(false);
  };

  const getDefaultSort = () => {
    switch (activeTab) {
      case 0: return 'kode_barang';
      case 1: return 'kode_kategori';
      case 2: return 'nama_barang';
      default: return '';
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setCurrentPage(1);
    setSortBy('');
    setSortOrder('ASC');
    setFilters({});
  };

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(columnKey);
      setSortOrder('ASC');
    }
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const formatValue = (key, value) => {
    if (key === 'ada_stock') {
      return value ? 'Ya' : 'Tidak';
    }
    if (key === 'tanggal_pembuatan' && value) {
      return new Date(value).toLocaleDateString('id-ID');
    }
    return value || '-';
  };

  const handleApplyFilter = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleFilterInputChange = (key, value) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleApplyFilterInline = () => {
    const cleanedFilters = Object.entries(localFilters).reduce((acc, [key, value]) => {
      if (value && value.trim()) {
        acc[key] = value.trim();
      }
      return acc;
    }, {});
    setFilters(cleanedFilters);
    setShowFilterModal(false);
  };

  const handleResetFilterInline = () => {
    setLocalFilters({});
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="flex items-center justify-end px-6 py-4">
          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 text-white hover:text-blue-200 transition-colors">
              <Home size={18} />
              <span>Home</span>
            </button>
            <button className="flex items-center space-x-2 text-white hover:text-blue-200 transition-colors">
              <User size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Page Title Section */}
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center">
            <button className="flex items-center text-blue-600 hover:text-blue-800 transition-colors bg-transparent">
              <svg className="w-8 h-8 mr-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              <span className="text-2xl font-semibold">Log Aktivitas Daftar Promosi</span>
            </button>
          </div>
        </div>
      

      {/* Main Content */}
      <div className="container mx-auto p-6">
        {/* Tabs Navigation - Style seperti gambar */}
        <div className="flex justify-center mb-6">
          <div className="flex bg-white rounded-lg shadow-sm overflow-hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`px-6 py-3 font-medium text-sm transition-all duration-200 min-w-[180px] ${activeTab === tab.id
                    ? 'bg-gray-200 text-gray-800'
                    : 'bg-white text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  }`}
              >
                {tab.title}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Section */}
        <div className="mb-6 flex flex-col">
          <div className="flex justify-end items-center">
            <button
              onClick={() => setShowFilterModal(!showFilterModal)}
              className="flex items-center px-4 py-2 border border-yellow-400 text-yellow-500 rounded-3xl hover:text-yellow-600 hover:border-yellow-500 transition-colors shadow-sm bg-transparent"
            >
              <Filter size={16} className="mr-2" />
              Filter
            </button>
          </div>
          {/* Tombol Sembunyikan di bawah button Filter */}
          {showFilterModal && (
            <div className="flex justify-end mt-2">
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-md text-blue-600 bg-transparent border-none shadow-none"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                </svg>
                Sembunyikan
              </button>
            </div>
          )}
          {/* Inline Filter Form */}
          {showFilterModal && (
            <div className="bg-white rounded-lg shadow p-4 mt-2 border border-gray-200">
              <div className="flex items-center mb-4">
                <span className="font-semibold text-gray-800">Filter Data</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                {(filterConfigs[activeTab] || []).map((filter) => (
                  <div key={filter.key}>
                    <label htmlFor={filter.key} className="block text-sm font-medium text-gray-700 mb-1">
                      {filter.label}
                    </label>
                    {filter.type === 'select' ? (
                      <select
                        id={filter.key}
                        value={localFilters[filter.key] || ''}
                        onChange={(e) => handleFilterInputChange(filter.key, e.target.value)}
                        className="block w-full px-3 py-1.5 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-black"
                      >
                        {filter.options.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={filter.type}
                        id={filter.key}
                        value={localFilters[filter.key] || ''}
                        onChange={(e) => handleFilterInputChange(filter.key, e.target.value)}
                        placeholder={filter.placeholder}
                        className="block w-full px-3 py-1.5 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-black"
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-end space-x-3 mt-4">
                <button
                  type="button"
                  onClick={handleResetFilterInline}
                  className="inline-flex items-center px-4 py-2 border border-red-500 shadow-sm text-sm font-medium rounded-md text-red-600 bg-white hover:bg-red-50"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilterModal(false)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleApplyFilterInline}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
                >
                  Terapkan
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {/* Table Header Info */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">
                {tabs[activeTab].title}
              </h3>
            </div>
          </div>
          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {columns[activeTab].map((column, index) => (
                    <th
                      key={column.key}
                      style={column.width ? { width: column.width } : {}}
                      className={`px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{column.label}</span>
                        {column.sortable && (
                          <button
                            onClick={() => handleSort(column.key)}
                            className="ml-2 hover:text-blue-600 transition-colors"
                          >
                            {sortBy === column.key ? (
                              sortOrder === 'ASC' ? (
                                <ChevronUp size={16} className="text-blue-500" />
                              ) : (
                                <ChevronDown size={16} className="text-blue-500" />
                              )
                            ) : (
                              <ChevronUp size={16} className="text-gray-300" />
                            )}
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={columns[activeTab].length} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
                        <span className="text-gray-500">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={columns[activeTab].length} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <svg className="w-12 h-12 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m0 0V9a2 2 0 012-2h2m0 0V6a2 2 0 012-2h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 01.293.707V9M16 13h2m-6 0h2m0 0V9a2 2 0 00-2-2H8a2 2 0 00-2 2v4.01" />
                        </svg>
                        <span className="text-gray-500 font-medium">No data found</span>
                        <span className="text-gray-400 text-sm mt-1">Tidak ada data untuk ditampilkan</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  data.map((row, index) => (
                    <tr key={index} className="hover:bg-blue-50 transition-colors">
                      {columns[activeTab].map((column, colIdx) => (
                        <td
                          key={column.key}
                          style={column.width ? { width: column.width } : {}}
                          className="px-6 py-4 text-sm text-gray-700"
                        >
                          <div className="max-w-xs">
                            {column.key === 'keterangan' ? (
                              <div className="truncate" title={formatValue(column.key, row[column.key])}>
                                {formatValue(column.key, row[column.key])}
                              </div>
                            ) : column.key === 'ada_stock' ? (
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${row[column.key]
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                              }`}>
                                {formatValue(column.key, row[column.key])}
                              </span>
                            ) : (
                              formatValue(column.key, row[column.key])
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-between items-center mt-6 px-6">
            {/* Info jumlah data di kiri */}
            {pagination.total && (
              <div className="text-sm text-gray-600">
                Menampilkan {((currentPage - 1) * 10) + 1} - {Math.min(currentPage * 10, pagination.total)} dari total {pagination.total} data
              </div>
            )}
            {/* Pagination di kanan */}
            <div className="flex items-center space-x-1">
              {/* Tombol Prev */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs ${currentPage === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:bg-blue-50'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              {/* Angka halaman */}
              <span className="px-3 py-1 text-base font-semibold bg-blue-600 text-white rounded">
                {currentPage}
              </span>
              {/* Tombol Next */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === pagination.totalPages}
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs ${currentPage === pagination.totalPages ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:bg-blue-50'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
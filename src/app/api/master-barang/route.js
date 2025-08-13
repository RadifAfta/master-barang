import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import { dbConfig, executeQuery, executeQueryWithLimit } from '@/lib/db';// pastikan path config sesuai

export async function GET(request) {
    let conn;
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page'), 10) || 1;
        const limit = 10;
        const offset = (page - 1) * limit;
        const sortBy = searchParams.get('sortBy') || 'kode_barang';
        const sortOrder = searchParams.get('sortOrder') || 'ASC';

        // Filter parameters - sesuaikan dengan yang dikirim frontend
        const kodeBarang = searchParams.get('kode_barang') || '';
        const namaBarang = searchParams.get('nama_barang') || '';
        const namaKategori = searchParams.get('nama_kategori') || '';
        const adaStock = searchParams.get('ada_stock') || '';

        let whereClause = 'WHERE 1=1';
        let params = [];

        if (kodeBarang) {
            whereClause += ' AND mb.kode_barang LIKE ?';
            params.push(`%${kodeBarang}%`);
        }
        if (namaBarang) {
            whereClause += ' AND mb.nama_barang LIKE ?';
            params.push(`%${namaBarang}%`);
        }
        if (namaKategori) {
            // Filter berdasarkan nama kategori (dari join dengan tabel kategori_barang)
            whereClause += ' AND (kb.nama_kategori LIKE ? OR mb.kategori LIKE ?)';
            params.push(`%${namaKategori}%`, `%${namaKategori}%`);
        }
        if (adaStock) {
            // Filter berdasarkan status stock (boolean)
            const stockValue = adaStock === 'true' ? 1 : 0;
            whereClause += ' AND mb.ada_stock = ?';
            params.push(stockValue);
        }

        // Safe column mapping for sorting
        const columnMap = {
            'kode_barang': 'mb.kode_barang',
            'nama_barang': 'mb.nama_barang',
            'tanggal_pembuatan': 'mb.tanggal_pembuatan',
            'kategori': 'mb.kategori',
            'nama_kategori': 'kb.nama_kategori',
            'satuan': 'mb.satuan',
            'ada_stock': 'mb.ada_stock'
        };

        const safeSortBy = columnMap[sortBy] || 'mb.kode_barang';
        const safeSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        const dataQuery = `
            SELECT 
                mb.kode_barang,
                mb.nama_barang,
                DATE_FORMAT(mb.tanggal_pembuatan, '%Y-%m-%d') as tanggal_pembuatan,
                mb.kategori,
                COALESCE(kb.nama_kategori, mb.kategori) as nama_kategori,
                mb.satuan,
                mb.ada_stock,
                mb.keterangan
            FROM master_barang mb
            LEFT JOIN kategori_barang kb ON mb.kategori = kb.kode_kategori
            ${whereClause}
            ORDER BY ${safeSortBy} ${safeSortOrder}
            LIMIT ? OFFSET ?
        `;

        const countQuery = `
            SELECT COUNT(*) as total
            FROM master_barang mb
            LEFT JOIN kategori_barang kb ON mb.kategori = kb.kode_kategori
            ${whereClause}
        `;

        conn = await mysql.createConnection(dbConfig);

        // Pakai .query() untuk LIMIT/OFFSET supaya tidak error
        const [data] = await conn.query(dataQuery, [...params, limit, offset]);
        const [countResult] = await conn.execute(countQuery, params);

        const total = countResult[0]?.total || 0;

        return NextResponse.json({
            data: data || [],
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('API Error in master-barang:', error);
        return NextResponse.json({
            error: 'Failed to fetch data',
            message: 'Database connection error. Please check if MySQL is running.',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        }, { status: 500 });
    } finally {
        if (conn) {
            await conn.end();
        }
    }
}
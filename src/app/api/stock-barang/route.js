import { NextResponse } from 'next/server';
import { executeQuery, executeQueryWithLimit } from '@/lib/db';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page')) || 1;
        const limit = 10;
        const offset = (page - 1) * limit;
        const sortBy = searchParams.get('sortBy') || 'nama_barang';
        const sortOrder = searchParams.get('sortOrder') || 'ASC';

        // Filter parameters
        const namaBarang = searchParams.get('namaBarang') || '';
        const kategoriBarang = searchParams.get('kategoriBarang') || '';

        let whereClause = 'WHERE mb.ada_stock = TRUE';
        let params = [];

        if (namaBarang) {
            whereClause += ' AND mb.nama_barang LIKE ?';
            params.push(`%${namaBarang}%`);
        }
        if (kategoriBarang) {
            whereClause += ' AND kb.nama_kategori LIKE ?';
            params.push(`%${kategoriBarang}%`);
        }

        // Safe column mapping
        const columnMap = {
            'nama_barang': 'mb.nama_barang',
            'kategori_barang': 'kb.nama_kategori',
            'stock': 'mb.stock',
            'satuan': 'mb.satuan'
        };

        const safeSortBy = columnMap[sortBy] || 'mb.nama_barang';
        const safeSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        const query = `
            SELECT 
                mb.nama_barang,
                COALESCE(kb.nama_kategori, mb.kategori) as kategori_barang,
                mb.stock,
                mb.satuan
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

        const [data, countResult] = await Promise.all([
            executeQueryWithLimit(query, [...params, limit, offset]), // pakai .query()
            executeQuery(countQuery, params) // tetap pakai .execute()
        ]);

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
        console.error('API Error in stock-barang:', error);
        return NextResponse.json({
            error: 'Failed to fetch data',
            message: 'Database connection error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        }, { status: 500 });
    }
}

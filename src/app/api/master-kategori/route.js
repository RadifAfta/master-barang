import { NextResponse } from 'next/server';
import { executeQuery, executeQueryWithLimit } from '@/lib/db';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page')) || 1;
        const limit = 10;
        const offset = (page - 1) * limit;
        const sortBy = searchParams.get('sortBy') || 'kode_kategori';
        const sortOrder = searchParams.get('sortOrder') || 'ASC';

        // Filter parameters
        const kodeKategori = searchParams.get('kodeKategori') || '';
        const namaKategori = searchParams.get('namaKategori') || '';

        let whereClause = 'WHERE 1=1';
        let params = [];

        if (kodeKategori) {
            whereClause += ' AND kode_kategori LIKE ?';
            params.push(`%${kodeKategori}%`);
        }
        if (namaKategori) {
            whereClause += ' AND nama_kategori LIKE ?';
            params.push(`%${namaKategori}%`);
        }

        // Safe sorting
        const allowedColumns = ['kode_kategori', 'nama_kategori'];
        const safeSortBy = allowedColumns.includes(sortBy) ? sortBy : 'kode_kategori';
        const safeSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        const query = `
            SELECT kode_kategori, nama_kategori, keterangan
            FROM kategori_barang
            ${whereClause}
            ORDER BY ${safeSortBy} ${safeSortOrder}
            LIMIT ? OFFSET ?
        `;

        const countQuery = `
            SELECT COUNT(*) as total
            FROM kategori_barang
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
        console.error('API Error in master-kategori:', error);
        return NextResponse.json({
            error: 'Failed to fetch data',
            message: 'Database connection error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        }, { status: 500 });
    }
}

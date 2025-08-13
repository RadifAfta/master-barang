import mysql from 'mysql2/promise';

// Konfigurasi database
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'inventory_db',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

let connection = null;

// Mendapatkan koneksi (reusable)
export async function getConnection() {
    try {
        if (!connection) {
            console.log('Creating new database connection...');
            console.log('DB Config:', {
                host: dbConfig.host,
                user: dbConfig.user,
                database: dbConfig.database,
                port: dbConfig.port
            });

            connection = await mysql.createConnection(dbConfig);
            console.log('Database connected successfully');
        }
        return connection;
    } catch (error) {
        console.error('Database connection error:', error);
        connection = null;
        throw new Error(`Database connection failed: ${error.message}`);
    }
}

// Eksekusi query biasa (pakai .execute)
export async function executeQuery(query, params = []) {
    let conn = null;
    try {
        console.log('Executing query:', query);
        console.log('With params:', params);

        conn = await mysql.createConnection(dbConfig);
        const [results] = await conn.execute(query, params);

        console.log('Query results:', results);
        return results;
    } catch (error) {
        console.error('Query execution error:', error);
        console.error('Query was:', query);
        console.error('Params were:', params);
        throw new Error(`Query execution failed: ${error.message}`);
    } finally {
        if (conn) {
            await conn.end();
        }
    }
}

// Eksekusi query dengan LIMIT/OFFSET (pakai .query untuk menghindari ER_WRONG_ARGUMENTS)
export async function executeQueryWithLimit(query, params = []) {
    let conn = null;
    try {
        console.log('Executing query with LIMIT/OFFSET:', query);
        console.log('With params:', params);

        conn = await mysql.createConnection(dbConfig);
        const [results] = await conn.query(query, params);

        console.log('Query results:', results);
        return results;
    } catch (error) {
        console.error('Query execution error (LIMIT/OFFSET):', error);
        console.error('Query was:', query);
        console.error('Params were:', params);
        throw new Error(`Query execution failed: ${error.message}`);
    } finally {
        if (conn) {
            await conn.end();
        }
    }
}

// Test database connection
export async function testConnection() {
    try {
        const result = await executeQuery('SELECT 1 as test');
        console.log('Database test successful:', result);
        return true;
    } catch (error) {
        console.error('Database test failed:', error);
        return false;
    }
}

// Ekspor konfigurasi supaya bisa digunakan di file lain
export { dbConfig };

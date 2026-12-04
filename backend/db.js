import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

// const pool = mysql.createPool({
//   host:     process.env.DB_HOST     || 'localhost',
//   port:     process.env.DB_PORT     || 3306,
//   user:     process.env.DB_USER     || 'root',
//   password: process.env.DB_PASSWORD || 'password',
//   database: process.env.DB_NAME     || 'weddingtexturestudio',
//   waitForConnections: true,
//   connectionLimit: 10,
//   ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
// })



const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
  port:     process.env.DB_PORT     || 4000,
  user:     process.env.DB_USER     || '39kgeZSbACQjycX.root',
  password: process.env.DB_PASSWORD || '6UnHmlQEXyNNSsOr',
  database: process.env.DB_NAME     || 'weddingtexturestudio',
  waitForConnections: true,
  connectionLimit: 10,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
})



export default pool

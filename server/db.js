
import { MongoClient } from 'mongodb'
import dns from 'dns'

dns.setServers(['8.8.8.8', '1.1.1.1'])
let client
let db




export async function connectDB() {
  try {
    if (db) {
      return db
    }

    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing in .env')
    }

    client = new MongoClient(process.env.MONGODB_URI)

    await client.connect()

    db = client.db('vyapar_os_ai')

    console.log('MongoDB Connected Successfully!')

    return db
  } catch (error) {
    console.error('MongoDB Connection Failed:', error)
    throw error
  }
}



export function getDB() {
  if (!db) {
    throw new Error('Database is not connected')
  }

  return db
}

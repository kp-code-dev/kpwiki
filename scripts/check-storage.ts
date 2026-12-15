import 'dotenv/config';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.DATABASE_URL || process.env.MONGODB_URL;
const TARGET_LIMIT_MB = 100;
const FREE_TIER_LIMIT_MB = 512;

if (!MONGODB_URI) {
  console.error('❌ Error: DATABASE_URL ya MONGODB_URL .env file mein nahi mila.');
  process.exit(1);
}

async function checkStorage(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI as string);
    const db = mongoose.connection.db;

    if (!db) {
      throw new Error('Database instance available nahi hai.');
    }

    const stats = await db.stats();
    const gamesCount = await db.collection('games').countDocuments();

    const dataSizeMB = stats.dataSize / (1024 * 1024);
    const storageSizeMB = stats.storageSize / (1024 * 1024);
    const indexSizeMB = stats.indexSize / (1024 * 1024);
    const totalUsedMB = storageSizeMB + indexSizeMB;

    const remainingTo100MB = Math.max(0, TARGET_LIMIT_MB - totalUsedMB);
    const remainingTo512MB = Math.max(0, FREE_TIER_LIMIT_MB - totalUsedMB);

    console.log('\n📊 KPWiki MongoDB Storage Report');
    console.log('====================================');
    console.table({
      Database: stats.db,
      Collections: stats.collections,
      TotalObjects: stats.objects.toLocaleString(),
      TotalGames: gamesCount.toLocaleString(),
      DataSize_MB: `${dataSizeMB.toFixed(2)} MB`,
      StorageSize_MB: `${storageSizeMB.toFixed(2)} MB`,
      IndexSize_MB: `${indexSizeMB.toFixed(2)} MB`,
      TotalUsed_MB: `${totalUsedMB.toFixed(2)} MB`,
      LeftFor100MB_Target: `${remainingTo100MB.toFixed(2)} MB`,
      LeftIn512MB_FreeTier: `${remainingTo512MB.toFixed(2)} MB`,
    });

    if (totalUsedMB >= TARGET_LIMIT_MB) {
      console.log('⚠️  100 MB target poora ho gaya hai! Ab bulk import rok sakte hain.\n');
    } else {
      console.log(`✅ Safe: 100 MB target tak abhi ${remainingTo100MB.toFixed(2)} MB jagah baaki hai.\n`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('❌ Storage check failed:', message);
  } finally {
    await mongoose.disconnect();
  }
}

checkStorage();
// Drop Test Database Script
// Run this ONLY after verifying your application works with hcv_portal database

const { MongoClient } = require('mongodb');

async function dropTestDatabase() {
  const uri = "mongodb+srv://Hvcpotal:12345@cluster0.rw8ipin.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
  let client;
  
  try {
    console.log('🔌 Connecting to MongoDB...');
    client = new MongoClient(uri);
    await client.connect();
    console.log('✅ Connected to MongoDB successfully!');
    
    const testDb = client.db('test');
    
    // Get collection info before dropping
    const collections = await testDb.listCollections().toArray();
    console.log(`\n📊 Collections in 'test' database: ${collections.length}`);
    
    let totalDocuments = 0;
    for (const collection of collections) {
      const count = await testDb.collection(collection.name).countDocuments();
      totalDocuments += count;
      console.log(`  - ${collection.name}: ${count} documents`);
    }
    
    console.log(`\n⚠️  WARNING: About to drop 'test' database with ${totalDocuments} total documents!`);
    console.log('🔄 This action cannot be undone!');
    
    // Drop the test database
    await testDb.dropDatabase();
    console.log('\n✅ Successfully dropped "test" database!');
    
    // Verify it's gone
    const adminDb = client.db().admin();
    const databases = await adminDb.listDatabases();
    const testDbExists = databases.databases.some(db => db.name === 'test');
    
    if (!testDbExists) {
      console.log('✅ Confirmed: "test" database no longer exists');
    } else {
      console.log('❌ Error: "test" database still exists');
    }
    
    console.log('\n📚 Remaining databases:');
    databases.databases.forEach(db => {
      console.log(`  - ${db.name} (${(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
    });
    
  } catch (error) {
    console.error('❌ Error dropping test database:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('\n✅ Connection closed');
    }
  }
}

// Uncomment the line below to run the drop operation
// dropTestDatabase();

console.log('⚠️  This script is ready to drop the "test" database.');
console.log('🔄 To execute, uncomment the last line in this script.');
console.log('💡 Make sure your application is working with "hcv_portal" database first!');

// Database Cleanup Script
// This script helps consolidate your databases and remove duplicates

const { MongoClient } = require('mongodb');

async function cleanupDatabases() {
  const uri = "mongodb+srv://Hvcpotal:12345@cluster0.rw8ipin.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
  
  try {
    console.log('🔌 Connecting to MongoDB...');
    const client = new MongoClient(uri);
    await client.connect();
    console.log('✅ Connected to MongoDB successfully!');
    
    // List all databases
    const adminDb = client.db().admin();
    const databases = await adminDb.listDatabases();
    
    console.log('\n📚 Available databases:');
    databases.databases.forEach(db => {
      console.log(`  - ${db.name} (${(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
    });
    
    // Check if both 'test' and 'hcv_portal' exist
    const testDb = client.db('test');
    const hcvPortalDb = client.db('hcv_portal');
    
    const testCollections = await testDb.listCollections().toArray();
    const hcvPortalCollections = await hcvPortalDb.listCollections().toArray();
    
    console.log('\n🔍 Database Analysis:');
    console.log(`📊 'test' database collections: ${testCollections.length}`);
    testCollections.forEach(col => console.log(`  - ${col.name}`));
    
    console.log(`📊 'hcv_portal' database collections: ${hcvPortalCollections.length}`);
    hcvPortalCollections.forEach(col => console.log(`  - ${col.name}`));
    
    // Check for data in both databases
    if (testCollections.length > 0 && hcvPortalCollections.length > 0) {
      console.log('\n⚠️  Both databases have collections!');
      console.log('💡 Recommendation: Migrate data from "test" to "hcv_portal" and drop "test"');
      
      // Show data counts
      for (const collection of testCollections) {
        const count = await testDb.collection(collection.name).countDocuments();
        console.log(`  📈 ${collection.name}: ${count} documents`);
      }
      
      console.log('\n🔄 Would you like to migrate data from "test" to "hcv_portal"?');
      console.log('   Run: node migrate-test-to-hcv-portal.js');
    } else if (testCollections.length > 0 && hcvPortalCollections.length === 0) {
      console.log('\n💡 "test" database has data, "hcv_portal" is empty');
      console.log('🔄 Recommendation: Rename "test" database to "hcv_portal"');
    } else if (testCollections.length === 0 && hcvPortalCollections.length > 0) {
      console.log('\n✅ "hcv_portal" database has data, "test" is empty');
      console.log('🗑️  Recommendation: Drop the empty "test" database');
    } else {
      console.log('\n📭 Both databases are empty');
      console.log('🗑️  Recommendation: Drop both and start fresh with "hcv_portal"');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('\n✅ Connection closed');
    }
  }
}

// Run the cleanup analysis
cleanupDatabases();

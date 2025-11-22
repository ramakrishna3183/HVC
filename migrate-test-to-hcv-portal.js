// Migration Script: Move data from 'test' to 'hcv_portal' database
// Run this script to consolidate your databases

const { MongoClient } = require('mongodb');

async function migrateTestToHcvPortal() {
  const uri = "mongodb+srv://Hvcpotal:12345@cluster0.rw8ipin.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
  
  try {
    console.log('🔌 Connecting to MongoDB...');
    const client = new MongoClient(uri);
    await client.connect();
    console.log('✅ Connected to MongoDB successfully!');
    
    const testDb = client.db('test');
    const hcvPortalDb = client.db('hcv_portal');
    
    // Get all collections from test database
    const testCollections = await testDb.listCollections().toArray();
    
    if (testCollections.length === 0) {
      console.log('📭 No collections found in "test" database');
      return;
    }
    
    console.log(`🔄 Migrating ${testCollections.length} collections from "test" to "hcv_portal"...`);
    
    for (const collection of testCollections) {
      const collectionName = collection.name;
      console.log(`\n📦 Processing collection: ${collectionName}`);
      
      // Get all documents from test collection
      const documents = await testDb.collection(collectionName).find({}).toArray();
      console.log(`  📄 Found ${documents.length} documents`);
      
      if (documents.length > 0) {
        // Insert documents into hcv_portal collection
        await hcvPortalDb.collection(collectionName).insertMany(documents);
        console.log(`  ✅ Migrated ${documents.length} documents to hcv_portal.${collectionName}`);
      }
    }
    
    console.log('\n🎉 Migration completed successfully!');
    console.log('🗑️  You can now safely drop the "test" database');
    
    // Show final counts
    console.log('\n📊 Final collection counts in hcv_portal:');
    const finalCollections = await hcvPortalDb.listCollections().toArray();
    for (const collection of finalCollections) {
      const count = await hcvPortalDb.collection(collection.name).countDocuments();
      console.log(`  - ${collection.name}: ${count} documents`);
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await client.close();
    console.log('\n✅ Connection closed');
  }
}

// Run the migration
migrateTestToHcvPortal();

// Smart Migration Script: Move data from 'test' to 'hcv_portal' database
// This script handles duplicates and provides detailed migration info

const { MongoClient } = require('mongodb');

async function smartMigrateTestToHcvPortal() {
  const uri = "mongodb+srv://Hvcpotal:12345@cluster0.rw8ipin.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
  let client;
  
  try {
    console.log('🔌 Connecting to MongoDB...');
    client = new MongoClient(uri);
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
    
    console.log(`🔄 Smart migrating ${testCollections.length} collections from "test" to "hcv_portal"...`);
    
    let totalMigrated = 0;
    let totalSkipped = 0;
    
    for (const collection of testCollections) {
      const collectionName = collection.name;
      console.log(`\n📦 Processing collection: ${collectionName}`);
      
      // Get all documents from test collection
      const documents = await testDb.collection(collectionName).find({}).toArray();
      console.log(`  📄 Found ${documents.length} documents in test.${collectionName}`);
      
      if (documents.length > 0) {
        let migrated = 0;
        let skipped = 0;
        
        for (const doc of documents) {
          try {
            // Try to insert each document individually
            await hcvPortalDb.collection(collectionName).insertOne(doc);
            migrated++;
          } catch (error) {
            if (error.code === 11000) {
              // Duplicate key error - document already exists
              skipped++;
              console.log(`    ⚠️  Skipped duplicate document (ID: ${doc._id})`);
            } else {
              console.log(`    ❌ Error inserting document: ${error.message}`);
              skipped++;
            }
          }
        }
        
        console.log(`  ✅ Migrated: ${migrated}, Skipped: ${skipped}`);
        totalMigrated += migrated;
        totalSkipped += skipped;
      }
    }
    
    console.log('\n🎉 Smart migration completed!');
    console.log(`📊 Summary: ${totalMigrated} documents migrated, ${totalSkipped} duplicates skipped`);
    
    // Show final counts
    console.log('\n📊 Final collection counts in hcv_portal:');
    const finalCollections = await hcvPortalDb.listCollections().toArray();
    for (const collection of finalCollections) {
      const count = await hcvPortalDb.collection(collection.name).countDocuments();
      console.log(`  - ${collection.name}: ${count} documents`);
    }
    
    console.log('\n💡 Next steps:');
    console.log('1. Verify your application works with hcv_portal database');
    console.log('2. Update all test scripts to use hcv_portal instead of test');
    console.log('3. Once confirmed, you can drop the test database');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('\n✅ Connection closed');
    }
  }
}

// Run the smart migration
smartMigrateTestToHcvPortal();

#!/usr/bin/env node

const mongoose = require('mongoose');

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/loginDB';

console.log('\n======================================');
console.log('MongoDB Connection Verification');
console.log('======================================\n');

console.log(`Attempting to connect to: ${mongoUri.replace(/:[^:]*@/, ':****@')}\n`);

mongoose.connect(mongoUri, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 5000,
})
  .then(() => {
    console.log('✅ MongoDB Connection Successful!\n');
    console.log('Connection Details:');
    console.log(`  - Host: localhost`);
    console.log(`  - Port: 27017`);
    console.log(`  - Database: loginDB`);
    console.log(`  - Auth DB: admin`);
    console.log(`  - User: admin\n`);

    // List databases
    mongoose.connection.db.admin().listDatabases((err, dbs) => {
      if (err) {
        console.log('⚠️  Could not list databases\n');
      } else {
        console.log('Available Databases:');
        dbs.databases.forEach(db => {
          console.log(`  - ${db.name}`);
        });
        console.log();
      }

      mongoose.connection.close();
      process.exit(0);
    });
  })
  .catch((error) => {
    console.log('❌ MongoDB Connection Failed!\n');
    console.log(`Error: ${error.message}\n`);

    if (error.name === 'MongoServerSelectionError') {
      console.log('Solution:');
      console.log('  1. Make sure MongoDB is installed');
      console.log('  2. Start MongoDB service:');
      console.log('     - Windows: services.msc → find MongoDB → Start');
      console.log('     - Or run: mongod');
      console.log('  3. Verify MongoDB is listening on port 27017');
    } else if (error.name === 'MongoAuthenticationError') {
      console.log('Solution:');
      console.log('  1. Verify credentials in Backend/.env:');
      console.log('     - Username: admin');
      console.log('     - Password: Admin@123');
      console.log('  2. Ensure admin user exists in MongoDB');
    } else if (error.name === 'MongoParseError') {
      console.log('Solution:');
      console.log('  1. Check MONGO_URI format in Backend/.env');
      console.log('  2. Ensure special characters are URL-encoded');
      console.log('     - @ symbol should be %40');
    }

    console.log('\nFull Error:');
    console.log(error);
    console.log();

    process.exit(1);
  });

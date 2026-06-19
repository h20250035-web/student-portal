const mongoose = require("mongoose");
const mongoUri = "mongodb://localhost:27017/loginDB";

mongoose.connect(mongoUri)
  .then(async () => {
    console.log("Connected to MongoDB.");
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log("Collections:", collections.map(c => c.name));
    
    const rawAssignments = await db.collection("assignments").find().toArray();
    console.log("Raw assignments in DB:");
    console.log(JSON.stringify(rawAssignments, null, 2));
    
    mongoose.connection.close();
  })
  .catch(err => {
    console.error("Connection failed:", err);
  });

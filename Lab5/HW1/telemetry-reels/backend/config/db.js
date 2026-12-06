import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Set MONGODB_URI in backend/.env before starting the server");
  }

  const credentials = uri.match(/^mongodb(?:\+srv)?:\/\/([^@/]+)@/i)?.[1];
  if (credentials && /<[^<>]+>/.test(credentials)) {
    throw new Error(
      "Replace the username and password placeholders in MONGODB_URI in backend/.env"
    );
  }

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000
  });

  console.log(
    `MongoDB connected: ${connection.connection.host}`
  );

  console.log(
    `Database: ${connection.connection.name}`
  );
};

export default connectDB;

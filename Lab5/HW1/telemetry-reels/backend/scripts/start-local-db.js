import { spawn } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import mongoose from "mongoose";

async function startLocalDatabase(executable, uri) {
  const url = new URL(uri);
  const replicaSet = url.searchParams.get("replicaSet");
  if (url.protocol !== "mongodb:" || url.hostname !== "127.0.0.1" || !url.port || !replicaSet) {
    throw new Error("Local development needs a loopback MongoDB URI with a port and replicaSet");
  }

  const directUri = `mongodb://${url.host}/?directConnection=true`;
  let client = new mongoose.mongo.MongoClient(directUri, {
    serverSelectionTimeoutMS: 800
  });
  let mongo;

  try {
    try {
      await client.connect();
    } catch (error) {
      if (error.name !== "MongoServerSelectionError") throw error;
      await client.close();

      const dataDirectory = fileURLToPath(new URL("../.mongodb/", import.meta.url));
      const logFile = fileURLToPath(new URL("../.mongodb/mongod.log", import.meta.url));
      await access(executable);
      await mkdir(dataDirectory, { recursive: true });
      mongo = spawn(executable, [
        "--bind_ip", url.hostname, "--port", url.port, "--replSet", replicaSet,
        "--dbpath", dataDirectory, "--logpath", logFile, "--logappend"
      ], { detached: true, stdio: "ignore", windowsHide: true });
      await new Promise((resolve, reject) => {
        mongo.once("spawn", resolve);
        mongo.once("error", reject);
      });
      client = new mongoose.mongo.MongoClient(directUri, { serverSelectionTimeoutMS: 8000 });
      await client.connect();
    }

    const admin = client.db("admin");
    for (let attempt = 0; attempt < 15; attempt++) {
      const hello = await admin.command({ hello: 1 });

      if (hello.isreplicaset && !hello.setName) {
        await admin.command({ replSetInitiate: { _id: replicaSet, members: [{ _id: 0, host: url.host }] } });
      } else {
        if (hello.setName !== replicaSet) throw new Error(`Unexpected MongoDB instance on port ${url.port}`);
        if (hello.isWritablePrimary) {
          mongo?.unref();
          console.log(`Local MongoDB replica set ready on ${url.host}`);
          return;
        }
      }

      if (mongo?.exitCode != null) break;
      await delay(400);
    }

    throw new Error("Local MongoDB did not become writable. Check backend/.mongodb/mongod.log");
  } catch (error) {
    mongo?.kill();
    throw error;
  } finally {
    await client.close();
  }
}

if (process.env.LOCAL_MONGOD_PATH) {
  try {
    await startLocalDatabase(process.env.LOCAL_MONGOD_PATH, process.env.MONGODB_URI);
  } catch (error) {
    console.error(`Failed to start local MongoDB: ${error.message}`);
    process.exitCode = 1;
  }
}

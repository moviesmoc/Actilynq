import mongoose from 'mongoose';

function isTlsUri(uri) {
  return uri.startsWith('mongodb+srv://') || uri.includes('tls=true') || uri.includes('ssl=true');
}

function buildConnectionOptions(uri) {
  const options = {
    serverSelectionTimeoutMS: 5000
  };

  // On local Windows dev environments with SSL/inspection proxies, allow TLS bypass for Atlas/TLS URIs
  if (isTlsUri(uri) && (process.env.NODE_ENV !== 'production' || process.env.MONGO_TLS_ALLOW_INVALID === 'true')) {
    options.tlsAllowInvalidCertificates = true;
  }

  return options;
}

export async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGODB_URI;
  const localFallbackUri = process.env.LOCAL_MONGODB_URI || 'mongodb://127.0.0.1:27017/actilynq_db';

  if (!mongoUri && process.env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI environment variable is not defined.');
  }

  const primaryUri = mongoUri || localFallbackUri;

  try {
    const conn = await mongoose.connect(primaryUri, buildConnectionOptions(primaryUri));
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    const isLocalhost = primaryUri.includes('127.0.0.1') || primaryUri.includes('localhost');

    // In local development, fall back automatically to local MongoDB if cloud Atlas is unreachable offline
    if (process.env.NODE_ENV !== 'production' && !isLocalhost) {
      console.warn(`[Database] Cloud MongoDB unreachable (${error.message}). Falling back to local MongoDB: ${localFallbackUri}`);
      try {
        const localConn = await mongoose.connect(localFallbackUri, buildConnectionOptions(localFallbackUri));
        console.log(`[Database] Local MongoDB Connected: ${localConn.connection.host}`);
        return localConn;
      } catch (localError) {
        console.error(`[Database Error] Local fallback also failed: ${localError.message}`);
        throw localError;
      }
    }

    console.error(`[Database Error] Failed to connect: ${error.message}`);
    throw error;
  }
}

export async function disconnectDB() {
  try {
    await mongoose.disconnect();
    console.log('[Database] MongoDB Disconnected cleanly.');
  } catch (error) {
    console.error(`[Database Error] Disconnect failed: ${error.message}`);
  }
}

import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || 'wedplan';

let db = null;
if (
  uri &&
  !uri.includes('<db_username>') &&
  !uri.includes('<db_password>') &&
  !uri.includes('<password>')
) {
  try {
    let client;
    if (process.env.NODE_ENV === 'development') {
      if (!global._wedplanMongoClient) {
        global._wedplanMongoClient = new MongoClient(uri, {
          serverSelectionTimeoutMS: 6000,
        });
      }
      client = global._wedplanMongoClient;
    } else {
      client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 6000,
      });
    }
    db = client.db(dbName);
  } catch (err) {
    console.error('MongoDB initialization error in Better Auth:', err);
  }
}

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

const appUrl =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null) ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null) ||
  'http://localhost:3000';

export const auth = betterAuth({
  ...(db ? { database: mongodbAdapter(db) } : {}),
  secret: process.env.BETTER_AUTH_SECRET || process.env.JWT_SECRET || 'wedplan_dev_secret_change_me',
  baseURL: appUrl,
  trustedOrigins: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://*.vercel.app',
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  ].filter(Boolean),
  user: {
    modelName: 'users',
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'customer',
        input: true,
      },
      isBlocked: {
        type: 'boolean',
        required: false,
        defaultValue: false,
        input: false,
      },
      businessName: {
        type: 'string',
        required: false,
        defaultValue: '',
        input: true,
      },
      phone: {
        type: 'string',
        required: false,
        defaultValue: '',
        input: true,
      },
      location: {
        type: 'string',
        required: false,
        defaultValue: '',
        input: true,
      },
      bio: {
        type: 'string',
        required: false,
        defaultValue: '',
        input: true,
      },
      subscriptionPlan: {
        type: 'string',
        required: false,
        defaultValue: 'free',
        input: false,
      },
      subscriptionExpiresAt: {
        type: 'date',
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // SECURITY: Public registration can ONLY create 'customer' or 'vendor' accounts.
          // Admin accounts must NEVER be created via public signup or role spoofing.
          const allowedRole = user.role === 'vendor' ? 'vendor' : 'customer';
          return {
            data: {
              ...user,
              role: allowedRole,
              isBlocked: false,
              subscriptionPlan: 'free',
              subscriptionExpiresAt: null,
              businessName: allowedRole === 'vendor' ? user.businessName || '' : '',
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 6,
  },
  socialProviders,
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['google'],
      requireLocalEmailVerified: false,
    },
  },
});

export function getAuthDb() {
  return db;
}

import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import jwt from 'jsonwebtoken';
import { auth, getAuthDb } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

/**
 * Server-verified JWT bridge:
 * Validates the real Better Auth session cookie via `auth.api.getSession()`,
 * fetches fresh user metadata from MongoDB, rejects blocked users (403),
 * and issues a signed JWT for authenticating with WedPlan_Server.
 */
export async function GET() {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });

    if (!session?.user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    const secret = process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET;
    if (!secret) {
      return NextResponse.json(
        { message: 'JWT secret is not configured on the client server.' },
        { status: 500 }
      );
    }

    let freshUser = session.user;
    const db = getAuthDb();
    if (db) {
      const usersCol = db.collection('users');
      const queries = [{ _id: session.user.id }, { id: session.user.id }];
      if (ObjectId.isValid(session.user.id)) {
        queries.unshift({ _id: new ObjectId(session.user.id) });
      }
      const doc = await usersCol.findOne({ $or: queries });
      if (doc) {
        freshUser = {
          ...session.user,
          id: doc._id.toString(),
          name: doc.name,
          email: doc.email,
          image: doc.image || '',
          role: doc.role || 'customer',
          isBlocked: Boolean(doc.isBlocked),
          businessName: doc.businessName || '',
          phone: doc.phone || '',
          location: doc.location || '',
          bio: doc.bio || '',
          subscriptionPlan:
            doc.subscriptionPlan === 'premium' &&
            (!doc.subscriptionExpiresAt || new Date(doc.subscriptionExpiresAt) > new Date())
              ? 'premium'
              : 'free',
          subscriptionExpiresAt: doc.subscriptionExpiresAt || null,
        };
      }
    }

    if (freshUser.isBlocked) {
      return NextResponse.json(
        {
          message: 'Your account has been suspended by an administrator.',
          code: 'ACCOUNT_BLOCKED',
          user: {
            id: freshUser.id,
            name: freshUser.name,
            email: freshUser.email,
            role: freshUser.role,
            isBlocked: true,
          },
        },
        { status: 403 }
      );
    }

    const token = jwt.sign(
      {
        sub: freshUser.id,
        email: freshUser.email,
        role: freshUser.role || 'customer',
      },
      secret,
      { expiresIn: '7d' }
    );

    return NextResponse.json({
      token,
      user: {
        id: freshUser.id,
        name: freshUser.name,
        email: freshUser.email,
        image: freshUser.image || '',
        role: freshUser.role || 'customer',
        isBlocked: false,
        businessName: freshUser.businessName || '',
        phone: freshUser.phone || '',
        location: freshUser.location || '',
        bio: freshUser.bio || '',
        subscriptionPlan: freshUser.subscriptionPlan || 'free',
        subscriptionExpiresAt: freshUser.subscriptionExpiresAt || null,
      },
    });
  } catch (err) {
    console.error('JWT bridge error:', err);
    return NextResponse.json(
      { message: 'Failed to issue authentication token.' },
      { status: 500 }
    );
  }
}

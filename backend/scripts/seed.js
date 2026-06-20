// Seeds the two top-level accounts the system needs to bootstrap:
//   - "master"        - the super-user who creates Super Admins
//   - "master_admin"  - a read-only oversight account that can view every record
//
// Credentials can be supplied via environment variables so they never need to
// be hardcoded in source. Sensible (but NOT production-safe) defaults are
// used if the variables are absent - change the password immediately after
// your first login if you rely on the defaults.
//
// Usage:
//   MASTER_USERNAME=master MASTER_PASSWORD=ChangeMe123! \
//   MASTER_ADMIN_USERNAME=master_admin MASTER_ADMIN_PASSWORD=ChangeMe456! \
//   npm run seed

import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();
await connectDB();

const run = async () => {
    const masterUsername = process.env.MASTER_USERNAME || 'master';
    const masterPassword = process.env.MASTER_PASSWORD || 'ChangeMe@123';

    const masterAdminUsername = process.env.MASTER_ADMIN_USERNAME || 'master_admin';
    const masterAdminPassword = process.env.MASTER_ADMIN_PASSWORD || 'ChangeMe@456';

    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 30);

    await User.deleteOne({ username: masterUsername, role: 'master' });
    await User.create({
        username: masterUsername,
        password: await bcrypt.hash(masterPassword, 10),
        role: 'master',
        is_verified: true,
        expiry: expiryDate,
    });

    await User.deleteOne({ username: masterAdminUsername, role: 'master_admin' });
    await User.create({
        username: masterAdminUsername,
        password: await bcrypt.hash(masterAdminPassword, 10),
        role: 'master_admin',
        is_verified: true,
        expiry: expiryDate,
    });

    console.log('Seeded "master" and "master_admin" accounts.');
    if (!process.env.MASTER_PASSWORD || !process.env.MASTER_ADMIN_PASSWORD) {
        console.log(
            'WARNING: One or more default passwords were used. ' +
            'Log in and change them immediately, or re-run with MASTER_PASSWORD / MASTER_ADMIN_PASSWORD set.'
        );
    }
    process.exit(0);
};

run().catch((e) => {
    console.error(e);
    process.exit(1);
});

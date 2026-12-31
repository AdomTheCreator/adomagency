const SESSION_KEY = 'blackhope:auth:session:v1';
const ACCOUNTS_KEY = 'blackhope:auth:accounts:v1';

export const DEMO_ACCOUNT = {
    id: 'demo-client-001',
    email: 'client@blackhope.com',
    password: 'Blackhope26!',
    firstName: 'Alex',
    lastName: 'Moretti',
    country: 'Italy',
    phone: '',
    createdAt: '2026-08-28T00:00:00.000Z'
};

const safeParse = (value, fallback) => {
    try { return JSON.parse(value || '') ?? fallback; }
    catch { return fallback; }
};

const publicUser = (account) => account ? ({
    id: account.id,
    email: account.email,
    firstName: account.firstName || 'Client',
    lastName: account.lastName || '',
    country: account.country || 'Italy',
    phone: account.phone || ''
}) : null;

export class LocalAuthService {
    getAccounts() {
        const stored = safeParse(localStorage.getItem(ACCOUNTS_KEY), []);
        const storedDemo = stored.find((account) => account.email?.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase());
        const custom = stored.filter((account) => account.email?.toLowerCase() !== DEMO_ACCOUNT.email.toLowerCase());
        return [storedDemo || DEMO_ACCOUNT, ...custom];
    }

    persistAccounts(accounts) {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    }

    getSession() {
        const session = safeParse(localStorage.getItem(SESSION_KEY), null);
        if (!session?.email) return null;
        const account = this.getAccounts().find((item) => item.email.toLowerCase() === session.email.toLowerCase());
        return publicUser(account);
    }

    async signIn(email, password) {
        const accounts = this.getAccounts();
        const index = accounts.findIndex((item) =>
            item.email.toLowerCase() === String(email).trim().toLowerCase() &&
            item.password === password
        );
        if (index < 0) throw new Error('INVALID_CREDENTIALS');
        const signedInAt = new Date().toISOString();
        const account = { ...accounts[index], lastLoginAt: signedInAt };
        const next = [...accounts];
        next[index] = account;
        this.persistAccounts(next);
        localStorage.setItem(SESSION_KEY, JSON.stringify({
            email: account.email,
            signedInAt
        }));
        return publicUser(account);
    }

    async createAccount(email, password, profile = {}) {
        const normalizedEmail = String(email).trim().toLowerCase();
        if (!normalizedEmail || !password) throw new Error('INVALID_ACCOUNT');
        const accounts = this.getAccounts();
        if (accounts.some((item) => item.email.toLowerCase() === normalizedEmail)) {
            throw new Error('ACCOUNT_EXISTS');
        }
        const account = {
            id: `local-${Date.now()}`,
            email: normalizedEmail,
            password,
            firstName: profile.firstName || 'Client',
            lastName: profile.lastName || '',
            country: profile.country || 'Italy',
            phone: profile.phone || '',
            createdAt: new Date().toISOString()
        };
        this.persistAccounts([...accounts, account]);
        localStorage.setItem(SESSION_KEY, JSON.stringify({
            email: account.email,
            signedInAt: new Date().toISOString()
        }));
        return publicUser(account);
    }

    async updateProfile(userId, changes = {}) {
        const accounts = this.getAccounts();
        const index = accounts.findIndex((account) => account.id === userId);
        if (index < 0) throw new Error('ACCOUNT_NOT_FOUND');

        const nextAccount = {
            ...accounts[index],
            firstName: String(changes.firstName ?? accounts[index].firstName ?? '').trim() || 'Client',
            lastName: String(changes.lastName ?? accounts[index].lastName ?? '').trim(),
            country: String(changes.country ?? accounts[index].country ?? 'Italy').trim() || 'Italy',
            phone: String(changes.phone ?? accounts[index].phone ?? '').trim()
        };

        const next = [...accounts];
        next[index] = nextAccount;
        this.persistAccounts(next);
        return publicUser(nextAccount);
    }

    async requestPasswordReset(email) {
        const exists = this.getAccounts().some((item) =>
            item.email.toLowerCase() === String(email).trim().toLowerCase()
        );
        return { ok: true, exists };
    }

    async signOut() {
        localStorage.removeItem(SESSION_KEY);
        return true;
    }
}

export const authService = new LocalAuthService();

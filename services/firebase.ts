import { UserProfile, WithdrawalRequest, MAX_DAILY_SPINS, DAILY_BONUS_MIN, DAILY_BONUS_MAX } from '../types';

// ==========================================
// CONFIGURATION
// ==========================================

// Firebase implementation removed due to missing dependencies in the environment.
// Using Mock Service by default.

// ==========================================
// UTILS
// ==========================================

const generateReferralCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

const getTimestamp = () => Date.now();

const isSameDay = (t1: number, t2: number) => {
  const d1 = new Date(t1);
  const d2 = new Date(t2);
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
};

// ==========================================
// MOCK SERVICE (LOCAL STORAGE)
// ==========================================

const STORAGE_KEY_USER = 'spin_earn_user';
const STORAGE_KEY_WITHDRAWALS = 'spin_earn_withdrawals';

const saveUserMock = (user: UserProfile) => {
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  return user;
};

const checkDailyLoginMock = async (user: UserProfile): Promise<UserProfile> => {
  const now = getTimestamp();
  
  if (!isSameDay(user.lastLoginDate, now) || user.lastLoginDate === user.createdAt) {
    const bonus = Math.floor(Math.random() * (DAILY_BONUS_MAX - DAILY_BONUS_MIN + 1)) + DAILY_BONUS_MIN;
    user.spinsToday = 0;
    user.todayEarnings = 0 + bonus;
    user.points += bonus;
    user.totalEarnings += bonus;
    user.lastLoginDate = now;
    alert(`Welcome back! You received a Daily Bonus of ${bonus} points!`);
  } else {
      user.lastLoginDate = now;
  }
  return saveUserMock(user);
};

const mockAuthService = {
  signInWithGoogle: async (): Promise<UserProfile> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const stored = localStorage.getItem(STORAGE_KEY_USER);
    if (stored) {
      const user: UserProfile = JSON.parse(stored);
      return await checkDailyLoginMock(user);
    }

    const newUser: UserProfile = {
      uid: 'user_' + Math.random().toString(36).substr(2, 9),
      name: 'Demo User',
      email: 'demo@example.com',
      photoURL: '',
      points: 0,
      totalEarnings: 0,
      todayEarnings: 0,
      referralCode: generateReferralCode(),
      upiId: '',
      spinsToday: 0,
      lastLoginDate: getTimestamp(),
      lastSpinDate: 0,
      createdAt: getTimestamp()
    };

    return await checkDailyLoginMock(newUser);
  },

  logout: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    // localStorage.removeItem(STORAGE_KEY_USER); // Optional: keep for persistence
    window.location.reload();
  },
  
  getCurrentUser: (): UserProfile | null => {
     const stored = localStorage.getItem(STORAGE_KEY_USER);
     return stored ? JSON.parse(stored) : null;
  }
};

const mockFirestoreService = {
  recordSpin: async (pointsWon: number): Promise<UserProfile> => {
     const user = mockAuthService.getCurrentUser();
     if (!user) throw new Error("No user");

     if (user.spinsToday >= MAX_DAILY_SPINS) {
         throw new Error("Daily spin limit reached");
     }

     user.points += pointsWon;
     user.todayEarnings += pointsWon;
     user.totalEarnings += pointsWon;
     user.spinsToday += 1;
     user.lastSpinDate = getTimestamp();

     return saveUserMock(user);
  },

  submitWithdrawal: async (amount: number, upiId: string): Promise<boolean> => {
     const user = mockAuthService.getCurrentUser();
     if (!user) throw new Error("No user");

     const pointsNeeded = amount * 1000;
     if (user.points < pointsNeeded) return false;

     user.points -= pointsNeeded;
     user.upiId = upiId; // Update UPI
     saveUserMock(user);

     const withdrawalsStr = localStorage.getItem(STORAGE_KEY_WITHDRAWALS);
     const withdrawals: WithdrawalRequest[] = withdrawalsStr ? JSON.parse(withdrawalsStr) : [];
     
     const newRequest: WithdrawalRequest = {
         id: 'with_' + Math.random().toString(36).substr(2, 9),
         userId: user.uid,
         amount,
         pointsDeducted: pointsNeeded,
         upiId,
         status: 'pending',
         createdAt: getTimestamp()
     };
     
     withdrawals.push(newRequest);
     localStorage.setItem(STORAGE_KEY_WITHDRAWALS, JSON.stringify(withdrawals));
     
     return true;
  },

  getWithdrawals: async (): Promise<WithdrawalRequest[]> => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const user = mockAuthService.getCurrentUser();
      if (!user) return [];
      
      const withdrawalsStr = localStorage.getItem(STORAGE_KEY_WITHDRAWALS);
      if (!withdrawalsStr) return [];

      const all: WithdrawalRequest[] = JSON.parse(withdrawalsStr);
      return all.filter(w => w.userId === user.uid).sort((a, b) => b.createdAt - a.createdAt);
  },

  redeemReferral: async (code: string): Promise<boolean> => {
    const user = mockAuthService.getCurrentUser();
    if (!user) throw new Error("No user");
    if (user.referredBy) throw new Error("Already referred");
    if (user.referralCode === code) throw new Error("Cannot refer self");
    
    if (code.length < 3) return false;

    const bonus = 500;
    user.points += bonus;
    user.totalEarnings += bonus;
    user.referredBy = code;
    
    saveUserMock(user);
    return true;
  }
};

// ==========================================
// EXPORTS
// ==========================================

export const authService = mockAuthService;
export const dbService = mockFirestoreService;
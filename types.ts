export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  points: number;
  totalEarnings: number; // In points
  todayEarnings: number; // In points
  referralCode: string;
  upiId: string;
  spinsToday: number;
  lastLoginDate: number; // Timestamp
  lastSpinDate: number; // Timestamp
  referredBy?: string;
  createdAt: number;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  amount: number; // In currency (e.g., INR)
  pointsDeducted: number;
  upiId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
}

export enum Page {
  SPIN = 'spin',
  WALLET = 'wallet',
  PROFILE = 'profile',
  LOGIN = 'login'
}

export const POINTS_TO_CURRENCY_RATIO = 1000; // 1000 points = 1 Unit
export const MAX_DAILY_SPINS = 20;
export const DAILY_BONUS_MIN = 1000;
export const DAILY_BONUS_MAX = 3000;
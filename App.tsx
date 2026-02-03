import React, { useState, useEffect } from 'react';
import { Page, UserProfile, MAX_DAILY_SPINS, POINTS_TO_CURRENCY_RATIO, WithdrawalRequest } from './types';
import { authService, dbService } from './services/firebase';
import { BottomNav } from './components/BottomNav';
import { SpinWheel } from './components/SpinWheel';
import { AdSimulator } from './components/AdSimulator';
import { BannerAd } from './components/BannerAd';
import { 
    LogOut, 
    Coins, 
    CreditCard, 
    Copy, 
    CheckCircle2, 
    User as UserIcon,
    Gift,
    AlertCircle,
    TrendingUp,
    History,
    ChevronRight,
    Sparkles,
    Zap
} from 'lucide-react';

export const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>(Page.LOGIN);
  const [loading, setLoading] = useState(true);
  
  // Ad State
  const [adState, setAdState] = useState<{
      isOpen: boolean;
      type: 'rewarded' | 'interstitial';
      nextPage?: Page;
  }>({ isOpen: false, type: 'interstitial' });

  // Spin State
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<number | null>(null);
  const [lastSpinPoints, setLastSpinPoints] = useState(0);

  // Initialize App
  useEffect(() => {
    const init = async () => {
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
            // Re-fetch fresh data/check daily bonus
            const freshUser = await authService.signInWithGoogle(); 
            setUser(freshUser);
            setCurrentPage(Page.SPIN);
        }
        setLoading(false);
    };
    init();
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
        const u = await authService.signInWithGoogle();
        setUser(u);
        setCurrentPage(Page.SPIN);
    } catch (error) {
        console.error("Login failed", error);
        alert("Login failed. Check console for details.");
    }
    setLoading(false);
  };

  const handleLogout = async () => {
      await authService.logout();
      setUser(null);
      setCurrentPage(Page.LOGIN);
  };

  const navigateTo = (page: Page) => {
    // Show interstitial ad when navigating between main tabs periodically
    // For demo: 50% chance or simplified logic
    if (currentPage !== Page.LOGIN && page !== Page.LOGIN && Math.random() > 0.5) {
        setAdState({
            isOpen: true,
            type: 'interstitial',
            nextPage: page
        });
    } else {
        setCurrentPage(page);
    }
  };

  const onAdComplete = () => {
    // For rewarded ads
    if (adState.type === 'rewarded') {
        setIsSpinning(true);
        setSpinResult(null);
    }
    setAdState({ ...adState, isOpen: false });
  };

  const onAdClose = () => {
    // For interstitial
    if (adState.nextPage) {
        setCurrentPage(adState.nextPage);
    }
    setAdState({ ...adState, isOpen: false, nextPage: undefined });
  };

  // --- Views ---

  const LoginView = () => (
    <div className="flex flex-col items-center justify-between min-h-screen p-8 bg-slate-900 text-white relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[60%] bg-indigo-600/30 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[100%] h-[50%] bg-purple-600/20 rounded-full blur-[80px]" />
      
      <div className="flex-1 flex flex-col items-center justify-center w-full z-10">
        <div className="w-28 h-28 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-indigo-500/30 transform rotate-6 border border-white/10">
          <Sparkles className="w-14 h-14 text-white" />
        </div>
        <h1 className="text-5xl font-black mb-3 tracking-tight">Spin<span className="text-indigo-400">Earn</span></h1>
        <p className="text-slate-300 mb-12 text-center max-w-[260px] leading-relaxed">
          Daily bonuses, lucky spins, and real rewards waiting for you.
        </p>
        
        <button 
          onClick={handleLogin}
          disabled={loading}
          className="w-full max-w-sm bg-white text-slate-900 font-bold py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:bg-indigo-50 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-3 relative overflow-hidden"
        >
           <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center">
             <span className="font-bold text-slate-700 text-xs">G</span>
           </div>
           <span>{loading ? 'Setting up...' : 'Continue with Google'}</span>
        </button>
      </div>
      
      <p className="z-10 text-xs text-slate-500 font-medium">By continuing, you agree to our Terms.</p>
    </div>
  );

  const SpinView = () => {
    if (!user) return null;
    const spinsLeft = MAX_DAILY_SPINS - user.spinsToday;
    
    const startSpin = () => {
        if (spinsLeft <= 0) {
            alert("No spins left today! Come back tomorrow.");
            return;
        }
        // Trigger Ad first
        setAdState({ isOpen: true, type: 'rewarded' });
    };

    const handleSpinEnd = async (points: number) => {
        setIsSpinning(false);
        try {
            const updatedUser = await dbService.recordSpin(points);
            setUser(updatedUser);
            setLastSpinPoints(points);
            setSpinResult(points);
        } catch (e) {
            console.error(e);
        }
    };

    return (
      <div className="flex flex-col h-full bg-slate-50 pb-24">
        {/* Modern Header */}
        <div className="bg-white px-6 pt-12 pb-6 flex justify-between items-center shadow-sm z-10 sticky top-0">
             <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold border-2 border-indigo-50">
                    {user.name[0]}
                 </div>
                 <div>
                     <h2 className="font-bold text-slate-800 text-lg leading-tight">Hi, {user.name.split(' ')[0]}</h2>
                     <p className="text-xs text-slate-500 font-medium">Ready to win?</p>
                 </div>
             </div>
             <div className="bg-slate-900 pl-3 pr-4 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-slate-200">
                 <div className="bg-yellow-400 p-1 rounded-full">
                    <Coins className="w-3 h-3 text-yellow-900" />
                 </div>
                 <span className="font-bold text-white text-sm">{user.points}</span>
             </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-full -mr-6 -mt-6"></div>
                    <p className="text-xs text-slate-500 font-medium mb-1">Today's Earnings</p>
                    <p className="text-2xl font-black text-slate-800 flex items-center gap-1">
                        {user.todayEarnings} <span className="text-xs text-yellow-500">pts</span>
                    </p>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-purple-50 rounded-full -mr-6 -mt-6"></div>
                    <p className="text-xs text-slate-500 font-medium mb-1">Spins Remaining</p>
                    <p className="text-2xl font-black text-slate-800">
                        {spinsLeft}<span className="text-sm font-medium text-slate-400">/{MAX_DAILY_SPINS}</span>
                    </p>
                </div>
            </div>

            {/* Wheel Container */}
            <div className="flex flex-col items-center justify-center bg-white rounded-3xl shadow-sm border border-slate-100 py-8 px-4 mb-8">
                <div className="relative mb-8">
                     {/* Decorative Ring */}
                     <div className="absolute inset-[-15px] border-4 border-slate-100 rounded-full"></div>
                     <SpinWheel 
                        items={[100, 200, 500, 50, 1000, 0, 300, 150]} 
                        spinning={isSpinning}
                        onSpinEnd={handleSpinEnd}
                    />
                </div>
                
                <div className="text-center w-full max-w-[280px]">
                    {spinResult !== null && !isSpinning ? (
                        <div className="mb-4 bg-green-50 text-green-700 py-2 px-4 rounded-xl border border-green-100 animate-bounce">
                            <span className="font-bold">🎉 You won {spinResult} points!</span>
                        </div>
                    ) : (
                        <div className="h-10 flex items-center justify-center text-slate-400 text-sm mb-2">
                             {isSpinning ? "Good Luck..." : "Tap to spin the wheel"}
                        </div>
                    )}

                    <button 
                        onClick={startSpin}
                        disabled={isSpinning || spinsLeft <= 0}
                        className={`
                            w-full py-4 rounded-2xl font-bold text-lg shadow-xl shadow-indigo-200 transition-all transform active:scale-95
                            flex items-center justify-center gap-2
                            ${spinsLeft > 0 
                                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:brightness-110' 
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'}
                        `}
                    >
                        {isSpinning ? 'Spinning...' : spinsLeft > 0 ? (
                            <>
                                <Zap className="w-5 h-5 fill-current" /> SPIN NOW
                            </>
                        ) : 'No Spins Left'}
                    </button>
                    {spinsLeft > 0 && (
                         <div className="mt-3 flex items-center justify-center gap-1.5 opacity-60">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>
                            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Watch Ad to Spin</p>
                         </div>
                    )}
                </div>
            </div>
            
            {/* Banner Ad Component */}
            <BannerAd />
            
        </div>
      </div>
    );
  };

  const WalletView = () => {
      if (!user) return null;
      const [amount, setAmount] = useState('');
      const [upi, setUpi] = useState(user.upiId || '');
      const balanceINR = user.points / POINTS_TO_CURRENCY_RATIO;
      const [msg, setMsg] = useState('');
      const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
      const [loadingHistory, setLoadingHistory] = useState(false);

      useEffect(() => {
          loadHistory();
      }, []);

      const loadHistory = async () => {
          setLoadingHistory(true);
          const data = await dbService.getWithdrawals();
          setWithdrawals(data);
          setLoadingHistory(false);
      };

      const handleWithdraw = async (e: React.FormEvent) => {
          e.preventDefault();
          if (!amount || Number(amount) <= 0) return;
          if (Number(amount) < 10) { 
              setMsg("Minimum withdrawal is ₹10");
              return;
          }
          if (!upi) {
              setMsg("Please enter UPI ID");
              return;
          }

          const success = await dbService.submitWithdrawal(Number(amount), upi);
          if (success) {
              setMsg("Withdrawal request submitted!");
              setUser({ ...user, points: user.points - (Number(amount) * POINTS_TO_CURRENCY_RATIO) });
              setAmount('');
              loadHistory();
          } else {
              setMsg("Insufficient points.");
          }
      };

      return (
          <div className="bg-slate-50 min-h-screen pb-24">
              <div className="bg-white pt-12 pb-4 px-6 sticky top-0 z-10 shadow-sm">
                 <h1 className="text-2xl font-black text-slate-900">Wallet</h1>
              </div>

              <div className="p-6">
                  {/* Credit Card Style Balance */}
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-2xl shadow-slate-900/20 mb-6 relative overflow-hidden group">
                      <div className="absolute top-[-50%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all duration-700"></div>
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Total Balance</p>
                                <h2 className="text-4xl font-bold tracking-tight">₹{balanceINR.toFixed(2)}</h2>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md p-2 rounded-lg">
                                <TrendingUp className="w-5 h-5 text-green-400" />
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between text-sm pt-4 border-t border-white/10">
                            <span className="text-slate-400 font-mono">{user.points.toLocaleString()} pts</span>
                            <div className="flex items-center gap-1.5 text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-md">
                                <span>1000pts = ₹1</span>
                            </div>
                        </div>
                      </div>
                  </div>

                  {/* Banner Ad Area replaced with script component */}
                  <BannerAd />

                  {/* Withdraw Form */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8 mt-6">
                      <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-indigo-600"/> Request Withdrawal
                      </h3>
                      
                      <form onSubmit={handleWithdraw} className="space-y-4">
                          <div className="space-y-1">
                              <label className="text-xs font-bold text-slate-500 ml-1">UPI ID</label>
                              <input 
                                  type="text" 
                                  value={upi}
                                  onChange={(e) => setUpi(e.target.value)}
                                  placeholder="username@bank"
                                  className="w-full p-4 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500/50 text-slate-800 font-medium placeholder:text-slate-400"
                              />
                          </div>
                          <div className="space-y-1">
                              <label className="text-xs font-bold text-slate-500 ml-1">Amount (₹)</label>
                              <div className="relative">
                                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                  <input 
                                      type="number" 
                                      value={amount}
                                      onChange={(e) => setAmount(e.target.value)}
                                      placeholder="0"
                                      className="w-full p-4 pl-8 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500/50 text-slate-800 font-medium placeholder:text-slate-400"
                                  />
                              </div>
                          </div>
                          
                          {msg && (
                              <div className={`text-xs p-3 rounded-lg font-medium flex items-center gap-2 ${msg.includes('submitted') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                  <AlertCircle className="w-4 h-4" /> {msg}
                              </div>
                          )}
                          
                          <button 
                            type="submit"
                            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg shadow-slate-900/10 hover:bg-slate-800 transition active:scale-95"
                          >
                              Submit Request
                          </button>
                      </form>
                  </div>

                  {/* History Section */}
                  <div>
                      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                          <History className="w-4 h-4 text-slate-400"/> Recent Activity
                      </h3>
                      
                      {loadingHistory ? (
                          <div className="flex justify-center py-8">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                          </div>
                      ) : withdrawals.length === 0 ? (
                          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400 text-sm">
                              No recent transactions
                          </div>
                      ) : (
                          <div className="space-y-3">
                              {withdrawals.map((w) => (
                                  <div key={w.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-50 flex justify-between items-center">
                                      <div className="flex items-center gap-4">
                                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                            w.status === 'approved' ? 'bg-green-100 text-green-600' :
                                            w.status === 'rejected' ? 'bg-red-100 text-red-600' :
                                            'bg-yellow-100 text-yellow-600'
                                          }`}>
                                            {w.status === 'approved' ? <CheckCircle2 className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
                                          </div>
                                          <div>
                                              <p className="font-bold text-slate-800">Withdrawal</p>
                                              <p className="text-xs text-slate-400">{new Date(w.createdAt).toLocaleDateString()}</p>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                           <p className="font-bold text-slate-900">-₹{w.amount}</p>
                                           <p className={`text-[10px] font-bold uppercase tracking-wide ${
                                               w.status === 'approved' ? 'text-green-500' :
                                               w.status === 'rejected' ? 'text-red-500' :
                                               'text-yellow-500'
                                           }`}>
                                               {w.status}
                                           </p>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>
              </div>
          </div>
      );
  };

  const ProfileView = () => {
      if (!user) return null;
      const [refCodeInput, setRefCodeInput] = useState('');
      const [msg, setMsg] = useState('');

      const handleRedeem = async () => {
          if (!refCodeInput) return;
          try {
              const success = await dbService.redeemReferral(refCodeInput);
              if (success) {
                  setMsg("Referral Redeemed! +500 pts");
                  setUser({ ...user, points: user.points + 500, referredBy: refCodeInput });
              } else {
                  setMsg("Invalid Code");
              }
          } catch (e: any) {
              setMsg(e.message || "Error");
          }
      };

      return (
          <div className="bg-slate-50 min-h-screen pb-24">
              {/* Header Profile */}
              <div className="bg-white pt-12 pb-8 px-6 text-center border-b border-slate-100">
                   <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-indigo-100 to-purple-100 rounded-full p-1 mb-4">
                       <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden">
                           {user.photoURL ? (
                               <img src={user.photoURL} className="w-full h-full object-cover" alt="pic"/> 
                            ) : (
                                <span className="text-3xl font-bold text-indigo-400">{user.name[0]}</span>
                            )}
                       </div>
                   </div>
                   <h2 className="text-xl font-black text-slate-900 mb-1">{user.name}</h2>
                   <p className="text-slate-500 text-sm font-medium">{user.email}</p>
                   
                   <div className="flex justify-center gap-4 mt-6">
                       <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                           <p className="text-[10px] text-slate-400 uppercase font-bold">User ID</p>
                           <p className="text-xs font-mono font-medium text-slate-600">{user.uid.slice(0,8)}...</p>
                       </div>
                       <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                           <p className="text-[10px] text-slate-400 uppercase font-bold">Joined</p>
                           <p className="text-xs font-medium text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</p>
                       </div>
                   </div>
              </div>

              <div className="p-6 space-y-6">
                  {/* Referral Card */}
                  <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20">
                      <div className="flex items-start justify-between mb-6">
                          <div>
                              <div className="flex items-center gap-2 mb-2 opacity-90">
                                <Gift className="w-5 h-5" />
                                <h3 className="font-bold">Refer & Earn</h3>
                              </div>
                              <p className="text-indigo-100 text-sm leading-relaxed max-w-[200px]">Get 500 bonus points for every friend you invite!</p>
                          </div>
                      </div>
                      
                      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 flex justify-between items-center mb-6 border border-white/10">
                          <div>
                              <p className="text-[10px] text-indigo-200 uppercase tracking-wider mb-1">Your Code</p>
                              <span className="font-mono font-bold text-xl tracking-widest">{user.referralCode}</span>
                          </div>
                          <button onClick={() => navigator.clipboard.writeText(user.referralCode)} className="p-2 bg-white text-indigo-600 rounded-lg hover:bg-indigo-50 active:scale-95 transition">
                              <Copy className="w-4 h-4" />
                          </button>
                      </div>

                      {!user.referredBy ? (
                          <div className="bg-white/10 backdrop-blur-sm p-1 pl-3 rounded-xl flex items-center">
                              <input 
                                type="text" 
                                placeholder="Enter friend's code" 
                                className="flex-1 bg-transparent border-none text-sm placeholder:text-indigo-200/50 text-white focus:ring-0"
                                value={refCodeInput}
                                onChange={e => setRefCodeInput(e.target.value.toUpperCase())}
                              />
                              <button 
                                onClick={handleRedeem}
                                className="bg-white text-indigo-600 px-4 py-2 rounded-lg text-xs font-bold shadow-sm"
                              >
                                  APPLY
                              </button>
                          </div>
                      ) : (
                          <div className="flex items-center text-sm text-white/80 bg-white/10 p-3 rounded-xl">
                              <CheckCircle2 className="w-4 h-4 mr-2 text-green-300" />
                              <span>Referred by: <span className="font-mono">{user.referredBy}</span></span>
                          </div>
                      )}
                      {msg && <p className="text-xs mt-3 text-center font-medium text-white/90 bg-black/20 py-1 rounded-lg">{msg}</p>}
                  </div>
                  
                  {/* Banner Ad Area */}
                  <BannerAd />

                  {/* Settings List */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                      <button className="w-full p-4 flex items-center justify-between hover:bg-slate-50 border-b border-slate-50 transition">
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                  <AlertCircle className="w-4 h-4" />
                              </div>
                              <span className="text-slate-700 font-medium text-sm">Help & Support</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300" />
                      </button>
                      <button className="w-full p-4 flex items-center justify-between hover:bg-slate-50 border-b border-slate-50 transition">
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                  <CreditCard className="w-4 h-4" />
                              </div>
                              <span className="text-slate-700 font-medium text-sm">Terms of Service</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300" />
                      </button>
                      <button 
                        onClick={handleLogout}
                        className="w-full p-4 flex items-center justify-between hover:bg-red-50 group transition"
                      >
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-red-50 group-hover:bg-red-100 flex items-center justify-center text-red-500 transition">
                                  <LogOut className="w-4 h-4" />
                              </div>
                              <span className="text-red-600 font-medium text-sm">Sign Out</span>
                          </div>
                      </button>
                  </div>
                  
                  <div className="text-center pb-6">
                      <p className="text-xs text-slate-300">App Version 1.0.0</p>
                  </div>
              </div>
          </div>
      );
  };

  if (currentPage === Page.LOGIN) return <LoginView />;

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative shadow-2xl overflow-hidden font-sans text-slate-900">
      
      {/* Main Content Area */}
      <div className="h-screen overflow-y-auto no-scrollbar scroll-smooth">
        {currentPage === Page.SPIN && <SpinView />}
        {currentPage === Page.WALLET && <WalletView />}
        {currentPage === Page.PROFILE && <ProfileView />}
      </div>

      {/* Navigation */}
      <BottomNav currentPage={currentPage} onNavigate={navigateTo} />

      {/* Ad Overlay */}
      <AdSimulator 
        isOpen={adState.isOpen} 
        type={adState.type} 
        onComplete={onAdComplete}
        onClose={onAdClose}
      />
    </div>
  );
};
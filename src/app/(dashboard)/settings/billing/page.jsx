'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';

function submitPayUForm(action, params) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = action;

  Object.entries(params).forEach(([key, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = String(value ?? '');
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}

export default function BillingSettingsPage() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [upgradingSlug, setUpgradingSlug] = useState(null);

  const paymentStatus = searchParams.get('payment');
  const paymentTxnId = searchParams.get('txnid');

  const { data: plansRes } = useQuery({
    queryKey: ['workspace', 'plans'],
    queryFn: () => apiClient.get('/api/v1/plans'),
  });

  const { data: historyRes, isLoading } = useQuery({
    queryKey: ['payments', 'history'],
    queryFn: () => apiClient.get('/api/v1/payments/payu/history'),
  });

  useEffect(() => {
    if (paymentStatus === 'success') {
      toast.success('Payment verified! Your workspace plan is now upgraded.');
      queryClient.invalidateQueries({ queryKey: ['payments', 'history'] });
      queryClient.invalidateQueries({ queryKey: ['workspace', 'plans'] });
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    } else if (paymentStatus === 'failed') {
      toast.error('Payment failed or was cancelled.');
    }
  }, [paymentStatus, queryClient]);

  async function handleUpgrade(planSlug) {
    setUpgradingSlug(planSlug);
    try {
      const res = await apiClient.post('/api/v1/payments/payu/initiate', {
        planSlug,
      });
      const { action, params } = res.data;
      submitPayUForm(action, params);
    } catch (err) {
      toast.error(err?.message || 'Could not start PayU checkout');
      setUpgradingSlug(null);
    }
  }

  const currentPlanCode = String(plansRes?.data?.currentPlanCode || 'FREE').toUpperCase();
  const isPro = currentPlanCode === 'PRO';
  const transactions = historyRes?.data?.transactions || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Billing &amp; Subscription
          </h2>
          <p className="text-xs text-zinc-500">
            Upgrade your workspace securely via PayU India (UPI, Cards, NetBanking).
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-soft-fg">
          <Sparkles className="h-3.5 w-3.5" />
          Current Plan: {currentPlanCode}
        </span>
      </div>

      {paymentStatus === 'success' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Payment confirmed{paymentTxnId ? ` (${paymentTxnId})` : ''}. A receipt has been emailed
            to your account.
          </span>
        </div>
      )}

      {paymentStatus === 'failed' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-700 dark:text-red-300">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>
            Payment could not be completed{paymentTxnId ? ` (${paymentTxnId})` : ''}. No charge was
            applied to your plan.
          </span>
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Free</p>
              {!isPro && (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  Active
                </span>
              )}
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">₹0</p>
            <p className="mt-1 text-xs text-zinc-500">1 Business · Core CRM modules</p>
          </div>

          <button
            type="button"
            disabled
            className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl border border-zinc-200 text-xs font-medium text-zinc-400 dark:border-zinc-800"
          >
            {!isPro ? 'Current Plan' : 'Included'}
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border-2 border-brand bg-white p-5 dark:bg-zinc-950">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-brand">Pro Plan</p>
              {isPro && (
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Active
                </span>
              )}
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">₹1,499</p>
            <p className="mt-1 text-xs text-zinc-500">
              Up to 3 Businesses · AI Copilot · Priority support
            </p>
          </div>

          <button
            type="button"
            disabled={isPro || upgradingSlug === 'pro'}
            onClick={() => handleUpgrade('pro')}
            className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand text-xs font-semibold text-brand-fg transition hover:bg-brand-hover disabled:opacity-60"
          >
            {upgradingSlug === 'pro' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CreditCard className="h-4 w-4" />
            )}
            {isPro ? 'Pro Plan Active' : 'Pay ₹1,499 with PayU'}
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Payment History
          </h3>
          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Verified via PayU S2S
          </span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-brand" />
          </div>
        ) : transactions.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-400">No payments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 text-[11px] text-zinc-500 dark:border-zinc-800">
                <tr>
                  <th className="py-2 pr-3">Txn ID</th>
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">{t.txnid}</td>
                    <td className="py-2.5 pr-3 font-medium">{t.planName}</td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      ₹{Number(t.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          t.status === 'SUCCESS'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : t.status === 'PENDING'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            : 'bg-red-500/10 text-red-600 dark:text-red-400'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right text-zinc-500">
                      {new Date(t.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
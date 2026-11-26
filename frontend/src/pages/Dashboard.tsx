import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import DashboardHeader from "../components/DashboardHeader";
import AccountsList from "../components/AccountsList";
import TransactionHistory from "../components/TransactionHistory";
import TransferForm from "../components/TransferForm";
import BillingForm from "../components/BillingForm";
import type { Account, Rate, Transaction } from "../types";

// Dashboard только загружает общие данные и раскладывает блоки по сетке.
// Каждая форма сама хранит свои поля, ошибки и состояние загрузки.
export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);

  const loadData = useCallback(() => {
    // Три независимых запроса отправляем параллельно, а не по очереди.
    // allSettled: если упадёт один (например, курсы), остальные всё равно покажутся.
    // setState вызываем в .then — то есть когда данные пришли, а не сразу в эффекте.
    return Promise.allSettled([
      api.get<Account[]>("/accounts"),
      api.get<Transaction[]>("/transactions/history"),
      api.get<Rate[]>("/rates"),
    ]).then(([accountsRes, historyRes, ratesRes]) => {
      if (accountsRes.status === "fulfilled") setAccounts(accountsRes.value.data);
      if (historyRes.status === "fulfilled") setHistory(historyRes.value.data);
      if (ratesRes.status === "fulfilled") setRates(ratesRes.value.data);
    });
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <DashboardHeader rates={rates} />

      <main className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <AccountsList accounts={accounts} onChange={loadData} />
          <TransactionHistory history={history} accounts={accounts} />
        </div>
        <div className="space-y-6">
          <TransferForm accounts={accounts} onSuccess={loadData} />
          <BillingForm accounts={accounts} onSuccess={loadData} />
        </div>
      </main>
    </div>
  );
}

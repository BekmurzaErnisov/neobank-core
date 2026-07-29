import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import api from "../api/axios";
import {
  LogOut,
  Plus,
  ArrowRightLeft,
  DollarSign,
  CheckCircle,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  ShieldCheck,
} from "lucide-react";

interface Account {
  id: string;
  accountNumber: string;
  balance: string;
  currency: string;
}
interface Transaction {
  id: string;
  senderAccountId: string;
  receiverAccountId: string;
  amount: string;
  createdAt: string;
}
interface Rate {
  id: string;
  code: string;
  value: string;
}
interface Provider {
  id: string;
  name: string;
  category: string;
}
interface Subscriber {
  id: string;
  accountNumber: string;
  firstName: string;
  lastName: string;
  debt: string;
}

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState("");
  const [billingAccount, setBillingAccount] = useState("");
  const [subscriber, setSubscriber] = useState<Subscriber | null>(null);
  const [billingAmount, setBillingAmount] = useState("");
  const [billingCardId, setBillingCardId] = useState("");
  const [senderAccountId, setSenderAccountId] = useState("");
  const [receiverAccountNumber, setReceiverAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("KGS");

  useEffect(() => {
    fetchData();
    fetchBilling();
  }, []);
  const fetchData = async () => {
    try {
      const accRes = await api.get("/accounts");
      setAccounts(accRes.data);

      if (accRes.data.length > 0) {
        setSenderAccountId(accRes.data[0].id);

        const firstKgs = accRes.data.find((a: any) => a.currency === "KGS");
        if (firstKgs) {
          setBillingCardId(firstKgs.id);
        } else {
          setBillingCardId(accRes.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
    try {
      const histRes = await api.get("/transactions/history");
      setHistory(histRes.data);
    } catch (err) {
      console.error(err);
    }
    try {
      const ratesRes = await api.get("/rates");
      setRates(ratesRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBilling = async () => {
    try {
      const res = await api.get("/billing/providers");
      setProviders(res.data);
      if (res.data.length > 0) setSelectedProviderId(res.data[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckSubscriber = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await api.post("/billing/check", {
        providerId: selectedProviderId,
        accountNumber: billingAccount,
      });
      // ВАЖНО: сохраняем данные абонента в стейт, чтобы форма переключилась на Шаг 2!
      setSubscriber(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Не найден счет");
      setSubscriber(null);
    }
  };

    const handlePayBill = async (e: React.FormEvent) => {
    e.preventDefault(); 
    if (!subscriber) return;
    
    setError(''); 
    setSuccess(''); 
    setLoading(true);
    
    // Вытаскиваем ID абонента, даже если база вернула его как id или ID
    const realSubscriberId = subscriber.id || (subscriber as any).ID || (subscriber as any).id;

    try {
      await api.post('/billing/pay', {
        // СУПЕР-ЗАЩИТА: гарантированно передаем валидную строку UUID
        subscriberId: String(realSubscriberId).trim(),
        senderAccountId: billingCardId,
        amount: billingAmount,
      });

      setSuccess(`Услуга оплачена на сумму ${billingAmount} KGS!`);
      setBillingAmount(''); 
      setSubscriber(null); 
      setBillingAccount('');
      
      // Обновляем балансы карт на экране!
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка оплаты');
    } finally {
      setLoading(false);
    }
  };


  const handleCreateAccount = async () => {
    try {
      await api.post("/accounts", { currency: selectedCurrency });
      fetchData();
    } catch (err) {
      alert("Ошибка открытия счета");
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await api.post("/transactions/transfer", {
        senderAccountId,
        receiverAccountNumber,
        amount,
      });
      setSuccess(`Перевод на ${amount} выполнен!`);
      setReceiverAccountNumber("");
      setAmount("");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Ошибка");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!window.confirm("Закрыть счет?")) return;
    try {
      await api.delete(`/accounts/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Ошибка");
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          NeoBank
        </span>
        <div className="hidden md:flex items-center space-x-4 bg-gray-50 px-3 py-1.5 rounded-xl border">
          <span className="text-xs font-bold text-gray-400">НБКР:</span>
          {rates.map((r) => (
            <div key={r.id} className="text-xs font-semibold">
              <span className="text-gray-400 mr-1">{r.code}</span>
              <span>{parseFloat(r.value).toFixed(2)} c.</span>
            </div>
          ))}
        </div>
        <div className="flex items-center space-x-4 text-sm">
          <div className="text-right">
            <p className="font-bold text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer"
          >
            Выйти
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Ваши счета</h2>
            <div className="flex items-center space-x-2 bg-white border p-1.5 rounded-xl">
              <select
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className="text-sm font-semibold text-gray-700 cursor-pointer outline-none"
              >
                <option value="KGS">KGS</option>
                <option value="USD">USD</option>
              </select>
              <button
                onClick={handleCreateAccount}
                className="bg-blue-600 text-white text-xs font-bold px-3 py-2 rounded-lg cursor-pointer"
              >
                Открыть счет
              </button>
            </div>
          </div>

          {accounts.length === 0 ? (
            <div className="bg-white rounded-2xl border p-12 text-center text-gray-500">
              Нет открытых счетов.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-2xl shadow-lg flex flex-col justify-between h-44 relative overflow-hidden"
                >
                  <div className="flex justify-between items-start z-10">
                    <div>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                        Текущий счет
                      </p>
                      <p className="text-sm font-mono text-slate-200 mt-1 tracking-widest">
                        {acc.accountNumber.replace(/(\d{4})/g, "$1 ").trim()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs bg-slate-700 font-bold px-2 py-1 rounded">
                        {acc.currency}
                      </span>
                      <button
                        onClick={() => handleDeleteAccount(acc.id)}
                        className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="z-10">
                    <p className="text-xs text-slate-400">Доступный баланс</p>
                    <p className="text-2xl font-extrabold tracking-tight mt-0.5">
                      {parseFloat(acc.balance).toLocaleString("ru-RU")}{" "}
                      {acc.currency === "KGS" ? "сом" : "$"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white rounded-2xl border p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              История операций
            </h3>
            {history.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                Транзакции отсутствуют.
              </p>
            ) : (
              <div className="space-y-3">
                {history.map((tx) => {
                  const isOutgoing = accounts.some(
                    (acc) => acc.id === tx.senderAccountId,
                  );
                  return (
                    <div
                      key={tx.id}
                      className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl border border-gray-100"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`p-2 rounded-xl ${isOutgoing ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}
                        >
                          {isOutgoing ? (
                            <ArrowUpRight size={18} />
                          ) : (
                            <ArrowDownLeft size={18} />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">
                            {isOutgoing ? "Перевод" : "Пополнение"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(tx.createdAt).toLocaleDateString("ru-RU")}
                          </p>
                        </div>
                      </div>
                      <p
                        className={`text-sm font-extrabold ${isOutgoing ? "text-red-600" : "text-emerald-600"}`}
                      >
                        {isOutgoing ? "-" : "+"}
                        {parseFloat(tx.amount).toLocaleString("ru-RU")} c.
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border p-6 shadow-sm">
            <div className="flex items-center space-x-2 pb-4 border-b mb-4">
              <ArrowRightLeft size={18} className="text-blue-600" />
              <h3 className="font-bold text-gray-900">Денежный перевод</h3>
            </div>
            {error && !subscriber && (
              <div className="text-xs bg-red-50 text-red-600 p-3 rounded-xl mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="text-xs bg-emerald-50 text-emerald-600 p-3 rounded-xl mb-4 flex items-center">
                <CheckCircle size={14} className="mr-1.5 shrink-0" /> {success}
              </div>
            )}

            <form onSubmit={handleTransfer} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">
                  Счет списания
                </label>
                <select
                  value={senderAccountId}
                  onChange={(e) => setSenderAccountId(e.target.value)}
                  className="w-full bg-gray-50 border rounded-xl px-3 py-2.5 text-sm cursor-pointer outline-none"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.accountNumber.substring(0, 4)}... ({acc.balance}{" "}
                      {acc.currency})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">
                  Номер счета получателя
                </label>
                <input
                  type="text"
                  required
                  placeholder="16 знаков счета"
                  value={receiverAccountNumber}
                  onChange={(e) =>
                    setReceiverAccountNumber(
                      e.target.value.replace(/\D/g, "").substring(0, 16),
                    )
                  }
                  className="w-full bg-gray-50 border rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">
                  Сумма перевода
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) =>
                      setAmount(e.target.value.replace(/[^0-9.]/g, ""))
                    }
                    className="w-full bg-gray-50 border rounded-xl pl-3 pr-10 py-2.5 text-sm outline-none font-semibold"
                  />
                  <div className="absolute right-3 top-3 text-gray-400">
                    <DollarSign size={16} />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || accounts.length === 0}
                className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl text-sm cursor-pointer"
              >
                Отправить деньги
              </button>
            </form>
          </div>

          {/* НАЧАЛО БЛОКА БИЛЛИНГА */}
          <div className="bg-white rounded-2xl border p-6 shadow-sm border-blue-100">
            <div className="flex items-center space-x-2 pb-4 border-b border-blue-50 mb-4">
              <ShieldCheck size={18} className="text-indigo-600" />
              <h3 className="font-bold text-gray-900">
                Оплата услуг (ЖКХ / Связь)
              </h3>
            </div>

            {!subscriber ? (
              // ========================================================
              // ФОРМА 1: СТРОГО ДЛЯ ПРОВЕРКИ СЧЕТА (CHECK)
              // ========================================================
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCheckSubscriber(e);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    Поставщик услуг
                  </label>
                  <select
                    value={selectedProviderId}
                    onChange={(e) => setSelectedProviderId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {providers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    Лицевой счет / Номер телефона
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Введите номер счета"
                    value={billingAccount}
                    onChange={(e) => setBillingAccount(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl text-sm cursor-pointer transition-colors hover:bg-indigo-700"
                >
                  Проверить задолженность
                </button>
              </form>
            ) : (
              // ========================================================
              // ФОРМА 2: СТРОГО ДЛЯ ПРОВЕДЕНИЯ ОПЛАТЫ (PAY)
              // ========================================================
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePayBill(e);
                }}
                className="space-y-4"
              >
                <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-xs text-indigo-900">
                  <p>
                    <strong>Абонент:</strong> {subscriber.lastName}{" "}
                    {subscriber.firstName}
                  </p>
                  <p>
                    <strong>Текущий долг:</strong>{" "}
                    <span className="text-red-600 font-bold">
                      {subscriber.debt} KGS
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    Счет списания в банке
                  </label>
                  <select
                    value={billingCardId}
                    onChange={(e) => setBillingCardId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {accounts
                      .filter((a) => a.currency === "KGS")
                      .map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          KGS Карта (...{acc.accountNumber.substring(12)}) -{" "}
                          {acc.balance} c.
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    Сумма оплаты
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="0.00"
                    value={billingAmount}
                    onChange={(e) =>
                      setBillingAmount(e.target.value.replace(/[^0-9.]/g, ""))
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setSubscriber(null)}
                    className="w-1/3 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl text-xs cursor-pointer hover:bg-gray-200 transition-colors"
                  >
                    Назад
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-2/3 bg-emerald-600 text-white font-bold py-3 rounded-xl text-xs cursor-pointer hover:bg-emerald-700 transition-colors"
                  >
                    {loading ? "Проведение..." : "Оплатить услугу"}
                  </button>
                </div>
              </form>
            )}
          </div>
          {/* КОНЕЦ БЛОКА БИЛЛИНГА */}
        </div>
      </main>
    </div>
  );
}

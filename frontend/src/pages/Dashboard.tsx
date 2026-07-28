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
} from "lucide-react";

interface BankAccount {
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
  senderAccount?: BankAccount;
  receiverAccount?: BankAccount;
}

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState("KGS");
  const [senderAccountId, setSenderAccountId] = useState("");
  const [receiverAccountNumber, setReceiverAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // 1. Загружаем счета отдельно
      const accRes = await api.get("/accounts");
      setAccounts(accRes.data);
      if (accRes.data.length > 0 && !senderAccountId) {
        setSenderAccountId(accRes.data[0].id); // ИСПРАВЛЕНО: добавили, чтобы брать первую карту
      }
    } catch (err) {
      console.error("Ошибка загрузки счетов");
    }

    try {
      // 2. Загружаем историю отдельно, чтобы она не ломала счета
      const histRes = await api.get("/transactions/history");
      setHistory(histRes.data);
    } catch (err) {
      console.error("Ошибка загрузки истории транзакций");
    }
  };

  const handleCreateAccount = async () => {
    try {
      await api.post("/accounts", { currency: selectedCurrency });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Ошибка");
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
      setError(err.response?.data?.message || "Ошибка перевода");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!window.confirm("Вы уверены, что хотите закрыть этот счет?")) return;
    try {
      await api.delete(`/accounts/${id}`);
      fetchData(); // Обновляем данные на экране — карта мгновенно исчезнет!
    } catch (err: any) {
      // Если на карте есть деньги, выскочит наше банковское предупреждение
      alert(err.response?.data?.message || "Ошибка при удалении");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <span className="text-xl font-bold text-blue-600">NeoBank</span>
        <div className="flex items-center space-x-4 text-sm">
          <div className="text-right">
            <p className="font-bold text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl cursor-pointer"
          >
            <LogOut size={16} className="mr-1" /> Выйти
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Ваши счета</h2>
            <div className="flex items-center space-x-2 bg-white border p-1 rounded-xl">
              <select
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className="text-sm font-semibold p-1 cursor-pointer outline-none"
              >
                <option value="KGS">KGS</option>
                <option value="USD">USD</option>
              </select>
              <button
                onClick={handleCreateAccount}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center cursor-pointer"
              >
                <Plus size={14} className="mr-1" /> Открыть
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
                  className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg flex flex-col justify-between h-44"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs text-slate-400 uppercase">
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
                        className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Баланс</p>
                    <p className="text-2xl font-extrabold mt-0.5">
                      {parseFloat(acc.balance).toLocaleString("ru-RU", {
                        minimumFractionDigits: 2,
                      })}{" "}
                      {acc.currency === "KGS" ? "сом" : "$"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* БЛОК ИСТОРИИ ТРАНЗАКЦИЙ */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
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
                  // Определяем, является ли текущий пользователь отправителем
                  const isOutgoing = accounts.some(
                    (acc) => acc.id === tx.senderAccountId,
                  );
                  return (
                    <div
                      key={tx.id}
                      className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl border border-gray-100 transition-colors"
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
                        {parseFloat(tx.amount).toLocaleString("ru-RU", {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-6 shadow-sm h-fit">
          <div className="flex items-center space-x-2 pb-4 border-b mb-4">
            <ArrowRightLeft size={18} className="text-blue-600" />
            <h3 className="font-bold text-gray-900">Перевод</h3>
          </div>

          {error && (
            <div className="text-xs bg-red-50 text-red-600 p-3 rounded-xl mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="text-xs bg-emerald-50 text-emerald-600 p-3 rounded-xl mb-4 flex items-center">
              <CheckCircle size={14} className="mr-1.5" /> {success}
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
                className="w-full bg-gray-50 border rounded-xl px-3 py-2 text-sm cursor-pointer outline-none"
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
                placeholder="16 знаков"
                value={receiverAccountNumber}
                onChange={(e) => {
                  const onlyDigits = e.target.value.replace(/\D/g, "");
                  setReceiverAccountNumber(onlyDigits.substring(0, 16));
                }}
                className="w-full bg-gray-50 border rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">
                Сумма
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
                  className="w-full bg-gray-50 border rounded-xl pl-3 pr-10 py-2 text-sm font-semibold outline-none"
                />
                <div className="absolute right-3 top-2.5 text-gray-400">
                  <DollarSign size={16} />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || accounts.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Обработка..." : "Отправить"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

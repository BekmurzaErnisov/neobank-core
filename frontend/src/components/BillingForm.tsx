import { useEffect, useState } from "react";
import { CheckCircle, ShieldCheck } from "lucide-react";
import api from "../api/axios";
import { getErrorMessage } from "../api/getErrorMessage";
import type { Account, Provider, Subscriber } from "../types";

interface BillingFormProps {
  accounts: Account[];
  onSuccess: () => void;
}

// Оплата услуг в два шага: 1) CHECK — находим абонента и долг, 2) PAY — платим
export default function BillingForm({ accounts, onSuccess }: BillingFormProps) {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providerId, setProviderId] = useState("");
  const [billingAccount, setBillingAccount] = useState("");
  const [subscriber, setSubscriber] = useState<Subscriber | null>(null);
  const [cardId, setCardId] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get<Provider[]>("/billing/providers")
      .then((res) => setProviders(res.data))
      .catch(() => setError("Не удалось загрузить поставщиков услуг"));
  }, []);

  // Услуги оплачиваются только в сомах
  const kgsAccounts = accounts.filter((acc) => acc.currency === "KGS");
  const selectedProviderId = providerId || providers[0]?.id || "";
  const selectedCardId = cardId || kgsAccounts[0]?.id || "";

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await api.post<Subscriber>("/billing/check", {
        providerId: selectedProviderId,
        accountNumber: billingAccount,
      });
      setSubscriber(res.data);
    } catch (err) {
      setError(getErrorMessage(err, "Лицевой счет не найден"));
      setSubscriber(null);
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriber) return;

    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await api.post("/billing/pay", {
        subscriberId: subscriber.id,
        senderAccountId: selectedCardId,
        amount,
      });
      setSuccess(`Услуга оплачена на сумму ${amount} KGS!`);
      setAmount("");
      setSubscriber(null);
      setBillingAccount("");
      onSuccess();
    } catch (err) {
      setError(getErrorMessage(err, "Ошибка оплаты"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border p-6 shadow-sm border-blue-100">
      <div className="flex items-center space-x-2 pb-4 border-b border-blue-50 mb-4">
        <ShieldCheck size={18} className="text-indigo-600" />
        <h3 className="font-bold text-gray-900">Оплата услуг (ЖКХ / Связь)</h3>
      </div>

      {error && <div className="text-xs bg-red-50 text-red-600 p-3 rounded-xl mb-4">{error}</div>}
      {success && (
        <div className="text-xs bg-emerald-50 text-emerald-600 p-3 rounded-xl mb-4 flex items-center">
          <CheckCircle size={14} className="mr-1.5 shrink-0" /> {success}
        </div>
      )}

      {!subscriber ? (
        <form onSubmit={handleCheck} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-600 block mb-1">Поставщик услуг</label>
            <select
              value={selectedProviderId}
              onChange={(e) => setProviderId(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500 cursor-pointer"
            >
              {providers.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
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
        <form onSubmit={handlePay} className="space-y-4">
          <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-xs text-indigo-900">
            <p>
              <strong>Абонент:</strong> {subscriber.lastName} {subscriber.firstName}
            </p>
            <p>
              <strong>Текущий долг:</strong>{" "}
              <span className="text-red-600 font-bold">{subscriber.debt} KGS</span>
            </p>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 block mb-1">
              Счет списания в банке
            </label>
            <select
              value={selectedCardId}
              onChange={(e) => setCardId(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500 cursor-pointer"
            >
              {kgsAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  KGS Карта (...{acc.accountNumber.substring(12)}) - {acc.balance} c.
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 block mb-1">Сумма оплаты</label>
            <input
              type="text"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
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
              disabled={loading || kgsAccounts.length === 0}
              className="w-2/3 bg-emerald-600 text-white font-bold py-3 rounded-xl text-xs cursor-pointer hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Проведение..." : "Оплатить услугу"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

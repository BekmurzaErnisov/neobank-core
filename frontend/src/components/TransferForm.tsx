import { useState } from "react";
import { ArrowRightLeft, CheckCircle, DollarSign } from "lucide-react";
import api from "../api/axios";
import { getErrorMessage } from "../api/getErrorMessage";
import type { Account } from "../types";

interface TransferFormProps {
  accounts: Account[];
  onSuccess: () => void;
}

export default function TransferForm({ accounts, onSuccess }: TransferFormProps) {
  const [senderAccountId, setSenderAccountId] = useState("");
  const [receiverAccountNumber, setReceiverAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Если пользователь ещё ничего не выбрал — берём первый счёт.
  // Так не нужен отдельный useEffect, который синхронизирует состояние.
  const selectedSenderId = senderAccountId || accounts[0]?.id || "";

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await api.post("/transactions/transfer", {
        senderAccountId: selectedSenderId,
        receiverAccountNumber,
        amount,
      });
      setSuccess(`Перевод на ${amount} выполнен!`);
      setReceiverAccountNumber("");
      setAmount("");
      onSuccess();
    } catch (err) {
      setError(getErrorMessage(err, "Ошибка перевода"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border p-6 shadow-sm">
      <div className="flex items-center space-x-2 pb-4 border-b mb-4">
        <ArrowRightLeft size={18} className="text-blue-600" />
        <h3 className="font-bold text-gray-900">Денежный перевод</h3>
      </div>
      {error && <div className="text-xs bg-red-50 text-red-600 p-3 rounded-xl mb-4">{error}</div>}
      {success && (
        <div className="text-xs bg-emerald-50 text-emerald-600 p-3 rounded-xl mb-4 flex items-center">
          <CheckCircle size={14} className="mr-1.5 shrink-0" /> {success}
        </div>
      )}

      <form onSubmit={handleTransfer} className="space-y-4">
        <div>
          <label className="text-xs font-bold text-gray-600 block mb-1">Счет списания</label>
          <select
            value={selectedSenderId}
            onChange={(e) => setSenderAccountId(e.target.value)}
            className="w-full bg-gray-50 border rounded-xl px-3 py-2.5 text-sm cursor-pointer outline-none"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.accountNumber.substring(0, 4)}... ({acc.balance} {acc.currency})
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
              setReceiverAccountNumber(e.target.value.replace(/\D/g, "").substring(0, 16))
            }
            className="w-full bg-gray-50 border rounded-xl px-3 py-2.5 text-sm outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-600 block mb-1">Сумма перевода</label>
          <div className="relative">
            <input
              type="text"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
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
          className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl text-sm cursor-pointer disabled:opacity-50"
        >
          {loading ? "Отправка..." : "Отправить деньги"}
        </button>
      </form>
    </div>
  );
}

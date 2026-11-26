import { useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../api/axios";
import { getErrorMessage } from "../api/getErrorMessage";
import type { Account } from "../types";

interface AccountsListProps {
  accounts: Account[];
  onChange: () => void; // перезагрузить данные дашборда после изменений
}

export default function AccountsList({ accounts, onChange }: AccountsListProps) {
  const [selectedCurrency, setSelectedCurrency] = useState("KGS");
  const [error, setError] = useState("");

  const handleCreateAccount = async () => {
    setError("");
    try {
      await api.post("/accounts", { currency: selectedCurrency });
      onChange();
    } catch (err) {
      setError(getErrorMessage(err, "Ошибка открытия счета"));
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!window.confirm("Закрыть счет?")) return;
    setError("");
    try {
      await api.delete(`/accounts/${id}`);
      onChange();
    } catch (err) {
      setError(getErrorMessage(err, "Ошибка закрытия счета"));
    }
  };

  return (
    <>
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

      {error && (
        <div className="text-xs bg-red-50 text-red-600 p-3 rounded-xl">{error}</div>
      )}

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
                    aria-label="Закрыть счет"
                    className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="z-10">
                <p className="text-xs text-slate-400">Доступный баланс</p>
                <p className="text-2xl font-extrabold tracking-tight mt-0.5">
                  {Number(acc.balance).toLocaleString("ru-RU")}{" "}
                  {acc.currency === "KGS" ? "сом" : "$"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

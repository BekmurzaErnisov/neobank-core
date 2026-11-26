import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import type { Account, Transaction } from "../types";

interface TransactionHistoryProps {
  history: Transaction[];
  accounts: Account[];
}

export default function TransactionHistory({ history, accounts }: TransactionHistoryProps) {
  return (
    <div className="bg-white rounded-2xl border p-6 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900 mb-4">История операций</h3>
      {history.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-4">Транзакции отсутствуют.</p>
      ) : (
        <div className="space-y-3">
          {history.map((tx) => {
            // Операция исходящая, если деньги ушли с одного из наших счетов
            const isOutgoing = accounts.some((acc) => acc.id === tx.senderAccountId);
            return (
              <div
                key={tx.id}
                className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl border border-gray-100"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`p-2 rounded-xl ${isOutgoing ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}
                  >
                    {isOutgoing ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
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
                  {Number(tx.amount).toLocaleString("ru-RU")} c.
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

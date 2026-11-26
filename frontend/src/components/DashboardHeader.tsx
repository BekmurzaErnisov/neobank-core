import { useAuthStore } from "../store/authStore";
import type { Rate } from "../types";

interface DashboardHeaderProps {
  rates: Rate[];
}

export default function DashboardHeader({ rates }: DashboardHeaderProps) {
  const { user, logout } = useAuthStore();

  return (
    <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
      <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
        NeoBank
      </span>
      <div className="hidden md:flex items-center space-x-4 bg-gray-50 px-3 py-1.5 rounded-xl border">
        <span className="text-xs font-bold text-gray-400">НБКР:</span>
        {rates.map((rate) => (
          <div key={rate.id} className="text-xs font-semibold">
            <span className="text-gray-400 mr-1">{rate.code}</span>
            <span>{Number(rate.value).toFixed(2)} c.</span>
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
  );
}

import { Link } from 'react-router-dom';

export default function Register() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
        <h2 className="text-2xl font-bold mb-4">Регистрация нового клиента</h2>
        <p className="text-gray-600 mb-4">Страница в процессе разработки...</p>
        <Link to="/login" className="text-blue-600 hover:underline">Вернуться ко входу</Link>
      </div>
    </div>
  );
}

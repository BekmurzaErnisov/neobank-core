# 🎨 NeoBank Frontend Client (React + TypeScript)

Клиентский интерфейс личного кабинета интернет-банкинга.

## Технологические особенности
* **Сборщик**: Vite (быстрая компиляция)
* **Стили**: Tailwind CSS v4.0 (конфигурация через директиву `@import "tailwindcss"` в `index.css` и плагин `@tailwindcss/vite` в `vite.config.ts`)
* **Стейт**: Zustand (сессия авторизации сохраняется в LocalStorage через middleware `persist`)
* **Сеть**: Axios Client (автоматический перехватчик запросов прикрепляет `Bearer Token` из памяти браузера)

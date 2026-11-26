// Общие типы, которые используют несколько компонентов дашборда

export interface Account {
  id: string;
  accountNumber: string;
  balance: string;
  currency: string;
}

export interface Transaction {
  id: string;
  senderAccountId: string;
  receiverAccountId: string;
  amount: string;
  createdAt: string;
}

export interface Rate {
  id: string;
  code: string;
  value: string;
}

export interface Provider {
  id: string;
  name: string;
  category: string;
}

export interface Subscriber {
  id: string;
  accountNumber: string;
  firstName: string;
  lastName: string;
  debt: string;
}

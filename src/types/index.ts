export type TransactionType = 'expense' | 'income';

export const EXPENSE_CATEGORIES = [
    'Alimentación',
    'Transporte',
    'Vivienda',
    'Servicios',
    'Entretenimiento',
    'Ropa',
    'Salud',
    'Educación',
    'Otros',
] as const;

export const INCOME_CATEGORIES = [
    'Salario',
    'Freelance',
    'Regalo',
    'Inversiones',
    'Otros',
] as const;

export type Category = (typeof EXPENSE_CATEGORIES)[number] | (typeof INCOME_CATEGORIES)[number];

export interface Transaction {
    id: string;
    type: TransactionType;
    amount: number;
    category: Category;
    description: string;
    date: string; // ISO string
}

export interface SummaryStats {
    totalExpenses: number;
    totalIncome: number;
    balance: number;
    dailyAverage: number;
}

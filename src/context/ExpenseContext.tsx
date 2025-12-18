import { createContext, useContext, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import type { Transaction } from '../types';

interface ExpenseContextType {
    transactions: Transaction[];
    addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    deleteTransaction: (id: string) => void;
    updateTransaction: (id: string, transaction: Omit<Transaction, 'id'>) => void;
    budget: number;
    setBudget: (budget: number) => void;
    currency: string;
    selectedMonth: { month: number; year: number } | null;
    setSelectedMonth: (month: { month: number; year: number } | null) => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export const ExpenseProvider = ({ children }: { children: React.ReactNode }) => {
    const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
    const [budget, setBudget] = useLocalStorage<number>('monthly_budget', 1000);
    const [selectedMonth, setSelectedMonth] = useState<{ month: number; year: number } | null>(null);
    const currency = 'EUR';

    const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
        const newTransaction: Transaction = {
            ...transaction,
            id: crypto.randomUUID(),
        };
        setTransactions((prev) => [newTransaction, ...prev]);
    };

    const deleteTransaction = (id: string) => {
        setTransactions((prev) => prev.filter((t) => t.id !== id));
    };

    const updateTransaction = (id: string, updatedTransaction: Omit<Transaction, 'id'>) => {
        setTransactions((prev) =>
            prev.map((t) => (t.id === id ? { ...updatedTransaction, id } : t))
        );
    };

    const value = useMemo(
        () => ({
            transactions,
            addTransaction,
            deleteTransaction,
            updateTransaction,
            budget,
            setBudget,
            currency,
            selectedMonth,
            setSelectedMonth,
        }),
        [transactions, budget, selectedMonth]
    );

    return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
};

export const useExpense = () => {
    const context = useContext(ExpenseContext);
    if (context === undefined) {
        throw new Error('useExpense must be used within an ExpenseProvider');
    }
    return context;
};

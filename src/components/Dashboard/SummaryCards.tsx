import { useMemo } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/format';
import { Card } from '../ui/Card';

export const SummaryCards = () => {
    const { transactions } = useExpense();

    const stats = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const currentMonthTransactions = transactions.filter((t) => {
            const date = new Date(t.date);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });

        const income = currentMonthTransactions
            .filter((t) => t.type === 'income')
            .reduce((acc, curr) => acc + curr.amount, 0);

        const expenses = currentMonthTransactions
            .filter((t) => t.type === 'expense')
            .reduce((acc, curr) => acc + curr.amount, 0);

        return {
            income,
            expenses,
            balance: income - expenses,
        };
    }, [transactions]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="flex items-center space-x-4">
                <div className="p-3 bg-red-100 rounded-full text-red-600">
                    <ArrowDownCircle size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500">Gastos (Mes)</p>
                    <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(stats.expenses)}</h3>
                </div>
            </Card>

            <Card className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-full text-green-600">
                    <ArrowUpCircle size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500">Ingresos (Mes)</p>
                    <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(stats.income)}</h3>
                </div>
            </Card>

            <Card className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                    <Wallet size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500">Balance (Mes)</p>
                    <h3 className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
                        {formatCurrency(stats.balance)}
                    </h3>
                </div>
            </Card>
        </div>
    );
};

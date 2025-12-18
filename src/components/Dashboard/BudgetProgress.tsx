import { useMemo } from 'react';
import { useExpense } from '../../context/ExpenseContext';
import { formatCurrency } from '../../utils/format';
import { Card } from '../ui/Card';

export const BudgetProgress = () => {
    const { transactions, budget, setBudget } = useExpense();

    const totalExpenses = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        return transactions
            .filter((t) => {
                const date = new Date(t.date);
                return (
                    t.type === 'expense' &&
                    date.getMonth() === currentMonth &&
                    date.getFullYear() === currentYear
                );
            })
            .reduce((acc, curr) => acc + curr.amount, 0);
    }, [transactions]);

    const percentage = Math.min((totalExpenses / budget) * 100, 100);

    const getProgressColor = () => {
        if (percentage < 70) return 'bg-green-500';
        if (percentage < 90) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <Card className="mb-6">
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-gray-700">Presupuesto Mensual</h3>
                <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                        {formatCurrency(totalExpenses)} /
                    </span>
                    <input
                        type="number"
                        value={budget}
                        onChange={(e) => setBudget(Number(e.target.value))}
                        className="w-24 p-1 text-right border rounded text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${getProgressColor()}`}
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>

            {percentage >= 100 && (
                <p className="text-red-500 text-xs mt-2 font-medium">
                    ¡Has superado tu presupuesto mensual!
                </p>
            )}
        </Card>
    );
};

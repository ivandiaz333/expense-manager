import { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { useExpense } from "../../context/ExpenseContext";
import { formatCurrency } from "../../utils/format";
import { Card } from "../ui/Card";

const COLORS = [
  "#EF4444", // Red
  "#F59E0B", // Amber
  "#10B981", // Emerald
  "#3B82F6", // Blue
  "#6366F1", // Indigo
  "#8B5CF6", // Violet
  "#EC4899", // Pink
  "#14B8A6", // Teal
  "#6B7280", // Gray
];

export const ExpensePieChart = () => {
  const { transactions, selectedMonth } = useExpense();

  const data = useMemo(() => {
    const now = new Date();
    const targetMonth = selectedMonth ? selectedMonth.month : now.getMonth();
    const targetYear = selectedMonth ? selectedMonth.year : now.getFullYear();

    const expenses = transactions.filter((t) => {
      const date = new Date(t.date);
      return (
        t.type === "expense" &&
        date.getMonth() === targetMonth &&
        date.getFullYear() === targetYear
      );
    });

    const categoryTotals = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, selectedMonth]);

  if (data.length === 0) {
    return (
      <Card className="h-[400px] flex items-center justify-center text-gray-400">
        No hay gastos este mes para mostrar.
      </Card>
    );
  }

  return (
    <Card className="h-[400px] flex flex-col">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        Distribución de Gastos
        {selectedMonth ? (
          <span className="text-sm font-normal text-gray-600 ml-2">
            ({new Date(selectedMonth.year, selectedMonth.month).toLocaleDateString("es-ES", { month: "long", year: "numeric" })})
          </span>
        ) : (
          <span className="text-sm font-normal text-gray-600 ml-2">(Mes actual)</span>
        )}
      </h3>
      <div
        className="flex-1 w-full overflow-hidden"
        style={{ display: "block", minHeight: "0", height: "100%" }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart style={{ outline: "none" }}>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{
                borderRadius: "8px",
                border: "none",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              }}
            />
            <Legend
              layout="vertical"
              verticalAlign="middle"
              align="right"
              wrapperStyle={{ fontSize: "12px" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

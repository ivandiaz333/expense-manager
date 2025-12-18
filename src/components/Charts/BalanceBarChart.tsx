import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useExpense } from "../../context/ExpenseContext";
import { formatCurrency } from "../../utils/format";
import { Card } from "../ui/Card";

export const BalanceBarChart = () => {
  const { transactions, selectedMonth, setSelectedMonth } = useExpense();

  const data = useMemo(() => {
    const last6Months = new Array(6)
      .fill(0)
      .map((_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return {
          month: d.getMonth(),
          year: d.getFullYear(),
          label: d.toLocaleDateString("es-ES", { month: "short" }),
          income: 0,
          expense: 0,
        };
      })
      .reverse();

    transactions.forEach((t) => {
      const date = new Date(t.date);
      const monthData = last6Months.find(
        (d) => d.month === date.getMonth() && d.year === date.getFullYear()
      );

      if (monthData) {
        if (t.type === "income") {
          monthData.income += t.amount;
        } else {
          monthData.expense += t.amount;
        }
      }
    });

    return last6Months;
  }, [transactions]);

  const handleBarClick = (data: any) => {
    if (data && data.activePayload && data.activePayload[0]) {
      const clickedData = data.activePayload[0].payload;
      // Toggle: if clicking the same month, deselect it
      if (
        selectedMonth &&
        selectedMonth.month === clickedData.month &&
        selectedMonth.year === clickedData.year
      ) {
        setSelectedMonth(null);
      } else {
        setSelectedMonth({ month: clickedData.month, year: clickedData.year });
      }
    }
  };

  return (
    <Card className="h-[400px] flex flex-col">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-800">
          Ingresos vs Gastos (Últimos 6 meses)
          {selectedMonth && (
            <span className="text-sm font-normal text-blue-600 ml-2">
              • {new Date(selectedMonth.year, selectedMonth.month).toLocaleDateString("es-ES", { month: "long", year: "numeric" })} seleccionado
            </span>
          )}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Haz clic en una barra para ver los gastos de ese mes
        </p>
      </div>
      <div
        className="flex-1 w-full overflow-hidden"
        style={{ display: "block", minHeight: "0", height: "100%" }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5,
            }}
            style={{ outline: "none" }}
            onClick={handleBarClick}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E5E7EB"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 12 }}
              tickFormatter={(value) => `€${value}`}
            />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              cursor={{ fill: "#F3F4F6" }}
              contentStyle={{
                borderRadius: "8px",
                border: "none",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />
            <Bar
              dataKey="income"
              name="Ingresos"
              fill="#10B981"
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
              cursor="pointer"
            />
            <Bar
              dataKey="expense"
              name="Gastos"
              fill="#EF4444"
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
              cursor="pointer"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

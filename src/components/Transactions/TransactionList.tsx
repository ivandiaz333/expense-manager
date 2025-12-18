import { useState, useMemo } from "react";
import { Trash2, Edit } from "lucide-react";
import { useExpense } from "../../context/ExpenseContext";
import { formatCurrency, formatDate } from "../../utils/format";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../types";
import type { Transaction } from "../../types";
import { Card } from "../ui/Card";

type Period = "today" | "week" | "month" | "year" | "custom";

interface TransactionListProps {
  onEdit?: (transaction: Transaction) => void;
}

export const TransactionList = ({ onEdit }: TransactionListProps) => {
  const { transactions, deleteTransaction } = useExpense();
  const [period, setPeriod] = useState<Period>("month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [filterType, setFilterType] = useState<"all" | "expense" | "income">(
    "all"
  );
  const [filterCategory, setFilterCategory] = useState("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        // Filter by Type
        if (filterType !== "all" && t.type !== filterType) return false;

        // Filter by Category
        if (filterCategory !== "all" && t.category !== filterCategory)
          return false;

        // Filter by Date
        const date = new Date(t.date);
        const now = new Date();
        const today = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );

        switch (period) {
          case "today":
            return (
              date.getTime() >= today.getTime() &&
              date.getTime() < today.getTime() + 86400000
            );
          case "week": {
            const firstDay = new Date(
              today.setDate(today.getDate() - today.getDay())
            );
            return date >= firstDay;
          }
          case "month":
            return (
              date.getMonth() === now.getMonth() &&
              date.getFullYear() === now.getFullYear()
            );
          case "year":
            return date.getFullYear() === now.getFullYear();
          case "custom":
            if (customStart && customEnd) {
              const start = new Date(customStart);
              const end = new Date(customEnd);
              end.setHours(23, 59, 59, 999);
              return date >= start && date <= end;
            }
            return true;
          default:
            return true;
        }
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [
    transactions,
    period,
    customStart,
    customEnd,
    filterType,
    filterCategory,
  ]);

  const handleDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      deleteTransaction(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmId(null);
  };
  return (
    <Card className="h-full">
      <div className="flex flex-col space-y-4 mb-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-800">
            Transacciones Recientes
          </h3>
          <div className="text-sm text-gray-500">
            {filteredTransactions.length} registros
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as Period)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="today">Hoy</option>
            <option value="week">Esta Semana</option>
            <option value="month">Este Mes</option>
            <option value="year">Este Año</option>
            <option value="custom">Personalizado</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos los tipos</option>
            <option value="expense">Gastos</option>
            <option value="income">Ingresos</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todas las categorías</option>
            <optgroup label="Gastos">
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </optgroup>
            <optgroup label="Ingresos">
              {INCOME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {period === "custom" && (
          <div className="flex space-x-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <span className="self-center">-</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
        )}
      </div>

      <div className="space-y-3 overflow-y-auto max-h-[500px] pr-2">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No hay transacciones para mostrar.
          </div>
        ) : (
          filteredTransactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100 relative"
              data-transaction-id={t.id}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === "expense"
                    ? "bg-red-100 text-red-600"
                    : "bg-green-100 text-green-600"
                    }`}
                >
                  {t.type === "expense" ? <ArrowDownIcon /> : <ArrowUpIcon />}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {t.description || t.category}
                  </p>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>{t.category}</span>
                    <span>•</span>
                    <span>{formatDate(t.date)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span
                  className={`font-bold ${t.type === "expense" ? "text-red-600" : "text-green-600"
                    }`}
                >
                  {t.type === "expense" ? "-" : "+"}
                  {formatCurrency(t.amount)}
                </span>
                {onEdit && (
                  <button
                    onClick={() => onEdit(t)}
                    className="p-2 text-gray-400 hover:text-blue-500 transition-colors rounded-full hover:bg-blue-50"
                    title="Editar"
                  >
                    <Edit size={18} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(t.id)}
                  data-delete-id={t.id}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50"
                  title="Eliminar"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Confirmation Popover */}
      {deleteConfirmId && (
        <>
          {/* Backdrop semi-transparente */}
          <div
            onClick={cancelDelete}
            className="fixed inset-0 z-40"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.1)" }}
          />
          {/* Popover */}
          <div
            className="fixed z-50 bg-white rounded-lg shadow-xl border border-gray-200 animate-in fade-in slide-in-from-bottom-2 duration-200"
            style={{
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "auto",
              minWidth: "280px",
              padding: "16px",
            }}
          >
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 text-base">
                  ¿Eliminar transacción?
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Esta acción no se puede deshacer.
                </p>
              </div>
              <div className="flex space-x-3 justify-end gap-3">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
};

const ArrowDownIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <polyline points="19 12 12 19 5 12"></polyline>
  </svg>
);

const ArrowUpIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="19" x2="12" y2="5"></line>
    <polyline points="5 12 12 5 19 12"></polyline>
  </svg>
);

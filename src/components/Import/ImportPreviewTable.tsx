import { Trash2, Check, X } from "lucide-react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../types";
import type { Transaction } from "../../types";

interface ImportPreviewTableProps {
    transactions: Omit<Transaction, "id">[];
    onTransactionChange: (index: number, field: keyof Transaction, value: any) => void;
    onRemoveTransaction: (index: number) => void;
    onConfirm: () => void;
    onCancel: () => void;
}

export const ImportPreviewTable = ({
    transactions,
    onTransactionChange,
    onRemoveTransaction,
    onConfirm,
    onCancel,
}: ImportPreviewTableProps) => {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "EUR",
        }).format(amount);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">
                    Revisar Transacciones ({transactions.length})
                </h3>
                <div className="text-sm text-gray-500">
                    Revisa y corrige las categorías antes de importar.
                </div>
            </div>

            <div className="overflow-x-auto border rounded-lg max-h-[500px]">
                <table className="min-w-full divide-y divide-gray-200 relative">
                    <thead className="bg-gray-50 sticky top-0 z-10">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Fecha
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Descripción
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Monto
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Tipo
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Categoría
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Acciones
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {transactions.map((transaction, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                    {transaction.date}
                                </td>
                                <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">
                                    {transaction.description}
                                </td>
                                <td
                                    className={`px-4 py-2 whitespace-nowrap text-sm font-medium ${transaction.type === "expense"
                                        ? "text-red-600"
                                        : "text-green-600"
                                        }`}
                                >
                                    {formatCurrency(transaction.amount)}
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <select
                                        value={transaction.type}
                                        onChange={(e) =>
                                            onTransactionChange(index, "type", e.target.value)
                                        }
                                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-xs"
                                    >
                                        <option value="expense">Gasto</option>
                                        <option value="income">Ingreso</option>
                                    </select>
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <select
                                        value={transaction.category}
                                        onChange={(e) =>
                                            onTransactionChange(index, "category", e.target.value)
                                        }
                                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-xs"
                                    >
                                        {(transaction.type === "expense"
                                            ? EXPENSE_CATEGORIES
                                            : INCOME_CATEGORIES
                                        ).map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => onRemoveTransaction(index)}
                                        className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                                        title="Eliminar fila"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                    onClick={onCancel}
                    className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    <X size={16} />
                    <span>Cancelar</span>
                </button>
                <button
                    onClick={onConfirm}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-green-700"
                >
                    <Check size={16} />
                    <span>Confirmar e Importar</span>
                </button>
            </div>
        </div>
    );
};

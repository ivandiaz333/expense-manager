import { useState } from "react";
import { Download, Wallet } from "lucide-react";
import { ExpenseProvider, useExpense } from "./context/ExpenseContext";
import { SummaryCards } from "./components/Dashboard/SummaryCards";
import { BudgetProgress } from "./components/Dashboard/BudgetProgress";
import { TransactionForm } from "./components/Transactions/TransactionForm";
import { TransactionList } from "./components/Transactions/TransactionList";
import { ExpensePieChart } from "./components/Charts/ExpensePieChart";
import { BalanceBarChart } from "./components/Charts/BalanceBarChart";
// import { ImportCSV } from "./components/Import/ImportCSV";
import { Card } from "./components/ui/Card";
import type { Transaction } from "./types";

const DashboardContent = () => {
  const { transactions } = useExpense();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<
    Transaction | undefined
  >(undefined);

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setEditingTransaction(undefined);
    setShowForm(false);
  };

  const handleExport = () => {
    const headers = ["Fecha", "Tipo", "Categoría", "Descripción", "Monto"];
    const csvContent = [
      headers.join(","),
      ...transactions.map((t) =>
        [t.date, t.type, t.category, `"${t.description}"`, t.amount].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `transacciones_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-12">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Wallet size={24} />
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              Gestor de Gastos
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleExport}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>
            <button
              onClick={() => setShowForm(!showForm)}
              className="sm:hidden px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {showForm ? "Ver Dashboard" : "Añadir Gasto"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile Toggle View */}
        <div className="block sm:hidden mb-6">
          {showForm ? (
            <Card>
              <h2 className="text-lg font-bold mb-4">
                {editingTransaction
                  ? "Editar Transacción"
                  : "Nueva Transacción"}
              </h2>
              <TransactionForm
                onClose={handleCloseForm}
                editingTransaction={editingTransaction}
              />
            </Card>
          ) : (
            <div className="space-y-6">
              <SummaryCards />
              <BudgetProgress />
              <TransactionList onEdit={handleEdit} />
            </div>
          )}
        </div>

        {/* Desktop Grid Layout */}
        <div className="hidden sm:grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Stats & Form */}
          <div className="lg:col-span-2 space-y-8">
            <SummaryCards />

            {/* <ImportCSV /> */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <ExpensePieChart />
              <BalanceBarChart />
            </div>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Historial de Transacciones
              </h2>
              <TransactionList onEdit={handleEdit} />
            </div>
          </div>

          {/* Right Column: Budget & Add Transaction */}
          <div className="space-y-8">
            <BudgetProgress />

            <Card className="sticky top-24">
              <h2 className="text-lg font-bold mb-4">
                {editingTransaction
                  ? "Editar Transacción"
                  : "Añadir Transacción"}
              </h2>
              <TransactionForm
                editingTransaction={editingTransaction}
                onClose={() => setEditingTransaction(undefined)}
              />
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <ExpenseProvider>
      <DashboardContent />
    </ExpenseProvider>
  );
}

export default App;

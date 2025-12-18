import { useRef, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { useExpense } from "../../context/ExpenseContext";
import { Card } from "../ui/Card";
import { type Category, type TransactionType } from "../../types";
import type { Transaction } from "../../types";
import * as XLSX from "xlsx";
import { ColumnMapper } from "./ColumnMapper";
import { ImportPreviewTable } from "./ImportPreviewTable";

type ImportStep = "upload" | "map" | "preview";

export const ImportCSV = () => {
  const { addTransaction } = useExpense();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Wizard State
  const [step, setStep] = useState<ImportStep>("upload");

  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawData, setRawData] = useState<string[][]>([]);

  // Mapping State
  const [mapping, setMapping] = useState({
    date: "",
    description: "",
    amount: "",
  });

  // Preview State
  const [parsedTransactions, setParsedTransactions] = useState<Omit<Transaction, "id">[]>([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const resetWizard = () => {
    setStep("upload");

    setRawHeaders([]);
    setRawData([]);
    setMapping({ date: "", description: "", amount: "" });
    setParsedTransactions([]);
    setMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);

    setMessage(null);

    try {
      let rows: string[][] = [];

      if (file.name.endsWith(".csv")) {
        const content = await file.text();
        const firstLine = content.split("\n")[0];
        let separator = ",";
        if (firstLine.includes(";")) separator = ";";
        else if (firstLine.includes("\t")) separator = "\t";

        rows = content
          .trim()
          .split("\n")
          .map((line) => line.split(separator).map((cell) => cell.trim().replace(/^"|"$/g, "")));
      } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" }) as string[][];
      } else {
        throw new Error("Formato no soportado");
      }

      if (rows.length > 0) {
        setRawHeaders(rows[0]);
        setRawData(rows.slice(1)); // Remove header row from data
        setStep("map");
      }
    } catch (error) {
      console.error(error);
      setMessage({
        type: "error",
        text: "Error al leer el archivo. Asegúrate de que sea válido.",
      });
    } finally {
      setLoading(false);
    }
  };

  const parseDate = (dateStr: string): string => {
    // Try YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;

    // Try DD/MM/YYYY or DD-MM-YYYY
    const match = dateStr.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
    if (match) {
      const [, day, month, year] = match;
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    // Fallback: return as is (might be invalid)
    return dateStr;
  };

  const parseAmount = (amountStr: string): number => {
    // Remove currency symbols and spaces
    let clean = amountStr.replace(/[€$£\s]/g, "");

    // Handle different decimal separators
    // If contains comma and dot, assume the last one is decimal separator
    if (clean.includes(",") && clean.includes(".")) {
      if (clean.lastIndexOf(",") > clean.lastIndexOf(".")) {
        // 1.234,56 -> 1234.56
        clean = clean.replace(/\./g, "").replace(",", ".");
      } else {
        // 1,234.56 -> 1234.56
        clean = clean.replace(/,/g, "");
      }
    } else if (clean.includes(",")) {
      // Assume comma is decimal if no dots present (common in ES)
      clean = clean.replace(",", ".");
    }

    return parseFloat(clean);
  };

  const categorize = (description: string, amount: number): { category: Category, type: TransactionType } => {
    const lowerDesc = description.toLowerCase();
    const isExpense = amount < 0;
    const type: TransactionType = isExpense ? "expense" : "income";

    // Simple keyword matching
    let category: Category = "Otros";

    if (type === "income") {
      if (lowerDesc.includes("nomina") || lowerDesc.includes("salario")) category = "Salario";
      else if (lowerDesc.includes("bizum") || lowerDesc.includes("transferencia")) category = "Regalo";
      else category = "Otros";
    } else {
      if (lowerDesc.includes("mercadona") || lowerDesc.includes("lidl") || lowerDesc.includes("carrefour")) category = "Alimentación";
      else if (lowerDesc.includes("gasolinera") || lowerDesc.includes("repsol") || lowerDesc.includes("uber")) category = "Transporte";
      else if (lowerDesc.includes("luz") || lowerDesc.includes("agua") || lowerDesc.includes("internet")) category = "Servicios";
      else if (lowerDesc.includes("netflix") || lowerDesc.includes("spotify") || lowerDesc.includes("cine")) category = "Entretenimiento";
      else if (lowerDesc.includes("farmacia")) category = "Salud";
      else if (lowerDesc.includes("zara") || lowerDesc.includes("mango")) category = "Ropa";
      else if (lowerDesc.includes("alquiler") || lowerDesc.includes("hipoteca")) category = "Vivienda";
    }

    return { category, type };
  };

  const handleMappingConfirm = () => {
    const dateIdx = parseInt(mapping.date);
    const descIdx = parseInt(mapping.description);
    const amountIdx = parseInt(mapping.amount);

    const transactions: Omit<Transaction, "id">[] = [];

    rawData.forEach((row) => {
      if (!row[dateIdx] || !row[amountIdx]) return;

      try {
        const date = parseDate(row[dateIdx]);
        const description = row[descIdx] || "Sin descripción";
        const rawAmount = parseAmount(row[amountIdx]);

        if (isNaN(rawAmount)) return;

        const { category, type } = categorize(description, rawAmount);

        transactions.push({
          date,
          description,
          amount: Math.abs(rawAmount),
          category,
          type,
        });
      } catch (e) {
        console.warn("Skipping row", row, e);
      }
    });

    setParsedTransactions(transactions);
    setStep("preview");
  };

  const handleImportConfirm = () => {
    parsedTransactions.forEach(t => addTransaction(t));
    setMessage({
      type: "success",
      text: `✓ Se han importado ${parsedTransactions.length} transacciones correctamente.`
    });
    setTimeout(() => {
      resetWizard();
    }, 2000);
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 transition-all duration-300">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Importar Transacciones
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {step === "upload" && "Carga tu archivo CSV o Excel"}
              {step === "map" && "Selecciona las columnas correspondientes"}
              {step === "preview" && "Revisa los datos antes de importar"}
            </p>
          </div>
          {step !== "upload" && (
            <button
              onClick={resetWizard}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Empezar de nuevo
            </button>
          )}
        </div>

        {message && (
          <div
            className={`p-3 rounded-lg text-sm ${message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
              }`}
          >
            {message.text}
          </div>
        )}

        {step === "upload" && (
          <div className="space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors group"
            >
              <div className="bg-white p-3 rounded-full w-16 h-16 mx-auto mb-4 shadow-sm group-hover:scale-110 transition-transform flex items-center justify-center">
                {loading ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                ) : (
                  <FileSpreadsheet className="w-8 h-8 text-blue-500" />
                )}
              </div>
              <p className="text-base font-medium text-gray-700">
                {loading ? "Procesando archivo..." : "Haz clic para seleccionar archivo"}
              </p>
              <p className="text-sm text-gray-500 mt-1">Soporta CSV, XLS, XLSX</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xls,.xlsx"
              onChange={handleFileUpload}
              disabled={loading}
              className="hidden"
            />
          </div>
        )}

        {step === "map" && (
          <ColumnMapper
            headers={rawHeaders}
            previewData={rawData}
            mapping={mapping}
            onMappingChange={(field, value) => setMapping(prev => ({ ...prev, [field]: value }))}
            onConfirm={handleMappingConfirm}
            onCancel={resetWizard}
          />
        )}

        {step === "preview" && (
          <ImportPreviewTable
            transactions={parsedTransactions}
            onTransactionChange={(index: number, field: keyof Transaction, value: any) => {
              const newTransactions = [...parsedTransactions];
              newTransactions[index] = { ...newTransactions[index], [field]: value };
              setParsedTransactions(newTransactions);
            }}
            onRemoveTransaction={(index: number) => {
              setParsedTransactions(prev => prev.filter((_, i) => i !== index));
            }}
            onConfirm={handleImportConfirm}
            onCancel={resetWizard}
          />
        )}
      </div>
    </Card>
  );
};

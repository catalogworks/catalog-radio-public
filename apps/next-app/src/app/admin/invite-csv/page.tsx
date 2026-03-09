"use client";

// Components
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/Table";
import { Spinner } from "@/components/ui/Spinner";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Image from "next/image";

// Hooks
import { useState } from "react";

// Utils
import { generateCreatorAccounts } from "@/actions/admin";
import { toast } from "sonner";

// Types
type CsvData = {
  email: string;
  name: string;
};

type CreatorAccountResult = {
  email: string;
  name: string;
  handle: string;
  ethAddress: string;
};

type FailedUserResult = {
  email: string;
  name: string;
  error: string;
};

type SuccessCsvRow = {
  Name: string;
  Email: string;
  Handle: string;
  "ETH Address": string;
};

type FailedCsvRow = {
  Name: string;
  Email: string;
  Error: string;
};

interface GenerateAccountsSuccessResponse {
  success: true;
  data: {
    total: number;
    successful: number;
    failed: number;
    successfulUsers: CreatorAccountResult[];
    failedUsers: FailedUserResult[];
  };
}

interface GenerateAccountsFailureResponse {
  success: false;
  error: string;
  data?: {
    invalidEntries?: { email: string; name: string }[];
  };
}

type GenerateAccountsResponse =
  | GenerateAccountsSuccessResponse
  | GenerateAccountsFailureResponse;

const downloadCSV = <T extends Record<string, string>>(
  data: T[],
  filename: string,
) => {
  const csvContent = [
    Object.keys(data[0]).join(","),
    ...data.map((row) => Object.values(row).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const InviteCsvPage = () => {
  const [csvData, setCsvData] = useState<CsvData[]>([]);
  const [isLoadingCsv, setIsLoadingCsv] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GenerateAccountsResponse | null>(null);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setResult(null);
    setCsvData([]);

    setIsLoadingCsv(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split("\n");
        const headers = lines[0]
          .toLowerCase()
          .split(",")
          .map((h) => h.trim());

        // Validate headers
        if (!headers.includes("name") || !headers.includes("email")) {
          toast.error("CSV must contain 'Name' and 'Email' columns");
          setIsLoadingCsv(false);
          return;
        }

        const nameIndex = headers.indexOf("name");
        const emailIndex = headers.indexOf("email");

        const data: CsvData[] = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",");
          if (values.length === headers.length) {
            data.push({
              name: values[nameIndex].trim(),
              email: values[emailIndex].trim(),
            });
          }
        }

        setCsvData(data);
        toast.success(`Successfully imported ${data.length} creators`);
      } catch (error) {
        toast.error("Error parsing CSV file");
        console.error(error);
      } finally {
        setIsLoadingCsv(false);
      }
    };

    reader.onerror = () => {
      toast.error("Error reading file");
      setIsLoadingCsv(false);
    };

    reader.readAsText(file);
  };

  const generateAccounts = async () => {
    setIsGenerating(true);
    try {
      const response = (await generateCreatorAccounts(
        csvData,
      )) as GenerateAccountsResponse;
      setResult(response);

      if (response.success) {
        const { total, successful, failed } = response.data;
        toast.success(
          `Successfully created ${successful} out of ${total} accounts. ${failed} failed.`,
        );
      } else {
        toast.error(response.error);
        if (response.data?.invalidEntries?.length) {
          toast.error("Some entries in the CSV are invalid");
        }
      }
    } catch (error) {
      toast.error("Failed to generate accounts");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const clearCsvData = () => {
    setCsvData([]);
    setResult(null);
  };

  const handleDownloadSuccess = () => {
    if (!result?.success || !result.data.successfulUsers.length) return;
    const csvData: SuccessCsvRow[] = result.data.successfulUsers.map(
      (user) => ({
        Name: user.name,
        Email: user.email,
        Handle: user.handle,
        "ETH Address": user.ethAddress,
      }),
    );
    downloadCSV(csvData, "successful-creators.csv");
  };

  const handleDownloadFailed = () => {
    if (!result?.success || !result.data.failedUsers.length) return;
    const csvData: FailedCsvRow[] = result.data.failedUsers.map((user) => ({
      Name: user.name,
      Email: user.email,
      Error: user.error,
    }));
    downloadCSV(csvData, "failed-creators.csv");
  };

  return (
    <div className="flex w-full max-w-4xl flex-col gap-6">
      <Card className="p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept=".csv"
                disabled={isLoadingCsv || isGenerating}
                onChange={handleFileUpload}
                className="hidden"
                id="csv-upload"
                aria-label="Upload CSV file"
              />
              <Button
                onClick={() => document.getElementById("csv-upload")?.click()}
                disabled={isLoadingCsv || isGenerating}
                variant="outline"
              >
                Upload CSV
              </Button>
              <Button
                onClick={clearCsvData}
                disabled={isLoadingCsv || !csvData.length || isGenerating}
                variant="icon"
                aria-label="Clear CSV data"
              >
                <Image
                  src="/assets/icons/misc/trash-red.svg"
                  alt="Trash"
                  width={16}
                  height={16}
                />
              </Button>
              {isLoadingCsv && (
                <div className="flex items-center gap-2">
                  <Text>Importing</Text>
                  <Spinner />
                </div>
              )}
            </div>
            <Button
              onClick={generateAccounts}
              disabled={!csvData.length || isLoadingCsv || isGenerating}
              variant="brand"
              widthMode="fit"
            >
              {isGenerating ? (
                <div className="flex items-center gap-2">
                  <span>Generating</span>
                  <Spinner />
                </div>
              ) : (
                "Generate accounts 🧙🪄"
              )}
            </Button>
          </div>

          {csvData.length > 0 && (
            <div className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-lg font-semibold">
                      Name
                    </TableHead>
                    <TableHead className="text-lg font-semibold">
                      Email
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvData.map((row) => (
                    <TableRow key={`${row.name}-${row.email}`}>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.email}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Display successful users */}
          {result?.success && result.data.successfulUsers.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <Text className="text-lg font-semibold text-success">
                  Successfully Created ({result.data.successfulUsers.length})
                </Text>
                <Button
                  onClick={handleDownloadSuccess}
                  variant="outline"
                  size="sm"
                  widthMode="fit"
                  className="h-8"
                >
                  Download CSV
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-lg font-semibold">
                      Name
                    </TableHead>
                    <TableHead className="text-lg font-semibold">
                      Email
                    </TableHead>
                    <TableHead className="text-lg font-semibold">
                      Handle
                    </TableHead>
                    <TableHead className="text-lg font-semibold">
                      ETH Address
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.data.successfulUsers.map((user) => (
                    <TableRow key={user.email}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.handle}</TableCell>
                      <TableCell className="font-mono">
                        {user.ethAddress}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Display failed users */}
          {result?.success && result.data.failedUsers.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <Text className="text-lg font-semibold text-red-500">
                  Failed to Create ({result.data.failedUsers.length})
                </Text>
                <Button
                  onClick={handleDownloadFailed}
                  variant="outline"
                  widthMode="fit"
                  size="sm"
                  className="h-8"
                >
                  Download CSV
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-lg font-semibold">
                      Name
                    </TableHead>
                    <TableHead className="text-lg font-semibold">
                      Email
                    </TableHead>
                    <TableHead className="text-lg font-semibold">
                      Error
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.data.failedUsers.map((user) => (
                    <TableRow key={user.email}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell className="text-red-500">
                        {user.error}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default InviteCsvPage;

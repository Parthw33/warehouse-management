"use client";

import React, { useEffect, useState } from "react";
import CapacityPieChart from "./CapacityPieChart";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface CapacityReportWidgetProps {
    translations: any;
}

interface CapacityReportData {
    totalCapacity: number;
    filledCapacity: number;
    availableCapacity: number;
    percentFilled: number;
    alert: "none" | "warning" | "full";
    breakdown?: Array<{ floor: string; chamber: string; filled: number }>;
}

export default function CapacityReportWidget({ translations }: CapacityReportWidgetProps) {
    const [data, setData] = useState<CapacityReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch("/api/warehouses/capacity-report");
                if (!res.ok) throw new Error("Failed to fetch");
                const json = await res.json();
                setData(json);
            } catch (err) {
                setError("Could not load capacity data");
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    if (loading) {
        return (
            <Card className="mb-2 animate-pulse">
                <CardHeader>
                    <CardTitle>{translations?.capacityReportTitle || "Capacity Report"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-28 bg-gray-100 rounded mb-2 w-full" />
                    <div className="h-4 w-1/3 bg-gray-100 rounded mb-1" />
                    <div className="h-4 w-1/4 bg-gray-100 rounded mb-1" />
                    <div className="h-4 w-1/5 bg-gray-100 rounded" />
                </CardContent>
            </Card>
        );
    }

    if (error || !data) {
            return (
        <Card className="mb-2">
            <CardHeader>
                <CardTitle>{translations?.capacityReportTitle || "Capacity Report"}</CardTitle>
            </CardHeader>
                <CardContent>
                    <div className="text-red-500">{error || "No data available"}</div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="mb-2">
            <CardHeader>
                <CardTitle>{translations?.capacityReportTitle || "Capacity Report"}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col md:flex-row md:items-center md:space-x-8">
                    <div className="w-full md:w-1/2">
                        <CapacityPieChart
                            filled={data?.filledCapacity}
                            available={data?.availableCapacity}
                            percentFilled={data?.percentFilled}
                            alert={data?.alert}
                        />
                    </div>
                    <div className="w-full md:w-1/2 mt-4 md:mt-0 flex flex-col space-y-2">
                        <div className="text-lg font-semibold">
                            {translations?.totalCapacity || "Total Capacity"}: {data?.totalCapacity}
                        </div>
                        <div className="text-blue-700 font-semibold">
                            {translations?.filledCapacity || "Filled"}: {data?.filledCapacity}
                        </div>
                        <div className="text-green-700 font-semibold">
                            {translations?.availableCapacity || "Available"}: {data?.availableCapacity}
                        </div>
                        <div className="text-sm text-gray-500">
                            {translations?.percentFilled || "Percent Filled"}: {data?.percentFilled}%
                        </div>
                        {data?.alert === "warning" && (
                            <div className="text-yellow-600 font-medium">
                                {translations?.capacityWarning || "Warning: Over 90% filled!"}
                            </div>
                        )}
                        {data?.alert === "full" && (
                            <div className="text-red-600 font-bold">
                                {translations?.capacityFull || "Warehouse Full!"}
                            </div>
                        )}
                    </div>
                </div>
                {/* Optional: Section breakdown */}
                {data?.breakdown && data?.breakdown.length > 0 && (
                    <div className="mt-4">
                        <div className="font-semibold mb-1">{translations?.breakdown || "Breakdown by Floor/Chamber"}</div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {data?.breakdown.map((b, idx) => (
                                <div key={idx} className="bg-gray-50 rounded p-2 text-xs">
                                    <span className="font-medium">{b?.floor}/{b?.chamber}:</span> {b?.filled}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

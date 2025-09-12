"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Stethoscope,
  Users,
  Heart,
  FileText,
  Database,
  BarChart3,
  Shield,
  Activity,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Calendar,
  MapPin,
  Zap,
} from "lucide-react";
import Nav from "@/components/Nav";
import AiSidebar from "@/components/AiSidebar";

interface StatsData {
  kpis: {
    totalPatients: number;
    totalConditions: number;
    totalBundles: number;
    totalResources: number;
  };
  dualCoding: {
    totalResources: number;
    dualCodedResources: number;
    dualCodingPercentage: number;
  };
  topConditions: Array<{
    name: string;
    count: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    count: number;
  }>;
  bundleStats: Array<{
    status: string;
    count: number;
  }>;
  genderStats: Array<{
    gender: string;
    count: number;
  }>;
  resourceTypeStats: Array<{
    resource_type: string;
    count: number;
    dual_coded: number;
  }>;
}

export default function StatisticsPage() {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/stats/summary`);
        if (response.ok) {
          const statsData = await response.json();
          setData(statsData);
        } else {
          console.error("Failed to fetch statistics");
        }
      } catch (error) {
        console.error("Error fetching statistics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="bg-[#F9FAFB] dark:bg-background min-h-screen">
        {/* Fixed Nav */}
        <div
          className={`fixed top-0 left-0 z-10 bg-white border-b transition-all duration-300 ease-in-out dark:bg-card dark:border-border ${
            sidebarOpen ? "md:pr-[350px]" : ""
          } w-full`}
        >
          <Nav toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        </div>

        {/* Main content area */}
        <div className="flex pt-[64px]">
          <div
            className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
              sidebarOpen ? "md:mr-[350px]" : "mr-0"
            }`}
          >
            <main className="flex-1 p-4 md:p-8 overflow-y-auto">
              <div className="max-w-screen-xl mx-auto">
                <div className="flex items-center justify-center min-h-[60vh]">
                  <div className="text-center">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                      <div className="w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin absolute top-0 left-1/2 transform -translate-x-1/2"></div>
                    </div>
                    <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Loading Statistics...</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Fetching medical data and analytics</p>
                  </div>
                </div>
              </div>
            </main>
          </div>

          {/* Fixed sidebar on the right */}
          <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-[#F9FAFB] dark:bg-background min-h-screen">
        {/* Fixed Nav */}
        <div
          className={`fixed top-0 left-0 z-10 bg-white border-b transition-all duration-300 ease-in-out dark:bg-card dark:border-border ${
            sidebarOpen ? "md:pr-[350px]" : ""
          } w-full`}
        >
          <Nav toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        </div>

        {/* Main content area */}
        <div className="flex pt-[64px]">
          <div
            className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
              sidebarOpen ? "md:mr-[350px]" : "mr-0"
            }`}
          >
            <main className="flex-1 p-4 md:p-8 overflow-y-auto">
              <div className="max-w-screen-xl mx-auto">
                <div className="flex items-center justify-center min-h-[60vh]">
                  <div className="text-center">
                    <Database className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">No Data Available</h2>
                  </div>
                </div>
              </div>
            </main>
          </div>

          {/* Fixed sidebar on the right */}
          <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F9FAFB] dark:bg-background min-h-screen">
      {/* Fixed Nav */}
      <div
        className={`fixed top-0 left-0 z-10 bg-white border-b transition-all duration-300 ease-in-out dark:bg-card dark:border-border ${
          sidebarOpen ? "md:pr-[350px]" : ""
        } w-full`}
      >
        <Nav toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      </div>

      {/* Main content area */}
      <div className="flex pt-[64px]">
        <div
          className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
            sidebarOpen ? "md:mr-[350px]" : "mr-0"
          }`}
        >
          <main className="flex-1 p-4 md:p-8 overflow-y-auto">
            <div className="max-w-screen-xl mx-auto space-y-8">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center mb-4">
                  <Stethoscope className="h-12 w-12 text-[#009362] mr-4" />
                  <h1 className="text-4xl font-bold text-gray-800 dark:text-white">Medical Statistics Dashboard</h1>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Comprehensive healthcare analytics and dual coding insights
                </p>
              </div>

              {/* Key Performance Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Patients</p>
                        <p className="text-3xl font-bold text-blue-800 dark:text-blue-200">
                          {data.kpis?.totalPatients?.toLocaleString() || 0}
                        </p>
                      </div>
                      <Users className="h-8 w-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Conditions</p>
                        <p className="text-3xl font-bold text-green-800 dark:text-green-200">
                          {data.kpis?.totalConditions?.toLocaleString() || 0}
                        </p>
                      </div>
                      <Heart className="h-8 w-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-purple-600 dark:text-purple-400">FHIR Bundles</p>
                        <p className="text-3xl font-bold text-purple-800 dark:text-purple-200">
                          {data.kpis?.totalBundles?.toLocaleString() || 0}
                        </p>
                      </div>
                      <FileText className="h-8 w-8 text-purple-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Total Resources</p>
                        <p className="text-3xl font-bold text-orange-800 dark:text-orange-200">
                          {data.kpis?.totalResources?.toLocaleString() || 0}
                        </p>
                      </div>
                      <Database className="h-8 w-8 text-orange-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>


              {/* Main Content Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Top 5 Medical Conditions */}
                <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-700">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-red-800 dark:text-red-200 flex items-center">
                      <BarChart3 className="h-6 w-6 mr-2" />
                      Top 5 Medical Conditions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      {(data.topConditions || []).map((condition, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mr-3">
                              <span className="text-red-600 dark:text-red-400 font-bold text-sm">{index + 1}</span>
                            </div>
                            <span className="font-medium text-gray-800 dark:text-gray-200">{condition.name}</span>
                          </div>
                          <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                            {condition.count} cases
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Resource Type Distribution */}
                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-700">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-purple-800 dark:text-purple-200 flex items-center">
                      <Database className="h-6 w-6 mr-2" />
                      Resource Type Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {(data.resourceTypeStats || []).length > 0 ? (
                      <div className="space-y-3">
                        {(data.resourceTypeStats || []).map((stat, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                              <Database className="h-5 w-5 text-purple-500 mr-2" />
                              <span className="font-medium text-gray-800 dark:text-gray-200">{stat.resource_type}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                                {stat.count} total
                              </Badge>
                              {stat.dual_coded > 0 && (
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                  {stat.dual_coded} dual-coded
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">No resource type data available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Secondary Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Trends */}
                <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-green-800 dark:text-green-200 flex items-center">
                      <TrendingUp className="h-6 w-6 mr-2" />
                      Monthly Trends
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {(data.monthlyTrends || []).length > 0 ? (
                      <div className="space-y-3">
                        {(data.monthlyTrends || []).slice(0, 6).map((trend, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                              <Calendar className="h-5 w-5 text-green-500 mr-2" />
                              <span className="font-medium text-gray-800 dark:text-gray-200">
                                {new Date(trend.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                              </span>
                            </div>
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                              {trend.count} conditions
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">No trend data available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Bundle Status & Gender Distribution */}
                <div className="space-y-6">
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
                    <CardHeader>
                      <CardTitle className="text-xl font-bold text-blue-800 dark:text-blue-200 flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        Bundle Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        {(data.bundleStats || []).map((stat, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                              {stat.status === 'success' ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
                              ) : (
                                <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                              )}
                              <span className="font-medium text-gray-800 dark:text-gray-200 capitalize">{stat.status}</span>
                            </div>
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                              {stat.count} bundles
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-800/20 border-pink-200 dark:border-pink-700">
                    <CardHeader>
                      <CardTitle className="text-xl font-bold text-pink-800 dark:text-pink-200 flex items-center">
                        <Users className="h-5 w-5 mr-2" />
                        Gender Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        {(data.genderStats || []).map((stat, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                              <Users className="h-5 w-5 text-pink-500 mr-2" />
                              <span className="font-medium text-gray-800 dark:text-gray-200 capitalize">{stat.gender}</span>
                            </div>
                            <Badge className="bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200">
                              {stat.count} patients
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

            </div>
          </main>
        </div>

        {/* Fixed sidebar on the right */}
        <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      </div>
    </div>
  );
}
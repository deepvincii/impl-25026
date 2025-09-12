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
  Target,
  Brain,
  Clock,
  Star,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from "lucide-react";
import Nav from "@/components/Nav";
import AiSidebar from "@/components/AiSidebar";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  ComposedChart,
} from "recharts";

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
  // NEW: Enhanced data for visualizations
  dailyActivity: Array<{
    date: string;
    bundles_created: number;
    resources_created: number;
    dual_coded_created: number;
  }>;
  ageDistribution: Array<{
    age_group: string;
    count: number;
    avg_age: number;
  }>;
  bundleEfficiency: {
    avg_resources_per_bundle: number;
    avg_dual_coded_per_bundle: number;
    max_resources_in_bundle: number;
    min_resources_in_bundle: number;
    successful_bundles: number;
    failed_bundles: number;
    success_rate: number;
  };
  peakHours: Array<{
    hour: number;
    activity_count: number;
  }>;
  resourceComplexity: Array<{
    resource_type: string;
    total_count: number;
    dual_coded_count: number;
    dual_coding_rate: number;
    avg_codings_per_resource: number;
  }>;
  translationMetrics: {
    patients_with_translations: number;
    total_translations: number;
    successful_translations: number;
    translation_success_rate: number;
  };
  insights: {
    dataQuality: {
      dualCodingRate: number;
      translationSuccessRate: number;
      bundleSuccessRate: number;
      avgResourcesPerBundle: number;
    };
    systemEfficiency: {
      patientsPerDay: number;
      conditionsPerPatient: number;
      resourcesPerBundle: number;
      dualCodingEfficiency: number;
    };
    growthMetrics: {
      totalDataPoints: number;
      dataDensity: number;
      systemMaturity: number;
    };
  };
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

              {/* Enhanced Key Performance Indicators with Wow Factor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Patients</p>
                        <p className="text-3xl font-bold text-blue-800 dark:text-blue-200">
                          {data.kpis?.totalPatients?.toLocaleString() || 0}
                        </p>
                        <div className="flex items-center mt-2">
                          <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                          <span className="text-sm text-green-600 dark:text-green-400">
                            {data.insights?.systemEfficiency?.patientsPerDay || 0} patients/day
                          </span>
                        </div>
                      </div>
                      <Users className="h-8 w-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Conditions</p>
                        <p className="text-3xl font-bold text-green-800 dark:text-green-200">
                          {data.kpis?.totalConditions?.toLocaleString() || 0}
                        </p>
                        <div className="flex items-center mt-2">
                          <Target className="h-4 w-4 text-green-500 mr-1" />
                          <span className="text-sm text-green-600 dark:text-green-400">
                            {data.insights?.systemEfficiency?.conditionsPerPatient || 0} per patient
                          </span>
                        </div>
                      </div>
                      <Heart className="h-8 w-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-700 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-purple-600 dark:text-purple-400">FHIR Bundles</p>
                        <p className="text-3xl font-bold text-purple-800 dark:text-purple-200">
                          {data.kpis?.totalBundles?.toLocaleString() || 0}
                        </p>
                        <div className="flex items-center mt-2">
                          <Zap className="h-4 w-4 text-purple-500 mr-1" />
                          <span className="text-sm text-purple-600 dark:text-purple-400">
                            {data.bundleEfficiency?.success_rate || 0}% success rate
                          </span>
                        </div>
                      </div>
                      <FileText className="h-8 w-8 text-purple-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-700 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Total Resources</p>
                        <p className="text-3xl font-bold text-orange-800 dark:text-orange-200">
                          {data.kpis?.totalResources?.toLocaleString() || 0}
                        </p>
                        <div className="flex items-center mt-2">
                          <Database className="h-4 w-4 text-orange-500 mr-1" />
                          <span className="text-sm text-orange-600 dark:text-orange-400">
                            {data.insights?.systemEfficiency?.resourcesPerBundle || 0} per bundle
                          </span>
                        </div>
                      </div>
                      <Database className="h-8 w-8 text-orange-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>


              {/* Top Conditions and Resource Distribution */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Top 5 Medical Conditions with Chart */}
                <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-700">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-red-800 dark:text-red-200 flex items-center">
                      <BarChart3 className="h-6 w-6 mr-2" />
                      Top 5 Medical Conditions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="h-64 mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.topConditions || []}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis 
                            dataKey="name" 
                            tick={{ fontSize: 10 }}
                            angle={-45}
                            textAnchor="end"
                            height={80}
                          />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2">
                      {(data.topConditions || []).map((condition, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <div className="w-6 h-6 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mr-3">
                              <span className="text-red-600 dark:text-red-400 font-bold text-xs">{index + 1}</span>
                            </div>
                            <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">{condition.name}</span>
                          </div>
                          <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs">
                            {condition.count}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Resource Type Distribution with Chart */}
                <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 border-indigo-200 dark:border-indigo-700">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 flex items-center">
                      <Database className="h-6 w-6 mr-2" />
                      Resource Type Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="h-64 mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.resourceTypeStats || []}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ resource_type, count, percent }) => `${resource_type}: ${count}`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="count"
                          >
                            {(data.resourceTypeStats || []).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={[
                                '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'
                              ][index % 6]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2">
                      {(data.resourceTypeStats || []).map((stat, index) => (
                        <div key={index} className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <Database className="h-4 w-4 text-indigo-500 mr-2" />
                            <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">{stat.resource_type}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Badge variant="outline" className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 text-xs">
                              {stat.count}
                            </Badge>
                            {stat.dual_coded > 0 && (
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs">
                                {stat.dual_coded}
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Final Insights and Performance Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Trends with Chart */}
                <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-green-800 dark:text-green-200 flex items-center">
                      <TrendingUp className="h-6 w-6 mr-2" />
                      Monthly Trends (6 Months)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="h-64 mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data.monthlyTrends || []}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis 
                            dataKey="month" 
                            tick={{ fontSize: 12 }}
                            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short' })}
                          />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                            labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { 
                              month: 'long', 
                              year: 'numeric' 
                            })}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="count" 
                            stroke="#10b981" 
                            strokeWidth={3}
                            dot={{ fill: '#10b981', strokeWidth: 2, r: 5 }}
                            name="Conditions"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2">
                      {(data.monthlyTrends || []).slice(0, 6).map((trend, index) => (
                        <div key={index} className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 text-green-500 mr-2" />
                            <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">
                              {new Date(trend.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs">
                            {trend.count} conditions
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Bundle Status & Gender Distribution */}
                <div className="space-y-6">
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
                    <CardHeader>
                      <CardTitle className="text-xl font-bold text-blue-800 dark:text-blue-200 flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        Bundle Status Overview
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="h-48 mb-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={data.bundleStats || []}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ status, count, percent }) => `${status}: ${count}`}
                              outerRadius={60}
                              fill="#8884d8"
                              dataKey="count"
                            >
                              {(data.bundleStats || []).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={[
                                  '#10b981', '#ef4444', '#f59e0b', '#6b7280'
                                ][index % 4]} />
                              ))}
                            </Pie>
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-2">
                        {(data.bundleStats || []).map((stat, index) => (
                          <div key={index} className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                              {stat.status === 'success' ? (
                                <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                              )}
                              <span className="font-medium text-gray-800 dark:text-gray-200 capitalize text-sm">{stat.status}</span>
                            </div>
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs">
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
                      <div className="h-48 mb-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={(data.genderStats || []).map(stat => ({
                                ...stat,
                                gender: stat.gender.toLowerCase()
                              }))}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ gender, count, percent }) => `${gender}: ${count} (${percent ? (percent * 100).toFixed(0) : 0}%)`}
                              outerRadius={60}
                              fill="#8884d8"
                              dataKey="count"
                            >
                              {(data.genderStats || []).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={[
                                  '#ec4899', '#3b82f6', '#6b7280'
                                ][index % 3]} />
                              ))}
                            </Pie>
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-2">
                        {(data.genderStats || []).map((stat, index) => (
                          <div key={index} className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                              <Users className="h-4 w-4 text-pink-500 mr-2" />
                              <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">{stat.gender.toLowerCase()}</span>
                            </div>
                            <Badge className="bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200 text-xs">
                              {stat.count} patients
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Performance Summary Card */}
              <Card className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-900/20 dark:via-purple-900/20 dark:to-pink-900/20 border-indigo-200 dark:border-indigo-700">
                <CardHeader>
                  <CardTitle className="text-3xl font-bold text-indigo-800 dark:text-indigo-200 flex items-center justify-center">
                    <Sparkles className="h-8 w-8 mr-3" />
                    System Performance Summary
                    <Sparkles className="h-8 w-8 ml-3" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-indigo-800 dark:text-indigo-200 mb-2">
                        {data.insights?.dataQuality?.dualCodingRate || 0}%
                      </div>
                      <p className="text-indigo-600 dark:text-indigo-400 font-medium">Dual Coding Success Rate</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {data.dualCoding?.dualCodedResources || 0} of {data.dualCoding?.totalResources || 0} resources
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-purple-800 dark:text-purple-200 mb-2">
                        {data.bundleEfficiency?.success_rate || 0}%
                      </div>
                      <p className="text-purple-600 dark:text-purple-400 font-medium">Bundle Processing Success</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {data.bundleEfficiency?.successful_bundles || 0} successful bundles
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-pink-800 dark:text-pink-200 mb-2">
                        {data.insights?.growthMetrics?.systemMaturity || 0}%
                      </div>
                      <p className="text-pink-600 dark:text-pink-400 font-medium">System Maturity Score</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Based on data quality and efficiency metrics
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>
          </main>
        </div>

        {/* Fixed sidebar on the right */}
        <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      </div>
    </div>
  );
}